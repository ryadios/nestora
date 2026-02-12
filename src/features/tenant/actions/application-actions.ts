"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireTenant } from "@/lib/auth-utils";

const applicationSchema = z.object({
	roomId: z.string(),
	message: z.string().optional(),
	preferredMoveIn: z.date().optional(),
});

export type ApplicationFormData = z.infer<typeof applicationSchema>;

export async function submitApplication(data: ApplicationFormData) {
	const session = await requireTenant();

	const validatedData = applicationSchema.parse(data);

	// Check if room is available
	const room = await prisma.room.findUnique({
		where: { id: validatedData.roomId },
		select: { isAvailable: true },
	});

	if (!room || !room.isAvailable) {
		throw new Error("Property is not available");
	}

	// Check if user already has a pending application for this property
	const existingApplication = await prisma.application.findFirst({
		where: {
			roomId: validatedData.roomId,
			tenantId: session.user.id,
			status: {
				in: ["pending", "under_review", "approved"],
			},
		},
	});

	if (existingApplication) {
		throw new Error("You have already applied for this property");
	}

	await prisma.application.create({
		data: {
			...validatedData,
			tenantId: session.user.id,
		},
	});

	revalidatePath("/dashboard/tenant/applications");
	redirect("/dashboard/tenant/applications");
}

export async function getTenantApplications(tenantId: string) {
	return await prisma.application.findMany({
		where: { tenantId },
		include: {
			room: {
				include: {
					images: {
						orderBy: { order: "asc" },
						take: 1,
					},
					owner: {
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
