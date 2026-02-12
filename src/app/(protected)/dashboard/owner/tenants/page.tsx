import Link from "next/link";
import { format } from "date-fns";
import { Users } from "lucide-react";
import { requireOwner } from "@/lib/auth-utils";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

export default async function TenantsPage() {
	const session = await requireOwner();

	const tenantsRaw = await prisma.rentalAgreement.findMany({
		where: {
			ownerId: session.user.id,
			status: "active",
		},
		include: {
			tenant: {
				select: {
					id: true,
					name: true,
					email: true,
					image: true,
				},
			},
			room: {
				select: {
					id: true,
					name: true,
					location: true,
				},
			},
			payments: {
				where: {
					status: "pending",
				},
				take: 1,
			},
		},
	});

	// Convert Decimal to number for client component
	const tenants = tenantsRaw.map((agreement) => ({
		...agreement,
		monthlyRent: agreement.monthlyRent.toNumber(),
		securityDeposit: agreement.securityDeposit.toNumber(),
	}));

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
				<p className="text-muted-foreground">
					Manage your current tenants and rental agreements
				</p>
			</div>

			{tenants.length === 0 ? (
				<Card>
					<CardContent className="flex flex-col items-center justify-center py-12">
						<Users className="h-12 w-12 text-muted-foreground mb-4" />
						<h3 className="text-lg font-semibold mb-2">No Active Tenants</h3>
						<p className="text-muted-foreground text-center max-w-sm">
							Tenants with active rental agreements will appear here
						</p>
					</CardContent>
				</Card>
			) : (
				<Card>
					<CardHeader>
						<CardTitle>Current Tenants ({tenants.length})</CardTitle>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Tenant</TableHead>
									<TableHead>Property</TableHead>
									<TableHead>Move-in Date</TableHead>
									<TableHead>Rent</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{tenants.map((agreement) => (
									<TableRow key={agreement.id}>
										<TableCell>
											<div className="flex items-center gap-3">
												<Avatar className="h-10 w-10">
													<AvatarImage
														src={agreement.tenant.image ?? undefined}
														alt={agreement.tenant.name}
													/>
													<AvatarFallback>
														{agreement.tenant.name[0]}
													</AvatarFallback>
												</Avatar>
												<div>
													<p className="font-medium">{agreement.tenant.name}</p>
													<p className="text-sm text-muted-foreground">
														{agreement.tenant.email}
													</p>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<p className="font-medium">{agreement.room.name}</p>
												<p className="text-sm text-muted-foreground">
													{agreement.room.location}
												</p>
											</div>
										</TableCell>
										<TableCell>
											{format(new Date(agreement.startDate), "PPP")}
										</TableCell>
										<TableCell>
											₹{agreement.monthlyRent.toLocaleString()}
										</TableCell>
										<TableCell>
											{agreement.payments.length > 0 ? (
												<Badge variant="outline">Payment Pending</Badge>
											) : (
												<Badge variant="default">Up to Date</Badge>
											)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
