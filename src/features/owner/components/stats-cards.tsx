import { Building2, Home, FileText, Users, DollarSign, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OwnerStats } from "../services/stats-service";

type StatsCardsProps = {
	stats: OwnerStats;
};

export function StatsCards({ stats }: StatsCardsProps) {
	const statItems = [
		{
			title: "Total Properties",
			value: stats.totalProperties,
			icon: Building2,
			description: "Properties listed",
		},
		{
			title: "Occupied",
			value: stats.occupiedProperties,
			icon: Home,
			description: "Currently rented",
		},
		{
			title: "Vacant",
			value: stats.vacantProperties,
			icon: Building2,
			description: "Available to rent",
		},
		{
			title: "Total Revenue",
			value: `₹${stats.totalRevenue.toLocaleString()}`,
			icon: DollarSign,
			description: "All-time earnings",
		},
		{
			title: "Pending Applications",
			value: stats.pendingApplications,
			icon: FileText,
			description: "Awaiting review",
		},
		{
			title: "Active Tenants",
			value: stats.activeTenants,
			icon: Users,
			description: "Current tenants",
		},
	];

	return (
		<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
			{statItems.map((item) => {
				const Icon = item.icon;
				return (
					<Card key={item.title}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								{item.title}
							</CardTitle>
							<Icon className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{item.value}</div>
							<p className="text-xs text-muted-foreground">
								{item.description}
							</p>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
}
