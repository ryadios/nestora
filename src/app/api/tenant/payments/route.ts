import { type NextRequest, NextResponse } from "next/server";
import { getTenantPayments } from "@/features/payments/actions/create-checkout";
import { requireTenant } from "@/lib/auth-utils";

export async function GET(req: NextRequest) {
    try {
        const session = await requireTenant();
        const payments = await getTenantPayments(session.user.id);

        return NextResponse.json({ payments });
    } catch (error) {
        console.error("Error fetching tenant payments:", error);

        if (error instanceof Error && error.message.includes("Unauthorized")) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        return NextResponse.json(
            { error: "Failed to fetch payments" },
            { status: 500 }
        );
    }
}
