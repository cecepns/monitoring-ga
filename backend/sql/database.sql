CREATE DATABASE IF NOT EXISTS monitoring_ga CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE monitoring_ga;

-- Master Unit Bisnis
CREATE TABLE IF NOT EXISTS business_units (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(50) NOT NULL,
  nama VARCHAR(120) NOT NULL,
  lokasi VARCHAR(150) DEFAULT '',
  keterangan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Master Office Boy (OB)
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

-- Users / Pengaturan Akun
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Staff', 'Viewer') DEFAULT 'Admin',
  unit_bisnis VARCHAR(100) DEFAULT 'Jakarta',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 1. Housekeeping & OB
CREATE TABLE IF NOT EXISTS housekeeping (
  id INT AUTO_INCREMENT PRIMARY KEY,
  unit_bisnis VARCHAR(100) NOT NULL,
  tanggal DATE NOT NULL,
  lantai VARCHAR(100) NOT NULL,
  ob VARCHAR(120) NOT NULL,
  aktivitas TEXT NOT NULL,
  status ENUM('Belum Dikerjakan', 'On Progress', 'Selesai') DEFAULT 'Belum Dikerjakan',
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. License & Agreement
-- Kolom sesuai request client: No, Bisnis Unit (BU), Nama Perizinan, PKS/Perizinan, Tanggal terbit, Masa Berlaku, Ownership, Softfile, Keterangan
CREATE TABLE IF NOT EXISTS licenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bisnis_unit VARCHAR(100) NOT NULL,
  nama_perizinan VARCHAR(200) NOT NULL,
  pks_perizinan ENUM('Perizinan', 'PKS', 'Asuransi', 'Lainnya') DEFAULT 'Perizinan',
  tanggal_terbit DATE NOT NULL,
  masa_berlaku DATE NOT NULL,
  ownership VARCHAR(150) NOT NULL,
  softfile VARCHAR(255) DEFAULT NULL,
  keterangan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Household Supplies
CREATE TABLE IF NOT EXISTS supplies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  unit_bisnis VARCHAR(100) NOT NULL,
  tanggal DATE NOT NULL,
  barang VARCHAR(150) NOT NULL,
  jenis ENUM('Barang Masuk', 'Barang Keluar') DEFAULT 'Barang Masuk',
  jumlah INT NOT NULL DEFAULT 0,
  satuan ENUM('pcs', 'box', 'pack', 'botol', 'kg', 'liter', 'unit') DEFAULT 'pcs',
  pic VARCHAR(120) NOT NULL,
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Purchasing & Invoice
CREATE TABLE IF NOT EXISTS purchasing (
  id INT AUTO_INCREMENT PRIMARY KEY,
  unit_bisnis VARCHAR(100) NOT NULL,
  tanggal DATE NOT NULL,
  ro VARCHAR(100) NOT NULL,
  uraian TEXT NOT NULL,
  vendor VARCHAR(150) NOT NULL,
  nominal DECIMAL(15, 2) DEFAULT 0,
  status ENUM('RO', 'EMRR', 'MRR', 'Approval', 'Ditolak', 'Selesai') DEFAULT 'RO',
  no_emrr VARCHAR(100) DEFAULT '',
  no_mrr VARCHAR(100) DEFAULT '',
  approval VARCHAR(120) DEFAULT '',
  tgl_approval DATE DEFAULT NULL,
  invoice VARCHAR(100) DEFAULT '',
  tgl_invoice DATE DEFAULT NULL,
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. Business Trip & Claim
CREATE TABLE IF NOT EXISTS trips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  unit_bisnis VARCHAR(100) NOT NULL,
  karyawan VARCHAR(120) NOT NULL,
  nomor VARCHAR(100) NOT NULL,
  tujuan VARCHAR(150) NOT NULL,
  tanggal DATE NOT NULL,
  selesai DATE NOT NULL,
  sk VARCHAR(150) DEFAULT '',
  nominal DECIMAL(15, 2) DEFAULT 0,
  verifikasi ENUM('Belum Diperiksa', 'Sesuai SK', 'Perlu Revisi') DEFAULT 'Belum Diperiksa',
  status ENUM('Belum Diajukan', 'Dalam Proses', 'Selesai') DEFAULT 'Belum Diajukan',
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 6. Standar Operational Procedure (SOP)
CREATE TABLE IF NOT EXISTS sops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  unit_bisnis VARCHAR(100) NOT NULL,
  nama VARCHAR(200) NOT NULL,
  nomor VARCHAR(100) NOT NULL,
  departemen VARCHAR(120) NOT NULL,
  pic VARCHAR(120) NOT NULL,
  tanggal DATE NOT NULL,
  review DATE NOT NULL,
  status ENUM('Draft', 'Dalam Review', 'Aktif', 'Perlu Revisi', 'Tidak Berlaku') DEFAULT 'Draft',
  catatan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Sample Data
INSERT INTO business_units (kode, nama, lokasi, keterangan) VALUES
('BU-JKT-01', 'Jakarta Pusat', 'Gedung Graha Pusat', 'Kantor Pusat'),
('BU-JKT-02', 'Jakarta Selatan', 'Menara Selatan', 'Cabang Selatan'),
('BU-JKT-03', 'Jakarta Barat', 'Kompleks Barat', 'Cabang Barat');

INSERT INTO office_boys (nama, nik, unit_bisnis, no_hp, status) VALUES
('Budi Santoso', 'OB-001', 'Jakarta Pusat', '081234567890', 'Aktif'),
('Agus Wijaya', 'OB-002', 'Jakarta Pusat', '081298765432', 'Aktif');

INSERT INTO users (name, email, password, role, unit_bisnis) VALUES
('Putri Agtiningsih', 'putri@ga-jakarta.co.id', 'admin123', 'Admin', 'Jakarta')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO housekeeping (unit_bisnis, tanggal, lantai, ob, aktivitas, status, catatan) VALUES
('Jakarta Pusat', CURDATE(), 'Lantai 3 - Ruang Meeting', 'Budi Santoso', 'Pembersihan kaca, vacuum karpet, dan sanitasi meja', 'Selesai', 'Kondisi bersih dan rapi'),
('Jakarta Pusat', CURDATE(), 'Lantai 2 - Pantry', 'Agus Wijaya', 'Pembersihan dispenser, kulkas, dan area cuci', 'On Progress', 'Menunggu penggantian galon');

INSERT INTO licenses (bisnis_unit, nama_perizinan, pks_perizinan, tanggal_terbit, masa_berlaku, ownership, softfile, keterangan) VALUES
('Jakarta Pusat', 'Izin Domisili Perusahaan (SKDP)', 'Perizinan', DATE_SUB(CURDATE(), INTERVAL 355 DAY), DATE_ADD(CURDATE(), INTERVAL 10 DAY), 'Legal & GA', NULL, 'Segera proses perpanjangan ke PTSP'),
('Jakarta Selatan', 'PKS Sewa Gedung Graha', 'PKS', DATE_SUB(CURDATE(), INTERVAL 180 DAY), DATE_ADD(CURDATE(), INTERVAL 185 DAY), 'General Affair', NULL, 'Kontrak tahunan berjalan normal'),
('Jakarta Pusat', 'Sertifikat Laik Fungsi (SLF)', 'Perizinan', DATE_SUB(CURDATE(), INTERVAL 400 DAY), DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'HSE & GA', NULL, 'Sudah melewati masa berlaku, dalam proses audit');

INSERT INTO supplies (unit_bisnis, tanggal, barang, jenis, jumlah, satuan, pic, catatan) VALUES
('Jakarta Pusat', CURDATE(), 'Kertas A4 80gsm', 'Barang Masuk', 20, 'box', 'Rina', 'Stok bulanan'),
('Jakarta Pusat', CURDATE(), 'Tisu Wajah', 'Barang Keluar', 12, 'pack', 'Budi', 'Distribusi lantai 2 & 3');

INSERT INTO purchasing (unit_bisnis, tanggal, ro, uraian, vendor, nominal, status, no_emrr, no_mrr, approval, tgl_approval, invoice, tgl_invoice, catatan) VALUES
('Jakarta Pusat', CURDATE(), 'RO-2026-001', 'Pengadaan Kursi Ergonomis 10 Unit', 'PT Mebel Jaya', 25000000, 'Approval', 'EMRR-001', 'MRR-001', 'Direktur Operasional', CURDATE(), '', NULL, 'Menunggu pengiriman vendor');

INSERT INTO trips (unit_bisnis, karyawan, nomor, tujuan, tanggal, selesai, sk, nominal, verifikasi, status, catatan) VALUES
('Jakarta Pusat', 'Andi Pratama', 'SPD-2026-014', 'Surabaya', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'SK-DIR-04/2025', 4500000, 'Sesuai SK', 'Dalam Proses', 'Tiket & hotel terlampir');

INSERT INTO sops (unit_bisnis, nama, nomor, departemen, pic, tanggal, review, status, catatan) VALUES
('Jakarta Pusat', 'SOP Pemeliharaan Gedung & Fasilitas', 'SOP-GA-001', 'General Affair', 'Putri Agtiningsih', DATE_SUB(CURDATE(), INTERVAL 90 DAY), DATE_ADD(CURDATE(), INTERVAL 275 DAY), 'Aktif', 'Berlaku untuk seluruh cabang Jakarta');
