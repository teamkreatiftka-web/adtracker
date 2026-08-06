-- SQL Schema untuk Supabase
-- Anda dapat menjalankan query ini di SQL Editor dashboard Supabase Anda.

-- 1. Buat Tabel 'ad_creatives'
CREATE TABLE IF NOT EXISTS public.ad_creatives (
    id TEXT PRIMARY KEY,
    cep TEXT NOT NULL,
    copywriting TEXT,
    jenis TEXT NOT NULL,
    "linkGdrive" TEXT,
    status TEXT NOT NULL,
    "dataWinning" JSONB,
    "imagePreview" TEXT,
    "createdAt" TEXT NOT NULL
);

-- 2. Buat Tabel 'ad_reports'
CREATE TABLE IF NOT EXISTS public.ad_reports (
    tanggal TEXT PRIMARY KEY,
    "totalSpend" NUMERIC DEFAULT 0,
    "totalOmset" NUMERIC DEFAULT 0,
    breakdown JSONB DEFAULT '[]'::jsonb
);

-- 3. Set RLS (Row Level Security)
-- Karena aplikasi ini menggunakan kunci Anonim secara langsung di frontend, 
-- kita perlu mengizinkan semua akses.
ALTER TABLE public.ad_creatives DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_reports DISABLE ROW LEVEL SECURITY;

-- ALTERNATIF jika RLS tetap ingin dinyalakan (lebih aman, tapi akses anonim harus dibuka penuh karena tidak ada auth pengguna):
-- ALTER TABLE public.ad_creatives ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Izinkan semua operasi untuk ad_creatives" ON public.ad_creatives FOR ALL USING (true) WITH CHECK (true);
-- 
-- ALTER TABLE public.ad_reports ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Izinkan semua operasi untuk ad_reports" ON public.ad_reports FOR ALL USING (true) WITH CHECK (true);
