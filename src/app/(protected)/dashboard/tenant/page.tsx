import Link from "next/link";
import { requireTenant } from "@/lib/auth-utils";
import { Button } from "@/components/ui/button";
import { Search, FileCheck, Building2, Wallet } from "lucide-react";

export default async function TenantDashboardPage() {
	const session = await requireTenant();

	return (
		<div className="space-y-8">
			<div>
				<h1 className="text-3xl font-bold tracking-tight">
					Welcome back, {session.user.name}
				</h1>
				<p className="text-muted-foreground">
					Find your perfect rental home
				</p>
			</div>

			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Button
					variant="outline"
					className="h-32 flex-col gap-2"
					asChild
				>
					<Link href="/dashboard/tenant/listings">
						<Search className="h-8 w-8" />
						<span className="font-semibold">Browse Listings</span>
						<span className="text-xs text-muted-foreground">
							Find available properties
						</span>
					</Link>
				</Button>

				<Button
					variant="outline"
					className="h-32 flex-col gap-2"
					asChild
				>
					<Link href="/dashboard/tenant/applications">
						<FileCheck className="h-8 w-8" />
						<span className="font-semibold">My Applications</span>
						<span className="text-xs text-muted-foreground">
							Track application status
						</span>
					</Link>
				</Button>

				<Button
					variant="outline"
					className="h-32 flex-col gap-2"
					asChild
				>
					<Link href="/dashboard/tenant/rental">
						<Building2 className="h-8 w-8" />
						<span className="font-semibold">My Rental</span>
						<span className="text-xs text-muted-foreground">
							View rental details
						</span>
					</Link>
				</Button>

				<Button
					variant="outline"
					className="h-32 flex-col gap-2"
					asChild
				>
					<Link href="/dashboard/tenant/payments">
						<Wallet className="h-8 w-8" />
						<span className="font-semibold">Payments</span>
						<span className="text-xs text-muted-foreground">
							View payment history
						</span>
					</Link>
				</Button>
			</div>

			<div className="rounded-lg border bg-card p-6">
				<h3 className="text-lg font-semibold mb-4">Getting Started</h3>
				<div className="space-y-3">
					<div className="flex items-start gap-3">
						<div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
							1
						</div>
						<div>
							<p className="font-medium">Browse Available Listings</p>
							<p className="text-sm text-muted-foreground">
								Explore properties that match your preferences
							</p>
						</div>
					</div>
					<div className="flex items-start gap-3">
						<div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
							2
						</div>
						<div>
							<p className="font-medium">Submit an Application</p>
							<p className="text-sm text-muted-foreground">
								Apply for properties you're interested in
							</p>
						</div>
					</div>
					<div className="flex items-start gap-3">
						<div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
							3
						</div>
						<div>
							<p className="font-medium">Get Approved & Move In</p>
							<p className="text-sm text-muted-foreground">
								Complete payment and start your rental journey
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
