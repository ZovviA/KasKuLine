import { NextResponse } from "next/server";
import { signRole, type UserRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

// ! Memvalidasi password sesuai role dan membuat cookie sesi bertanda tangan.
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const role = body?.role as UserRole;
    const password = body?.password;
    if (role !== "admin" && role !== "user") {
      return NextResponse.json({ error: "Jenis pengguna tidak valid." }, { status: 400 });
    }
    const expected = role === "admin" ? process.env.ADMIN_PASSWORD : process.env.USER_PASSWORD;
    if (!expected || typeof password !== "string" || password !== expected) {
      return NextResponse.json({ error: "Password tidak sesuai." }, { status: 401 });
    }
    const response = NextResponse.json({ role });
    response.headers.set("Cache-Control", "no-store");
    response.cookies.set("kaskuline_role", `${role}.${signRole(role)}`, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json({ error: "Permintaan login tidak valid." }, { status: 400 });
  }
}
