import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
export const metadata: Metadata = { title: "KasKuLine — Kas Kelas", description: "Pencatatan kas kelas yang sederhana dan rapi." };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="id" suppressHydrationWarning><body><AppShell>{children}</AppShell></body></html>; }