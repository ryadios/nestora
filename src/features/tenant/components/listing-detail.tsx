import Link from "next/link";
import { MapPin, Home, IndianRupee, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";

type ListingDetailProps = {
	listing: {
		id: string;
		name: string;
		description: string | null;
		location: string;
		roomType: string;
		rentPerMonth: number;
		deposit: number | null;
		images: { id: string; url: string; alt: string | null }[];
		owner: {
			id: string;
			name: string;
			email: string;
			image: string | null;
		};
	};
	canApply?: boolean;
};

export function ListingDetail({ listing, canApply = true }: ListingDetailProps) {
	const formatLabel = (text: string) => {
		return text.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="space-y-6">
			{listing.images.length > 0 && (
				<Carousel className="w-full">
					<CarouselContent>
						{listing.images.map((image) => (
							<CarouselItem key={image.id}>
								<div className="aspect-video w-full rounded-lg overflow-hidden bg-muted">
									<img
										src={image.url}
										alt={image.alt || listing.name}
										className="w-full h-full object-cover"
									/>
								</div>
							</CarouselItem>
						))}
					</CarouselContent>
					<CarouselPrevious />
					<CarouselNext />
				</Carousel>
			)}

			<div className="grid gap-6 md:grid-cols-3">
				<div className="md:col-span-2 space-y-6">
					<Card>
						<CardHeader>
							<div className="flex items-start justify-between">
								<div>
									<CardTitle className="text-2xl">{listing.name}</CardTitle>
									<p className="text-muted-foreground flex items-center gap-2 mt-2">
										<MapPin className="h-4 w-4" />
										{listing.location}
									</p>
								</div>
								<Badge variant="secondary" className="text-sm">
									{formatLabel(listing.roomType)}
								</Badge>
							</div>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="flex items-baseline gap-2">
								<span className="text-3xl font-bold">
									₹{listing.rentPerMonth.toLocaleString()}
								</span>
								<span className="text-muted-foreground">/month</span>
							</div>

							{listing.deposit && (
								<p className="text-sm text-muted-foreground">
									Security Deposit: ₹{listing.deposit.toLocaleString()}
								</p>
							)}
						</CardContent>
					</Card>

					{listing.description && (
						<Card>
							<CardHeader>
								<CardTitle>About this property</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground whitespace-pre-wrap">
									{listing.description}
								</p>
							</CardContent>
						</Card>
					)}
				</div>

				<div className="space-y-6">
					{canApply && (
						<Card>
							<CardHeader>
								<CardTitle>Interested?</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<p className="text-sm text-muted-foreground">
									Submit an application to rent this property
								</p>
								<Button asChild className="w-full">
									<Link href={`/dashboard/tenant/listings/${listing.id}/apply`}>
										Apply Now
									</Link>
								</Button>
							</CardContent>
						</Card>
					)}

					<Card>
						<CardHeader>
							<CardTitle>Property Owner</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex items-center gap-3">
								<Avatar className="h-12 w-12">
									<AvatarImage
										src={listing.owner.image ?? undefined}
										alt={listing.owner.name}
									/>
									<AvatarFallback>
										<User className="h-6 w-6" />
									</AvatarFallback>
								</Avatar>
								<div>
									<p className="font-medium">{listing.owner.name}</p>
									<p className="text-sm text-muted-foreground">
										{listing.owner.email}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
