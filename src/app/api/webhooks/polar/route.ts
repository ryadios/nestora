import crypto from "crypto";
import { type NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import {
    getPolar,
    POLAR_CONFIG,
    validatePolarConfig,
    type WebhookEvent,
} from "@/lib/polar";

export async function POST(req: NextRequest) {
    try {
        // Validate Polar configuration
        const { valid, errors } = validatePolarConfig();
        if (!valid && process.env.NODE_ENV === "production") {
            console.error("Polar configuration errors:", errors);
            return NextResponse.json(
                { error: "Server configuration error" },
                { status: 500 }
            );
        }

        const payload = await req.text();
        const signature = req.headers.get("webhook-signature");
        const eventId = req.headers.get("webhook-id");
        const timestamp = req.headers.get("webhook-timestamp");

        // Verify webhook signature in production
        if (process.env.NODE_ENV === "production") {
            if (!signature || !eventId || !timestamp) {
                return NextResponse.json(
                    { error: "Missing webhook headers" },
                    { status: 400 }
                );
            }

            const isValidSignature = verifyWebhookSignature(
                payload,
                signature,
                eventId,
                timestamp,
                POLAR_CONFIG.webhookSecret
            );

            if (!isValidSignature) {
                console.error("Invalid webhook signature");
                return NextResponse.json(
                    { error: "Invalid signature" },
                    { status: 401 }
                );
            }
        }

        const event = JSON.parse(payload);
        const eventType = event.type as WebhookEvent;

        console.log(`📥 Polar webhook received: ${eventType}`);

        // Handle different event types
        switch (eventType) {
            case "checkout.created":
                await handleCheckoutCreated(event.data);
                break;
            case "checkout.updated":
                await handleCheckoutUpdated(event.data);
                break;
            case "checkout.completed":
                await handleCheckoutCompleted(event.data);
                break;
            case "checkout.failed":
                await handleCheckoutFailed(event.data);
                break;
            case "order.created":
                await handleOrderCreated(event.data);
                break;
            case "payment.created":
                await handlePaymentCreated(event.data);
                break;
            case "payment.completed":
                await handlePaymentCompleted(event.data);
                break;
            case "payment.failed":
                await handlePaymentFailed(event.data);
                break;
            default:
                console.log(`Unhandled event type: ${eventType}`);
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Webhook error:", error);
        return NextResponse.json(
            { error: "Webhook processing failed" },
            { status: 500 }
        );
    }
}

// Verify webhook signature using Polar's signing method
function verifyWebhookSignature(
    payload: string,
    signature: string,
    eventId: string,
    timestamp: string,
    secret: string
): boolean {
    try {
        const signedPayload = `${eventId}.${timestamp}.${payload}`;
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(signedPayload, "utf8")
            .digest("hex");

        return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(expectedSignature)
        );
    } catch (error) {
        console.error("Signature verification error:", error);
        return false;
    }
}

// Webhook event handlers
async function handleCheckoutCreated(data: any) {
    console.log("✅ Checkout created:", data.id);

    const metadata = data.metadata;
    if (!metadata?.paymentId) {
        console.warn("No paymentId in checkout metadata");
        return;
    }

    try {
        await prisma.payment.update({
            where: { id: metadata.paymentId },
            data: {
                polarCheckoutId: data.id,
                status: "processing",
            },
        });
    } catch (error) {
        console.error("Error updating payment for checkout created:", error);
    }
}

async function handleCheckoutUpdated(data: any) {
    console.log("📝 Checkout updated:", data.id, data.status);

    const metadata = data.metadata;
    if (!metadata?.paymentId) {
        console.warn("No paymentId in checkout metadata");
        return;
    }

    try {
        if (data.status === "confirmed" || data.status === "succeeded") {
            await handlePaymentSuccess(metadata.paymentId, data.id);
        } else if (data.status === "failed" || data.status === "cancelled") {
            await prisma.payment.update({
                where: { id: metadata.paymentId },
                data: {
                    status: "failed",
                },
            });
        }
    } catch (error) {
        console.error("Error updating payment for checkout updated:", error);
    }
}

async function handleCheckoutCompleted(data: any) {
    console.log("✅ Checkout completed:", data.id);

    const metadata = data.metadata;
    if (!metadata?.paymentId) {
        console.warn("No paymentId in checkout metadata");
        return;
    }

    await handlePaymentSuccess(metadata.paymentId, data.id);
}

async function handleCheckoutFailed(data: any) {
    console.log("❌ Checkout failed:", data.id);

    const metadata = data.metadata;
    if (!metadata?.paymentId) {
        console.warn("No paymentId in checkout metadata");
        return;
    }

    try {
        await prisma.payment.update({
            where: { id: metadata.paymentId },
            data: {
                status: "failed",
                notes: `Checkout failed: ${data.failure_reason || "Unknown reason"}`,
            },
        });
    } catch (error) {
        console.error("Error updating payment for checkout failed:", error);
    }
}

async function handleOrderCreated(data: any) {
    console.log("💰 Order created:", data.id);

    // Orders are typically created after successful checkout
    // Additional order processing if needed
    const metadata = data.metadata;
    if (metadata?.paymentId) {
        await handlePaymentSuccess(metadata.paymentId, data.checkout_id);
    }
}

async function handlePaymentCreated(data: any) {
    console.log("💳 Payment created:", data.id);
    // Payment created event - can be used for logging or additional processing
}

async function handlePaymentCompleted(data: any) {
    console.log("✅ Payment completed:", data.id);

    const metadata = data.metadata;
    if (!metadata?.paymentId) {
        console.warn("No paymentId in payment metadata");
        return;
    }

    await handlePaymentSuccess(metadata.paymentId, data.id);
}

async function handlePaymentFailed(data: any) {
    console.log("❌ Payment failed:", data.id);

    const metadata = data.metadata;
    if (!metadata?.paymentId) {
        console.warn("No paymentId in payment metadata");
        return;
    }

    try {
        await prisma.payment.update({
            where: { id: metadata.paymentId },
            data: {
                status: "failed",
                notes: `Payment failed: ${data.failure_reason || "Unknown reason"}`,
            },
        });
    } catch (error) {
        console.error("Error updating payment for payment failed:", error);
    }
}

// Common payment success handler
async function handlePaymentSuccess(paymentId: string, polarId: string) {
    try {
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                agreement: {
                    include: {
                        tenant: true,
                        owner: true,
                        room: true,
                    },
                },
            },
        });

        if (!payment) {
            console.error("Payment not found:", paymentId);
            return;
        }

        // Update payment status
        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                status: "completed",
                paidAt: new Date(),
                polarPaymentId: polarId,
            },
        });

        console.log(
            "✅ Payment completed:",
            paymentId,
            `for ${payment.agreement.room.name}`
        );

        // TODO: Send notifications here
        // - Email to tenant confirming payment
        // - Email to owner notifying of payment received
        // - Update analytics
    } catch (error) {
        console.error("Error in handlePaymentSuccess:", error);
    }
}
