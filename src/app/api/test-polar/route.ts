import { type NextRequest, NextResponse } from "next/server";
import { testPolarConnection } from "@/lib/polar";

export async function GET(request: NextRequest) {
    const result = await testPolarConnection();

    return NextResponse.json(result);
}
