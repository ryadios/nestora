import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireOwner } from "@/lib/auth-utils";
import { getProperty } from "@/features/owner/actions/property-actions";
import { PropertyForm } from "@/features/owner/components/property-form";
import { Button } from "@/components/ui/button";

export default async function EditPropertyPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const session = await requireOwner();
	const { id } = await params;
	const property = await getProperty(id);

	if (!property || property.ownerId !== session.user.id) {
		notFound();
	}

	const defaultValues = {
		name: property.name,
		description: property.description ?? "",
		location: property.location,
		rentPerMonth: property.rentPerMonth.toNumber(),
		deposit: property.deposit?.toNumber() ?? 0,
		currency: property.currency,
		roomType: property.roomType,
		images: property.images.map((img) => img.url),
		isAvailable: property.isAvailable,
	};

	return (
		<div className="space-y-6">
			<div>
				<Button variant="ghost" size="sm" asChild className="mb-4">
					<Link href={`/dashboard/owner/properties/${property.id}`}>
						<ArrowLeft className="mr-2 h-4 w-4" />
						Back to Property
					</Link>
				</Button>
				<h1 className="text-3xl font-bold tracking-tight">Edit Property</h1>
				<p className="text-muted-foreground">
					Update the details of {property.name}
				</p>
			</div>

			<PropertyForm propertyId={property.id} defaultValues={defaultValues} />
		</div>
	);
}
