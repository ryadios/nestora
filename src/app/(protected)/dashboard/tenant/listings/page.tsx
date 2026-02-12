import { requireTenant } from "@/lib/auth-utils";
import { getAvailableListings, type ListingFilters } from "@/features/tenant/services/listing-service";
import { ListingFilters } from "@/features/tenant/components/listing-filters";
import { ListingGrid } from "@/features/tenant/components/listing-grid";

export default async function ListingsPage({
	searchParams,
}: {
	searchParams: { [key: string]: string | string[] | undefined };
}) {
	await requireTenant();

	const filters: ListingFilters = {};

	if (searchParams.location && typeof searchParams.location === "string") {
		filters.location = searchParams.location;
	}

	if (searchParams.minRent && typeof searchParams.minRent === "string") {
		filters.minRent = parseInt(searchParams.minRent);
	}

	if (searchParams.maxRent && typeof searchParams.maxRent === "string") {
		filters.maxRent = parseInt(searchParams.maxRent);
	}

	if (searchParams.roomType && typeof searchParams.roomType === "string") {
		filters.roomType = searchParams.roomType.split(",");
	}

	const listings = await getAvailableListings(filters);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Find Your Home</h1>
				<p className="text-muted-foreground">
					Browse available properties and find the perfect place
				</p>
			</div>

			<ListingFilters />

			<div>
				<p className="text-sm text-muted-foreground mb-4">
					{listings.length} {listings.length === 1 ? "property" : "properties"} found
				</p>
				<ListingGrid listings={listings} />
			</div>
		</div>
	);
}
