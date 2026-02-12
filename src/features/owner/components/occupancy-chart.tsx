"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

type OccupancyData = {
	month: string;
	occupancyRate: number;
	occupied: number;
	total: number;
};

type OccupancyChartProps = {
	data: OccupancyData[];
};

const chartConfig = {
	occupancyRate: {
		label: "Occupancy Rate",
		color: "hsl(var(--chart-2))",
	},
} satisfies ChartConfig;

export function OccupancyChart({ data }: OccupancyChartProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Occupancy Rate Trends</CardTitle>
				<CardDescription>
					Percentage of properties occupied over time
				</CardDescription>
			</CardHeader>
			<CardContent>
				<ChartContainer config={chartConfig}>
					<AreaChart data={data}>
						<defs>
							<linearGradient id="fillOccupancy" x1="0" y1="0" x2="0" y2="1">
								<stop
									offset="5%"
									stopColor="var(--color-occupancyRate)"
									stopOpacity={0.8}
								/>
								<stop
									offset="95%"
									stopColor="var(--color-occupancyRate)"
									stopOpacity={0.1}
								/>
							</linearGradient>
						</defs>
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
							tickFormatter={(value) => `${value}%`}
							domain={[0, 100]}
						/>
						<ChartTooltip
							content={<ChartTooltipContent />}
							formatter={(value, name, props) => [
								`${value}%`,
								"Occupancy",
							]}
						/>
						<Area
							dataKey="occupancyRate"
							type="monotone"
							fill="url(#fillOccupancy)"
							fillOpacity={0.4}
							stroke="var(--color-occupancyRate)"
							strokeWidth={2}
						/>
					</AreaChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
}
