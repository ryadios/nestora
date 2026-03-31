"use server";

import { add, addMonths, startOfMonth } from "date-fns";
import { redirect } from "next/navigation";
import { requireTenant } from "@/lib/auth-utils";
import prisma from "@/lib/db";
import {
    getPolar,
    isDevelopmentMode,
    type PaymentMethod,
    POLAR_CONFIG,
} from "@/lib/polar";

export async function createPaymentCheckout(paymentId: string) {
    const session = await requireTenant();

    // Get payment details
    const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
            agreement: {
                include: {
                    room: true,
                    tenant: true,
                },
            },
        },
    });

    if (!payment) {
        throw new Error("Payment not found");
    }

    if (payment.agreement.tenantId !== session.user.id) {
        throw new Error("Unauthorized: This payment does not belong to you");
    }

    if (payment.status === "completed") {
        throw new Error("Payment already completed");
    }

    if (payment.status === "processing") {
        throw new Error("Payment is currently being processed");
    }

    try {
        // Create Polar checkout link
        const polar = getPolar();

        // Create checkout link directly with our static product
        // We can specify the amount to override the product's default price
        const checkoutLink = await polar.checkoutLinks.create({
            paymentProcessor: "stripe",
            products: [POLAR_CONFIG.productId],
            metadata: {
                paymentId: payment.id,
                agreementId: payment.agreementId,
                tenantId: session.user.id,
                type: payment.type,
                amount: Math.round(payment.amount.toNumber() * 100), // Store amount in metadata
                currency: payment.currency,
            },
        });

        // Update payment with checkout ID
        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                polarCheckoutId: checkoutLink.id,
                status: "processing",
            },
        });

        // Redirect to Polar checkout
        if (checkoutLink.url) {
            redirect(checkoutLink.url);
        }

        throw new Error("Checkout URL not available");
    } catch (error) {
        console.error("Polar checkout error:", error);
        throw new Error("Failed to create checkout. Please try again.");
    }
}

export async function getTenantPayments(tenantId: string) {
    const payments = await prisma.payment.findMany({
        where: {
            agreement: {
                tenantId,
            },
        },
        include: {
            agreement: {
                include: {
                    room: {
                        select: {
                            id: true,
                            name: true,
                            location: true,
                        },
                    },
                },
            },
        },
        orderBy: { dueDate: "desc" },
    });

    // Convert Decimal values to numbers for client component serialization
    return payments.map((payment) => ({
        ...payment,
        amount: payment.amount.toNumber(),
    }));
}

export async function getPayment(paymentId: string) {
    const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
            agreement: {
                include: {
                    room: {
                        select: {
                            id: true,
                            name: true,
                            location: true,
                        },
                    },
                    tenant: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });

    if (!payment) {
        return null;
    }

    // Convert Decimal values to numbers for client component serialization
    return {
        ...payment,
        amount: payment.amount.toNumber(),
    };
}

export async function generateMonthlyPayments() {
    // This function can be called by a cron job to generate monthly rent payments
    const agreements = await prisma.rentalAgreement.findMany({
        where: {
            status: "active",
        },
        include: {
            tenant: true,
            room: true,
            payments: {
                where: {
                    type: "rent",
                    dueDate: {
                        gte: startOfMonth(new Date()),
                    },
                },
            },
        },
    });

    const createdPayments = [];

    for (const agreement of agreements) {
        // Check if rent payment for this month already exists
        const existingPayment = agreement.payments.find(
            (p) => p.type === "rent"
        );

        if (!existingPayment) {
            const payment = await prisma.payment.create({
                data: {
                    agreementId: agreement.id,
                    type: "rent",
                    amount: agreement.monthlyRent,
                    currency: agreement.currency,
                    dueDate: add(startOfMonth(new Date()), { days: 5 }), // Due on 5th of month
                    description: `Monthly rent - ${agreement.room.name}`,
                },
            });

            createdPayments.push(payment);
        }
    }

    return createdPayments;
}

export async function generateDepositPayment(agreementId: string) {
    const agreement = await prisma.rentalAgreement.findUnique({
        where: { id: agreementId },
        include: {
            tenant: true,
            room: true,
        },
    });

    if (!agreement) {
        throw new Error("Agreement not found");
    }

    // Check if deposit payment already exists
    const existingDeposit = await prisma.payment.findFirst({
        where: {
            agreementId,
            type: "deposit",
        },
    });

    if (existingDeposit) {
        throw new Error("Deposit payment already exists for this agreement");
    }

    return await prisma.payment.create({
        data: {
            agreementId,
            type: "deposit",
            amount: agreement.securityDeposit,
            currency: agreement.currency,
            dueDate: add(new Date(), { days: 7 }), // Due in 7 days
            description: `Security deposit - ${agreement.room.name}`,
        },
    });
}

export async function createManualPayment(data: {
    agreementId: string;
    type: "rent" | "deposit" | "late_fee" | "utility" | "maintenance" | "other";
    amount: number;
    currency?: string;
    dueDate: Date;
    description?: string;
    notes?: string;
    method: PaymentMethod;
}) {
    const agreement = await prisma.rentalAgreement.findUnique({
        where: { id: data.agreementId },
    });

    if (!agreement) {
        throw new Error("Agreement not found");
    }

    return await prisma.payment.create({
        data: {
            agreementId: data.agreementId,
            type: data.type,
            amount: data.amount,
            currency: data.currency || "INR",
            dueDate: data.dueDate,
            description: data.description,
            notes: data.notes,
            method: data.method,
        },
    });
}

export async function updatePaymentStatus(
    paymentId: string,
    status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "cancelled"
        | "refunded",
    notes?: string
) {
    const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
    });

    if (!payment) {
        throw new Error("Payment not found");
    }

    const updateData: any = {
        status,
    };

    if (status === "completed") {
        updateData.paidAt = new Date();
    }

    if (notes) {
        updateData.notes = notes;
    }

    return await prisma.payment.update({
        where: { id: paymentId },
        data: updateData,
    });
}

// Helper function to validate Polar configuration
async function validatePolarConfig() {
    const { valid, errors } = await import("@/lib/polar").then((module) =>
        module.validatePolarConfig()
    );
    return { valid, errors };
}

// Helper function to generate next month's rent payment
async function generateNextRentPayment(agreementId: string) {
    const agreement = await prisma.rentalAgreement.findUnique({
        where: { id: agreementId },
    });

    if (!agreement) {
        return;
    }

    // Check if next month's payment already exists
    const nextMonth = addMonths(new Date(), 1);
    const nextMonthStart = startOfMonth(nextMonth);

    const existingPayment = await prisma.payment.findFirst({
        where: {
            agreementId,
            type: "rent",
            dueDate: {
                gte: nextMonthStart,
            },
        },
    });

    if (!existingPayment) {
        await prisma.payment.create({
            data: {
                agreementId,
                type: "rent",
                amount: agreement.monthlyRent,
                currency: agreement.currency,
                dueDate: add(nextMonthStart, { days: 5 }), // Due on 5th of next month
                description: `Monthly rent - ${agreement.id}`,
            },
        });
    }
}
