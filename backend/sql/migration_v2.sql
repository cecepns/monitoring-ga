USE monitoring_ga;

-- 1. Master Unit Bisnis
CREATE TABLE IF NOT EXISTS business_units (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(50) NOT NULL,
  nama VARCHAR(120) NOT NULL,
  lokasi VARCHAR(150) DEFAULT '',
  keterangan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO business_units (kode, nama, lokasi, keterangan) VALUES
('BU-JKT-01', 'Jakarta Pusat', 'Gedung Graha Pusat', 'Kantor Pusat'),
('BU-JKT-02', 'Jakarta Selatan', 'Menara Selatan', 'Cabang Selatan'),
('BU-JKT-03', 'Jakarta Barat', 'Kompleks Barat', 'Cabang Barat');

-- 2. Master Office Boy (OB)
CREATE TABLE IF NOT EXISTS office_boys (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  nik VARCHAR(50) DEFAULT '',
  unit_bisnis VARCHAR(100) NOT NULL,
  no_hp VARCHAR(30) DEFAULT '',
  status ENUM('Aktif', 'Nonaktif') DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO office_boys (nama, nik, unit_bisnis, no_hp, status) VALUES
('Budi Santoso', 'OB-001', 'Jakarta Pusat', '081234567890', 'Aktif'),
('Agus Wijaya', 'OB-002', 'Jakarta Pusat', '081298765432', 'Aktif');

-- 3. Master Vendor
CREATE TABLE IF NOT EXISTS vendors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(50) DEFAULT '',
  nama VARCHAR(150) NOT NULL,
  kategori VARCHAR(100) DEFAULT '',
  pic VARCHAR(120) DEFAULT '',
  no_hp VARCHAR(30) DEFAULT '',
  alamat TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO vendors (kode, nama, kategori, pic, no_hp, alamat) VALUES
('VND-001', 'PT Mebel Jaya', 'Furniture & Perlengkapan', 'Hendra', '081122334455', 'Jakarta Barat'),
('VND-002', 'CV Berkah ATK', 'Alat Tulis Kantor', 'Siti', '081344556677', 'Jakarta Pusat');

-- 4. Master Departemen
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(50) DEFAULT '',
  nama VARCHAR(120) NOT NULL,
  keterangan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO departments (kode, nama, keterangan) VALUES
('DEPT-GA', 'General Affair', 'Operasional & Fasilitas Umum'),
('DEPT-HR', 'Human Resources', 'SDM & Personalia'),
('DEPT-FIN', 'Finance & Accounting', 'Keuangan & Perpajakan'),
('DEPT-IT', 'Information Technology', 'Sistem & Infrastruktur IT');

-- 5. Tambahan kolom Dokumen Pendukung, Link Google Drive & Foto Temuan
ALTER TABLE housekeeping
  ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL,
  ADD COLUMN link_gdrive VARCHAR(500) DEFAULT '',
  ADD COLUMN foto_temuan VARCHAR(255) DEFAULT NULL;

ALTER TABLE licenses
  ADD COLUMN link_gdrive VARCHAR(500) DEFAULT '';

ALTER TABLE supplies
  ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL,
  ADD COLUMN link_gdrive VARCHAR(500) DEFAULT '';

ALTER TABLE purchasing
  ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL,
  ADD COLUMN link_gdrive VARCHAR(500) DEFAULT '';

ALTER TABLE trips
  ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL,
  ADD COLUMN link_gdrive VARCHAR(500) DEFAULT '';

ALTER TABLE sops
  ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL,
  ADD COLUMN link_gdrive VARCHAR(500) DEFAULT '';
