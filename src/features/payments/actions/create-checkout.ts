"use server";

import { redirect } from "next/navigation";
import { polar, POLAR_CONFIG, isPolarConfigured } from "@/lib/polar";
import { requireTenant } from "@/lib/auth-utils";
import prisma from "@/lib/db";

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
		throw new Error("Unauthorized");
	}

	if (payment.status === "completed") {
		throw new Error("Payment already completed");
	}

	// Check if Polar is configured
	if (!isPolarConfigured()) {
		// For development: simulate payment completion
		console.warn("⚠️  Polar not configured. Simulating payment...");

		await prisma.payment.update({
			where: { id: paymentId },
			data: {
				status: "completed",
				paidAt: new Date(),
			},
		});

		redirect(`/dashboard/tenant/payments/success?payment_id=${paymentId}`);
	}

	try {
		// Create Polar checkout
		const checkout = await polar.checkouts.custom.create({
			paymentProcessor: "stripe",
			metadata: {
				paymentId: payment.id,
				agreementId: payment.agreementId,
				tenantId: session.user.id,
				type: payment.type,
			},
			product_price_amount: Math.round(payment.amount.toNumber() * 100), // Convert to cents
			product_price_currency: payment.currency,
			success_url: `${POLAR_CONFIG.baseUrl}/dashboard/tenant/payments/success?payment_id=${payment.id}`,
			customer_email: session.user.email,
		});

		// Update payment with checkout ID
		await prisma.payment.update({
			where: { id: paymentId },
			data: {
				polarCheckoutId: checkout.id,
				status: "processing",
			},
		});

		// Redirect to Polar checkout
		if (checkout.url) {
			redirect(checkout.url);
		}

		throw new Error("Checkout URL not available");
	} catch (error) {
		console.error("Polar checkout error:", error);
		throw new Error("Failed to create checkout. Please try again.");
	}
}

export async function getTenantPayments(tenantId: string) {
	return await prisma.payment.findMany({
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
}

export async function getPayment(paymentId: string) {
	return await prisma.payment.findUnique({
		where: { id: paymentId },
		include: {
			agreement: {
				include: {
					room: {
						select: {
							id: true,
							name: true,
							address: true,
							city: true,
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
}
