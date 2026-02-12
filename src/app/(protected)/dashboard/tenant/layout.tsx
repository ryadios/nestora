import { requireTenant } from "@/lib/auth-utils";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { UserDropdown } from "@/components/dashboard/user-dropdown";

export default async function TenantDashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await requireTenant();

	return (
		<>
			<SidebarNav role="tenant" />
			<SidebarInset>
				<header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 sticky top-0 z-10 bg-background">
					<SidebarTrigger className="-ml-1" />
					<Separator orientation="vertical" className="mr-2 h-4" />
					<div className="flex flex-1 items-center justify-between">
						<h2 className="text-lg font-semibold">Tenant Dashboard</h2>
						<UserDropdown user={session.user} />
					</div>
				</header>
				<div className="flex-1 overflow-y-auto">
					<div className="p-4 md:p-8">
						{children}
					</div>
				</div>
			</SidebarInset>
		</>
	);
}
