"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wallet, Moon, Sun, ArrowRight } from "lucide-react";

export default function Login() {
  const [role, setRole] = useState("user");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [theme, setTheme] = useState("light");
  const router = useRouter();

  // Mengirim password ke server dan membuat sesi sesuai jenis pengguna
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsBusy(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, password }),
    });
    const data = await res.json().catch(() => ({}));

    setIsBusy(false);

    if (!res.ok) {
      setError(data.error || "Login gagal.");
      return;
    }

    router.push(data.role === "admin" ? "/dashboard" : "/students");
  }

  // Mengubah tema pada halaman login
  function handleToggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }

  return (
    <div className="login-page">
      <button
        type="button"
        className="theme-toggle"
        style={{ position: "absolute", right: 24, top: 24 }}
        onClick={handleToggleTheme}
      >
        {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
      </button>

      <form className="card login-card" onSubmit={handleSubmit}>
        <div className="brand" style={{ padding: 0 }}>
          <span className="brand-mark">
            <Wallet size={19} />
          </span>
          KasKuLine
        </div>

        <h1>Kas kelas, lebih rapi.</h1>
        <p>
          Masuk untuk melihat catatan pembayaran dan pengelolaan keuangan kelas.
        </p>

        <div className="field">
          <label>Masuk sebagai</label>
          <select
            className="select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">Pengguna biasa</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="field">
          <label>Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            required
          />
        </div>

        {error && <div className="error">{error}</div>}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", padding: 12 }}
          disabled={isBusy}
        >
          {isBusy ? "Memeriksa..." : "Masuk"}
          <ArrowRight size={16} />
        </button>

        <p className="small" style={{ marginTop: 20 }}>
          Password admin dan pengguna diatur melalui file .env.local.
        </p>
      </form>
    </div>
  );
}