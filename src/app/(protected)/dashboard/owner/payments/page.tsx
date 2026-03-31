"use client";

import { AlertTriangle, DollarSign, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { OwnerPaymentsDashboard } from "@/features/owner/components/payments-dashboard";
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

export default function OwnerPaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const loadPayments = useCallback(async () => {
        try {
            const response = await fetch("/api/owner/payments");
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
                        Payment Management
                    </h1>
                    <p className="text-muted-foreground">
                        Manage all payments, track revenue, and monitor
                        collection status
                    </p>
                </div>
            </div>

            <OwnerPaymentsDashboard payments={payments} />
        </div>
    );
}
