import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { weekStart } from "@/lib/week";
import { adminOnly, loggedIn } from "@/lib/auth";

// * Memuat pembayaran minggu aktif dan membuat status default agar histori "Belum bayar" ikut tercatat.
export async function GET() {
  const denied = await loggedIn();
  if (denied) return denied;
  const week = weekStart();
  try {
    await pool.query(
      `INSERT INTO payments(member_id, week_start, status, amount)
       SELECT id, $1, 'Belum bayar', 0 FROM members WHERE is_active = true
       ON CONFLICT(member_id, week_start) DO NOTHING`,
      [week]
    );
    const result = await pool.query(
      `SELECT m.id AS member_id, m.name, m.student_number, p.id, p.week_start,
              p.status, p.description, p.amount, p.updated_at
       FROM members m
       LEFT JOIN payments p ON p.member_id = m.id AND p.week_start = $1
       WHERE m.is_active = true ORDER BY m.name`,
      [week]
    );
    return NextResponse.json({ payments: result.rows, week });
  } catch (error) {
    console.error("PAYMENTS GET ERROR:", error);
    return NextResponse.json({ error: "Gagal mengambil pembayaran." }, { status: 500 });
  }
}

// ! Menyimpan status mingguan. Status Lunas menjadi pemasukan permanen sebesar iuran saat itu.
export async function POST(req: Request) {
  const denied = await adminOnly();
  if (denied) return denied;
  try {
    const body = await req.json();
    const memberId = Number(body.member_id);
    const status = body.status;
    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (!Number.isInteger(memberId) || memberId <= 0 || !["Lunas", "Tidak jadi"].includes(status)) {
      return NextResponse.json({ error: "Data pembayaran tidak valid." }, { status: 400 });
    }
    const week = weekStart();
    const existing = await pool.query(
      "SELECT status FROM payments WHERE member_id = $1 AND week_start = $2",
      [memberId, week]
    );
    // ! Catatan pemasukan yang sudah tercatat tidak boleh diubah menjadi status non-pemasukan.
    if (existing.rows[0]?.status === "Lunas" && status !== "Lunas") {
      return NextResponse.json(
        { error: "Pembayaran yang sudah Lunas tidak dapat dibatalkan agar riwayat pemasukan tetap utuh." },
        { status: 409 }
      );
    }
    const dueResult = await pool.query("SELECT weekly_due FROM settings ORDER BY id LIMIT 1");
    const amount = status === "Lunas" ? Number(dueResult.rows[0]?.weekly_due || 0) : 0;
    const result = await pool.query(
      `INSERT INTO payments(member_id, week_start, status, description, amount)
       VALUES($1, $2, $3, $4, $5)
       ON CONFLICT(member_id, week_start) DO UPDATE SET
         status = EXCLUDED.status,
         description = EXCLUDED.description,
         amount = CASE WHEN payments.status = 'Lunas' THEN payments.amount ELSE EXCLUDED.amount END,
         updated_at = NOW()
       RETURNING *`,
      [memberId, week, status, description || null, amount]
    );
    return NextResponse.json({ payment: result.rows[0], message: "Status pembayaran tersimpan." });
  } catch (error) {
    console.error("PAYMENTS POST ERROR:", error);
    return NextResponse.json({ error: "Gagal menyimpan pembayaran." }, { status: 500 });
  }
}
