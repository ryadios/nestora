"use client";

import { Building2, User } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type RoleSelectorProps = {
	value: "tenant" | "owner";
	onChange: (value: "tenant" | "owner") => void;
};

export function RoleSelector({ value, onChange }: RoleSelectorProps) {
	return (
		<div className="space-y-3">
			<Label>I want to</Label>
			<RadioGroup value={value} onValueChange={onChange} className="grid grid-cols-2 gap-4">
				<div>
					<RadioGroupItem
						value="tenant"
						id="tenant"
						className="peer sr-only"
					/>
					<Label
						htmlFor="tenant"
						className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
					>
						<User className="mb-3 h-6 w-6" />
						<span className="text-sm font-medium">Find a Home</span>
						<span className="text-xs text-muted-foreground">As a Tenant</span>
					</Label>
				</div>
				<div>
					<RadioGroupItem
						value="owner"
						id="owner"
						className="peer sr-only"
					/>
					<Label
						htmlFor="owner"
						className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
					>
						<Building2 className="mb-3 h-6 w-6" />
						<span className="text-sm font-medium">List Property</span>
						<span className="text-xs text-muted-foreground">As an Owner</span>
					</Label>
				</div>
			</RadioGroup>
		</div>
	);
}
