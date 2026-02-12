import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireTenant } from "@/lib/auth-utils";
import { getListingDetail } from "@/features/tenant/services/listing-service";
import { ListingDetail } from "@/features/tenant/components/listing-detail";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/db";

export default async function ListingDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const session = await requireTenant();
	const { id } = await params;
	const listing = await getListingDetail(id);

	if (!listing || !listing.isAvailable) {
		notFound();
	}

	// Check if user has already applied for this property
	const existingApplication = await prisma.application.findFirst({
		where: {
			roomId: id,
			tenantId: session.user.id,
			status: {
				in: ["pending", "under_review", "approved"],
			},
		},
	});

	return (
		<div className="space-y-6">
			<Button variant="ghost" size="sm" asChild>
				<Link href="/dashboard/tenant/listings">
					<ArrowLeft className="mr-2 h-4 w-4" />
					Back to Listings
				</Link>
			</Button>

			{existingApplication && (
				<div className="bg-muted border rounded-lg p-4">
					<p className="text-sm font-medium">
						You have already applied for this property.
					</p>
					<p className="text-sm text-muted-foreground">
						Status: {existingApplication.status.replace("_", " ")}
					</p>
				</div>
			)}

			<ListingDetail listing={listing} canApply={!existingApplication} />
		</div>
	);
}
