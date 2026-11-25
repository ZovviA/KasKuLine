"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CheckCircle2,
  Wallet,
  Receipt,
  Landmark,
  Download,
  CalendarDays,
} from "lucide-react";
import * as XLSX from "xlsx";

type SummaryData = {
  members: number;
  paid: number;
  total_income: string;
  total_expenses: string;
  total_balance: string;
  week: string;
  last_payment_date: string;
};

type PaymentItem = {
  member_id: number;
  name: string;
  student_number: string | null;
  status: string;
  description: string | null;
};

const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

export default function Students() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [rows, setRows] = useState<PaymentItem[]>([]);
  const [error, setError] = useState("");

  // Memuat ringkasan keuangan kelas dan daftar status pembayaran periode berjalan
  useEffect(() => {
    Promise.all([
      fetch("/api/summary", { cache: "no-store" }).then((res) => res.json()),
      fetch("/api/payments", { cache: "no-store" }).then((res) => res.json()),
    ])
      .then(([summaryRes, paymentsRes]) => {
        if (summaryRes.error || paymentsRes.error) {
          setError(summaryRes.error || paymentsRes.error);
        } else {
          setSummary(summaryRes);
          setRows(paymentsRes.payments || []);
        }
      })
      .catch(() => setError("Gagal memuat informasi kelas."));
  }, []);

  const paidRows = rows.filter((item) => item.status === "Lunas");

  const stats = [
    {
      label: "Anggota aktif",
      value: summary?.members ?? "—",
      icon: Users,
    },
    {
      label: "Sudah lunas",
      value: paidRows.length,
      icon: CheckCircle2,
    },
    {
      label: "Total pemasukan",
      value: summary ? formatCurrency(summary.total_income) : "—",
      icon: Wallet,
    },
    {
      label: "Total pengeluaran",
      value: summary ? formatCurrency(summary.total_expenses) : "—",
      icon: Receipt,
    },
  ];

  // Mengunduh ringkasan status siswa minggu ini untuk pengguna biasa
  function handleExportExcel() {
    const exportData = rows.map((item) => ({
      Nama: item.name,
      NIS: item.student_number || "-",
      Status: item.status,
      Deskripsi: item.description || "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Pembayaran Minggu Ini");
    XLSX.writeFile(workbook, "KasKuLine-Pembayaran-Minggu-Ini.xlsx");
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">INFORMASI KEUANGAN KELAS</div>
          <h1 className="page-title">Dashboard Siswa</h1>
          <div className="page-subtitle">
            Ringkasan kas dan informasi pembayaran kelas.
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleExportExcel}
        >
          <Download size={15} /> Unduh pembayaran
        </button>
      </div>

      {error && <div className="notice">{error}</div>}

      <div className="grid stats">
        {stats.map((stat) => (
          <div className="card" key={stat.label}>
            <div className="card-head">
              <span className="stat-label">{stat.label}</span>
              <span className="stat-icon">
                <stat.icon size={17} />
              </span>
            </div>
            <div className="stat-value">{stat.value}</div>
          </div>
        ))}
      </div>

      <section
        className="card"
        style={{ marginBottom: 18, background: "var(--accent-soft)" }}
      >
        <div className="eyebrow">TOTAL KESELURUHAN</div>
        <div className="stat-value" style={{ fontSize: 32 }}>
          {summary ? formatCurrency(summary.total_balance) : "—"}
        </div>
        <div className="small muted">
          Pemasukan kas dikurangi pengeluaran, terhitung dari seluruh riwayat.
        </div>
      </section>

      <div className="grid two-col">
        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Periode pembayaran</div>
              <div className="small muted">
                Mulai pembayaran {summary ? formatDate(summary.week) : "—"}
              </div>
            </div>
            <CalendarDays size={18} />
          </div>

          <div className="settings-row">
            <span className="small muted">Terakhir pembayaran</span>
            <b>{summary ? formatDate(summary.last_payment_date) : "—"}</b>
          </div>

          <div className="settings-row">
            <span className="small muted">Status lunas</span>
            <b>
              {paidRows.length} dari {rows.length} siswa
            </b>
          </div>

          <p className="small muted">
            Status periode baru kembali Belum bayar setiap Senin. Catatan
            pemasukan dan pengeluaran tidak ikut direset.
          </p>
        </section>

        <section className="card">
          <div className="card-title" style={{ marginBottom: 14 }}>
            Informasi kas
          </div>
          <div className="grid">
            <Link className="btn" href="/expenses">
              <Receipt size={16} /> Lihat pengeluaran
            </Link>
            <Link className="btn" href="/ledger">
              <Landmark size={16} /> Buku kas & histori
            </Link>
          </div>
          <p className="small muted">
            Akun pengguna hanya dapat melihat dan mengunduh data. Perubahan data
            hanya dapat dilakukan admin.
          </p>
        </section>
      </div>

      <section className="card" style={{ marginTop: 18 }}>
        <div className="card-head">
          <div className="card-title">Status pembayaran siswa minggu ini</div>
          <span className="small muted">{rows.length} siswa</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama siswa</th>
                <th>Status</th>
                <th>Deskripsi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => {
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
                    </td>
                    <td>
                      <span className={`pill ${badgeClass}`}>{item.status}</span>
                    </td>
                    <td>{item.description || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}