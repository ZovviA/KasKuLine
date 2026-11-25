"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";

type Member = {
    id: number;
    name: string;
    student_number: string | null;
};

export default function Members() {
    const [rows, setRows] = useState<Member[]>([]);
    const [query, setQuery] = useState("");
    const [name, setName] = useState("");
    const [nis, setNis] = useState("");
    const [message, setMessage] = useState("");

    // Mengambil anggota aktif dengan kata kunci pencarian
    async function loadMembers() {
        const res = await fetch(`/api/members?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setRows(data.members || []);
    }

    useEffect(() => {
        loadMembers();
    }, [query]);

    // Menambahkan siswa baru ke daftar kelas
    async function handleAddMember(e: React.FormEvent) {
        e.preventDefault();
        const res = await fetch("/api/members", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, student_number: nis }),
        });
        const data = await res.json();

        setMessage(res.ok ? "Anggota berhasil ditambahkan." : data.error);

        if (res.ok) {
            setName("");
            setNis("");
            loadMembers();
        }
    }

    // Menonaktifkan anggota tanpa menghapus transaksi lama
    async function handleRemoveMember(id: number) {
        if (!confirm("Nonaktifkan anggota ini? Riwayat pembayaran tetap disimpan.")) {
            return;
        }

        await fetch(`/api/members/${id}`, { method: "DELETE" });
        loadMembers();
    }

    return (
        <>
            <div className="topbar">
                <div>
                    <div className="eyebrow">DATA KELAS</div>
                    <h1 className="page-title">Anggota</h1>
                    <div className="page-subtitle">Kelola daftar siswa kelas.</div>
                </div>
            </div>

            <div className="grid two-col">
                <section className="card">
                    <div className="card-head">
                        <div className="card-title">Daftar anggota</div>
                        <b>{rows.length} siswa</b>
                    </div>

                    <div className="toolbar">
                        <Search size={15} />
                        <input
                            className="input"
                            placeholder="Cari nama atau NIS..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>

                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nama</th>
                                    <th>NIS</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((member) => (
                                    <tr key={member.id}>
                                        <td>
                                            <b>{member.name}</b>
                                        </td>
                                        <td>{member.student_number || "—"}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => handleRemoveMember(member.id)}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {!rows.length && <div className="empty">Belum ada anggota.</div>}
                    </div>
                </section>

                <form className="card" onSubmit={handleAddMember}>
                    <div className="card-title" style={{ marginBottom: 18 }}>
                        Tambah anggota
                    </div>

                    <div className="field">
                        <label>Nama lengkap</label>
                        <input
                            className="input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="Nama siswa"
                        />
                    </div>

                    <div className="field">
                        <label>Nomor induk (opsional)</label>
                        <input
                            className="input"
                            value={nis}
                            onChange={(e) => setNis(e.target.value)}
                            placeholder="NIS"
                        />
                    </div>

                    {message && <div className="notice">{message}</div>}

                    <button type="submit" className="btn btn-primary">
                        <Plus size={15} /> Tambahkan
                    </button>
                </form>
            </div>
        </>
    );
}