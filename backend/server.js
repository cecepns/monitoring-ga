const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const dotenv = require("dotenv");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure upload directory exists
const UPLOAD_DIR = path.join(__dirname, "uploads-monitoring-ga");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOAD_DIR));

// Multer configuration for PDF / softfile uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".png", ".jpg", ".jpeg", ".doc", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error("Format file tidak didukung (gunakan PDF, JPG, PNG, DOC/DOCX)"));
  },
});

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "monitoring_ga",
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});

// Module configurations for generic CRUD
const MODULES = {
  housekeeping: {
    table: "housekeeping",
    dateColumn: "tanggal",
    searchColumns: ["unit_bisnis", "lantai", "ob", "aktivitas", "status", "catatan"],
    allowedFields: ["unit_bisnis", "tanggal", "lantai", "ob", "aktivitas", "status", "catatan", "dokumen_pendukung", "link_gdrive", "foto_temuan", "foto_setelah"],
    requiredFields: ["unit_bisnis", "tanggal", "lantai", "ob", "aktivitas"],
  },
  licenses: {
    table: "licenses",
    dateColumn: "masa_berlaku",
    searchColumns: ["bisnis_unit", "nama_perizinan", "pks_perizinan", "ownership", "keterangan"],
    allowedFields: [
      "bisnis_unit",
      "nama_perizinan",
      "pks_perizinan",
      "tanggal_terbit",
      "masa_berlaku",
      "ownership",
      "softfile",
      "link_gdrive",
      "keterangan",
    ],
    requiredFields: ["bisnis_unit", "nama_perizinan", "tanggal_terbit", "masa_berlaku", "ownership"],
  },
  supplies: {
    table: "supplies",
    dateColumn: "tanggal",
    searchColumns: ["unit_bisnis", "kode_barang", "barang", "jenis", "pic", "catatan"],
    allowedFields: ["unit_bisnis", "tanggal", "kode_barang", "barang", "jenis", "jumlah", "satuan", "pic", "catatan", "dokumen_pendukung", "link_gdrive"],
    requiredFields: ["unit_bisnis", "tanggal", "barang", "jenis", "jumlah", "pic"],
  },
  purchasing: {
    table: "purchasing",
    dateColumn: "tanggal",
    searchColumns: ["unit_bisnis", "ro", "no_pra_ro", "uraian", "no_mrr", "status", "catatan"],
    allowedFields: [
      "unit_bisnis",
      "tanggal",
      "uraian",
      "pra_ro_date",
      "no_pra_ro",
      "ro",
      "mrr_date",
      "no_mrr",
      "npb_date",
      "status",
      "catatan",
      "dokumen_pendukung",
      "link_gdrive",
    ],
    requiredFields: ["uraian", "tanggal", "unit_bisnis"],
  },
  trips: {
    table: "trips",
    dateColumn: "tanggal",
    searchColumns: ["unit_bisnis", "karyawan", "nomor", "tujuan", "verifikasi", "status"],
    allowedFields: [
      "unit_bisnis",
      "karyawan",
      "nomor",
      "tujuan",
      "tanggal",
      "selesai",
      "sk",
      "nominal",
      "verifikasi",
      "status",
      "catatan",
      "dokumen_pendukung",
      "link_gdrive",
    ],
    requiredFields: ["unit_bisnis", "karyawan", "nomor", "tujuan", "tanggal", "selesai"],
  },
  sops: {
    table: "sops",
    dateColumn: "tanggal",
    searchColumns: ["unit_bisnis", "nama", "nomor", "departemen", "pic", "status"],
    allowedFields: ["unit_bisnis", "nama", "nomor", "departemen", "pic", "tanggal", "review", "status", "catatan", "dokumen_pendukung", "link_gdrive"],
    requiredFields: ["unit_bisnis", "nama", "nomor", "departemen", "pic", "tanggal", "review"],
  },
  users: {
    table: "users",
    dateColumn: "created_at",
    searchColumns: ["name", "email", "role", "unit_bisnis"],
    allowedFields: ["name", "email", "password", "role", "unit_bisnis"],
    requiredFields: ["name", "email", "role"],
  },
  business_units: {
    table: "business_units",
    dateColumn: "created_at",
    searchColumns: ["kode", "nama", "lokasi", "keterangan"],
    allowedFields: ["kode", "nama", "lokasi", "keterangan"],
    requiredFields: ["kode", "nama"],
  },
  office_boys: {
    table: "office_boys",
    dateColumn: "created_at",
    searchColumns: ["nama", "nik", "unit_bisnis", "no_hp", "status"],
    allowedFields: ["nama", "nik", "unit_bisnis", "no_hp", "status"],
    requiredFields: ["nama", "unit_bisnis"],
  },
  vendors: {
    table: "vendors",
    dateColumn: "created_at",
    searchColumns: ["kode", "nama", "kategori", "pic", "no_hp", "alamat"],
    allowedFields: ["kode", "nama", "kategori", "pic", "no_hp", "alamat"],
    requiredFields: ["nama"],
  },
  departments: {
    table: "departments",
    dateColumn: "created_at",
    searchColumns: ["kode", "nama", "keterangan"],
    allowedFields: ["kode", "nama", "keterangan"],
    requiredFields: ["nama"],
  },
  tasks: {
    table: "tasks",
    dateColumn: "dari_tanggal",
    searchColumns: ["tugas", "status", "link_tugas", "keterangan"],
    allowedFields: ["tugas", "dari_tanggal", "deadline", "link_tugas", "status", "keterangan"],
    requiredFields: ["tugas", "dari_tanggal", "deadline"],
  },
  items: {
    table: "items",
    dateColumn: "created_at",
    searchColumns: ["kode_barang", "nama", "satuan", "keterangan"],
    allowedFields: ["kode_barang", "nama", "satuan", "keterangan"],
    requiredFields: ["nama", "satuan"],
  },
};

// Helper: sanitize payload to allowed fields & convert empty strings on nullable dates
const pickFields = (body, allowedFields) => {
  const data = {};
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      if ((key.startsWith("tgl_") || key.endsWith("_date") || key === "softfile") && body[key] === "") {
        data[key] = null;
      } else {
        data[key] = body[key];
      }
    }
  }
  return data;
};

// Auth routes
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email dan password wajib diisi" });
    }
    const [rows] = await pool.query(
      "SELECT id, name, email, role, unit_bisnis FROM users WHERE email = ? AND password = ? LIMIT 1",
      [email, password]
    );
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Email atau password salah" });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/api/auth/profile", async (req, res) => {
  try {
    const userId = req.query.id;
    const [rows] = userId
      ? await pool.query("SELECT id, name, email, role, unit_bisnis FROM users WHERE id = ? LIMIT 1", [userId])
      : await pool.query("SELECT id, name, email, role, unit_bisnis FROM users LIMIT 1");
    res.json({ success: true, data: rows[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put("/api/auth/profile", async (req, res) => {
  try {
    const { id, name, email, unit_bisnis, password } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: "Nama dan email wajib diisi" });
    }
    if (password) {
      await pool.query("UPDATE users SET name = ?, email = ?, unit_bisnis = ?, password = ? WHERE id = ?", [
        name,
        email,
        unit_bisnis || "Jakarta",
        password,
        id || 1,
      ]);
    } else {
      await pool.query("UPDATE users SET name = ?, email = ?, unit_bisnis = ? WHERE id = ?", [
        name,
        email,
        unit_bisnis || "Jakarta",
        id || 1,
      ]);
    }
    const [rows] = await pool.query("SELECT id, name, email, role, unit_bisnis FROM users WHERE id = ?", [id || 1]);
    res.json({ success: true, data: rows[0], message: "Profil berhasil diperbarui" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Dashboard summary + 2-week license expiration reminders
app.get("/api/dashboard", async (req, res) => {
  try {
    const [[hkCount]] = await pool.query("SELECT COUNT(*) AS total, SUM(status = 'Selesai') AS selesai FROM housekeeping");
    const [[licCount]] = await pool.query("SELECT COUNT(*) AS total FROM licenses");
    const [[supCount]] = await pool.query("SELECT COUNT(*) AS total FROM supplies");
    const [[purCount]] = await pool.query("SELECT COUNT(*) AS total, SUM(status != 'Done' AND status != 'Cancel') AS terbuka FROM purchasing");
    const [[tripCount]] = await pool.query("SELECT COUNT(*) AS total, SUM(status != 'Selesai') AS proses FROM trips");
    const [[sopCount]] = await pool.query("SELECT COUNT(*) AS total, SUM(status = 'Aktif') AS aktif FROM sops");

    // Licenses expiring within 14 days (or already expired)
    const [expiringLicenses] = await pool.query(
      `SELECT id, bisnis_unit, nama_perizinan, pks_perizinan, tanggal_terbit, masa_berlaku, ownership, softfile, keterangan,
              DATEDIFF(masa_berlaku, CURDATE()) AS days_left
       FROM licenses
       WHERE DATEDIFF(masa_berlaku, CURDATE()) <= 14
       ORDER BY masa_berlaku ASC`
    );

    res.json({
      success: true,
      data: {
        counts: {
          housekeeping: { total: hkCount.total || 0, selesai: Number(hkCount.selesai) || 0 },
          licenses: { total: licCount.total || 0, expiring: expiringLicenses.length },
          supplies: { total: supCount.total || 0 },
          purchasing: { total: purCount.total || 0, terbuka: Number(purCount.terbuka) || 0 },
          trips: { total: tripCount.total || 0, proses: Number(tripCount.proses) || 0 },
          sops: { total: sopCount.total || 0, aktif: Number(sopCount.aktif) || 0 },
        },
        expiringLicenses,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Bulk import Master Barang
app.post("/api/items/bulk", async (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const valid = items
      .filter((i) => i && String(i.nama || "").trim() !== "")
      .map((i) => [
        String(i.kode_barang || "").trim(),
        String(i.nama || "").trim(),
        String(i.satuan || "pcs").trim() || "pcs",
        String(i.keterangan || "").trim(),
      ]);

    if (valid.length === 0) {
      return res.status(400).json({ success: false, message: "Tidak ada data barang valid untuk diimport" });
    }

    await pool.query("INSERT INTO items (kode_barang, nama, satuan, keterangan) VALUES ?", [valid]);
    res.status(201).json({ success: true, message: `${valid.length} barang berhasil diimport` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Stock summary per item for Household Supplies
app.get("/api/supplies/stock", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        MAX(NULLIF(TRIM(kode_barang), '')) AS kode_barang,
        MAX(TRIM(barang)) AS barang,
        LOWER(TRIM(satuan)) AS satuan,
        SUM(CASE WHEN jenis = 'Barang Masuk' THEN jumlah ELSE 0 END) AS total_masuk,
        SUM(CASE WHEN jenis = 'Barang Keluar' THEN jumlah ELSE 0 END) AS total_keluar,
        SUM(CASE WHEN jenis = 'Barang Masuk' THEN jumlah ELSE -jumlah END) AS sisa_stok
      FROM supplies
      GROUP BY UPPER(TRIM(barang)), LOWER(TRIM(satuan))
      ORDER BY sisa_stok ASC, barang ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Register CRUD routes for all modules
Object.entries(MODULES).forEach(([key, config]) => {
  const basePath = `/api/${key}`;

  // GET list with pagination, search, sort, date range filter
  app.get(basePath, async (req, res) => {
    try {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const limit = Math.min(1000, Math.max(1, parseInt(req.query.limit, 10) || 10));
      const offset = (page - 1) * limit;
      const search = (req.query.search || "").trim();
      const startDate = (req.query.startDate || "").trim();
      const endDate = (req.query.endDate || "").trim();
      const status = (req.query.status || "").trim();

      const sortBy = config.allowedFields.includes(req.query.sortBy) ? req.query.sortBy : "id";
      const sortOrder = req.query.sortOrder === "ASC" ? "ASC" : "DESC";

      const conditions = [];
      const params = [];

      if (search) {
        const searchClauses = config.searchColumns.map((col) => `${col} LIKE ?`).join(" OR ");
        conditions.push(`(${searchClauses})`);
        config.searchColumns.forEach(() => params.push(`%${search}%`));
      }

      if (startDate && endDate) {
        conditions.push(`${config.dateColumn} BETWEEN ? AND ?`);
        params.push(startDate, endDate);
      } else if (startDate) {
        conditions.push(`${config.dateColumn} >= ?`);
        params.push(startDate);
      } else if (endDate) {
        conditions.push(`${config.dateColumn} <= ?`);
        params.push(endDate);
      }

      if (status && config.allowedFields.includes("status")) {
        conditions.push("status = ?");
        params.push(status);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const [[{ total }]] = await pool.query(
        `SELECT COUNT(*) AS total FROM ${config.table} ${whereClause}`,
        params
      );

      let selectExtra = "";
      if (key === "licenses") {
        selectExtra = ", DATEDIFF(masa_berlaku, CURDATE()) AS days_left";
      }

      const [rows] = await pool.query(
        `SELECT *${selectExtra} FROM ${config.table} ${whereClause} ORDER BY ${sortBy} ${sortOrder} LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      res.json({
        success: true,
        data: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // POST create (with optional file upload)
  const createHandler = async (req, res) => {
    try {
      const payload = pickFields(req.body, config.allowedFields);
      if (req.file) {
        payload.softfile = `/uploads/${req.file.filename}`;
      }
      if (req.files) {
        if (req.files.softfile?.[0]) payload.softfile = `/uploads/${req.files.softfile[0].filename}`;
        if (req.files.dokumen_pendukung?.[0]) payload.dokumen_pendukung = `/uploads/${req.files.dokumen_pendukung[0].filename}`;
        if (req.files.foto_temuan?.[0]) payload.foto_temuan = `/uploads/${req.files.foto_temuan[0].filename}`;
        if (req.files.foto_setelah?.[0]) payload.foto_setelah = `/uploads/${req.files.foto_setelah[0].filename}`;
        if (req.files.foto_setelah?.[0]) payload.foto_setelah = `/uploads/${req.files.foto_setelah[0].filename}`;
      }

      for (const reqField of config.requiredFields) {
        if (!payload[reqField] && payload[reqField] !== 0) {
          return res.status(400).json({ success: false, message: `Field ${reqField} wajib diisi` });
        }
      }

      const cols = Object.keys(payload);
      const placeholders = cols.map(() => "?").join(", ");
      const values = Object.values(payload);

      const [result] = await pool.query(
        `INSERT INTO ${config.table} (${cols.join(", ")}) VALUES (${placeholders})`,
        values
      );

      res.status(201).json({
        success: true,
        data: { id: result.insertId, ...payload },
        message: "Data berhasil ditambahkan",
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  };

  // PUT update
  const updateHandler = async (req, res) => {
    try {
      const { id } = req.params;
      const payload = pickFields(req.body, config.allowedFields);
      if (req.file) {
        payload.softfile = `/uploads/${req.file.filename}`;
      }
      if (req.files) {
        if (req.files.softfile?.[0]) payload.softfile = `/uploads/${req.files.softfile[0].filename}`;
        if (req.files.dokumen_pendukung?.[0]) payload.dokumen_pendukung = `/uploads/${req.files.dokumen_pendukung[0].filename}`;
        if (req.files.foto_temuan?.[0]) payload.foto_temuan = `/uploads/${req.files.foto_temuan[0].filename}`;
        if (req.files.foto_setelah?.[0]) payload.foto_setelah = `/uploads/${req.files.foto_setelah[0].filename}`;
        if (req.files.foto_setelah?.[0]) payload.foto_setelah = `/uploads/${req.files.foto_setelah[0].filename}`;
      }

      const cols = Object.keys(payload);
      if (cols.length === 0) {
        return res.status(400).json({ success: false, message: "Tidak ada data yang diperbarui" });
      }

      const setClause = cols.map((col) => `${col} = ?`).join(", ");
      const values = [...Object.values(payload), id];

      const [result] = await pool.query(`UPDATE ${config.table} SET ${setClause} WHERE id = ?`, values);
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: "Data tidak ditemukan" });
      }

      res.json({ success: true, message: "Data berhasil diperbarui" });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  };

  const uploadFields = upload.fields([
    { name: "softfile", maxCount: 1 },
    { name: "dokumen_pendukung", maxCount: 1 },
    { name: "foto_temuan", maxCount: 1 },
    { name: "foto_setelah", maxCount: 1 },
  ]);

  app.post(basePath, uploadFields, createHandler);
  app.put(`${basePath}/:id`, uploadFields, updateHandler);

  // DELETE
  app.delete(`${basePath}/:id`, async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await pool.query(`DELETE FROM ${config.table} WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: "Data tidak ditemukan" });
      }
      res.json({ success: true, message: "Data berhasil dihapus" });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  res.status(400).json({ success: false, message: err.message || "Terjadi kesalahan pada server" });
});

// Auto-ensure master tables exist on startup
async function ensureMasterTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS business_units (
        id INT AUTO_INCREMENT PRIMARY KEY,
        kode VARCHAR(50) NOT NULL,
        nama VARCHAR(120) NOT NULL,
        lokasi VARCHAR(150) DEFAULT '',
        keterangan TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS office_boys (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(120) NOT NULL,
        nik VARCHAR(50) DEFAULT '',
        unit_bisnis VARCHAR(100) NOT NULL,
        no_hp VARCHAR(30) DEFAULT '',
        status ENUM('Aktif', 'Nonaktif') DEFAULT 'Aktif',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    const [[{ buCount }]] = await pool.query("SELECT COUNT(*) AS buCount FROM business_units");
    if (buCount === 0) {
      await pool.query(`
        INSERT INTO business_units (kode, nama, lokasi, keterangan) VALUES
        ('BU-JKT-01', 'Jakarta Pusat', 'Gedung Graha Pusat', 'Kantor Pusat'),
        ('BU-JKT-02', 'Jakarta Selatan', 'Menara Selatan', 'Cabang Selatan'),
        ('BU-JKT-03', 'Jakarta Barat', 'Kompleks Barat', 'Cabang Barat')
      `);
    }

    const [[{ obCount }]] = await pool.query("SELECT COUNT(*) AS obCount FROM office_boys");
    if (obCount === 0) {
      await pool.query(`
        INSERT INTO office_boys (nama, nik, unit_bisnis, no_hp, status) VALUES
        ('Budi Santoso', 'OB-001', 'Jakarta Pusat', '081234567890', 'Aktif'),
        ('Agus Wijaya', 'OB-002', 'Jakarta Pusat', '081298765432', 'Aktif')
      `);
    }

    await pool.query(`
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
      )
    `);
    const [[{ vendorCount }]] = await pool.query("SELECT COUNT(*) AS vendorCount FROM vendors");
    if (vendorCount === 0) {
      await pool.query(`
        INSERT INTO vendors (kode, nama, kategori, pic, no_hp, alamat) VALUES
        ('VND-001', 'PT Mebel Jaya', 'Furniture & Perlengkapan', 'Hendra', '081122334455', 'Jakarta Barat'),
        ('VND-002', 'CV Berkah ATK', 'Alat Tulis Kantor', 'Siti', '081344556677', 'Jakarta Pusat')
      `);
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS departments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        kode VARCHAR(50) DEFAULT '',
        nama VARCHAR(120) NOT NULL,
        keterangan TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    const [[{ deptCount }]] = await pool.query("SELECT COUNT(*) AS deptCount FROM departments");
    if (deptCount === 0) {
      await pool.query(`
        INSERT INTO departments (kode, nama, keterangan) VALUES
        ('DEPT-GA', 'General Affair', 'Operasional & Fasilitas Umum'),
        ('DEPT-HR', 'Human Resources', 'SDM & Personalia'),
        ('DEPT-FIN', 'Finance & Accounting', 'Keuangan & Perpajakan'),
        ('DEPT-IT', 'Information Technology', 'Sistem & Infrastruktur IT')
      `);
    }

    // Ensure attachment & gdrive columns exist on operational tables
    const alterStatements = [
      "ALTER TABLE housekeeping ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE housekeeping ADD COLUMN link_gdrive VARCHAR(500) DEFAULT ''",
      "ALTER TABLE housekeeping ADD COLUMN foto_temuan VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE licenses ADD COLUMN link_gdrive VARCHAR(500) DEFAULT ''",
      "ALTER TABLE supplies ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE supplies ADD COLUMN link_gdrive VARCHAR(500) DEFAULT ''",
      "ALTER TABLE purchasing ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE purchasing ADD COLUMN link_gdrive VARCHAR(500) DEFAULT ''",
      "ALTER TABLE trips ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE trips ADD COLUMN link_gdrive VARCHAR(500) DEFAULT ''",
      "ALTER TABLE sops ADD COLUMN dokumen_pendukung VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE sops ADD COLUMN link_gdrive VARCHAR(500) DEFAULT ''",
      "ALTER TABLE purchasing ADD COLUMN pra_ro_date DATE DEFAULT NULL",
      "ALTER TABLE purchasing ADD COLUMN no_pra_ro VARCHAR(100) DEFAULT ''",
      "ALTER TABLE purchasing ADD COLUMN mrr_date DATE DEFAULT NULL",
      "ALTER TABLE purchasing ADD COLUMN npb_date DATE DEFAULT NULL",
      "ALTER TABLE purchasing MODIFY COLUMN status VARCHAR(50) DEFAULT 'On progress'",
      "ALTER TABLE supplies ADD COLUMN kode_barang VARCHAR(100) DEFAULT ''",
      "ALTER TABLE housekeeping ADD COLUMN foto_setelah VARCHAR(255) DEFAULT NULL",
      "ALTER TABLE tasks ADD COLUMN keterangan TEXT",
    ];
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tugas VARCHAR(255) NOT NULL,
        dari_tanggal DATE NOT NULL,
        deadline DATE NOT NULL,
        link_tugas VARCHAR(500) DEFAULT '',
        status VARCHAR(50) DEFAULT 'Not started',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        kode_barang VARCHAR(100) DEFAULT '',
        nama VARCHAR(150) NOT NULL,
        satuan VARCHAR(50) DEFAULT 'pcs',
        keterangan TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    for (const sql of alterStatements) {
      try {
        await pool.query(sql);
      } catch {
        // Column already exists
      }
    }
  } catch (err) {
    console.error("Auto-migration warning:", err.message);
  }
}

app.listen(PORT, async () => {
  await ensureMasterTables();
  console.log(`Monitoring GA Backend running on http://localhost:${PORT}`);
});
