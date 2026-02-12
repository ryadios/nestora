"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

type RevenueData = {
	month: string;
	revenue: number;
	payments: number;
};

type RevenueChartProps = {
	data: RevenueData[];
};

const chartConfig = {
	revenue: {
		label: "Revenue",
		color: "hsl(var(--chart-1))",
	},
} satisfies ChartConfig;

export function RevenueChart({ data }: RevenueChartProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Revenue Over Time</CardTitle>
				<CardDescription>
					Monthly revenue from completed payments
				</CardDescription>
			</CardHeader>
			<CardContent>
				<ChartContainer config={chartConfig}>
					<BarChart data={data}>
						<CartesianGrid strokeDasharray="3 3" vertical={false} />
						<XAxis
							dataKey="month"
							tickLine={false}
							tickMargin={10}
							axisLine={false}
						/>
						<YAxis
							tickLine={false}
							tickMargin={10}
							axisLine={false}
							tickFormatter={(value) => `₹${value}`}
						/>
						<ChartTooltip
							content={<ChartTooltipContent />}
							formatter={(value) => [`₹${value}`, "Revenue"]}
						/>
						<Bar
							dataKey="revenue"
							fill="var(--color-revenue)"
							radius={[8, 8, 0, 0]}
						/>
					</BarChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
}
