import { NextRequest, NextResponse } from "next/server";

// * Memeriksa tanda tangan cookie di lapisan routing sebelum halaman dibuka.
async function readRole(token?: string): Promise<"admin" | "user" | null> {
  if (!token) return null;
  const [role, signature, extra] = token.split(".");
  const secret = process.env.SESSION_SECRET;
  if (!secret || extra !== undefined || !signature || (role !== "admin" && role !== "user")) return null;
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signed = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(role)));
    const expected = Array.from(signed, (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (expected.length !== signature.length) return null;
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    return mismatch === 0 ? role : null;
  } catch {
    return null;
  }
}

// ! Menghalangi pengguna biasa membuka halaman yang khusus untuk admin.
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const role = await readRole(request.cookies.get("kaskuline_role")?.value);
  const adminPages = ["/dashboard", "/payments", "/members", "/settings"];

  if (pathname === "/") {
    if (role === "admin") return NextResponse.redirect(new URL("/dashboard", request.url));
    if (role === "user") return NextResponse.redirect(new URL("/students", request.url));
    return NextResponse.next();
  }

  if (!role) return NextResponse.redirect(new URL("/", request.url));
  if (adminPages.some((page) => pathname === page || pathname.startsWith(`${page}/`)) && role !== "admin") {
    return NextResponse.redirect(new URL("/students?access=denied", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
