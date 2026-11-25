import { NextResponse } from "next/server";

// * Menghapus cookie sesi pengguna dari browser.
export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("kaskuline_role", "", { path: "/", maxAge: 0, httpOnly: true, sameSite: "lax" });
  return response;
}
