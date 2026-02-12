import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";

export default async function Home() {
	const session = await requireAuth();

	// Redirect to appropriate dashboard based on role
	if (session.user.role === "owner") {
		redirect("/dashboard/owner");
	} else if (session.user.role === "tenant") {
		redirect("/dashboard/tenant");
	}

	return <div>Hello</div>;
}
