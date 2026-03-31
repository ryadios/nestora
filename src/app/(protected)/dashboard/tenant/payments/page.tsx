"use client";

import { AlertCircle, CreditCard } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { getTenantPayments } from "@/features/payments/actions/create-checkout";
import { PaymentHistory } from "@/features/payments/components/payment-history";
import { useToast } from "@/hooks/use-toast";

interface Payment {
    id: string;
    type: string;
    status: string;
    amount: number;
    currency: string;
    dueDate: string;
    paidAt?: string;
    description?: string;
    agreementId: string;
    method: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

interface PaymentWithAgreement extends Payment {
    agreement: {
        room: {
            id: string;
            name: string;
            location: string;
        };
    };
}

export default function PaymentsPage() {
    const [payments, setPayments] = useState<PaymentWithAgreement[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const loadPayments = useCallback(async () => {
        try {
            const response = await fetch("/api/tenant/payments");
            if (!response.ok) {
                throw new Error("Failed to load payments");
            }
            const data = await response.json();
            setPayments(data.payments || []);
        } catch (error) {
            console.error("Error loading payments:", error);
            toast({
                title: "Error",
                description: "Failed to load payments. Please try again.",
                variant: "error",
            });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        loadPayments();
    }, [loadPayments]);

    if (loading) {
        return (
            <div className="container mx-auto py-8">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Payments
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your rent payments and view payment history
                    </p>
                </div>
            </div>

            <PaymentHistory payments={payments} />
        </div>
    );
}
