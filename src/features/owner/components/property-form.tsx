"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { FileUpload } from "@/components/common/file-upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { createProperty, updateProperty, type PropertyFormData } from "../actions/property-actions";

// Simplified schema - only store essentials
const propertyFormSchema = z.object({
	name: z.string().min(1, "Name is required"),
	description: z.string().optional(),
	location: z.string().min(1, "Location is required"), // Simple string like "Bhopal, MP"
	rentPerMonth: z.coerce.number().positive("Rent must be positive"),
	deposit: z.coerce.number().optional(),
	currency: z.string().default("INR"),
	roomType: z.enum(["single", "double", "shared", "apartment", "studio"]),
	images: z.array(z.string()).min(1, "Please upload at least one property image"),
	isAvailable: z.boolean().default(true),
});

type PropertyFormProps = {
	propertyId?: string;
	defaultValues?: Partial<PropertyFormData>;
};

export function PropertyForm({ propertyId, defaultValues }: PropertyFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false);

	const form = useForm<PropertyFormData>({
		resolver: zodResolver(propertyFormSchema),
		defaultValues: defaultValues || {
			name: "",
			description: "",
			location: "Bhopal, Madhya Pradesh",
			rentPerMonth: 10000,
			deposit: 20000,
			currency: "INR",
			roomType: "single",
			images: [
				"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
				"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
			],
			isAvailable: true,
		},
	});

	async function onSubmit(data: PropertyFormData) {
		console.log("Form submitted with data:", data);
		setIsSubmitting(true);

		try {
			if (propertyId) {
				await updateProperty(propertyId, data);
				toast.success("Property updated successfully");
			} else {
				await createProperty(data);
				toast.success("Property created successfully");
			}
		} catch (error) {
			console.error("Property creation error:", error);
			const message = error instanceof Error ? error.message : "An error occurred";
			toast.error(message);
			setIsSubmitting(false);
		}
	}

	// Show validation errors
	const onError = (errors: any) => {
		console.log("Form validation errors:", errors);
		const firstError = Object.values(errors)[0] as any;
		if (firstError?.message) {
			toast.error(firstError.message);
		} else {
			toast.error("Please fill in all required fields");
		}
	};

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-8 pb-20">
				{/* Info banner */}
				<div className="bg-muted/50 border rounded-lg p-4 flex items-center gap-3">
					<div className="text-sm text-muted-foreground">
						Fill in all required fields marked with * and scroll down to submit
					</div>
				</div>

				{/* Show form errors */}
				{Object.keys(form.formState.errors).length > 0 && (
					<div className="bg-destructive/10 border border-destructive/50 rounded-lg p-4">
						<p className="text-sm font-medium text-destructive mb-2">
							Please fix the following errors:
						</p>
						<ul className="list-disc list-inside text-sm text-destructive/80 space-y-1">
							{Object.entries(form.formState.errors).map(([key, error]: any) => (
								<li key={key}>
									{key}: {error.message}
								</li>
							))}
						</ul>
					</div>
				)}

				<Card>
					<CardHeader>
						<CardTitle>Basic Information</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Property Name *</FormLabel>
									<FormControl>
										<Input placeholder="2BHK Apartment in Downtown" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Description</FormLabel>
									<FormControl>
										<Textarea
											placeholder="Describe your property..."
											className="min-h-[100px]"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Location</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<FormField
							control={form.control}
							name="location"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Location *</FormLabel>
									<FormControl>
										<Input placeholder="Bhopal, Madhya Pradesh" {...field} />
									</FormControl>
									<FormDescription>
										Enter city and state (e.g., "Bhopal, MP" or "Mumbai, Maharashtra")
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Pricing</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-4 md:grid-cols-2">
							<FormField
								control={form.control}
								name="rentPerMonth"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Monthly Rent *</FormLabel>
										<FormControl>
											<Input
												type="number"
												placeholder="10000"
												{...field}
											/>
										</FormControl>
										<FormDescription>In INR</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="deposit"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Security Deposit</FormLabel>
										<FormControl>
											<Input
												type="number"
												placeholder="20000"
												{...field}
											/>
										</FormControl>
										<FormDescription>In INR</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Property Details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<FormField
							control={form.control}
							name="roomType"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Room Type *</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select room type" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="single">Single Room</SelectItem>
											<SelectItem value="double">Double Room</SelectItem>
											<SelectItem value="shared">Shared Room</SelectItem>
											<SelectItem value="apartment">Apartment</SelectItem>
											<SelectItem value="studio">Studio</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Images</CardTitle>
					</CardHeader>
					<CardContent>
						<FormField
							control={form.control}
							name="images"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Property Images *</FormLabel>
									<FormControl>
										<FileUpload
											value={field.value}
											onChange={field.onChange}
											maxFiles={10}
										/>
									</FormControl>
									<FormDescription>
										Upload up to 10 images. First image will be the thumbnail.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				{/* Sticky action buttons - always visible at bottom */}
				<div className="sticky bottom-0 z-10 flex justify-end gap-4 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4 -mx-4 shadow-lg">
					<Button type="button" variant="outline" disabled={isSubmitting}>
						Cancel
					</Button>
					<Button type="submit" disabled={isSubmitting} size="lg">
						{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
						{propertyId ? "Update Property" : "Create Property"}
					</Button>
				</div>
			</form>
		</Form>
	);
}
