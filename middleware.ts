import { NextRequest, NextResponse } from "next/server";

type UserRole = "admin" | "user";

const COOKIE_NAME = "kaskuline_role";
const ADMIN_PAGES = ["/dashboard", "/payments", "/members", "/settings"];

// Memeriksa tanda tangan cookie di lapisan routing sebelum halaman dibuka
async function readRole(token?: string): Promise<UserRole | null> {
  if (!token) return null;

  const [role, signature, extra] = token.split(".");
  const secret = process.env.SESSION_SECRET;

  if (
    !secret ||
    extra !== undefined ||
    !signature ||
    (role !== "admin" && role !== "user")
  ) {
    return null;
  }

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const signedBuffer = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(role)
    );
    const expectedSignature = Array.from(new Uint8Array(signedBuffer), (byte) =>
      byte.toString(16).padStart(2, "0")
    ).join("");

    if (expectedSignature.length !== signature.length) {
      return null;
    }

    let mismatch = 0;
    for (let i = 0; i < expectedSignature.length; i++) {
      mismatch |= expectedSignature.charCodeAt(i) ^ signature.charCodeAt(i);
    }

    return mismatch === 0 ? role : null;
  } catch {
    return null;
  }
}

// Menghalangi pengguna biasa membuka halaman yang khusus untuk admin
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const role = await readRole(token);

  if (pathname === "/") {
    if (role === "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (role === "user") {
      return NextResponse.redirect(new URL("/students", request.url));
    }
    return NextResponse.next();
  }

  if (!role) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const isAdminPage = ADMIN_PAGES.some(
    (page) => pathname === page || pathname.startsWith(`${page}/`)
  );

  if (isAdminPage && role !== "admin") {
    return NextResponse.redirect(
      new URL("/students?access=denied", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};