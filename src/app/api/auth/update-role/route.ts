import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
	const session = await auth.api.getSession({
		headers: request.headers,
	});

	if (!session) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	const body = await request.json();
	const { role } = body;

	if (!role || !["tenant", "owner"].includes(role)) {
		return NextResponse.json({ error: "Invalid role" }, { status: 400 });
	}

	// Update user role in database
	await prisma.user.update({
		where: { id: session.user.id },
		data: { role },
	});

	return NextResponse.json({ success: true });
}
