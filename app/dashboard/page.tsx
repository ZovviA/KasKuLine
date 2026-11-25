"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CheckCircle2,
  Wallet,
  Receipt,
  Landmark,
  ArrowUpRight,
} from "lucide-react";

type SummaryData = {
  members: number;
  paid: number;
  total_income: string;
  total_expenses: string;
  total_balance: string;
  week: string;
  last_payment_date: string;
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

export default function Dashboard() {
  const [data, setData] = useState<SummaryData | null>(null);
  const [error, setError] = useState("");

  // Memuat total keuangan sepanjang waktu dan status pembayaran minggu aktif
  useEffect(() => {
    fetch("/api/summary", { cache: "no-store" })
      .then((res) => res.json())
      .then((result) => {
        if (result.error) {
          setError(result.error);
        } else {
          setData(result);
        }
      })
      .catch(() => setError("Tidak dapat terhubung ke server."));
  }, []);

  const stats = [
    {
      label: "Anggota aktif",
      value: data?.members ?? "—",
      note: "Siswa terdaftar",
      icon: Users,
    },
    {
      label: "Sudah lunas",
      value: data?.paid ?? "—",
      note: "Minggu berjalan",
      icon: CheckCircle2,
    },
    {
      label: "Total pemasukan",
      value: data ? formatCurrency(data.total_income) : "—",
      note: "Akumulasi seluruh minggu",
      icon: Wallet,
    },
    {
      label: "Total pengeluaran",
      value: data ? formatCurrency(data.total_expenses) : "—",
      note: "Seluruh catatan",
      icon: Receipt,
    },
  ];

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">RINGKASAN KEUANGAN</div>
          <h1 className="page-title">Dashboard</h1>
          <div className="page-subtitle">
            Pantau kas kelas dan pembayaran minggu berjalan.
          </div>
        </div>
        <Link className="btn btn-primary" href="/payments">
          Kelola pembayaran <ArrowUpRight size={15} />
        </Link>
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
            <div className="stat-note">{stat.note}</div>
          </div>
        ))}
      </div>

      <section
        className="card"
        style={{ marginBottom: 18, background: "var(--accent-soft)" }}
      >
        <div className="eyebrow">TOTAL KESELURUHAN</div>
        <div className="stat-value" style={{ fontSize: 32 }}>
          {data ? formatCurrency(data.total_balance) : "—"}
        </div>
        <div className="small muted">
          Total pemasukan dikurangi total pengeluaran. Angka ini tidak direset
          setiap minggu.
        </div>
      </section>

      <div className="grid two-col">
        <section className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Periode pembayaran aktif</div>
              <div className="small muted">
                Mulai pembayaran {data ? formatDate(data.week) : "—"}
              </div>
            </div>
            <span className="pill pill-green">Minggu berjalan</span>
          </div>

          <div className="settings-row">
            <span className="small muted">Terakhir pembayaran</span>
            <b>{data ? formatDate(data.last_payment_date) : "—"}</b>
          </div>

          <div className="settings-row">
            <span className="small muted">Siswa lunas minggu ini</span>
            <b>
              {data?.paid ?? 0} / {data?.members ?? 0}
            </b>
          </div>

          <p className="small muted">
            Pada Senin berikutnya, status pembayaran periode baru dimulai dari
            Belum bayar. Riwayat pembayaran dan saldo kas tetap tersimpan.
          </p>
        </section>

        <section className="card">
          <div className="card-title" style={{ marginBottom: 15 }}>
            Akses cepat
          </div>
          <div className="grid">
            <Link className="btn" href="/members">
              <Users size={16} /> Kelola anggota
            </Link>
            <Link className="btn" href="/expenses">
              <Receipt size={16} /> Catat pengeluaran
            </Link>
            <Link className="btn" href="/ledger">
              <Landmark size={16} /> Buku kas & riwayat
            </Link>
            <Link className="btn" href="/settings">
              Pengaturan kelas
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}