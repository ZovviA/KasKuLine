import { NextResponse } from "next/server";
import { getRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

// * Memberikan role dari cookie HttpOnly yang telah diverifikasi server.
export async function GET() {
  const role = await getRole();
  const response = role
    ? NextResponse.json({ role })
    : NextResponse.json({ role: null }, { status: 401 });
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  return response;
}
