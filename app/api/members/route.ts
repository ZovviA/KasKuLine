import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { adminOnly } from "@/lib/auth";

// * Mengambil daftar anggota aktif beserta pencarian opsional.
export async function GET(req: Request) {
  const e = await adminOnly();
  if (e) return e;

  const q = new URL(req.url).searchParams.get("q") || "";

  try {
    const r = await pool.query(
      "SELECT * FROM members WHERE is_active=true AND name ILIKE $1 ORDER BY name",
      [`%${q}%`]
    );
    return NextResponse.json({ members: r.rows });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Gagal mengambil anggota." },
      { status: 500 }
    );
  }
}

// ! Menambahkan anggota kelas baru.
export async function POST(req: Request) {
  const e = await adminOnly();
  if (e) return e;

  const { name, student_number } = await req.json();
  if (!name?.trim())
    return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });

  try {
    const r = await pool.query(
      "INSERT INTO members(name,student_number) VALUES($1,$2) RETURNING *",
      [name.trim(), student_number || null]
    );
    return NextResponse.json({ member: r.rows[0] });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Gagal menambahkan anggota." },
      { status: 500 }
    );
  }
}
