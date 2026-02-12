import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireTenant } from "@/lib/auth-utils";
import { getTenantActiveAgreement } from "@/features/tenant/actions/maintenance-actions";
import { MaintenanceForm } from "@/features/tenant/components/maintenance-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function NewMaintenanceRequestPage() {
	const session = await requireTenant();
	const agreement = await getTenantActiveAgreement(session.user.id);

	if (!agreement) {
		return (
			<div className="space-y-6">
				<Button variant="ghost" size="sm" asChild>
					<Link href="/dashboard/tenant/maintenance">
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Maintenance
					</Link>
				</Button>

				<Card>
					<CardContent className="flex flex-col items-center justify-center py-12">
						<h3 className="text-lg font-semibold mb-2">No Active Rental</h3>
						<p className="text-muted-foreground text-center max-w-sm mb-4">
							You need an active rental to submit maintenance requests
						</p>
						<Button asChild>
							<Link href="/dashboard/tenant/listings">Browse Listings</Link>
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="max-w-3xl mx-auto space-y-6">
			<div>
				<Button variant="ghost" size="sm" asChild className="mb-4">
					<Link href="/dashboard/tenant/maintenance">
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Maintenance
					</Link>
				</Button>
				<h1 className="text-3xl font-bold tracking-tight">New Maintenance Request</h1>
				<p className="text-muted-foreground">
					Report an issue with your rental property
				</p>
			</div>

			<MaintenanceForm
				agreementId={agreement.id}
				propertyName={`${agreement.room.name} - ${agreement.room.location}`}
			/>
		</div>
	);
}
