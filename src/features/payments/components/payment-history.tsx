"use client";

import { format, isFuture, isPast, isToday } from "date-fns";
import {
    AlertCircle,
    CheckCircle,
    Clock,
    CreditCard,
    XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/polar";
import { createPaymentCheckout } from "../actions/create-checkout";

interface Payment {
    id: string;
    type: string;
    status: string;
    amount: number;
    currency: string;
    dueDate: string;
    paidAt?: string;
    description?: string;
    agreement: {
        room: {
            id: string;
            name: string;
            location: string;
        };
    };
}

interface PaymentHistoryProps {
    payments: Payment[];
}

export function PaymentHistory({ payments }: PaymentHistoryProps) {
    const [processingId, setProcessingId] = useState<string | null>(null);

    const handlePayNow = async (paymentId: string) => {
        try {
            setProcessingId(paymentId);
            await createPaymentCheckout(paymentId);
        } catch (error) {
            console.error("Payment error:", error);
            // Error handling is done by the action function
        } finally {
            setProcessingId(null);
        }
    };

    const getStatusBadge = (payment: Payment) => {
        const dueDate = new Date(payment.dueDate);
        const now = new Date();

        switch (payment.status) {
            case "completed":
                return (
                    <Badge
                        variant="default"
                        className="bg-green-100 text-green-800"
                    >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Completed
                    </Badge>
                );
            case "processing":
                return (
                    <Badge variant="secondary">
                        <Clock className="w-3 h-3 mr-1" />
                        Processing
                    </Badge>
                );
            case "failed":
                return (
                    <Badge variant="destructive">
                        <XCircle className="w-3 h-3 mr-1" />
                        Failed
                    </Badge>
                );
            case "cancelled":
                return (
                    <Badge variant="outline">
                        <XCircle className="w-3 h-3 mr-1" />
                        Cancelled
                    </Badge>
                );
            case "refunded":
                return <Badge variant="secondary">Refunded</Badge>;
            default:
                // Pending status
                if (isPast(dueDate) && !isToday(dueDate)) {
                    return (
                        <Badge variant="destructive">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Overdue
                        </Badge>
                    );
                } else if (isToday(dueDate) || isFuture(dueDate)) {
                    return (
                        <Badge variant="outline">
                            <Clock className="w-3 h-3 mr-1" />
                            Pending
                        </Badge>
                    );
                }
                return (
                    <Badge variant="outline">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                    </Badge>
                );
        }
    };

    const getTypeBadge = (type: string) => {
        const typeMap: Record<string, string> = {
            rent: "Rent",
            deposit: "Deposit",
            late_fee: "Late Fee",
            utility: "Utility",
            maintenance: "Maintenance",
            other: "Other",
        };

        const variant = type === "rent" ? "default" : "secondary";
        return <Badge variant={variant}>{typeMap[type] || type}</Badge>;
    };

    const pendingPayments = payments.filter((p) => p.status === "pending");
    const overduePayments = payments.filter((p) => {
        const dueDate = new Date(p.dueDate);
        return p.status === "pending" && isPast(dueDate) && !isToday(dueDate);
    });

    return (
        <div className="space-y-6">
            {/* Payment Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pending Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {pendingPayments.length}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Overdue Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">
                            {overduePayments.length}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Outstanding
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(
                                pendingPayments.reduce(
                                    (sum, p) => sum + p.amount,
                                    0
                                )
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Overdue Warning */}
            {overduePayments.length > 0 && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        You have {overduePayments.length} overdue payment
                        {overduePayments.length > 1 ? "s" : ""}. Please make the
                        payment{overduePayments.length > 1 ? "s" : ""} as soon
                        as possible to avoid additional fees.
                    </AlertDescription>
                </Alert>
            )}

            {/* Payments Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Payment History
                    </CardTitle>
                    <CardDescription>
                        View and manage your rent and other payments
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {payments.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No payments found
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="w-[100px]">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">
                                                    {payment.description ||
                                                        `${payment.type} - ${payment.agreement.room.name}`}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    {
                                                        payment.agreement.room
                                                            .location
                                                    }
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {getTypeBadge(payment.type)}
                                        </TableCell>
                                        <TableCell>
                                            {format(
                                                new Date(payment.dueDate),
                                                "MMM dd, yyyy"
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {formatCurrency(payment.amount)}
                                        </TableCell>
                                        <TableCell>
                                            {getStatusBadge(payment)}
                                        </TableCell>
                                        <TableCell>
                                            {payment.status === "pending" && (
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        handlePayNow(payment.id)
                                                    }
                                                    disabled={
                                                        processingId ===
                                                        payment.id
                                                    }
                                                >
                                                    {processingId === payment.id
                                                        ? "Processing..."
                                                        : "Pay Now"}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
