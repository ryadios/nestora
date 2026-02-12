import Link from "next/link";
import { requireOwner } from "@/lib/auth-utils";
import { getOwnerStats } from "@/features/owner/services/stats-service";
import { StatsCards } from "@/features/owner/components/stats-cards";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function OwnerDashboardPage() {
	const session = await requireOwner();
	const stats = await getOwnerStats(session.user.id);

	return (
		<div className="space-y-8">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">
						Welcome back, {session.user.name}
					</h1>
					<p className="text-muted-foreground">
						Here's an overview of your properties and tenants
					</p>
				</div>
				<Button asChild>
					<Link href="/dashboard/owner/properties/new">
						<Plus className="mr-2 h-4 w-4" />
						Add Property
					</Link>
				</Button>
			</div>

			<StatsCards stats={stats} />

			<div className="grid gap-4 md:grid-cols-2">
				<div className="rounded-lg border bg-card p-6">
					<h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
					<div className="space-y-2">
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/dashboard/owner/properties/new">
								<Plus className="mr-2 h-4 w-4" />
								Add New Property
							</Link>
						</Button>
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/dashboard/owner/applications">
								View Applications
							</Link>
						</Button>
						<Button variant="outline" className="w-full justify-start" asChild>
							<Link href="/dashboard/owner/tenants">
								Manage Tenants
							</Link>
						</Button>
					</div>
				</div>

				<div className="rounded-lg border bg-card p-6">
					<h3 className="text-lg font-semibold mb-2">Property Status</h3>
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<span className="text-sm text-muted-foreground">Occupancy Rate</span>
							<span className="text-sm font-medium">
								{stats.totalProperties > 0
									? Math.round((stats.occupiedProperties / stats.totalProperties) * 100)
									: 0}%
							</span>
						</div>
						<div className="w-full bg-secondary rounded-full h-2">
							<div
								className="bg-primary h-2 rounded-full transition-all"
								style={{
									width: `${stats.totalProperties > 0
											? (stats.occupiedProperties / stats.totalProperties) * 100
											: 0
										}%`,
								}}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4 pt-2">
							<div>
								<p className="text-xs text-muted-foreground">Occupied</p>
								<p className="text-2xl font-bold">{stats.occupiedProperties}</p>
							</div>
							<div>
								<p className="text-xs text-muted-foreground">Vacant</p>
								<p className="text-2xl font-bold">{stats.vacantProperties}</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
