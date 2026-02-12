import { requireTenant } from "@/lib/auth-utils";
import { getTenantPayments } from "@/features/payments/actions/create-checkout";
import { PaymentHistory } from "@/features/payments/components/payment-history";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function TenantPaymentsPage() {
	const session = await requireTenant();
	const payments = await getTenantPayments(session.user.id);

	const pendingPayments = payments.filter((p) => p.status === "pending");
	const completedPayments = payments.filter((p) => p.status === "completed");
	const allPayments = payments;

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Payments</h1>
				<p className="text-muted-foreground">
					Manage your rent payments and view history
				</p>
			</div>

			<Tabs defaultValue="all" className="space-y-4">
				<TabsList>
					<TabsTrigger value="all">
						All Payments ({allPayments.length})
					</TabsTrigger>
					<TabsTrigger value="pending">
						Pending ({pendingPayments.length})
					</TabsTrigger>
					<TabsTrigger value="completed">
						Completed ({completedPayments.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value="all">
					<PaymentHistory payments={allPayments} />
				</TabsContent>

				<TabsContent value="pending">
					<PaymentHistory payments={pendingPayments} />
				</TabsContent>

				<TabsContent value="completed">
					<PaymentHistory payments={completedPayments} showActions={false} />
				</TabsContent>
			</Tabs>
		</div>
	);
}
