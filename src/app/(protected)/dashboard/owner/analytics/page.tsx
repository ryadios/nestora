import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OccupancyChart } from "@/features/owner/components/occupancy-chart";
import { PaymentStatusChart } from "@/features/owner/components/payment-status-chart";
import { RevenueChart } from "@/features/owner/components/revenue-chart";
import {
    getOccupancyAnalytics,
    getPaymentStatusBreakdown,
    getPropertyPerformance,
    getRevenueAnalytics,
} from "@/features/owner/services/analytics-service";
import { requireOwner } from "@/lib/auth-utils";

export default async function AnalyticsPage() {
    const session = await requireOwner();

    const [
        revenueData,
        occupancyData,
        paymentStatusData,
        propertyPerformanceRaw,
    ] = await Promise.all([
        getRevenueAnalytics(session.user.id),
        getOccupancyAnalytics(session.user.id),
        getPaymentStatusBreakdown(session.user.id),
        getPropertyPerformance(session.user.id),
    ]);

    // Convert Decimal to number for client component
    const propertyPerformance = propertyPerformanceRaw.map((property) => ({
        ...property,
        monthlyRent: property.monthlyRent,
        totalRevenue: property.totalRevenue,
    }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">
                    Revenue insights and property performance metrics
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <RevenueChart data={revenueData} />
                <OccupancyChart data={occupancyData} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <PaymentStatusChart data={paymentStatusData} />

                <Card>
                    <CardHeader>
                        <CardTitle>Property Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {propertyPerformance.slice(0, 5).map((property) => (
                                <div
                                    key={property.id}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">
                                            {property.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            ₹
                                            {property.monthlyRent.toLocaleString()}
                                            /month
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge
                                            variant={
                                                property.isOccupied
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {property.isOccupied
                                                ? "Occupied"
                                                : "Vacant"}
                                        </Badge>
                                        <p className="font-bold">
                                            ₹
                                            {property.totalRevenue.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                            {propertyPerformance.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    No property data available
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
