import { type NextRequest, NextResponse } from "next/server";
import { getPayment } from "@/features/payments/actions/create-checkout";
import { requireAuth } from "@/lib/auth-utils";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireAuth(); // Ensure user is authenticated
        const { id } = await params;
        const payment = await getPayment(id);

        if (!payment) {
            return NextResponse.json(
                { error: "Payment not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ payment });
    } catch (error) {
        console.error("Error fetching payment:", error);

        if (error instanceof Error && error.message.includes("Unauthorized")) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        return NextResponse.json(
            { error: "Failed to fetch payment" },
            { status: 500 }
        );
    }
}
