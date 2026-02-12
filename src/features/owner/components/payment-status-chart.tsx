"use client";

import { Pie, PieChart, Cell, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

type PaymentStatusData = {
	status: string;
	count: number;
	amount: number;
};

type PaymentStatusChartProps = {
	data: PaymentStatusData[];
};

const COLORS = {
	completed: "hsl(var(--chart-1))",
	pending: "hsl(var(--chart-4))",
	processing: "hsl(var(--chart-2))",
	failed: "hsl(var(--destructive))",
};

const formatStatus = (status: string) => {
	return status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
};

export function PaymentStatusChart({ data }: PaymentStatusChartProps) {
	const chartData = data.map((item) => ({
		name: formatStatus(item.status),
		value: item.count,
		amount: item.amount,
		fill: COLORS[item.status as keyof typeof COLORS] || "hsl(var(--muted))",
	}));

	return (
		<Card>
			<CardHeader>
				<CardTitle>Payment Status Breakdown</CardTitle>
				<CardDescription>
					Distribution of payment statuses
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="h-[300px]">
					<ResponsiveContainer width="100%" height="100%">
						<PieChart>
							<Pie
								data={chartData}
								cx="50%"
								cy="50%"
								labelLine={false}
								label={({ name, percent }) =>
									`${name} (${(percent * 100).toFixed(0)}%)`
								}
								outerRadius={80}
								fill="#8884d8"
								dataKey="value"
							>
								{chartData.map((entry, index) => (
									<Cell key={`cell-${index}`} fill={entry.fill} />
								))}
							</Pie>
							<ChartTooltip
								content={({ payload }) => {
									if (!payload || !payload[0]) return null;
									const data = payload[0].payload;
									return (
										<div className="rounded-lg border bg-background p-2 shadow-sm">
											<div className="grid gap-2">
												<div className="flex items-center justify-between gap-2">
													<span className="text-sm text-muted-foreground">
														{data.name}
													</span>
												</div>
												<div className="flex items-center justify-between gap-2">
													<span className="text-sm font-bold">Count:</span>
													<span className="text-sm font-bold">{data.value}</span>
												</div>
												<div className="flex items-center justify-between gap-2">
													<span className="text-sm font-bold">Amount:</span>
													<span className="text-sm font-bold">
														₹{data.amount.toLocaleString()}
													</span>
												</div>
											</div>
										</div>
									);
								}}
							/>
						</PieChart>
					</ResponsiveContainer>
				</div>
			</CardContent>
		</Card>
	);
}
