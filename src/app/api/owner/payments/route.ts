import { type NextRequest, NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth-utils";
import prisma from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        const session = await requireOwner();
        const ownerId = session.user.id;

        // Get all payments for properties owned by this user
        const payments = await prisma.payment.findMany({
            where: {
                agreement: {
                    ownerId,
                },
            },
            include: {
                agreement: {
                    include: {
                        room: {
                            select: {
                                id: true,
                                name: true,
                                location: true,
                            },
                        },
                        tenant: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
            orderBy: { dueDate: "desc" },
        });

        // Convert Decimal values to numbers for client component serialization
        const serializedPayments = payments.map((payment) => ({
            ...payment,
            amount: payment.amount.toNumber(),
        }));

        return NextResponse.json({ payments: serializedPayments });
    } catch (error) {
        console.error("Error fetching owner payments:", error);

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
