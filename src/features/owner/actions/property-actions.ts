"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireOwner } from "@/lib/auth-utils";

const propertySchema = z.object({
	name: z.string().min(1, "Name is required"),
	description: z.string().optional(),
	location: z.string().min(1, "Location is required"),
	rentPerMonth: z.number().positive("Rent must be positive"),
	deposit: z.number().optional(),
	currency: z.string().default("INR"),
	roomType: z.enum(["single", "double", "shared", "apartment", "studio"]),
	images: z.array(z.string()),
	isAvailable: z.boolean().default(true),
});

export type PropertyFormData = z.infer<typeof propertySchema>;

export async function createProperty(data: PropertyFormData) {
	const session = await requireOwner();

	const validatedData = propertySchema.parse(data);

	// Separate images from room data
	const { images, ...roomData } = validatedData;

	const property = await prisma.room.create({
		data: {
			...roomData,
			ownerId: session.user.id,
			thumbnailUrl: images[0] ?? null,
			images: {
				create: images.map((url, index) => ({
					url,
					order: index,
				})),
			},
		},
	});

	revalidatePath("/dashboard/owner/properties");
	redirect("/dashboard/owner/properties");
}

export async function updateProperty(id: string, data: PropertyFormData) {
	const session = await requireOwner();

	// Verify ownership
	const existingProperty = await prisma.room.findUnique({
		where: { id },
		select: { ownerId: true },
	});

	if (!existingProperty || existingProperty.ownerId !== session.user.id) {
		throw new Error("Property not found or unauthorized");
	}

	const validatedData = propertySchema.parse(data);

	// Separate images from room data
	const { images, ...roomData } = validatedData;

	// Delete existing images
	await prisma.roomImage.deleteMany({
		where: { roomId: id },
	});

	// Update property with new images
	await prisma.room.update({
		where: { id },
		data: {
			...roomData,
			thumbnailUrl: images[0] ?? null,
			images: {
				create: images.map((url, index) => ({
					url,
					order: index,
				})),
			},
		},
	});

	revalidatePath("/dashboard/owner/properties");
	revalidatePath(`/dashboard/owner/properties/${id}`);
	redirect("/dashboard/owner/properties");
}

export async function deleteProperty(id: string) {
	const session = await requireOwner();

	// Verify ownership
	const existingProperty = await prisma.room.findUnique({
		where: { id },
		select: { ownerId: true },
	});

	if (!existingProperty || existingProperty.ownerId !== session.user.id) {
		throw new Error("Property not found or unauthorized");
	}

	await prisma.room.delete({
		where: { id },
	});

	revalidatePath("/dashboard/owner/properties");
}

export async function getOwnerProperties(ownerId: string) {
	return await prisma.room.findMany({
		where: { ownerId },
		include: {
			images: {
				orderBy: { order: "asc" },
				take: 1,
			},
			agreement: {
				include: {
					tenant: {
						select: {
							id: true,
							name: true,
							email: true,
							image: true,
						},
					},
				},
			},
		},
		orderBy: { createdAt: "desc" },
	});
}

export async function getProperty(id: string) {
	return await prisma.room.findUnique({
		where: { id },
		include: {
			images: {
				orderBy: { order: "asc" },
			},
			owner: {
				select: {
					id: true,
					name: true,
					email: true,
					image: true,
				},
			},
			agreement: {
				include: {
					tenant: {
						select: {
							id: true,
							name: true,
							email: true,
							image: true,
						},
					},
				},
			},
		},
	});
}
