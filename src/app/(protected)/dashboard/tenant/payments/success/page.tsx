import Link from "next/link";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { CheckCircle, Home, Receipt } from "lucide-react";
import { requireTenant } from "@/lib/auth-utils";
import { getPayment } from "@/features/payments/actions/create-checkout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default async function PaymentSuccessPage({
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

	const formatType = (type: string) => {
		return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="container max-w-2xl py-8">
			<Card>
				<CardHeader>
					<div className="flex flex-col items-center text-center space-y-4">
						<div className="rounded-full bg-green-100 dark:bg-green-900/20 p-3">
							<CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
						</div>
						<div>
							<CardTitle className="text-2xl">Payment Successful!</CardTitle>
							<CardDescription className="mt-2">
								Your payment has been processed successfully
							</CardDescription>
						</div>
					</div>
				</CardHeader>
				<CardContent className="space-y-6">
					<Separator />

					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<span className="text-sm text-muted-foreground">Property</span>
							<span className="font-medium">{payment.agreement.room.name}</span>
						</div>

						<div className="flex items-center justify-between">
							<span className="text-sm text-muted-foreground">Location</span>
							<span className="font-medium text-right">
								{payment.agreement.room.location}
							</span>
						</div>

						<Separator />

						<div className="flex items-center justify-between">
							<span className="text-sm text-muted-foreground">Payment Type</span>
							<span className="font-medium">{formatType(payment.type)}</span>
						</div>

						<div className="flex items-center justify-between">
							<span className="text-sm text-muted-foreground">Amount Paid</span>
							<span className="text-2xl font-bold">
								₹{payment.amount.toLocaleString()}
							</span>
						</div>

						{payment.paidAt && (
							<div className="flex items-center justify-between">
								<span className="text-sm text-muted-foreground">Payment Date</span>
								<span className="font-medium">
									{format(new Date(payment.paidAt), "PPP")}
								</span>
							</div>
						)}

						<div className="flex items-center justify-between">
							<span className="text-sm text-muted-foreground">Status</span>
							<Badge variant="default">Completed</Badge>
						</div>
					</div>

					<Separator />

					<div className="flex flex-col sm:flex-row gap-3">
						<Button asChild className="flex-1">
							<Link href="/dashboard/tenant/rental">
								<Home className="mr-2 h-4 w-4" />
								View Rental Details
							</Link>
						</Button>
						<Button variant="outline" asChild className="flex-1">
							<Link href="/dashboard/tenant/payments">
								<Receipt className="mr-2 h-4 w-4" />
								Payment History
							</Link>
						</Button>
					</div>

					<div className="text-center text-sm text-muted-foreground">
						A receipt has been sent to {payment.agreement.tenant.email}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
