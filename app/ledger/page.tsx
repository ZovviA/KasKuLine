"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Download, Search } from "lucide-react";
import * as XLSX from "xlsx";

type Entry = {
  id: string;
  entry_date: string;
  entry_type: string;
  title: string;
  description: string;
  status: string;
  amount: string | number;
  source: string;
};

const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.abs(Number(value || 0)));

const formatDate = (rawDate: string) =>
  new Date(`${String(rawDate).slice(0, 10)}T12:00:00`).toLocaleDateString(
    "id-ID"
  );

export default function LedgerPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  // Mengambil gabungan histori pembayaran dan pengeluaran dari server
  useEffect(() => {
    fetch("/api/ledger", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setEntries(data.entries || []);
        }
      })
      .catch(() => setError("Gagal memuat buku kas."));
  }, []);

  const filteredEntries = useMemo(() => {
    const keyword = searchQuery.toLowerCase();
    return entries.filter((entry) =>
      [entry.title, entry.description, entry.entry_type, entry.status].some(
        (field) => String(field || "").toLowerCase().includes(keyword)
      )
    );
  }, [entries, searchQuery]);

  // Mengunduh seluruh hasil buku kas sesuai pencarian ke file Excel
  function handleExportExcel() {
    const exportData = filteredEntries.map((entry) => ({
      Tanggal: formatDate(entry.entry_date),
      Jenis: entry.entry_type,
      NamaKategori: entry.title,
      Deskripsi: entry.description,
      Status: entry.status,
      Nominal: Number(entry.amount),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Buku Kas");
    XLSX.writeFile(workbook, "KasKuLine-Buku-Kas-Lengkap.xlsx");
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="eyebrow">ARSIP PERMANEN</div>
          <h1 className="page-title">Buku Kas</h1>
          <div className="page-subtitle">
            Riwayat pembayaran siswa dan pengeluaran dalam satu tabel.
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleExportExcel}>
          <Download size={15} />
          Unduh Excel
        </button>
      </div>

      {error && <div className="notice">{error}</div>}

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
              style={{ paddingLeft: 36, maxWidth: "none" }}
              placeholder="Cari nama, kategori, deskripsi, jenis, atau status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <span className="small muted">{filteredEntries.length} catatan</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tanggal / Periode</th>
                <th>Jenis</th>
                <th>Nama / Kategori</th>
                <th>Deskripsi</th>
                <th>Status</th>
                <th>Nominal</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry) => {
                const isExpense = Number(entry.amount) < 0;

                return (
                  <tr key={`${entry.source}-${entry.id}`}>
                    <td>{formatDate(entry.entry_date)}</td>
                    <td>
                      <span className="pill pill-gray">{entry.entry_type}</span>
                    </td>
                    <td>
                      <b>{entry.title}</b>
                    </td>
                    <td>{entry.description || "—"}</td>
                    <td>{entry.status}</td>
                    <td
                      style={{
                        fontWeight: 700,
                        color: isExpense ? "var(--danger)" : "var(--accent)",
                      }}
                    >
                      {isExpense ? "−" : "+"}
                      {formatCurrency(entry.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!filteredEntries.length && (
            <div className="empty">
              <BookOpen size={20} />
              <p>Belum ada catatan yang cocok.</p>
            </div>
          )}
        </div>

        <p className="small muted" style={{ marginTop: 14 }}>
          Arsip ini bersifat baca-saja. Admin mengelola pembayaran dan
          pengeluaran melalui halaman masing-masing. Pengguna biasa hanya dapat
          melihat dan mengunduh.
        </p>
      </section>
    </>
  );
}