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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { FileUpload } from "@/components/common/file-upload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { createMaintenanceRequest, type MaintenanceFormData } from "../actions/maintenance-actions";

const maintenanceFormSchema = z.object({
	agreementId: z.string(),
	title: z.string().min(1, "Title is required"),
	description: z.string().min(10, "Please provide more details"),
	category: z.string().min(1, "Category is required"),
	priority: z.enum(["low", "medium", "high", "urgent"]),
	images: z.array(z.string()).default([]),
});

const categories = [
	"Plumbing",
	"Electrical",
	"Appliance",
	"HVAC",
	"Structural",
	"Pest Control",
	"Security",
	"Other",
];

type MaintenanceFormProps = {
	agreementId: string;
	propertyName: string;
};

export function MaintenanceForm({ agreementId, propertyName }: MaintenanceFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false);

	const form = useForm<MaintenanceFormData>({
		resolver: zodResolver(maintenanceFormSchema),
		defaultValues: {
			agreementId,
			title: "",
			description: "",
			category: "",
			priority: "medium",
			images: [],
		},
	});

	async function onSubmit(data: MaintenanceFormData) {
		setIsSubmitting(true);

		try {
			await createMaintenanceRequest(data);
			toast.success("Maintenance request submitted successfully");
		} catch (error) {
			const message = error instanceof Error ? error.message : "An error occurred";
			toast.error(message);
			setIsSubmitting(false);
		}
	}

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
				<Card>
					<CardHeader>
						<CardTitle>Property Information</CardTitle>
					</CardHeader>
					<CardContent>
						<p className="text-sm text-muted-foreground">
							Request for: <span className="font-medium text-foreground">{propertyName}</span>
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Issue Details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<FormField
							control={form.control}
							name="title"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Issue Title *</FormLabel>
									<FormControl>
										<Input placeholder="e.g., Leaking faucet in kitchen" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="category"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Category *</FormLabel>
									<Select onValueChange={field.onChange} defaultValue={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select a category" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{categories.map((category) => (
												<SelectItem key={category} value={category.toLowerCase().replace(" ", "_")}>
													{category}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="priority"
							render={({ field }) => (
								<FormItem className="space-y-3">
									<FormLabel>Priority *</FormLabel>
									<FormControl>
										<RadioGroup
											onValueChange={field.onChange}
											defaultValue={field.value}
											className="grid grid-cols-2 md:grid-cols-4 gap-4"
										>
											<div>
												<RadioGroupItem value="low" id="low" className="peer sr-only" />
												<Label
													htmlFor="low"
													className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
												>
													<span className="text-sm font-medium">Low</span>
													<span className="text-xs text-muted-foreground">Can wait</span>
												</Label>
											</div>
											<div>
												<RadioGroupItem value="medium" id="medium" className="peer sr-only" />
												<Label
													htmlFor="medium"
													className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
												>
													<span className="text-sm font-medium">Medium</span>
													<span className="text-xs text-muted-foreground">Few days</span>
												</Label>
											</div>
											<div>
												<RadioGroupItem value="high" id="high" className="peer sr-only" />
												<Label
													htmlFor="high"
													className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
												>
													<span className="text-sm font-medium">High</span>
													<span className="text-xs text-muted-foreground">ASAP</span>
												</Label>
											</div>
											<div>
												<RadioGroupItem value="urgent" id="urgent" className="peer sr-only" />
												<Label
													htmlFor="urgent"
													className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
												>
													<span className="text-sm font-medium">Urgent</span>
													<span className="text-xs text-muted-foreground">Emergency</span>
												</Label>
											</div>
										</RadioGroup>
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
									<FormLabel>Description *</FormLabel>
									<FormControl>
										<Textarea
											placeholder="Please describe the issue in detail..."
											className="min-h-[120px]"
											{...field}
										/>
									</FormControl>
									<FormDescription>
										Provide as much detail as possible to help resolve the issue quickly
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Photos (Optional)</CardTitle>
					</CardHeader>
					<CardContent>
						<FormField
							control={form.control}
							name="images"
							render={({ field }) => (
								<FormItem>
									<FormControl>
										<FileUpload
											value={field.value}
											onChange={field.onChange}
											maxFiles={5}
										/>
									</FormControl>
									<FormDescription>
										Upload photos to help us understand the issue better (max 5 images)
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				<div className="flex justify-end gap-4">
					<Button type="button" variant="outline" disabled={isSubmitting}>
						Cancel
					</Button>
					<Button type="submit" disabled={isSubmitting} size="lg">
						{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
						Submit Request
					</Button>
				</div>
			</form>
		</Form>
	);
}
