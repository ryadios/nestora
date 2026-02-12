import { requireOwner } from "@/lib/auth-utils";
import { PropertyForm } from "@/features/owner/components/property-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function NewPropertyPage() {
	await requireOwner();

	return (
		<div className="space-y-6">
			<div>
				<Button variant="ghost" size="sm" asChild className="mb-4">
					<Link href="/dashboard/owner/properties">
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Properties
					</Link>
				</Button>
				<h1 className="text-3xl font-bold tracking-tight">Add New Property</h1>
				<p className="text-muted-foreground">
					Fill in the details to list a new property
				</p>
			</div>

			<PropertyForm />
		</div>
	);
}
