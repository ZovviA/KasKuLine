import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { adminOnly } from "@/lib/auth";

// ! Menonaktifkan anggota tanpa menghapus riwayat keuangannya.
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const e = await adminOnly();
  if (e) return e;

  const { id } = await params;

  try {
    await pool.query("UPDATE members SET is_active=false WHERE id=$1", [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Gagal menghapus anggota." },
      { status: 500 }
    );
  }
}
