-- Copy dan jalankan kode SQL ini di menu "SQL Editor" pada dashboard Supabase Anda.

-- 1. Buat tabel untuk Laporan Harian (ad_reports)
CREATE TABLE ad_reports (
  tanggal TEXT PRIMARY KEY,
  "totalSpend" NUMERIC DEFAULT 0,
  "totalOmset" NUMERIC DEFAULT 0,
  breakdown JSONB DEFAULT '[]'::jsonb
);

-- 2. Buat tabel untuk Pipeline Kreatif (ad_creatives)
CREATE TABLE ad_creatives (
  id TEXT PRIMARY KEY,
  cep TEXT NOT NULL,
  copywriting TEXT,
  jenis TEXT,
  "linkGdrive" TEXT,
  status TEXT DEFAULT 'ongoing',
  "dataWinning" JSONB,
  "createdAt" TEXT,
  "imagePreview" TEXT
);

-- 3. Buka Akses RLS (Row Level Security)
-- Karena aplikasi ini menggunakan Anon Key untuk operasi langsung dari sisi client,
-- kita perlu menonaktifkan RLS agar operasi Insert/Update/Select bisa langsung jalan tanpa login (Authentication).
ALTER TABLE ad_reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE ad_creatives DISABLE ROW LEVEL SECURITY;
