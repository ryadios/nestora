"use server";

import { addMonths } from "date-fns";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth-utils";
import prisma from "@/lib/db";

export async function getOwnerApplications(ownerId: string) {
    const applications = await prisma.application.findMany({
        where: {
            room: { ownerId },
        },
        include: {
            room: {
                include: {
                    images: {
                        orderBy: { order: "asc" },
                        take: 1,
                    },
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
        orderBy: { createdAt: "desc" },
    });

    // Convert Decimal values to numbers for client component serialization
    return applications.map((app) => ({
        ...app,
        room: {
            ...app.room,
            rentPerMonth: app.room.rentPerMonth.toNumber(),
            deposit: app.room.deposit ? app.room.deposit.toNumber() : null,
        },
    }));
}

export async function getApplication(id: string) {
    const application = await prisma.application.findUnique({
        where: { id },
        include: {
            room: {
                include: {
                    images: {
                        orderBy: { order: "asc" },
                    },
                    owner: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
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
    });

    if (!application) {
        return null;
    }

    // Convert Decimal values to numbers for client component serialization
    return {
        ...application,
        room: {
            ...application.room,
            rentPerMonth: application.room.rentPerMonth.toNumber(),
            deposit: application.room.deposit
                ? application.room.deposit.toNumber()
                : null,
        },
    };
}

const approveSchema = z.object({
    applicationId: z.string(),
    leaseDurationMonths: z.number().int().min(1).default(12),
    ownerNotes: z.string().optional(),
});

export async function approveApplication(data: z.infer<typeof approveSchema>) {
    const session = await requireOwner();

    const application = await prisma.application.findUnique({
        where: { id: data.applicationId },
        include: {
            room: true,
            tenant: true,
        },
    });

    if (!application || application.room.ownerId !== session.user.id) {
        throw new Error("Application not found or unauthorized");
    }

    if (
        application.status !== "pending" &&
        application.status !== "under_review"
    ) {
        throw new Error("Application has already been processed");
    }

    const startDate = application.preferredMoveIn || new Date();
    const endDate = addMonths(startDate, data.leaseDurationMonths);

    // Create rental agreement and payment records in a transaction
    await prisma.$transaction(async (tx) => {
        // Update application status
        await tx.application.update({
            where: { id: data.applicationId },
            data: {
                status: "approved",
                ownerNotes: data.ownerNotes,
                reviewedAt: new Date(),
            },
        });

        // Create rental agreement
        const agreement = await tx.rentalAgreement.create({
            data: {
                roomId: application.roomId,
                tenantId: application.tenantId,
                ownerId: session.user.id,
                applicationId: application.id,
                startDate,
                endDate,
                monthlyRent: application.room.rentPerMonth,
                securityDeposit:
                    application.room.deposit ||
                    application.room.rentPerMonth.mul(2),
                currency: application.room.currency,
                status: "active",
            },
        });

        // Create security deposit payment
        await tx.payment.create({
            data: {
                agreementId: agreement.id,
                type: "deposit",
                amount: agreement.securityDeposit,
                currency: agreement.currency,
                dueDate: startDate,
                description: "Security deposit",
            },
        });

        // Create first month rent payment
        await tx.payment.create({
            data: {
                agreementId: agreement.id,
                type: "rent",
                amount: agreement.monthlyRent,
                currency: agreement.currency,
                dueDate: startDate,
                description: "First month rent",
            },
        });

        // Mark room as unavailable
        await tx.room.update({
            where: { id: application.roomId },
            data: { isAvailable: false },
        });
    });

    revalidatePath("/dashboard/owner/applications");
    revalidatePath(`/dashboard/owner/applications/${data.applicationId}`);
    revalidatePath("/dashboard/owner");
}

const rejectSchema = z.object({
    applicationId: z.string(),
    ownerNotes: z.string().optional(),
});

export async function rejectApplication(data: z.infer<typeof rejectSchema>) {
    const session = await requireOwner();

    const application = await prisma.application.findUnique({
        where: { id: data.applicationId },
        include: {
            room: true,
        },
    });

    if (!application || application.room.ownerId !== session.user.id) {
        throw new Error("Application not found or unauthorized");
    }

    if (
        application.status !== "pending" &&
        application.status !== "under_review"
    ) {
        throw new Error("Application has already been processed");
    }

    await prisma.application.update({
        where: { id: data.applicationId },
        data: {
            status: "rejected",
            ownerNotes: data.ownerNotes,
            reviewedAt: new Date(),
        },
    });

    revalidatePath("/dashboard/owner/applications");
    revalidatePath(`/dashboard/owner/applications/${data.applicationId}`);
}
