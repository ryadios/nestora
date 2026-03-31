import { Polar } from "@polar-sh/sdk";

// Initialize Polar SDK with proper error handling
let polarInstance: Polar | null = null;

export function getPolar(): Polar {
    if (!polarInstance) {
        const accessToken = process.env.POLAR_ACCESS_TOKEN;

        if (!accessToken) {
            throw new Error(
                "POLAR_ACCESS_TOKEN is required but not configured"
            );
        }

        polarInstance = new Polar({
            accessToken,
        });
    }

    return polarInstance;
}

// Polar configuration with validation
export const POLAR_CONFIG = {
    organizationId: process.env.NEXT_PUBLIC_POLAR_ORGANIZATION_ID || "",
    webhookSecret: process.env.POLAR_WEBHOOK_SECRET || "",
    baseUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    productId: process.env.POLAR_PRODUCT_ID || "",
} as const;

// Configuration validation
export function validatePolarConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!POLAR_CONFIG.organizationId) {
        errors.push("NEXT_PUBLIC_POLAR_ORGANIZATION_ID is required");
    }

    if (!POLAR_CONFIG.webhookSecret) {
        errors.push("POLAR_WEBHOOK_SECRET is required");
    }

    if (!process.env.POLAR_ACCESS_TOKEN) {
        errors.push("POLAR_ACCESS_TOKEN is required");
    }

    if (!POLAR_CONFIG.productId) {
        errors.push("POLAR_PRODUCT_ID is required");
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

// Check if Polar is configured and ready for use
export function isPolarConfigured(): boolean {
    const { valid } = validatePolarConfig();
    return valid;
}

// Development mode check - allows testing without Polar credentials
export function isDevelopmentMode(): boolean {
    return process.env.NODE_ENV === "development" && !isPolarConfigured();
}

// Payment configuration
export const PAYMENT_CONFIG = {
    // Supported currencies
    currencies: ["INR", "USD", "EUR"] as const,

    // Default currency
    defaultCurrency: "INR" as const,

    // Payment methods
    methods: {
        polar_checkout: {
            enabled: true,
            feePercentage: 2.9, // Polar's fee
        },
        bank_transfer: {
            enabled: true,
            feePercentage: 0,
        },
        cash: {
            enabled: true,
            feePercentage: 0,
        },
        other: {
            enabled: true,
            feePercentage: 0,
        },
    },

    // Webhook events to subscribe to
    webhookEvents: [
        "checkout.created",
        "checkout.updated",
        "checkout.completed",
        "checkout.failed",
        "order.created",
        "payment.created",
        "payment.completed",
        "payment.failed",
    ] as const,
} as const;

export type PaymentCurrency = (typeof PAYMENT_CONFIG.currencies)[number];
export type PaymentMethod = keyof typeof PAYMENT_CONFIG.methods;
export type WebhookEvent = (typeof PAYMENT_CONFIG.webhookEvents)[number];

// Utility functions for payment processing
export function calculatePaymentAmount(
    amount: number,
    method: PaymentMethod = "polar_checkout"
): number {
    const methodConfig = PAYMENT_CONFIG.methods[method];
    const fee = amount * (methodConfig.feePercentage / 100);
    return Math.round((amount + fee) * 100) / 100; // Round to 2 decimal places
}

export function formatCurrency(
    amount: number,
    currency: PaymentCurrency = "INR"
): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

export function generatePaymentDescription(
    type: string,
    roomName: string
): string {
    const typeMap: Record<string, string> = {
        rent: "Monthly Rent",
        deposit: "Security Deposit",
        late_fee: "Late Payment Fee",
        utility: "Utility Payment",
        maintenance: "Maintenance Fee",
        other: "Other Payment",
    };

    return `${typeMap[type] || type} - ${roomName}`;
}

// Debug function to test Polar connection
export async function testPolarConnection() {
    // First, log the exact credentials we're using
    const config = {
        accessToken: process.env.POLAR_ACCESS_TOKEN?.substring(0, 20) + "...", // Show first 20 chars
        organizationId: POLAR_CONFIG.organizationId,
        productId: POLAR_CONFIG.productId,
    };

    console.log("Polar Config Debug:", config);

    try {
        const polar = getPolar();

        // Try to list products as a simple test
        const result = await polar.products.list({
            organizationId: POLAR_CONFIG.organizationId,
        });

        // Get the first page of results
        const firstPage = await result.next();

        return {
            success: true,
            message: "Polar connection successful",
            config: config,
            hasProducts:
                firstPage.value.items && firstPage.value.items.length > 0,
            productCount: firstPage.value.items?.length || 0,
            firstProduct: firstPage.value.items[0]?.id || null,
        };
    } catch (error) {
        return {
            success: false,
            message: "Polar connection failed",
            error: error instanceof Error ? error.message : String(error),
            config: config,
        };
    }
}
