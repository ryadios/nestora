"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth-utils";
import prisma from "@/lib/db";

export async function getOwnerMaintenanceRequests(ownerId: string) {
    return await prisma.maintenanceRequest.findMany({
        where: {
            agreement: {
                ownerId,
            },
        },
        include: {
            agreement: {
                include: {
                    room: {
                        select: {
                            id: true,
                            name: true,
                            location: true,
                        },
                    },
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
            reporter: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });
}

const updateSchema = z.object({
    requestId: z.string(),
    status: z.enum(["reported", "in_progress", "completed"]),
    resolutionNotes: z.string().optional(),
});

export async function updateMaintenanceRequest(
    data: z.infer<typeof updateSchema>
) {
    const session = await requireOwner();

    const request = await prisma.maintenanceRequest.findUnique({
        where: { id: data.requestId },
        include: {
            agreement: {
                select: { ownerId: true },
            },
        },
    });

    if (!request || request.agreement.ownerId !== session.user.id) {
        throw new Error("Unauthorized");
    }

    await prisma.maintenanceRequest.update({
        where: { id: data.requestId },
        data: {
            status: data.status,
            resolutionNotes: data.resolutionNotes,
            resolvedAt: data.status === "completed" ? new Date() : null,
        },
    });

    revalidatePath("/dashboard/owner/maintenance");
}
