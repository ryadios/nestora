import { NextRequest, NextResponse } from "next/server";
import { POLAR_CONFIG } from "@/lib/polar";
import prisma from "@/lib/db";

export async function POST(req: NextRequest) {
	try {
		const payload = await req.text();
		const signature = req.headers.get("webhook-signature");

		// Verify webhook signature (basic check)
		// In production, implement proper signature verification
		if (!signature && process.env.NODE_ENV === "production") {
			return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
		}

		const event = JSON.parse(payload);

		console.log("📥 Polar webhook received:", event.type);

		switch (event.type) {
			case "checkout.created":
				await handleCheckoutCreated(event.data);
				break;

			case "checkout.updated":
				await handleCheckoutUpdated(event.data);
				break;

			case "order.created":
				await handleOrderCreated(event.data);
				break;

			default:
				console.log("Unhandled event type:", event.type);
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

async function handleCheckoutCreated(data: any) {
	console.log("✅ Checkout created:", data.id);

	const metadata = data.metadata;
	if (!metadata?.paymentId) return;

	await prisma.payment.update({
		where: { id: metadata.paymentId },
		data: {
			polarCheckoutId: data.id,
			status: "processing",
		},
	});
}

async function handleCheckoutUpdated(data: any) {
	console.log("📝 Checkout updated:", data.id, data.status);

	const metadata = data.metadata;
	if (!metadata?.paymentId) return;

	// If checkout is confirmed/succeeded
	if (data.status === "confirmed" || data.status === "succeeded") {
		await handlePaymentSuccess(metadata.paymentId, data.id);
	} else if (data.status === "failed") {
		await prisma.payment.update({
			where: { id: metadata.paymentId },
			data: {
				status: "failed",
			},
		});
	}
}

async function handleOrderCreated(data: any) {
	console.log("💰 Order created:", data.id);

	// Additional order processing if needed
	const metadata = data.metadata;
	if (!metadata?.paymentId) return;

	await handlePaymentSuccess(metadata.paymentId, data.id);
}

async function handlePaymentSuccess(paymentId: string, polarPaymentId: string) {
	const payment = await prisma.payment.findUnique({
		where: { id: paymentId },
		include: {
			agreement: {
				include: {
					tenant: true,
					owner: true,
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
			polarPaymentId,
		},
	});

	console.log("✅ Payment completed:", paymentId);

	// You could send notifications here
	// - Email to tenant confirming payment
	// - Email to owner notifying of payment received
}
