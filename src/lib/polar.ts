import { Polar } from "@polar-sh/sdk";

// Initialize Polar SDK
export const polar = new Polar({
	accessToken: process.env.POLAR_ACCESS_TOKEN || "",
});

// Polar configuration
export const POLAR_CONFIG = {
	organizationId: process.env.NEXT_PUBLIC_POLAR_ORGANIZATION_ID || "",
	webhookSecret: process.env.POLAR_WEBHOOK_SECRET || "",
	baseUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
};

// Check if Polar is configured
export function isPolarConfigured(): boolean {
	return !!(
		process.env.POLAR_ACCESS_TOKEN &&
		process.env.NEXT_PUBLIC_POLAR_ORGANIZATION_ID &&
		process.env.POLAR_WEBHOOK_SECRET
	);
}
