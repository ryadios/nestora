"use client";

import { CheckCircle, Download, Home, Receipt } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { getPayment } from "@/features/payments/actions/create-checkout";
import { formatCurrency } from "@/lib/polar";

interface PaymentDetails {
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
            name: string;
            location: string;
        };
        tenant: {
            name: string;
            email: string;
        };
    };
}

export default function SuccessPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const paymentId = searchParams.get("payment_id");
    const [payment, setPayment] = useState<PaymentDetails | null>(null);
    const [loading, setLoading] = useState(true);

    const loadPaymentDetails = useCallback(async () => {
        try {
            const response = await fetch(`/api/payments/${paymentId}`);
            if (response.ok) {
                const data = await response.json();
                setPayment(data.payment);
            }
        } catch (error) {
            console.error("Error loading payment details:", error);
        } finally {
            setLoading(false);
        }
    }, [paymentId]);

    useEffect(() => {
        if (paymentId) {
            loadPaymentDetails();
        }
    }, [paymentId, loadPaymentDetails]);

    if (loading) {
        return (
            <div className="container mx-auto py-8 flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!payment) {
        return (
            <div className="container mx-auto py-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Payment Not Found</CardTitle>
                        <CardDescription>
                            Unable to find payment details. Please contact
                            support.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            onClick={() =>
                                router.push("/dashboard/tenant/payments")
                            }
                        >
                            Back to Payments
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 max-w-2xl">
            <Card>
                <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <CardTitle className="text-2xl text-green-600">
                        Payment Successful!
                    </CardTitle>
                    <CardDescription>
                        Your payment has been processed successfully. Thank you!
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Payment Details */}
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                        <div className="flex justify-between">
                            <span className="font-medium">Payment Type:</span>
                            <span className="capitalize">
                                {payment.type.replace("_", " ")}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-medium">Amount:</span>
                            <span className="font-semibold">
                                {formatCurrency(payment.amount)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-medium">Payment Date:</span>
                            <span>
                                {new Date(payment.paidAt!).toLocaleDateString()}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-medium">Status:</span>
                            <span className="text-green-600 font-medium">
                                Completed
                            </span>
                        </div>
                        <div className="pt-2 border-t">
                            <p className="text-sm text-gray-600">
                                {payment.description ||
                                    `${payment.type} for ${payment.agreement.room.name}`}
                            </p>
                            <p className="text-sm text-gray-500">
                                {payment.agreement.room.location}
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <Button
                            onClick={() =>
                                router.push("/dashboard/tenant/payments")
                            }
                        >
                            <Home className="w-4 h-4 mr-2" />
                            View All Payments
                        </Button>
                        <Button variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Download Receipt
                        </Button>
                    </div>

                    {/* Additional Info */}
                    <div className="text-center text-sm text-gray-500">
                        <p>
                            A confirmation email has been sent to{" "}
                            {payment.agreement.tenant.email}
                        </p>
                        <p>Please keep this receipt for your records.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
