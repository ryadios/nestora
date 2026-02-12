"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	Building2,
	FileText,
	Home,
	Users,
	DollarSign,
	Wrench,
	BarChart3,
	Search,
	FileCheck,
	Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavItem = {
	title: string;
	href: string;
	icon: React.ComponentType<{ className?: string }>;
	disabled?: boolean;
};

const ownerNavItems: NavItem[] = [
	{ title: "Dashboard", href: "/dashboard/owner", icon: Home },
	{ title: "Properties", href: "/dashboard/owner/properties", icon: Building2 },
	{ title: "Applications", href: "/dashboard/owner/applications", icon: FileText, disabled: true },
	{ title: "Tenants", href: "/dashboard/owner/tenants", icon: Users },
	{ title: "Payments", href: "/dashboard/owner/payments", icon: DollarSign },
	{ title: "Maintenance", href: "/dashboard/owner/maintenance", icon: Wrench, disabled: true },
	{ title: "Analytics", href: "/dashboard/owner/analytics", icon: BarChart3 },
];

const tenantNavItems: NavItem[] = [
	{ title: "Dashboard", href: "/dashboard/tenant", icon: Home },
	{ title: "Find Listings", href: "/dashboard/tenant/listings", icon: Search },
	{ title: "My Applications", href: "/dashboard/tenant/applications", icon: FileCheck },
	{ title: "My Rental", href: "/dashboard/tenant/rental", icon: Building2 },
	{ title: "Payments", href: "/dashboard/tenant/payments", icon: Wallet },
	{ title: "Maintenance", href: "/dashboard/tenant/maintenance", icon: Wrench, disabled: true },
];

type SidebarNavProps = {
	role: "owner" | "tenant";
};

export function SidebarNav({ role }: SidebarNavProps) {
	const pathname = usePathname();
	const navItems = role === "owner" ? ownerNavItems : tenantNavItems;

	return (
		<Sidebar>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel className="text-lg font-bold px-4 py-3">
						Nestora
					</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{navItems.map((item) => {
								const isActive = pathname === item.href;
								const Icon = item.icon;

								if (item.disabled) {
									return (
										<SidebarMenuItem key={item.href}>
											<SidebarMenuButton
												disabled
												tooltip="Coming Soon"
												className="opacity-50 cursor-not-allowed"
											>
												<Icon className="h-4 w-4" />
												<span>{item.title}</span>
											</SidebarMenuButton>
										</SidebarMenuItem>
									);
								}

								return (
									<SidebarMenuItem key={item.href}>
										<SidebarMenuButton
											asChild
											isActive={isActive}
											tooltip={item.title}
										>
											<Link href={item.href}>
												<Icon className={cn(
													"h-4 w-4",
													isActive && "text-primary"
												)} />
												<span>{item.title}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
