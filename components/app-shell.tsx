"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, Wallet, ReceiptText, Settings, LogOut, Sun, Moon, BookOpen, ListChecks } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, admin: true },
  { href: "/payments", label: "Pembayaran", icon: Wallet, admin: true },
  { href: "/members", label: "Anggota", icon: Users, admin: true },
  { href: "/expenses", label: "Pengeluaran", icon: ReceiptText, admin: false },
  { href: "/ledger", label: "Buku Kas", icon: ListChecks, admin: false },
  { href: "/students", label: "Dashboard Siswa", icon: BookOpen, admin: false },
  { href: "/settings", label: "Pengaturan", icon: Settings, admin: true },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState("light");

  // * Memuat sesi tanpa cache dan selalu menyelesaikan status loading agar tidak tertahan di pemeriksaan sesi.
  useEffect(() => {
    let active = true;
    if (path === "/") { setReady(true); return () => { active = false; }; }
    setReady(false);
    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Sesi tidak valid");
        return response.json();
      })
      .then((data) => { if (active) setRole(data.role); })
      .catch(() => { if (active) { setRole(null); router.replace("/"); } })
      .finally(() => { if (active) setReady(true); });
    const savedTheme = localStorage.getItem("kaskuline_theme") || "light";
    setTheme(savedTheme);
    document.documentElement.dataset.theme = savedTheme;
    return () => { active = false; };
  }, [router, path]);

  // * Mengganti tema dan menyimpannya pada browser pengguna.
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("kaskuline_theme", next);
    document.documentElement.dataset.theme = next;
  }

  // ! Mengakhiri sesi dan kembali ke halaman login.
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    setRole(null);
    router.replace("/");
  }

  if (path === "/") return <>{children}</>;
  if (!ready) return <div className="login-page"><div className="small muted">Memeriksa sesi...</div></div>;
  if (!role) return <div className="login-page"><div className="small muted">Mengalihkan ke halaman masuk...</div></div>;
  const visibleLinks = links.filter((link) => role === "admin" || !link.admin);

  return <div className="app">
    <aside className="sidebar">
      <Link className="brand" href={role === "admin" ? "/dashboard" : "/students"}><span className="brand-mark">K</span>KasKuLine</Link>
      <div className="nav-label">RUANG KERJA</div>
      <nav className="nav-list">{visibleLinks.map((link) => <Link key={link.href} href={link.href} className={`nav-link ${path === link.href ? "active" : ""}`}><link.icon size={17}/>{link.label}</Link>)}</nav>
      <div className="sidebar-bottom">
        <div className="nav-link"><span className="avatar">{role === "admin" ? "A" : "S"}</span><span>{role === "admin" ? "Administrator" : "Pengguna"}</span></div>
        <button className="nav-link" onClick={logout}><LogOut size={17}/>Keluar</button>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">KAS KELAS / {role === "admin" ? "ADMIN" : "PENGGUNA"}</div><div className="page-subtitle">Catatan kas kelas yang lebih tertata.</div></div><div className="top-actions"><button className="theme-toggle" onClick={toggleTheme} aria-label="Ganti tema">{theme === "light" ? <Moon size={16}/> : <Sun size={16}/>}</button><span className="avatar">{role === "admin" ? "A" : "S"}</span></div></header>
      {children}
    </main>
  </div>;
}
