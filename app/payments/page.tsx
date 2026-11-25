"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Download, Check, CalendarDays } from "lucide-react";
import * as XLSX from "xlsx";

type PaymentItem = {
    member_id: number;
    name: string;
    student_number: string | null;
    status: string;
    description: string | null;
};

type PaymentEditorProps = {
    row: PaymentItem;
    busy: boolean;
    onSave: (id: number, status: string, description: string | null) => void;
};

export default function Payments() {
    const [rows, setRows] = useState<PaymentItem[]>([]);
    const [query, setQuery] = useState("");
    const [isBusy, setIsBusy] = useState(false);
    const [message, setMessage] = useState("");

    // Memuat data pembayaran untuk minggu berjalan
    async function loadPayments() {
        const res = await fetch("/api/payments");
        const data = await res.json();

        if (res.ok) {
            setRows(data.payments || []);
        } else {
            setMessage(data.error || "Gagal memuat data.");
        }
    }

    useEffect(() => {
        loadPayments();
    }, []);

    const filteredRows = useMemo(
        () =>
            rows.filter(
                (item) =>
                    item.name.toLowerCase().includes(query.toLowerCase()) ||
                    (item.student_number || "").includes(query)
            ),
        [rows, query]
    );

    // Menyimpan status pembayaran beserta deskripsi opsional
    async function handleSavePayment(
        id: number,
        status: string,
        description: string | null
    ) {
        setIsBusy(true);
        setMessage("");

        const res = await fetch("/api/payments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ member_id: id, status, description }),
        });
        const data = await res.json().catch(() => ({}));

        setIsBusy(false);
        setMessage(
            res.ok ? "Perubahan pembayaran tersimpan." : data.error || "Gagal menyimpan."
        );

        if (res.ok) {
            loadPayments();
        }
    }

    // Mengekspor tabel pembayaran minggu ini ke Excel
    function handleExportExcel() {
        const exportData = rows.map((item) => ({
            Nama: item.name,
            NIS: item.student_number || "-",
            Status: item.status,
            Deskripsi: item.description || "-",
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Pembayaran");
        XLSX.writeFile(workbook, "KasKuLine-Pembayaran-Minggu-Ini.xlsx");
    }

    return (
        <>
            <div className="topbar">
                <div>
                    <div className="eyebrow">KEUANGAN KELAS</div>
                    <h1 className="page-title">Pembayaran</h1>
                    <div className="page-subtitle">
                        Pilih status siswa. Tidak perlu memasukkan nominal.
                    </div>
                </div>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleExportExcel}
                >
                    <Download size={15} /> Ekspor Excel
                </button>
            </div>

            <div className="notice">
                <CalendarDays
                    size={15}
                    style={{ verticalAlign: "middle", marginRight: 6 }}
                />
                Periode aktif berganti otomatis setiap hari Senin. Status minggu
                sebelumnya tidak dihapus.
            </div>

            {message && <div className="notice">{message}</div>}

            <section className="card">
                <div className="toolbar">
                    <div style={{ position: "relative", flex: 1 }}>
                        <Search
                            size={15}
                            style={{
                                position: "absolute",
                                left: 12,
                                top: 12,
                                color: "var(--muted)",
                            }}
                        />
                        <input
                            className="input"
                            style={{ paddingLeft: 36 }}
                            placeholder="Cari nama atau NIS..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <span className="small muted">{filteredRows.length} siswa</span>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Nama siswa</th>
                                <th>Status minggu ini</th>
                                <th>Deskripsi</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRows.map((item) => {
                                const badgeClass =
                                    item.status === "Lunas"
                                        ? "pill-green"
                                        : item.status === "Tidak jadi"
                                            ? "pill-red"
                                            : "pill-gray";

                                return (
                                    <tr key={item.member_id}>
                                        <td>
                                            <b>{item.name}</b>
                                            <div className="small muted">
                                                {item.student_number || "Tanpa NIS"}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`pill ${badgeClass}`}>{item.status}</span>
                                        </td>
                                        <td>{item.description || <span className="muted">—</span>}</td>
                                        <td>
                                            <PaymentEditor
                                                row={item}
                                                busy={isBusy}
                                                onSave={handleSavePayment}
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {!filteredRows.length && (
                        <div className="empty">Belum ada anggota yang cocok.</div>
                    )}
                </div>
            </section>
        </>
    );
}

function PaymentEditor({ row, busy, onSave }: PaymentEditorProps) {
    const [status, setStatus] = useState(row.status);
    const [description, setDescription] = useState(row.description || "");

    return (
        <div
            style={{
                display: "flex",
                gap: 6,
                alignItems: "center",
                minWidth: 280,
            }}
        >
            <select
                className="select"
                style={{ maxWidth: 125 }}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
            >
                <option value="Belum bayar" disabled>
                    Pilih status
                </option>
                <option>Lunas</option>
                <option>Tidak jadi</option>
            </select>

            <input
                className="input"
                style={{ minWidth: 90 }}
                placeholder="Deskripsi"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />

            <button
                type="button"
                className="btn btn-primary"
                disabled={busy}
                title="Simpan"
                onClick={() => onSave(row.member_id, status, description || null)}
            >
                <Check size={14} />
            </button>
        </div>
    );
}