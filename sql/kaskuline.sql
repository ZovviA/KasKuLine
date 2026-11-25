-- KasKuLine: buat database bernama kaskuline terlebih dahulu, lalu jalankan file ini.
CREATE TABLE IF NOT EXISTS settings (
  id SERIAL PRIMARY KEY,
  class_name VARCHAR(120) NOT NULL DEFAULT 'XI RPL B',
  weekly_due NUMERIC(12,2) NOT NULL DEFAULT 5000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO settings(class_name, weekly_due)
SELECT 'XI RPL B', 5000 WHERE NOT EXISTS (SELECT 1 FROM settings);

CREATE TABLE IF NOT EXISTS members (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  student_number VARCHAR(60) UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  member_id BIGINT NOT NULL REFERENCES members(id),
  week_start DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK(status IN ('Belum bayar', 'Lunas', 'Tidak jadi')),
  description TEXT,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK(amount >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(member_id, week_start)
);
CREATE INDEX IF NOT EXISTS idx_payments_week ON payments(week_start);

-- Migrasi aman untuk database KasKuLine versi sebelumnya.
ALTER TABLE payments ADD COLUMN IF NOT EXISTS amount NUMERIC(12,2) NOT NULL DEFAULT 0;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_status_check;
ALTER TABLE payments ADD CONSTRAINT payments_status_check
  CHECK(status IN ('Belum bayar', 'Lunas', 'Tidak jadi'));
-- Backfill pembayaran Lunas dari versi lama yang belum menyimpan nominal historis.
UPDATE payments SET amount = COALESCE((SELECT weekly_due FROM settings ORDER BY id LIMIT 1), 0)
WHERE status = 'Lunas' AND amount = 0;

CREATE TABLE IF NOT EXISTS expenses (
  id BIGSERIAL PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK(amount > 0),
  spent_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(spent_at DESC);
