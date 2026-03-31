"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireTenant } from "@/lib/auth-utils";
import prisma from "@/lib/db";

const maintenanceSchema = z.object({
    agreementId: z.string(),
    title: z.string().min(1, "Title is required"),
    description: z.string().min(10, "Please provide more details"),
    category: z.string().min(1, "Category is required"),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    images: z.array(z.string()).default([]),
});

export type MaintenanceFormData = z.infer<typeof maintenanceSchema>;

export async function createMaintenanceRequest(data: MaintenanceFormData) {
    const session = await requireTenant();

    const validatedData = maintenanceSchema.parse(data);

    // Verify agreement belongs to tenant
    const agreement = await prisma.rentalAgreement.findUnique({
        where: { id: validatedData.agreementId },
        select: { tenantId: true },
    });

    if (!agreement || agreement.tenantId !== session.user.id) {
        throw new Error("Unauthorized");
    }

    await prisma.maintenanceRequest.create({
        data: {
            ...validatedData,
            reportedBy: session.user.id,
        },
    });

    revalidatePath("/dashboard/tenant/maintenance");
    redirect("/dashboard/tenant/maintenance");
}

export async function getTenantMaintenanceRequests(tenantId: string) {
    return await prisma.maintenanceRequest.findMany({
        where: {
            reportedBy: tenantId,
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
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });
}

export async function getTenantActiveAgreement(tenantId: string) {
    return await prisma.rentalAgreement.findFirst({
        where: {
            tenantId,
            status: "active",
        },
        select: {
            id: true,
            room: {
                select: {
                    id: true,
                    name: true,
                    location: true,
                },
            },
        },
    });
}
