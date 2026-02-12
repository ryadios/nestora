"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type MapPickerProps = {
	latitude: number;
	longitude: number;
	onChange: (lat: number, lng: number) => void;
};

export function MapPicker({ latitude, longitude, onChange }: MapPickerProps) {
	const mapContainer = useRef<HTMLDivElement>(null);
	const map = useRef<maplibregl.Map | null>(null);
	const marker = useRef<maplibregl.Marker | null>(null);
	const [searchQuery, setSearchQuery] = useState("");

	useEffect(() => {
		if (!mapContainer.current) return;
		if (map.current) return;

		map.current = new maplibregl.Map({
			container: mapContainer.current,
			style: "https://demotiles.maplibre.org/style.json",
			center: [longitude, latitude],
			zoom: 13,
		});

		// Add marker
		marker.current = new maplibregl.Marker({ draggable: true })
			.setLngLat([longitude, latitude])
			.addTo(map.current);

		// Update coordinates when marker is dragged
		marker.current.on("dragend", () => {
			const lngLat = marker.current!.getLngLat();
			onChange(lngLat.lat, lngLat.lng);
		});

		// Add click handler to move marker
		map.current.on("click", (e) => {
			marker.current!.setLngLat(e.lngLat);
			onChange(e.lngLat.lat, e.lngLat.lng);
		});

		// Add navigation controls
		map.current.addControl(new maplibregl.NavigationControl(), "top-right");

		return () => {
			map.current?.remove();
			map.current = null;
		};
	}, []);

	// Update marker position when props change
	useEffect(() => {
		if (marker.current) {
			marker.current.setLngLat([longitude, latitude]);
			map.current?.setCenter([longitude, latitude]);
		}
	}, [latitude, longitude]);

	const handleSearch = async () => {
		if (!searchQuery.trim()) return;

		try {
			// Using Nominatim for geocoding (free, no API key needed)
			const response = await fetch(
				`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
					searchQuery
				)}`
			);
			const data = await response.json();

			if (data && data.length > 0) {
				const { lat, lon } = data[0];
				const newLat = parseFloat(lat);
				const newLng = parseFloat(lon);

				onChange(newLat, newLng);
				map.current?.flyTo({
					center: [newLng, newLat],
					zoom: 15,
				});
			}
		} catch (error) {
			console.error("Geocoding error:", error);
		}
	};

	return (
		<div className="space-y-4">
			<div>
				<Label htmlFor="map-search">Search Location</Label>
				<div className="flex gap-2 mt-1.5">
					<Input
						id="map-search"
						type="text"
						placeholder="Enter address or place name"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault();
								handleSearch();
							}
						}}
					/>
					<Button type="button" onClick={handleSearch} variant="secondary">
						Search
					</Button>
				</div>
				<p className="text-xs text-muted-foreground mt-1">
					Click on the map or drag the marker to set location
				</p>
			</div>

			<div
				ref={mapContainer}
				className="w-full h-[400px] rounded-lg overflow-hidden border"
			/>

			<div className="grid grid-cols-2 gap-4 text-sm">
				<div>
					<Label className="text-xs text-muted-foreground">Latitude</Label>
					<p className="font-mono">{latitude.toFixed(6)}</p>
				</div>
				<div>
					<Label className="text-xs text-muted-foreground">Longitude</Label>
					<p className="font-mono">{longitude.toFixed(6)}</p>
				</div>
			</div>
		</div>
	);
}
