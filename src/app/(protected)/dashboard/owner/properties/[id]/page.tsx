import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Edit, MapPin, Home, DollarSign } from "lucide-react";
import { requireOwner } from "@/lib/auth-utils";
import { getProperty } from "@/features/owner/actions/property-actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export default async function PropertyDetailPage({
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

	const formatRoomType = (type: string) => {
		return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<Button variant="ghost" size="sm" asChild className="mb-4">
						<Link href="/dashboard/owner/properties">
							<ArrowLeft className="mr-2 h-4 w-4" />
							Back to Properties
						</Link>
					</Button>
					<h1 className="text-3xl font-bold tracking-tight">{property.name}</h1>
					<p className="text-muted-foreground flex items-center gap-2 mt-1">
						<MapPin className="h-4 w-4" />
						{property.location}
					</p>
				</div>
				<Button asChild>
					<Link href={`/dashboard/owner/properties/${property.id}/edit`}>
						<Edit className="mr-2 h-4 w-4" />
						Edit Property
					</Link>
				</Button>
			</div>

			{property.images.length > 0 && (
				<Carousel className="w-full">
					<CarouselContent>
						{property.images.map((image, index) => (
							<CarouselItem key={image.id}>
								<div className="aspect-video w-full rounded-lg overflow-hidden bg-muted">
									<img
										src={image.url}
										alt={`${property.name} - Image ${index + 1}`}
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

			<div className="grid gap-6 md:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Property Details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Status</span>
							<Badge variant={property.isAvailable ? "default" : "secondary"}>
								{property.isAvailable ? "Available" : "Occupied"}
							</Badge>
						</div>
						<Separator />
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Room Type</span>
							<span className="font-medium">{formatRoomType(property.roomType)}</span>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Pricing</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Monthly Rent</span>
							<span className="text-2xl font-bold">
								₹{property.rentPerMonth.toLocaleString()}
							</span>
						</div>
						<Separator />
						{property.deposit && (
							<div className="flex justify-between items-center">
								<span className="text-sm text-muted-foreground">Security Deposit</span>
								<span className="font-medium">
									₹{property.deposit.toLocaleString()}
								</span>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{property.description && (
				<Card>
					<CardHeader>
						<CardTitle>Description</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-muted-foreground whitespace-pre-wrap">
							{property.description}
						</p>
					</CardContent>
				</Card>
			)}

			{property.agreement && (
				<Card>
					<CardHeader>
						<CardTitle>Current Tenant</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex items-center gap-4">
							<div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
								{property.agreement.tenant.name[0]}
							</div>
							<div>
								<p className="font-medium">{property.agreement.tenant.name}</p>
								<p className="text-sm text-muted-foreground">
									{property.agreement.tenant.email}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
