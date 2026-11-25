import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export type UserRole = "admin" | "user";

const COOKIE_NAME = "kaskuline_role";

// Membuat tanda tangan sesi agar nilai role tidak bisa dipalsukan melalui cookie biasa
export function signRole(role: UserRole): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET belum diatur di .env.local.");
  }

  return createHmac("sha256", secret).update(role).digest("hex");
}

// Memvalidasi role dan tanda tangan cookie sesi dari server
export function verifyRoleToken(token?: string | null): UserRole | null {
  if (!token) return null;

  const [role, signature, extra] = token.split(".");
  if (extra !== undefined || (role !== "admin" && role !== "user") || !signature) {
    return null;
  }

  const expectedSignature = signRole(role);
  const actualBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (actualBuffer.length !== expectedBuffer.length) {
    return null;
  }

  return timingSafeEqual(actualBuffer, expectedBuffer) ? role : null;
}

// Membaca role pengguna dari cookie HttpOnly yang sudah diverifikasi
export async function getRole(): Promise<UserRole | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  return verifyRoleToken(token);
}

// Membatasi endpoint yang hanya boleh digunakan administrator
export async function adminOnly() {
  const role = await getRole();

  if (role !== "admin") {
    return NextResponse.json(
      { error: "Akses admin diperlukan." },
      { status: 403 }
    );
  }

  return null;
}

// Memastikan pengguna sudah memiliki sesi yang valid
export async function loggedIn() {
  const role = await getRole();

  if (!role) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu." },
      { status: 401 }
    );
  }

  return null;
}