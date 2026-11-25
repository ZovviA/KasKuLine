import { Pool } from "pg";
// ! Pool digunakan bersama agar koneksi PostgreSQL tidak dibuat berulang kali.
const globalForPg = globalThis as unknown as { pgPool?: Pool };
export const pool = globalForPg.pgPool ?? new Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== "production") globalForPg.pgPool = pool;