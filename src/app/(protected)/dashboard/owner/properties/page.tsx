import Link from "next/link";
import { Plus } from "lucide-react";
import { requireOwner } from "@/lib/auth-utils";
import { getOwnerProperties } from "@/features/owner/actions/property-actions";
import { PropertyTable } from "@/features/owner/components/property-table";
import { Button } from "@/components/ui/button";

export default async function PropertiesPage() {
	const session = await requireOwner();
	const propertiesRaw = await getOwnerProperties(session.user.id);

	// Convert Decimal to number for client component
	const properties = propertiesRaw.map((property) => ({
		...property,
		rentPerMonth: property.rentPerMonth.toNumber(),
		deposit: property.deposit?.toNumber() ?? null,
		agreement: property.agreement ? {
			...property.agreement,
			monthlyRent: property.agreement.monthlyRent.toNumber(),
			securityDeposit: property.agreement.securityDeposit.toNumber(),
		} : null,
	}));

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Properties</h1>
					<p className="text-muted-foreground">
						Manage all your rental properties
					</p>
				</div>
				<Button asChild>
					<Link href="/dashboard/owner/properties/new">
						<Plus className="mr-2 h-4 w-4" />
						Add Property
					</Link>
				</Button>
			</div>

			<PropertyTable properties={properties} />
		</div>
	);
}
