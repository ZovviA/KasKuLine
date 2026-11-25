import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { adminOnly, loggedIn } from "@/lib/auth";

// * Mengambil riwayat pengeluaran untuk admin maupun pengguna biasa.
export async function GET(req: Request) {
  const denied = await loggedIn();
  if (denied) return denied;
  const query = new URL(req.url).searchParams.get("q") || "";
  try {
    const result = await pool.query(
      `SELECT * FROM expenses
       WHERE category ILIKE $1 OR description ILIKE $1
       ORDER BY spent_at DESC, id DESC`,
      [`%${query}%`]
    );
    return NextResponse.json({ expenses: result.rows });
  } catch (error) {
    console.error("EXPENSES GET ERROR:", error);
    return NextResponse.json({ error: "Gagal mengambil pengeluaran." }, { status: 500 });
  }
}

// ! Menambahkan pengeluaran hanya untuk admin; endpoint hapus tidak disediakan agar arsip tidak terhapus.
export async function POST(req: Request) {
  const denied = await adminOnly();
  if (denied) return denied;
  try {
    const body = await req.json();
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const amount = Number(body.amount);
    if (!category || !description || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Lengkapi kategori, deskripsi, dan nominal yang valid." }, { status: 400 });
    }
    const result = await pool.query(
      `INSERT INTO expenses(category, description, amount, spent_at)
       VALUES($1, $2, $3, COALESCE($4::date, CURRENT_DATE)) RETURNING *`,
      [category, description, amount, body.spent_at || null]
    );
    return NextResponse.json({ expense: result.rows[0] });
  } catch (error) {
    console.error("EXPENSES POST ERROR:", error);
    return NextResponse.json({ error: "Gagal menyimpan pengeluaran." }, { status: 500 });
  }
}
