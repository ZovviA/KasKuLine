"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Wallet,
  ReceiptText,
  Settings,
  LogOut,
  Sun,
  Moon,
  BookOpen,
  ListChecks,
} from "lucide-react";

type AppShellProps = {
  children: React.ReactNode;
};

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, admin: true },
  { href: "/payments", label: "Pembayaran", icon: Wallet, admin: true },
  { href: "/members", label: "Anggota", icon: Users, admin: true },
  { href: "/expenses", label: "Pengeluaran", icon: ReceiptText, admin: false },
  { href: "/ledger", label: "Buku Kas", icon: ListChecks, admin: false },
  { href: "/students", label: "Dashboard Siswa", icon: BookOpen, admin: false },
  { href: "/settings", label: "Pengaturan", icon: Settings, admin: true },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [theme, setTheme] = useState("light");

  // Memuat sesi tanpa cache dan menyelesaikan status loading agar tidak tertahan
  useEffect(() => {
    let isActive = true;

    if (pathname === "/") {
      setIsReady(true);
      return () => {
        isActive = false;
      };
    }

    setIsReady(false);

    fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Sesi tidak valid");
        return res.json();
      })
      .then((data) => {
        if (isActive) setRole(data.role);
      })
      .catch(() => {
        if (isActive) {
          setRole(null);
          router.replace("/");
        }
      })
      .finally(() => {
        if (isActive) setIsReady(true);
      });

    const savedTheme = localStorage.getItem("kaskuline_theme") || "light";
    setTheme(savedTheme);
    document.documentElement.dataset.theme = savedTheme;

    return () => {
      isActive = false;
    };
  }, [router, pathname]);

  // Mengganti tema dan menyimpannya pada browser pengguna
  function handleToggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("kaskuline_theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }

  // Mengakhiri sesi dan kembali ke halaman login
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", cache: "no-store" });
    setRole(null);
    router.replace("/");
  }

  if (pathname === "/") {
    return <>{children}</>;
  }

  if (!isReady) {
    return (
      <div className="login-page">
        <div className="small muted">Memeriksa sesi...</div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="login-page">
        <div className="small muted">Mengalihkan ke halaman masuk...</div>
      </div>
    );
  }

  const isAdmin = role === "admin";
  const visibleLinks = NAV_LINKS.filter((link) => isAdmin || !link.admin);

  return (
    <div className="app">
      <aside className="sidebar">
        <Link className="brand" href={isAdmin ? "/dashboard" : "/students"}>
          <span className="brand-mark">K</span>
          KasKuLine
        </Link>

        <div className="nav-label">RUANG KERJA</div>

        <nav className="nav-list">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${pathname === link.href ? "active" : ""}`}
            >
              <link.icon size={17} />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="nav-link">
            <span className="avatar">{isAdmin ? "A" : "S"}</span>
            <span>{isAdmin ? "Administrator" : "Pengguna"}</span>
          </div>

          <button type="button" className="nav-link" onClick={handleLogout}>
            <LogOut size={17} />
            Keluar
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">
              KAS KELAS / {isAdmin ? "ADMIN" : "PENGGUNA"}
            </div>
            <div className="page-subtitle">
              Catatan kas kelas yang lebih tertata.
            </div>
          </div>

          <div className="top-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={handleToggleTheme}
              aria-label="Ganti tema"
            >
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <span className="avatar">{isAdmin ? "A" : "S"}</span>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}