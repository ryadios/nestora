import Link from "next/link";
import { format } from "date-fns";
import { CreditCard, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

type Payment = {
	id: string;
	type: string;
	amount: number;
	currency: string;
	status: string;
	dueDate: Date;
	paidAt: Date | null;
	description: string | null;
	agreement: {
		room: {
			id: string;
			name: string;
			location: string;
		};
	};
};

type PaymentHistoryProps = {
	payments: Payment[];
	showActions?: boolean;
};

export function PaymentHistory({ payments, showActions = true }: PaymentHistoryProps) {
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

	const formatStatus = (status: string) => {
		return status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	const formatType = (type: string) => {
		return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	if (payments.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg">
				<CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
				<h3 className="text-lg font-semibold mb-2">No payments yet</h3>
				<p className="text-muted-foreground">
					Payment history will appear here once you have an active rental
				</p>
			</div>
		);
	}

	return (
		<div className="rounded-md border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Property</TableHead>
						<TableHead>Type</TableHead>
						<TableHead>Amount</TableHead>
						<TableHead>Due Date</TableHead>
						<TableHead>Status</TableHead>
						{showActions && <TableHead className="text-right">Actions</TableHead>}
					</TableRow>
				</TableHeader>
				<TableBody>
					{payments.map((payment) => (
						<TableRow key={payment.id}>
							<TableCell>
								<div>
									<p className="font-medium">{payment.agreement.room.name}</p>
									<p className="text-sm text-muted-foreground">
										{payment.agreement.room.location}
									</p>
								</div>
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
							{showActions && (
								<TableCell className="text-right">
									{payment.status === "pending" && (
										<Button asChild size="sm">
											<Link href={`/dashboard/tenant/payments/checkout?payment_id=${payment.id}`}>
												Pay Now
											</Link>
										</Button>
									)}
									{payment.status === "completed" && (
										<Button variant="outline" size="sm">
											<Download className="mr-2 h-4 w-4" />
											Receipt
										</Button>
									)}
								</TableCell>
							)}
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
