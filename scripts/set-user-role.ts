import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();

async function setUserRole(email: string, role: "tenant" | "owner" | "admin") {
	try {
		const user = await prisma.user.update({
			where: { email },
			data: { role },
		});

		console.log(`✅ Successfully updated ${user.name} (${user.email}) to role: ${role}`);
	} catch (error) {
		console.error("❌ Error updating user role:", error);
	} finally {
		await prisma.$disconnect();
	}
}

// Get email and role from command line arguments
const email = process.argv[2];
const role = process.argv[3] as "tenant" | "owner" | "admin";

if (!email || !role) {
	console.log("Usage: bun scripts/set-user-role.ts <email> <role>");
	console.log("Example: bun scripts/set-user-role.ts user@example.com owner");
	process.exit(1);
}

if (!["tenant", "owner", "admin"].includes(role)) {
	console.error("❌ Invalid role. Must be: tenant, owner, or admin");
	process.exit(1);
}

setUserRole(email, role);
