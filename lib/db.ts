import { Pool } from "pg";

type GlobalWithPg = typeof globalThis & {
    pgPool?: Pool;
};

// Pool digunakan bersama agar koneksi PostgreSQL tidak dibuat berulang kali saat hot-reload
const globalForPg = globalThis as GlobalWithPg;

export const pool =
    globalForPg.pgPool ??
    new Pool({
        connectionString: process.env.DATABASE_URL,
    });

if (process.env.NODE_ENV !== "production") {
    globalForPg.pgPool = pool;
}