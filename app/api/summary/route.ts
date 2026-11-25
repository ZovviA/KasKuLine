import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { weekStart, weekEnd } from "@/lib/week";
import { loggedIn } from "@/lib/auth";

export const dynamic = "force-dynamic";

// * Menyajikan statistik mingguan dan total keuangan sepanjang pencatatan untuk kedua role.
export async function GET() {
  const denied = await loggedIn();
  if (denied) return denied;
  try {
    const week = weekStart();
    const result = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM members WHERE is_active = true)::int AS members,
        (SELECT COUNT(*) FROM payments WHERE week_start = $1 AND status = 'Lunas')::int AS paid,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'Lunas') AS total_income,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses) AS total_expenses,
        (SELECT weekly_due FROM settings ORDER BY id LIMIT 1) AS weekly_due`,
      [week]
    );
    const row = result.rows[0];
    const income = Number(row.total_income || 0);
    const expenses = Number(row.total_expenses || 0);
    return NextResponse.json({
      week,
      last_payment_date: weekEnd(),
      members: row.members,
      paid: row.paid,
      weekly_due: row.weekly_due || 0,
      total_income: income,
      total_expenses: expenses,
      total_balance: income - expenses,
    });
  } catch (error) {
    console.error("SUMMARY GET ERROR:", error);
    return NextResponse.json({ error: "Gagal mengambil ringkasan keuangan." }, { status: 500 });
  }
}
