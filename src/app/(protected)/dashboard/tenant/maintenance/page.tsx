import Link from "next/link";
import { format } from "date-fns";
import { Wrench, Plus } from "lucide-react";
import { requireTenant } from "@/lib/auth-utils";
import { getTenantMaintenanceRequests } from "@/features/tenant/actions/maintenance-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function TenantMaintenancePage() {
	const session = await requireTenant();
	const requests = await getTenantMaintenanceRequests(session.user.id);

	const getStatusVariant = (status: string) => {
		switch (status) {
			case "completed":
				return "default";
			case "in_progress":
				return "secondary";
			default:
				return "outline";
		}
	};

	const getPriorityVariant = (priority: string) => {
		switch (priority) {
			case "urgent":
				return "destructive";
			case "high":
				return "default";
			default:
				return "secondary";
		}
	};

	const formatLabel = (text: string) => {
		return text.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Maintenance Requests</h1>
					<p className="text-muted-foreground">
						Report issues and track maintenance requests
					</p>
				</div>
				<Button asChild>
					<Link href="/dashboard/tenant/maintenance/new">
						<Plus className="mr-2 h-4 w-4" />
						New Request
					</Link>
				</Button>
			</div>

			{requests.length === 0 ? (
				<Card>
					<CardContent className="flex flex-col items-center justify-center py-12">
						<Wrench className="h-12 w-12 text-muted-foreground mb-4" />
						<h3 className="text-lg font-semibold mb-2">No maintenance requests</h3>
						<p className="text-muted-foreground text-center max-w-sm mb-4">
							Report any issues with your rental property here
						</p>
						<Button asChild>
							<Link href="/dashboard/tenant/maintenance/new">
								<Plus className="mr-2 h-4 w-4" />
								Create Request
							</Link>
						</Button>
					</CardContent>
				</Card>
			) : (
				<div className="space-y-4">
					{requests.map((request) => (
						<Card key={request.id}>
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="flex-1">
										<CardTitle className="text-xl">{request.title}</CardTitle>
										<CardDescription className="mt-1">
											{request.agreement.room.name}
										</CardDescription>
									</div>
									<div className="flex gap-2">
										<Badge variant={getPriorityVariant(request.priority)}>
											{formatLabel(request.priority)}
										</Badge>
										<Badge variant={getStatusVariant(request.status)}>
											{formatLabel(request.status)}
										</Badge>
									</div>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								<div>
									<p className="text-sm text-muted-foreground mb-1">Description</p>
									<p className="text-sm">{request.description}</p>
								</div>

								<div className="grid gap-4 md:grid-cols-3">
									<div>
										<p className="text-sm text-muted-foreground">Category</p>
										<p className="font-medium text-sm">
											{formatLabel(request.category)}
										</p>
									</div>
									<div>
										<p className="text-sm text-muted-foreground">Reported</p>
										<p className="font-medium text-sm">
											{format(new Date(request.createdAt), "PPP")}
										</p>
									</div>
									{request.resolvedAt && (
										<div>
											<p className="text-sm text-muted-foreground">Resolved</p>
											<p className="font-medium text-sm">
												{format(new Date(request.resolvedAt), "PPP")}
											</p>
										</div>
									)}
								</div>

								{request.resolutionNotes && (
									<div className="bg-muted/50 rounded-lg p-4">
										<p className="text-sm font-medium mb-1">Resolution Notes</p>
										<p className="text-sm text-muted-foreground">
											{request.resolutionNotes}
										</p>
									</div>
								)}

								{request.images.length > 0 && (
									<div>
										<p className="text-sm text-muted-foreground mb-2">Photos</p>
										<div className="grid grid-cols-3 md:grid-cols-5 gap-2">
											{request.images.map((image, index) => (
												<div
													key={index}
													className="aspect-square rounded-lg overflow-hidden bg-muted"
												>
													<img
														src={image}
														alt={`Issue photo ${index + 1}`}
														className="w-full h-full object-cover"
													/>
												</div>
											))}
										</div>
									</div>
								)}
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
