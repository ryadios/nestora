"use client";

import { AlertCircle, CreditCard, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { createPaymentCheckout } from "@/features/payments/actions/create-checkout";
import { useToast } from "@/hooks/use-toast";

export default function CheckoutPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const paymentId = searchParams.get("payment_id");
    const { toast } = useToast();

    const handleCheckout = useCallback(async () => {
        if (!paymentId) {
            router.push("/dashboard/tenant/payments");
            return;
        }

        try {
            await createPaymentCheckout(paymentId);
            // The function will handle the redirect to Polar
        } catch (error) {
            console.error("Checkout error:", error);
            toast({
                title: "Checkout Error",
                description:
                    error instanceof Error
                        ? error.message
                        : "Failed to process checkout",
                variant: "error",
            });
            router.push("/dashboard/tenant/payments");
        }
    }, [paymentId, router, toast]);

    useEffect(() => {
        if (paymentId) {
            handleCheckout();
        }
    }, [paymentId, handleCheckout]);

    if (!paymentId) {
        return (
            <div className="container mx-auto py-8">
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        No payment specified. Please select a payment to
                        checkout.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8 flex items-center justify-center min-h-[60vh]">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                        <CreditCard className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle>Processing Payment</CardTitle>
                    <CardDescription>
                        Redirecting to secure payment gateway...
                    </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                    <p className="text-sm text-muted-foreground mt-2">
                        Please wait while we redirect you to the payment
                        processor.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
