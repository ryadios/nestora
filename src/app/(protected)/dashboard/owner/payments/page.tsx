import { format } from "date-fns";
import { CreditCard } from "lucide-react";
import { requireOwner } from "@/lib/auth-utils";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function OwnerPaymentsPage() {
	const session = await requireOwner();

	const paymentsRaw = await prisma.payment.findMany({
		where: {
			agreement: {
				ownerId: session.user.id,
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
		orderBy: { dueDate: "desc" },
	});

	// Convert Decimal to number for client component
	const payments = paymentsRaw.map((payment) => ({
		...payment,
		amount: payment.amount.toNumber(),
	}));

	const pendingPayments = payments.filter((p) => p.status === "pending");
	const completedPayments = payments.filter((p) => p.status === "completed");

	const getStatusVariant = (status: string) => {
		switch (status) {
			case "completed":
				return "default";
			case "failed":
				return "destructive";
			case "processing":
				return "secondary";
			default:
				return "outline";
		}
	};

	const formatType = (type: string) => {
		return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	const formatStatus = (status: string) => {
		return status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Payments</h1>
				<p className="text-muted-foreground">
					Track rent payments from your tenants
				</p>
			</div>

			<Tabs defaultValue="all" className="space-y-4">
				<TabsList>
					<TabsTrigger value="all">
						All Payments ({payments.length})
					</TabsTrigger>
					<TabsTrigger value="pending">
						Pending ({pendingPayments.length})
					</TabsTrigger>
					<TabsTrigger value="completed">
						Completed ({completedPayments.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value="all">
					{payments.length === 0 ? (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No payments yet</h3>
								<p className="text-muted-foreground text-center max-w-sm">
									Payments from your tenants will appear here
								</p>
							</CardContent>
						</Card>
					) : (
						<Card>
							<CardHeader>
								<CardTitle>All Payments</CardTitle>
							</CardHeader>
							<CardContent>
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Tenant</TableHead>
											<TableHead>Property</TableHead>
											<TableHead>Type</TableHead>
											<TableHead>Amount</TableHead>
											<TableHead>Due Date</TableHead>
											<TableHead>Status</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{payments.map((payment) => (
											<TableRow key={payment.id}>
												<TableCell>
													<div>
														<p className="font-medium">
															{payment.agreement.tenant.name}
														</p>
														<p className="text-sm text-muted-foreground">
															{payment.agreement.tenant.email}
														</p>
													</div>
												</TableCell>
												<TableCell>
													<p className="font-medium">
														{payment.agreement.room.name}
													</p>
												</TableCell>
												<TableCell>{formatType(payment.type)}</TableCell>
												<TableCell className="font-medium">
													₹{payment.amount.toLocaleString()}
												</TableCell>
												<TableCell>
													<div>
														<p>{format(new Date(payment.dueDate), "PP")}</p>
														{payment.paidAt && (
															<p className="text-xs text-muted-foreground">
																Paid: {format(new Date(payment.paidAt), "PP")}
															</p>
														)}
													</div>
												</TableCell>
												<TableCell>
													<Badge variant={getStatusVariant(payment.status)}>
														{formatStatus(payment.status)}
													</Badge>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</CardContent>
						</Card>
					)}
				</TabsContent>

				<TabsContent value="pending">
					<Card>
						<CardHeader>
							<CardTitle>Pending Payments</CardTitle>
						</CardHeader>
						<CardContent>
							{pendingPayments.length === 0 ? (
								<p className="text-sm text-muted-foreground text-center py-8">
									No pending payments
								</p>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Tenant</TableHead>
											<TableHead>Property</TableHead>
											<TableHead>Amount</TableHead>
											<TableHead>Due Date</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{pendingPayments.map((payment) => (
											<TableRow key={payment.id}>
												<TableCell>{payment.agreement.tenant.name}</TableCell>
												<TableCell>{payment.agreement.room.name}</TableCell>
												<TableCell className="font-medium">
													₹{payment.amount.toLocaleString()}
												</TableCell>
												<TableCell>
													{format(new Date(payment.dueDate), "PP")}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="completed">
					<Card>
						<CardHeader>
							<CardTitle>Completed Payments</CardTitle>
						</CardHeader>
						<CardContent>
							{completedPayments.length === 0 ? (
								<p className="text-sm text-muted-foreground text-center py-8">
									No completed payments
								</p>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Tenant</TableHead>
											<TableHead>Property</TableHead>
											<TableHead>Amount</TableHead>
											<TableHead>Paid On</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{completedPayments.map((payment) => (
											<TableRow key={payment.id}>
												<TableCell>{payment.agreement.tenant.name}</TableCell>
												<TableCell>{payment.agreement.room.name}</TableCell>
												<TableCell className="font-medium">
													₹{payment.amount.toLocaleString()}
												</TableCell>
												<TableCell>
													{payment.paidAt
														? format(new Date(payment.paidAt), "PP")
														: "-"}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}
