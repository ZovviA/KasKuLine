
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  CheckCircle2,
  Wallet,
  Receipt,
  Landmark,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";
import Link from "next/link";

// ==============================
// TYPES
// ==============================

type Data = {
  members: number;
  paid: number;
  total_income: string;
  total_expenses: string;
  total_balance: string;
  week: string;
  last_payment_date: string;
};

// ==============================
// HELPERS
// ==============================

const money = (value: string | number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value: string) => {
  if (!value) return "—";

  return new Date(`${value.slice(0, 10)}T12:00:00`)
    .toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
};

// ==============================
// DASHBOARD
// ==============================

export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  // Mengambil ringkasan keuangan dari API.
  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/summary", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || result.error) {
          throw new Error(
            result.error || "Gagal memuat ringkasan keuangan."
          );
        }

        setData(result);
      } catch {
        setError("Tidak dapat terhubung ke server.");
      }
    }

    loadDashboard();
  }, []);

  // Data statistik dashboard.
  const stats = [
    {
      label: "Anggota aktif",
      value: data?.members ?? "—",
      description: "Siswa terdaftar",
      icon: Users,
    },
    {
      label: "Sudah lunas",
      value: data?.paid ?? "—",
      description: "Minggu berjalan",
      icon: CheckCircle2,
    },
    {
      label: "Total pemasukan",
      value: data ? money(data.total_income) : "—",
      description: "Akumulasi seluruh minggu",
      icon: Wallet,
    },
    {
      label: "Total pengeluaran",
      value: data ? money(data.total_expenses) : "—",
      description: "Seluruh catatan",
      icon: Receipt,
    },
  ];

  return (
    <>
      {/* HEADER */}
      <header className="topbar">
        <div>
          <div className="eyebrow">RINGKASAN KEUANGAN</div>

          <h1 className="page-title">Dashboard</h1>

          <p className="page-subtitle">
            Pantau kas kelas dan pembayaran minggu berjalan.
          </p>
        </div>

        <Link href="/payments" className="btn btn-primary">
          Kelola pembayaran
          <ArrowUpRight size={16} />
        </Link>
      </header>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="notice">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <section className="grid stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <article className="card stat-card" key={item.label}>
              <div className="card-head">
                <span className="stat-label">
                  {item.label}
                </span>

                <span className="stat-icon">
                  <Icon size={19} />
                </span>
              </div>

              <div className="stat-value">
                {item.value}
              </div>

              <p className="stat-note">
                {item.description}
              </p>
            </article>
          );
        })}
      </section>

      {/* TOTAL BALANCE */}
      <section className="card balance-card">
        <div className="balance-heading">
          <div className="stat-icon">
            <Landmark size={19} />
          </div>

          <div>
            <div className="eyebrow">
              TOTAL KESELURUHAN
            </div>

            <p className="small muted">
              Saldo kas kelas saat ini
            </p>
          </div>
        </div>

        <div className="stat-value balance-value">
          {data ? money(data.total_balance) : "—"}
        </div>

        <p className="small muted">
          Total pemasukan dikurangi seluruh pengeluaran.
          Saldo tidak direset setiap minggu.
        </p>
      </section>

      {/* INFORMATION AND QUICK ACCESS */}
      <section className="grid two-col">

        {/* ACTIVE PERIOD */}
        <article className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">
                Periode pembayaran aktif
              </h2>

              <p className="small muted">
                Mulai pembayaran {data ? formatDate(data.week) : "—"}
              </p>
            </div>

            <span className="pill pill-green">
              Minggu berjalan
            </span>
          </div>

          <div className="settings-row">
            <span className="small muted">
              <CalendarDays size={14} /> Terakhir pembayaran
            </span>

            <b>
              {data ? formatDate(data.last_payment_date) : "—"}
            </b>
          </div>

          <div className="settings-row">
            <span className="small muted">
              Siswa lunas minggu ini
            </span>

            <b>
              {data?.paid ?? 0} / {data?.members ?? 0}
            </b>
          </div>

          <p className="small muted">
            Pada Senin berikutnya, status pembayaran periode baru
            dimulai dari Belum bayar. Riwayat pembayaran dan
            saldo kas tetap tersimpan.
          </p>
        </article>

        {/* QUICK ACCESS */}
        <article className="card">
          <h2 className="card-title">
            Akses cepat
          </h2>

          <div className="quick-links">
            <Link href="/members" className="btn">
              <Users size={17} />
              Kelola anggota
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/expenses" className="btn">
              <Receipt size={17} />
              Catat pengeluaran
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/ledger" className="btn">
              <Landmark size={17} />
              Buku kas & riwayat
              <ArrowUpRight size={15} />
            </Link>

            <Link href="/settings" className="btn">
              Pengaturan kelas
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </article>

      </section>
    </>
  );
}

