"use client";

import { useEffect, useState } from "react";
import { Save, Sun, Moon } from "lucide-react";

export default function Settings() {
    const [className, setClassName] = useState("XI RPL B");
    const [weeklyDue, setWeeklyDue] = useState("5000");
    const [message, setMessage] = useState("");
    const [theme, setTheme] = useState("light");

    // Memuat konfigurasi kelas dan tema lokal
    useEffect(() => {
        fetch("/api/settings")
            .then((res) => res.json())
            .then((data) => {
                setClassName(data.settings?.class_name || "XI RPL B");
                setWeeklyDue(String(data.settings?.weekly_due || 0));
            });

        setTheme(localStorage.getItem("kaskuline_theme") || "light");
    }, []);

    // Menyimpan konfigurasi kelas ke database
    async function handleSaveSettings(e: React.FormEvent) {
        e.preventDefault();

        const res = await fetch("/api/settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                class_name: className,
                weekly_due: Number(weeklyDue),
            }),
        });
        const data = await res.json();

        setMessage(res.ok ? "Pengaturan berhasil disimpan." : data.error);
    }

    // Mengubah tema aplikasi dan menyimpannya di browser
    function handleThemeChange(newTheme: string) {
        setTheme(newTheme);
        localStorage.setItem("kaskuline_theme", newTheme);
        document.documentElement.dataset.theme = newTheme;
    }

    return (
        <>
            <div className="eyebrow">PREFERENSI</div>
            <h1 className="page-title">Pengaturan</h1>
            <p className="page-subtitle">
                Atur identitas kelas dan kenyamanan tampilan.
            </p>

            <div className="grid two-col" style={{ marginTop: 20 }}>
                <form className="card" onSubmit={handleSaveSettings}>
                    <div className="card-title" style={{ marginBottom: 18 }}>
                        Informasi kelas
                    </div>

                    <div className="field">
                        <label>Nama kelas</label>
                        <input
                            className="input"
                            value={className}
                            onChange={(e) => setClassName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="field">
                        <label>Iuran mingguan per siswa (Rp)</label>
                        <input
                            className="input"
                            type="number"
                            min="0"
                            value={weeklyDue}
                            onChange={(e) => setWeeklyDue(e.target.value)}
                            required
                        />
                    </div>

                    <p className="small muted">
                        Nominal ini menjadi informasi acuan kelas. Status pembayaran tetap
                        hanya Lunas atau Tidak jadi.
                    </p>

                    {message && <div className="notice">{message}</div>}

                    <button type="submit" className="btn btn-primary">
                        <Save size={15} /> Simpan pengaturan
                    </button>
                </form>

                <section className="card">
                    <div className="card-title">Tampilan</div>

                    <div className="settings-row">
                        <div>
                            <b>Mode terang</b>
                            <div className="small muted">Latar cerah</div>
                        </div>
                        <button
                            type="button"
                            className={`btn ${theme === "light" ? "btn-primary" : ""}`}
                            onClick={() => handleThemeChange("light")}
                        >
                            <Sun size={15} />
                        </button>
                    </div>

                    <div className="settings-row">
                        <div>
                            <b>Mode gelap</b>
                            <div className="small muted">Latar gelap</div>
                        </div>
                        <button
                            type="button"
                            className={`btn ${theme === "dark" ? "btn-primary" : ""}`}
                            onClick={() => handleThemeChange("dark")}
                        >
                            <Moon size={15} />
                        </button>
                    </div>

                    <p className="small muted">
                        Preferensi tema disimpan pada browser/perangkat masing-masing.
                    </p>
                </section>
            </div>
        </>
    );
}