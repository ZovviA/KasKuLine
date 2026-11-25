import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { weekStart } from "@/lib/week";
import { loggedIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

// * Menggabungkan histori status pembayaran siswa dan pengeluaran dalam satu buku kas permanen.
export async function GET(req: Request) {
  const denied = await loggedIn();
  if (denied) return denied;
  const query = new URL(req.url).searchParams.get("q") || "";
  try {
    const currentWeek = weekStart();
    await pool.query(
      `INSERT INTO payments(member_id, week_start, status, amount)
       SELECT id, $1, 'Belum bayar', 0 FROM members WHERE is_active = true
       ON CONFLICT(member_id, week_start) DO NOTHING`,
      [currentWeek]
    );
    const result = await pool.query(
      `SELECT * FROM (
         SELECT p.id::text AS id, p.week_start::date AS entry_date,
                CASE WHEN p.status = 'Lunas' THEN 'Pemasukan' ELSE 'Status pembayaran' END AS entry_type,
                m.name AS title,
                COALESCE(p.description, 'Pembayaran minggu ' || TO_CHAR(p.week_start, 'DD-MM-YYYY')) AS description,
                p.status,
                CASE WHEN p.status = 'Lunas' THEN p.amount ELSE 0 END AS amount,
                'payment' AS source
         FROM payments p JOIN members m ON m.id = p.member_id
         UNION ALL
         SELECT e.id::text AS id, e.spent_at AS entry_date, 'Pengeluaran' AS entry_type,
                e.category AS title, e.description, 'Tercatat' AS status,
                -e.amount AS amount, 'expense' AS source
         FROM expenses e
       ) ledger
       WHERE title ILIKE $1 OR description ILIKE $1 OR entry_type ILIKE $1 OR status ILIKE $1
       ORDER BY entry_date DESC, id DESC`,
      [`%${query}%`]
    );
    return NextResponse.json({ entries: result.rows });
  } catch (error) {
    console.error("LEDGER GET ERROR:", error);
    return NextResponse.json({ error: "Gagal mengambil buku kas." }, { status: 500 });
  }
}
