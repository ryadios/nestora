import prisma from "@/lib/db";

export type OwnerStats = {
	totalProperties: number;
	occupiedProperties: number;
	vacantProperties: number;
	totalRevenue: number;
	pendingApplications: number;
	activeTenants: number;
};

export async function getOwnerStats(ownerId: string): Promise<OwnerStats> {
	const [
		totalProperties,
		occupiedProperties,
		pendingApplications,
		activeTenants,
		revenueData,
	] = await Promise.all([
		// Total properties owned
		prisma.room.count({
			where: { ownerId },
		}),

		// Occupied properties (those with active rental agreements)
		prisma.room.count({
			where: {
				ownerId,
				isAvailable: false,
			},
		}),

		// Pending applications
		prisma.application.count({
			where: {
				room: { ownerId },
				status: "pending",
			},
		}),

		// Active tenants (active rental agreements)
		prisma.rentalAgreement.count({
			where: {
				ownerId,
				status: "active",
			},
		}),

		// Total revenue from completed payments
		prisma.payment.aggregate({
			where: {
				agreement: { ownerId },
				status: "completed",
			},
			_sum: {
				amount: true,
			},
		}),
	]);

	const vacantProperties = totalProperties - occupiedProperties;
	const totalRevenue = revenueData._sum.amount?.toNumber() ?? 0;

	return {
		totalProperties,
		occupiedProperties,
		vacantProperties,
		totalRevenue,
		pendingApplications,
		activeTenants,
	};
}
