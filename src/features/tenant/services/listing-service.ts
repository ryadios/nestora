import prisma from "@/lib/db";

export type ListingFilters = {
    city?: string;
    minRent?: number;
    maxRent?: number;
    roomType?: string[];
    furnishing?: string[];
    amenities?: string[];
};

export async function getAvailableListings(filters?: ListingFilters) {
    const where: any = {
        isAvailable: true,
    };

    if (filters) {
        if (filters.city) {
            where.city = {
                contains: filters.city,
                mode: "insensitive",
            };
        }

        if (filters.minRent !== undefined || filters.maxRent !== undefined) {
            where.rentPerMonth = {};
            if (filters.minRent !== undefined) {
                where.rentPerMonth.gte = filters.minRent;
            }
            if (filters.maxRent !== undefined) {
                where.rentPerMonth.lte = filters.maxRent;
            }
        }

        if (filters.roomType && filters.roomType.length > 0) {
            where.roomType = {
                in: filters.roomType,
            };
        }

        if (filters.furnishing && filters.furnishing.length > 0) {
            where.furnishing = {
                in: filters.furnishing,
            };
        }

        if (filters.amenities && filters.amenities.length > 0) {
            where.amenities = {
                hasEvery: filters.amenities,
            };
        }
    }

    const listings = await prisma.room.findMany({
        where,
        include: {
            images: {
                orderBy: { order: "asc" },
                take: 1,
            },
            owner: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    // Convert Decimal to number for client component
    return listings.map((listing) => ({
        ...listing,
        rentPerMonth: listing.rentPerMonth.toNumber(),
        deposit: listing.deposit ? listing.deposit.toNumber() : null,
    }));
}

export async function getListingDetail(id: string) {
    const listing = await prisma.room.findUnique({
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
        },
    });

    if (!listing) {
        return null;
    }

    // Convert Decimal to number for client component
    return {
        ...listing,
        rentPerMonth: listing.rentPerMonth.toNumber(),
        deposit: listing.deposit ? listing.deposit.toNumber() : null,
    };
}
