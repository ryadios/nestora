import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import prisma from "@/lib/db";

export type RevenueData = {
    month: string;
    revenue: number;
    payments: number;
};

export type OccupancyData = {
    month: string;
    occupancyRate: number;
    occupied: number;
    total: number;
};

export type PaymentStatusData = {
    status: string;
    count: number;
    amount: number;
    color: string;
};

export async function getRevenueAnalytics(
    ownerId: string,
    months: number = 6
): Promise<RevenueData[]> {
    const data: RevenueData[] = [];

    for (let i = months - 1; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const start = startOfMonth(date);
        const end = endOfMonth(date);

        // TODO: Implement payment analytics when payments are integrated
        // For now, return mock data
        data.push({
            month: format(date, "MMM yyyy"),
            revenue: 0,
            payments: 0,
        });
    }

    return data;
}

export async function getOccupancyAnalytics(
    ownerId: string,
    months: number = 6
): Promise<OccupancyData[]> {
    const data: OccupancyData[] = [];

    // Get total properties
    const totalProperties = await prisma.room.count({
        where: { ownerId },
    });

    for (let i = months - 1; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const start = startOfMonth(date);
        const end = endOfMonth(date);

        // Count properties occupied during this period
        const occupiedCount = await prisma.rentalAgreement.count({
            where: {
                ownerId,
                status: "active",
                startDate: { lte: end },
                endDate: { gte: start },
            },
        });

        const occupancyRate =
            totalProperties > 0
                ? Math.round((occupiedCount / totalProperties) * 100)
                : 0;

        data.push({
            month: format(date, "MMM yyyy"),
            occupancyRate,
            occupied: occupiedCount,
            total: totalProperties,
        });
    }

    return data;
}

export async function getPropertyPerformance(ownerId: string) {
    const properties = await prisma.room.findMany({
        where: { ownerId },
        include: {
            agreement: true,
        },
    });

    return properties
        .map((property) => ({
            id: property.id,
            name: property.name,
            isOccupied: !!property.agreement,
            totalRevenue: 0, // TODO: Implement when payments are integrated
            monthlyRent: property.rentPerMonth.toNumber(),
        }))
        .sort((a, b) => b.totalRevenue - a.totalRevenue);
}

export async function getPaymentStatusBreakdown(
    ownerId: string
): Promise<PaymentStatusData[]> {
    const payments = await prisma.payment.findMany({
        where: {
            agreement: {
                ownerId,
            },
        },
        select: {
            status: true,
            amount: true,
        },
    });

    const statusCounts = payments.reduce(
        (acc, payment) => {
            const status = payment.status;
            const amount = payment.amount.toNumber();

            if (!acc[status]) {
                acc[status] = { count: 0, amount: 0 };
            }

            acc[status].count += 1;
            acc[status].amount += amount;

            return acc;
        },
        {} as Record<string, { count: number; amount: number }>
    );

    const statusColors: Record<string, string> = {
        pending: "hsl(var(--chart-4))",
        processing: "hsl(var(--chart-2))",
        completed: "hsl(var(--chart-1))",
        failed: "hsl(var(--destructive))",
        cancelled: "hsl(var(--muted))",
        refunded: "hsl(var(--muted-foreground))",
    };

    return Object.entries(statusCounts).map(([status, data]) => ({
        status: status
            .replace("_", " ")
            .replace(/\b\w/g, (l) => l.toUpperCase()),
        count: data.count,
        amount: data.amount,
        color: statusColors[status] || "hsl(var(--muted))",
    }));
}
