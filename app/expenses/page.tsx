
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Receipt,
  ArrowDownToLine,
} from "lucide-react";
import * as XLSX from "xlsx";

// ==============================
// TYPES
// ==============================

type Expense = {
  id: number;
  category: string;
  description: string;
  amount: string;
  spent_at: string;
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
// EXPENSES
// ==============================

export default function Expenses() {
  const [rows, setRows] = useState<Expense[]>([]);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Operasional");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");

  const [message, setMessage] = useState("");
  const [role, setRole] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ==============================
  // AUTHENTICATION
  // ==============================

  // Mengambil role pengguna dari sesi.
  useEffect(() => {
    async function loadSession() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
        });

        const result = await response.json();

        setRole(result.role || "");
      } catch {
        setRole("");
      }
    }

    loadSession();
  }, []);

  // ==============================
  // FETCH EXPENSES
  // ==============================

  // Mengambil riwayat pengeluaran berdasarkan pencarian.
  const loadExpenses = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `/api/expenses?q=${encodeURIComponent(query)}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal memuat pengeluaran."
        );
      }

      setRows(result.expenses || []);
    } catch {
      setMessage("Tidak dapat memuat riwayat pengeluaran.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  // ==============================
  // EXPORT EXCEL
  // ==============================

  // Mengunduh data yang sedang ditampilkan ke Excel.
  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      rows.map((item) => ({
        Tanggal: formatDate(item.spent_at),
        Kategori: item.category,
        Deskripsi: item.description,
        Nominal: Number(item.amount),
      }))
    );

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Pengeluaran"
    );

    XLSX.writeFile(
      workbook,
      "KasKuLine-Riwayat-Pengeluaran.xlsx"
    );
  }

  // ==============================
  // ADD EXPENSE
  // ==============================

  // Menambahkan catatan pengeluaran melalui sesi admin.
  async function addExpense(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category,
          description,
          amount,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal menyimpan pengeluaran."
        );
      }

      setMessage("Pengeluaran berhasil dicatat.");

      setDescription("");
      setAmount("");

      await loadExpenses();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan."
      );
    } finally {
      setSaving(false);
    }
  }

  // ==============================
  // RENDER
  // ==============================

  return (
    <>
      {/* HEADER */}
      <header className="topbar">
        <div>
          <div className="eyebrow">
            ARSIP KEUANGAN KELUAR
          </div>

          <h1 className="page-title">
            Pengeluaran
          </h1>

          <p className="page-subtitle">
            Kelola dan pantau seluruh catatan pengeluaran kas kelas.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={exportExcel}
          disabled={!rows.length}
        >
          <Download size={16} />
          Unduh Excel
        </button>
      </header>

      {/* CONTENT */}
      <section className="grid two-col expenses-layout">

        {/* EXPENSE HISTORY */}
        <article className="card expense-history">

          <div className="card-head">
            <div>
              <div className="card-title">
                Riwayat pengeluaran
              </div>

              <p className="small muted">
                Seluruh transaksi keuangan keluar.
              </p>
            </div>

            <span className="pill">
              {rows.length} catatan
            </span>
          </div>

          {/* SEARCH */}
          <div className="toolbar">
            <Search size={17} />

            <input
              className="input"
              type="search"
              placeholder="Cari kategori atau deskripsi..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {/* TABLE */}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Keperluan</th>
                  <th>Nominal</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="expense-date">
                        {formatDate(item.spent_at)}
                      </span>
                    </td>

                    <td>
                      <div className="expense-category">
                        {item.category}
                      </div>

                      <p className="small muted">
                        {item.description}
                      </p>
                    </td>

                    <td>
                      <span className="expense-amount">
                        {money(item.amount)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* EMPTY / LOADING */}
            {loading && (
              <div className="empty">
                Memuat riwayat pengeluaran...
              </div>
            )}

            {!loading && rows.length === 0 && (
              <div className="empty">
                <Receipt size={30} />

                <p>Belum ada pengeluaran.</p>

                <span className="small muted">
                  Catatan pengeluaran akan muncul di sini.
                </span>
              </div>
            )}
          </div>
        </article>

        {/* ADMIN FORM */}
        {role === "admin" ? (
          <article className="card expense-form-card">

            <div className="card-head">
              <div>
                <div className="card-title">
                  Catat pengeluaran
                </div>

                <p className="small muted">
                  Tambahkan transaksi baru ke kas kelas.
                </p>
              </div>

              <span className="stat-icon">
                <Plus size={19} />
              </span>
            </div>

            <form onSubmit={addExpense}>

              <div className="field">
                <label htmlFor="expense-category">
                  Kategori
                </label>

                <input
                  id="expense-category"
                  className="input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Contoh: Operasional"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="expense-description">
                  Deskripsi
                </label>

                <textarea
                  id="expense-description"
                  className="textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Membeli alat kebersihan"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="expense-amount">
                  Nominal pengeluaran
                </label>

                <input
                  id="expense-amount"
                  className="input"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 50000"
                  required
                />
              </div>

              {message && (
                <div className="notice">
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary expense-submit"
                disabled={saving}
              >
                <Plus size={16} />

                {saving
                  ? "Menyimpan..."
                  : "Simpan pengeluaran"}
              </button>

            </form>
          </article>
        ) : (

          /* USER INFORMATION */
          <article className="card">
            <div className="card-head">
              <div className="card-title">
                Akses pengguna
              </div>

              <span className="stat-icon">
                <ArrowDownToLine size={19} />
              </span>
            </div>

            <p className="small muted">
              Kamu dapat melihat dan mencari seluruh riwayat
              pengeluaran. Penambahan atau perubahan data
              hanya tersedia untuk admin.
            </p>
          </article>

        )}

      </section>
    </>
  );
}
