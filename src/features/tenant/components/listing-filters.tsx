"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";

const roomTypes = [
	{ id: "single", label: "Single Room" },
	{ id: "double", label: "Double Room" },
	{ id: "shared", label: "Shared Room" },
	{ id: "apartment", label: "Apartment" },
	{ id: "studio", label: "Studio" },
];

const furnishingOptions = [
	{ id: "furnished", label: "Furnished" },
	{ id: "semi_furnished", label: "Semi-Furnished" },
	{ id: "unfurnished", label: "Unfurnished" },
];

const amenitiesOptions = [
	{ id: "wifi", label: "WiFi" },
	{ id: "ac", label: "AC" },
	{ id: "parking", label: "Parking" },
	{ id: "kitchen", label: "Kitchen" },
	{ id: "gym", label: "Gym" },
	{ id: "security", label: "Security" },
];

export function ListingFilters() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const [city, setCity] = useState(searchParams.get("city") || "");
	const [rentRange, setRentRange] = useState([
		parseInt(searchParams.get("minRent") || "0"),
		parseInt(searchParams.get("maxRent") || "50000"),
	]);
	const [selectedRoomTypes, setSelectedRoomTypes] = useState<string[]>(
		searchParams.get("roomType")?.split(",").filter(Boolean) || []
	);
	const [selectedFurnishing, setSelectedFurnishing] = useState<string[]>(
		searchParams.get("furnishing")?.split(",").filter(Boolean) || []
	);
	const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
		searchParams.get("amenities")?.split(",").filter(Boolean) || []
	);

	const applyFilters = () => {
		const params = new URLSearchParams();

		if (city) params.set("city", city);
		if (rentRange[0] > 0) params.set("minRent", rentRange[0].toString());
		if (rentRange[1] < 50000) params.set("maxRent", rentRange[1].toString());
		if (selectedRoomTypes.length > 0) params.set("roomType", selectedRoomTypes.join(","));
		if (selectedFurnishing.length > 0) params.set("furnishing", selectedFurnishing.join(","));
		if (selectedAmenities.length > 0) params.set("amenities", selectedAmenities.join(","));

		router.push(`/dashboard/tenant/listings?${params.toString()}`);
	};

	const clearFilters = () => {
		setCity("");
		setRentRange([0, 50000]);
		setSelectedRoomTypes([]);
		setSelectedFurnishing([]);
		setSelectedAmenities([]);
		router.push("/dashboard/tenant/listings");
	};

	const activeFiltersCount =
		(city ? 1 : 0) +
		(rentRange[0] > 0 || rentRange[1] < 50000 ? 1 : 0) +
		selectedRoomTypes.length +
		selectedFurnishing.length +
		selectedAmenities.length;

	return (
		<div className="flex items-center gap-2">
			<div className="flex-1">
				<div className="relative">
					<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder="Search by city..."
						value={city}
						onChange={(e) => setCity(e.target.value)}
						onKeyDown={(e) => e.key === "Enter" && applyFilters()}
						className="pl-9"
					/>
				</div>
			</div>

			<Sheet>
				<SheetTrigger asChild>
					<Button variant="outline" className="relative">
						<SlidersHorizontal className="mr-2 h-4 w-4" />
						Filters
						{activeFiltersCount > 0 && (
							<Badge
								variant="destructive"
								className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center"
							>
								{activeFiltersCount}
							</Badge>
						)}
					</Button>
				</SheetTrigger>
				<SheetContent className="overflow-y-auto">
					<SheetHeader>
						<SheetTitle>Filter Listings</SheetTitle>
						<SheetDescription>
							Refine your search to find the perfect property
						</SheetDescription>
					</SheetHeader>

					<div className="space-y-6 py-6">
						<div className="space-y-3">
							<Label>Price Range</Label>
							<div className="pt-2 pb-4">
								<Slider
									value={rentRange}
									onValueChange={setRentRange}
									max={50000}
									step={1000}
									className="w-full"
								/>
							</div>
							<div className="flex items-center justify-between text-sm text-muted-foreground">
								<span>₹{rentRange[0].toLocaleString()}</span>
								<span>₹{rentRange[1].toLocaleString()}</span>
							</div>
						</div>

						<div className="space-y-3">
							<Label>Room Type</Label>
							<div className="space-y-2">
								{roomTypes.map((type) => (
									<div key={type.id} className="flex items-center space-x-2">
										<Checkbox
											id={type.id}
											checked={selectedRoomTypes.includes(type.id)}
											onCheckedChange={(checked) => {
												if (checked) {
													setSelectedRoomTypes([...selectedRoomTypes, type.id]);
												} else {
													setSelectedRoomTypes(
														selectedRoomTypes.filter((t) => t !== type.id)
													);
												}
											}}
										/>
										<Label htmlFor={type.id} className="font-normal cursor-pointer">
											{type.label}
										</Label>
									</div>
								))}
							</div>
						</div>

						<div className="space-y-3">
							<Label>Furnishing</Label>
							<div className="space-y-2">
								{furnishingOptions.map((option) => (
									<div key={option.id} className="flex items-center space-x-2">
										<Checkbox
											id={option.id}
											checked={selectedFurnishing.includes(option.id)}
											onCheckedChange={(checked) => {
												if (checked) {
													setSelectedFurnishing([...selectedFurnishing, option.id]);
												} else {
													setSelectedFurnishing(
														selectedFurnishing.filter((f) => f !== option.id)
													);
												}
											}}
										/>
										<Label htmlFor={option.id} className="font-normal cursor-pointer">
											{option.label}
										</Label>
									</div>
								))}
							</div>
						</div>

						<div className="space-y-3">
							<Label>Amenities</Label>
							<div className="space-y-2">
								{amenitiesOptions.map((amenity) => (
									<div key={amenity.id} className="flex items-center space-x-2">
										<Checkbox
											id={amenity.id}
											checked={selectedAmenities.includes(amenity.id)}
											onCheckedChange={(checked) => {
												if (checked) {
													setSelectedAmenities([...selectedAmenities, amenity.id]);
												} else {
													setSelectedAmenities(
														selectedAmenities.filter((a) => a !== amenity.id)
													);
												}
											}}
										/>
										<Label htmlFor={amenity.id} className="font-normal cursor-pointer">
											{amenity.label}
										</Label>
									</div>
								))}
							</div>
						</div>
					</div>

					<div className="flex gap-2 pt-4 border-t">
						<Button variant="outline" onClick={clearFilters} className="flex-1">
							<X className="mr-2 h-4 w-4" />
							Clear
						</Button>
						<Button onClick={applyFilters} className="flex-1">
							Apply Filters
						</Button>
					</div>
				</SheetContent>
			</Sheet>
		</div>
	);
}
