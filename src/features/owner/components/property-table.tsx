"use client";

import Link from "next/link";
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { deleteProperty } from "../actions/property-actions";

type Property = {
	id: string;
	name: string;
	location: string;
	roomType: string;
	rentPerMonth: number;
	isAvailable: boolean;
	images: { url: string }[];
	agreement?: {
		tenant: {
			id: string;
			name: string;
			email: string;
			image: string | null;
		};
	} | null;
};

type PropertyTableProps = {
	properties: Property[];
};

export function PropertyTable({ properties }: PropertyTableProps) {
	const handleDelete = async (id: string) => {
		try {
			await deleteProperty(id);
			toast.success("Property deleted successfully");
		} catch (error) {
			const message = error instanceof Error ? error.message : "Failed to delete property";
			toast.error(message);
		}
	};

	const formatRoomType = (type: string) => {
		return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="rounded-md border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Property</TableHead>
						<TableHead>Location</TableHead>
						<TableHead>Type</TableHead>
						<TableHead>Rent/Month</TableHead>
						<TableHead>Status</TableHead>
						<TableHead>Tenant</TableHead>
						<TableHead className="text-right">Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{properties.length === 0 ? (
						<TableRow>
							<TableCell colSpan={7} className="h-24 text-center">
								No properties found. Create your first property to get started.
							</TableCell>
						</TableRow>
					) : (
						properties.map((property) => (
							<TableRow key={property.id}>
								<TableCell>
									<div className="flex items-center gap-3">
										<div className="h-12 w-12 rounded overflow-hidden bg-muted">
											{property.images[0] && (
												<img
													src={property.images[0].url}
													alt={property.name}
													className="h-full w-full object-cover"
												/>
											)}
										</div>
										<div className="font-medium">{property.name}</div>
									</div>
								</TableCell>
								<TableCell>
									{property.location}
								</TableCell>
								<TableCell>{formatRoomType(property.roomType)}</TableCell>
								<TableCell>₹{property.rentPerMonth.toLocaleString()}</TableCell>
								<TableCell>
									<Badge variant={property.isAvailable ? "default" : "secondary"}>
										{property.isAvailable ? "Available" : "Occupied"}
									</Badge>
								</TableCell>
								<TableCell>
									{property.agreement?.tenant ? (
										<div className="flex items-center gap-2">
											<Avatar className="h-8 w-8">
												<AvatarImage
													src={property.agreement.tenant.image ?? undefined}
													alt={property.agreement.tenant.name}
												/>
												<AvatarFallback>
													{property.agreement.tenant.name[0]}
												</AvatarFallback>
											</Avatar>
											<span className="text-sm">
												{property.agreement.tenant.name}
											</span>
										</div>
									) : (
										<span className="text-sm text-muted-foreground">-</span>
									)}
								</TableCell>
								<TableCell className="text-right">
									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button variant="ghost" className="h-8 w-8 p-0">
												<span className="sr-only">Open menu</span>
												<MoreHorizontal className="h-4 w-4" />
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent align="end">
											<DropdownMenuLabel>Actions</DropdownMenuLabel>
											<DropdownMenuItem asChild>
												<Link href={`/dashboard/owner/properties/${property.id}`}>
													<Eye className="mr-2 h-4 w-4" />
													View Details
												</Link>
											</DropdownMenuItem>
											<DropdownMenuItem asChild>
												<Link href={`/dashboard/owner/properties/${property.id}/edit`}>
													<Edit className="mr-2 h-4 w-4" />
													Edit
												</Link>
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											<AlertDialog>
												<AlertDialogTrigger asChild>
													<DropdownMenuItem onSelect={(e) => e.preventDefault()}>
														<Trash2 className="mr-2 h-4 w-4" />
														Delete
													</DropdownMenuItem>
												</AlertDialogTrigger>
												<AlertDialogContent>
													<AlertDialogHeader>
														<AlertDialogTitle>Are you sure?</AlertDialogTitle>
														<AlertDialogDescription>
															This action cannot be undone. This will permanently
															delete the property and all associated data.
														</AlertDialogDescription>
													</AlertDialogHeader>
													<AlertDialogFooter>
														<AlertDialogCancel>Cancel</AlertDialogCancel>
														<AlertDialogAction
															onClick={() => handleDelete(property.id)}
															className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
														>
															Delete
														</AlertDialogAction>
													</AlertDialogFooter>
												</AlertDialogContent>
											</AlertDialog>
										</DropdownMenuContent>
									</DropdownMenu>
								</TableCell>
							</TableRow>
						))
					)}
				</TableBody>
			</Table>
		</div>
	);
}
