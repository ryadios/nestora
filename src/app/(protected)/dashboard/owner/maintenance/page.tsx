import { requireOwner } from "@/lib/auth-utils";
import { getOwnerMaintenanceRequests } from "@/features/owner/actions/maintenance-actions";
import { MaintenanceCard } from "@/features/owner/components/maintenance-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wrench } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default async function OwnerMaintenancePage() {
	const session = await requireOwner();
	const requests = await getOwnerMaintenanceRequests(session.user.id);

	const activeRequests = requests.filter(
		(req) => req.status === "reported" || req.status === "in_progress"
	);
	const completedRequests = requests.filter((req) => req.status === "completed");

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Maintenance Requests</h1>
				<p className="text-muted-foreground">
					Manage maintenance requests from your tenants
				</p>
			</div>

			<Tabs defaultValue="active" className="space-y-4">
				<TabsList>
					<TabsTrigger value="active">
						Active ({activeRequests.length})
					</TabsTrigger>
					<TabsTrigger value="completed">
						Completed ({completedRequests.length})
					</TabsTrigger>
					<TabsTrigger value="all">
						All ({requests.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value="active" className="space-y-4">
					{activeRequests.length === 0 ? (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<Wrench className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No active requests</h3>
								<p className="text-muted-foreground text-center max-w-sm">
									All maintenance requests have been completed
								</p>
							</CardContent>
						</Card>
					) : (
						activeRequests.map((request) => (
							<MaintenanceCard key={request.id} request={request} />
						))
					)}
				</TabsContent>

				<TabsContent value="completed" className="space-y-4">
					{completedRequests.length === 0 ? (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<Wrench className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No completed requests</h3>
								<p className="text-muted-foreground text-center max-w-sm">
									Completed maintenance requests will appear here
								</p>
							</CardContent>
						</Card>
					) : (
						completedRequests.map((request) => (
							<MaintenanceCard key={request.id} request={request} />
						))
					)}
				</TabsContent>

				<TabsContent value="all" className="space-y-4">
					{requests.length === 0 ? (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<Wrench className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No maintenance requests</h3>
								<p className="text-muted-foreground text-center max-w-sm">
									Maintenance requests from tenants will appear here
								</p>
							</CardContent>
						</Card>
					) : (
						requests.map((request) => (
							<MaintenanceCard key={request.id} request={request} />
						))
					)}
				</TabsContent>
			</Tabs>
		</div>
	);
}
