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

        const payments = await prisma.payment.aggregate({
            where: {
                agreement: { ownerId },
                status: "completed",
                paidAt: {
                    gte: start,
                    lte: end,
                },
            },
            _sum: {
                amount: true,
            },
            _count: true,
        });

        data.push({
            month: format(date, "MMM yyyy"),
            revenue: payments._sum.amount?.toNumber() || 0,
            payments: payments._count,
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

export async function getPaymentStatusBreakdown(
    ownerId: string
): Promise<PaymentStatusData[]> {
    const statuses = await prisma.payment.groupBy({
        by: ["status"],
        where: {
            agreement: { ownerId },
        },
        _count: true,
        _sum: {
            amount: true,
        },
    });

    return statuses.map((item) => ({
        status: item.status,
        count: item._count,
        amount: item._sum.amount?.toNumber() || 0,
    }));
}

export async function getPropertyPerformance(ownerId: string) {
    const properties = await prisma.room.findMany({
        where: { ownerId },
        include: {
            agreement: {
                include: {
                    payments: {
                        where: { status: "completed" },
                    },
                },
            },
        },
    });

    return properties
        .map((property) => {
            const totalRevenue =
                property.agreement?.payments.reduce(
                    (sum, payment) => sum + payment.amount.toNumber(),
                    0
                ) || 0;

            return {
                id: property.id,
                name: property.name,
                isOccupied: !!property.agreement,
                totalRevenue,
                monthlyRent: property.rentPerMonth.toNumber(),
            };
        })
        .sort((a, b) => b.totalRevenue - a.totalRevenue);
}
