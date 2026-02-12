import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export const requireAuth = async () => {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) redirect("/auth/signup");
    return session;
};

export const requireUnAuth = async () => {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (session) redirect("/");
};

export const requireOwner = async () => {
	const session = await requireAuth();
	if (session.user.role !== "owner") {
		redirect("/");
	}
	return session;
};

export const requireTenant = async () => {
	const session = await requireAuth();
	if (session.user.role !== "tenant") {
		redirect("/");
	}
	return session;
};

export const getSessionWithRole = async (allowedRoles: string[]) => {
	const session = await requireAuth();
	if (!allowedRoles.includes(session.user.role)) {
		redirect("/");
	}
	return session;
};
