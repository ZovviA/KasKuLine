import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { adminOnly } from "@/lib/auth";

// * Membaca nama kelas dan iuran mingguan dari konfigurasi.
export async function GET() {
    const e = await adminOnly();
    if (e) return e;

    try {
        const r = await pool.query("SELECT * FROM settings LIMIT 1");
        return NextResponse.json({
            settings: r.rows[0] || { class_name: "XI RPL B", weekly_due: 0 },
        });
    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { error: "Gagal membaca pengaturan." },
            { status: 500 }
        );
    }
}

// ! Memperbarui pengaturan dasar kelas.
export async function PUT(req: Request) {
    const e = await adminOnly();
    if (e) return e;

    const { class_name, weekly_due } = await req.json();

    if (
        !class_name ||
        !Number.isFinite(Number(weekly_due)) ||
        Number(weekly_due) < 0
    ) {
        return NextResponse.json(
            { error: "Pengaturan tidak valid." },
            { status: 400 }
        );
    }

    try {
        const r = await pool.query(
            "UPDATE settings SET class_name=$1,weekly_due=$2 RETURNING *",
            [class_name, weekly_due]
        );
        return NextResponse.json({ settings: r.rows[0] });
    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { error: "Gagal menyimpan pengaturan." },
            { status: 500 }
        );
    }
}