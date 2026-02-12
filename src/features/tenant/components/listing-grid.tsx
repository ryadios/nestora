import Link from "next/link";
import { MapPin, Home, IndianRupee } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Listing = {
	id: string;
	name: string;
	location: string;
	roomType: string;
	rentPerMonth: number;
	images: { url: string }[];
	owner: {
		id: string;
		name: string;
		image: string | null;
	};
};

type ListingGridProps = {
	listings: Listing[];
};

export function ListingGrid({ listings }: ListingGridProps) {
	const formatRoomType = (type: string) => {
		return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	if (listings.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-12 px-4 text-center">
				<Home className="h-12 w-12 text-muted-foreground mb-4" />
				<h3 className="text-lg font-semibold mb-2">No listings found</h3>
				<p className="text-muted-foreground max-w-sm">
					Try adjusting your filters or search criteria to find more properties
				</p>
			</div>
		);
	}

	return (
		<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
			{listings.map((listing) => (
				<Card key={listing.id} className="overflow-hidden hover:shadow-lg transition-shadow">
					<Link href={`/dashboard/tenant/listings/${listing.id}`}>
						<div className="aspect-video w-full relative overflow-hidden bg-muted">
							{listing.images[0] ? (
								<img
									src={listing.images[0].url}
									alt={listing.name}
									className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
								/>
							) : (
								<div className="w-full h-full flex items-center justify-center">
									<Home className="h-12 w-12 text-muted-foreground" />
								</div>
							)}
							<Badge className="absolute top-2 right-2">
								{formatRoomType(listing.roomType)}
							</Badge>
						</div>
					</Link>

					<CardContent className="p-4">
						<Link href={`/dashboard/tenant/listings/${listing.id}`}>
							<h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors line-clamp-1">
								{listing.name}
							</h3>
						</Link>

						<div className="flex items-start gap-1.5 text-sm text-muted-foreground mb-3">
							<MapPin className="h-4 w-4 mt-0.5 shrink-0" />
							<span className="line-clamp-1">
								{listing.location}
							</span>
						</div>

						<div className="flex items-baseline gap-1 mb-3">
							<span className="text-2xl font-bold">
								₹{listing.rentPerMonth.toLocaleString()}
							</span>
							<span className="text-sm text-muted-foreground">/month</span>
						</div>

						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Avatar className="h-6 w-6">
								<AvatarImage src={listing.owner.image ?? undefined} />
								<AvatarFallback className="text-xs">
									{listing.owner.name[0]}
								</AvatarFallback>
							</Avatar>
							<span className="truncate">{listing.owner.name}</span>
						</div>
					</CardContent>

					<CardFooter className="p-4 pt-0">
						<Button asChild className="w-full">
							<Link href={`/dashboard/tenant/listings/${listing.id}`}>
								View Details
							</Link>
						</Button>
					</CardFooter>
				</Card>
			))}
		</div>
	);
}
