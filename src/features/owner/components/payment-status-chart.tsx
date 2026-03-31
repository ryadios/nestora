"use client";

import {
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from "recharts";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import type { PaymentStatusData } from "@/features/owner/services/analytics-service";

type PaymentStatusChartProps = {
    data: PaymentStatusData[];
};

const chartConfig = {
    count: {
        label: "Count",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig;

export function PaymentStatusChart({ data }: PaymentStatusChartProps) {
    const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);
    const totalCount = data.reduce((sum, item) => sum + item.count, 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Payment Status Breakdown</CardTitle>
                <CardDescription>
                    Overview of payment status across all properties
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold">{totalCount}</p>
                            <p className="text-sm text-muted-foreground">
                                Total Payments
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">
                                ₹{totalAmount.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total Amount
                            </p>
                        </div>
                    </div>

                    <ChartContainer config={chartConfig} className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="count"
                                    nameKey="status"
                                >
                                    {data.map((entry) => (
                                        <Cell
                                            key={`${entry.status}-${entry.count}-${entry.amount}`}
                                            fill={entry.color}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    content={<ChartTooltipContent />}
                                    formatter={(
                                        value: number,
                                        name: string,
                                        props: any
                                    ) => [
                                        `${value} payments (₹${props.payload.amount.toLocaleString()})`,
                                        name,
                                    ]}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartContainer>

                    <div className="grid grid-cols-2 gap-2">
                        {data.map((item, index) => (
                            <div
                                key={`${item.status}-${index}`}
                                className="flex items-center justify-between p-2 rounded border"
                            >
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="text-sm font-medium">
                                        {item.status}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold">
                                        {item.count}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        ₹{item.amount.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
