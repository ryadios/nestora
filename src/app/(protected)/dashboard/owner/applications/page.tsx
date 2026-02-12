import { requireOwner } from "@/lib/auth-utils";
import { getOwnerApplications } from "@/features/owner/actions/application-actions";
import { ApplicationCard } from "@/features/owner/components/application-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default async function OwnerApplicationsPage() {
	const session = await requireOwner();
	const applications = await getOwnerApplications(session.user.id);

	const pendingApplications = applications.filter(
		(app) => app.status === "pending" || app.status === "under_review"
	);
	const processedApplications = applications.filter(
		(app) => app.status === "approved" || app.status === "rejected"
	);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Applications</h1>
				<p className="text-muted-foreground">
					Review and manage rental applications
				</p>
			</div>

			<Tabs defaultValue="pending" className="space-y-4">
				<TabsList>
					<TabsTrigger value="pending">
						Pending ({pendingApplications.length})
					</TabsTrigger>
					<TabsTrigger value="processed">
						Processed ({processedApplications.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value="pending" className="space-y-4">
					{pendingApplications.length === 0 ? (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<FileText className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No pending applications</h3>
								<p className="text-muted-foreground text-center max-w-sm">
									New applications will appear here for you to review
								</p>
							</CardContent>
						</Card>
					) : (
						pendingApplications.map((application) => (
							<ApplicationCard key={application.id} application={application} />
						))
					)}
				</TabsContent>

				<TabsContent value="processed" className="space-y-4">
					{processedApplications.length === 0 ? (
						<Card>
							<CardContent className="flex flex-col items-center justify-center py-12">
								<FileText className="h-12 w-12 text-muted-foreground mb-4" />
								<h3 className="text-lg font-semibold mb-2">No processed applications</h3>
								<p className="text-muted-foreground text-center max-w-sm">
									Applications you've approved or rejected will appear here
								</p>
							</CardContent>
						</Card>
					) : (
						processedApplications.map((application) => (
							<ApplicationCard key={application.id} application={application} />
						))
					)}
				</TabsContent>
			</Tabs>
		</div>
	);
}
