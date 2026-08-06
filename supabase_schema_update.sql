-- 1. Buat tabel Produk
CREATE TABLE ad_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "createdAt" TEXT
);

-- 2. Insert produk awal
INSERT INTO ad_products (id, name, "createdAt") VALUES ('prod-1', 'PANDUAN STIMULASI ANAK CERDAS', '2024-01-01T00:00:00Z');
INSERT INTO ad_products (id, name, "createdAt") VALUES ('prod-2', 'BUMIL SEHAT', '2024-01-01T00:00:00Z');

-- 3. Buka Akses RLS
ALTER TABLE ad_products DISABLE ROW LEVEL SECURITY;

-- 4. Tambahkan product_id ke tabel ad_reports dan ad_creatives
ALTER TABLE ad_reports ADD COLUMN product_id TEXT DEFAULT 'prod-1';
ALTER TABLE ad_creatives ADD COLUMN product_id TEXT DEFAULT 'prod-1';

-- 5. Ubah Primary Key ad_reports agar support multiple produk di hari yang sama
ALTER TABLE ad_reports DROP CONSTRAINT ad_reports_pkey;
ALTER TABLE ad_reports ADD PRIMARY KEY (tanggal, product_id);
