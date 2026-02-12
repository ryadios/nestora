import { redirect } from "next/navigation";
import { requireTenant } from "@/lib/auth-utils";
import { createPaymentCheckout, getPayment } from "@/features/payments/actions/create-checkout";

export default async function CheckoutPage({
	searchParams,
}: {
	searchParams: { payment_id?: string };
}) {
	const session = await requireTenant();

	if (!searchParams.payment_id) {
		redirect("/dashboard/tenant/payments");
	}

	const payment = await getPayment(searchParams.payment_id);

	if (!payment) {
		redirect("/dashboard/tenant/payments");
	}

	if (payment.agreement.tenantId !== session.user.id) {
		redirect("/dashboard/tenant/payments");
	}

	if (payment.status === "completed") {
		redirect(`/dashboard/tenant/payments/success?payment_id=${payment.id}`);
	}

	// Create checkout and redirect to Polar
	await createPaymentCheckout(payment.id);

	// This will never be reached as createPaymentCheckout redirects
	return null;
}
