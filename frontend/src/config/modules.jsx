import { API_ENDPOINTS } from "@/utils/endpoints";
import { formatCurrencyID, formatDateID } from "@/utils/excel";

const ASSET_URL =
  import.meta.env.VITE_ASSET_URL ||
  "https://api.kingcreativestudio.my.id/monitoring-ga";

const isImageFile = (path) =>
  /\.(jpg|jpeg|png|webp|gif)$/i.test(String(path || ""));

const renderFilePreview = (path, label, badgeClass) => {
  const url = `${ASSET_URL}${path}`;
  if (isImageFile(path)) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        title={`Lihat ${label}`}
        className="group relative block h-10 w-10 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shadow-2xs"
      >
        <img
          src={url}
          alt={label}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-110"
        />
      </a>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${badgeClass}`}
    >
      {label}
    </a>
  );
};

const renderAttachments = (row) => {
  const hasAny =
    row.dokumen_pendukung ||
    row.foto_temuan ||
    row.foto_setelah ||
    row.link_gdrive;
  if (!hasAny) return <span className="text-xs text-slate-400">-</span>;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {row.dokumen_pendukung &&
        renderFilePreview(
          row.dokumen_pendukung,
          "Dokumen",
          "bg-slate-100 text-slate-700 hover:bg-slate-200"
        )}
      {row.foto_temuan &&
        renderFilePreview(
          row.foto_temuan,
          "Foto Sebelum",
          "bg-amber-50 text-amber-700 hover:bg-amber-100"
        )}
      {row.foto_setelah &&
        renderFilePreview(
          row.foto_setelah,
          "Foto Sesudah",
          "bg-sky-50 text-sky-700 hover:bg-sky-100"
        )}
      {row.link_gdrive && (
        <a
          href={row.link_gdrive}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
        >
          GDrive
        </a>
      )}
    </div>
  );
};

export const MODULE_CONFIGS = {
  housekeeping: {
    title: "Housekeeping & OB",
    subtitle: "Monitoring kebersihan lantai dan aktivitas Office Boy",
    addLabel: "Tambah Checklist",
    endpoint: API_ENDPOINTS.HOUSEKEEPING,
    fileName: "housekeeping-ob",
    nameField: "aktivitas",
    columns: [
      { key: "unit_bisnis", label: "Unit Bisnis" },
      {
        key: "tanggal",
        label: "Tanggal",
        render: (r) => formatDateID(r.tanggal),
        exportValue: (r) => formatDateID(r.tanggal),
      },
      { key: "lantai", label: "Lantai / Area" },
      { key: "ob", label: "Nama OB" },
      { key: "aktivitas", label: "Aktivitas" },
      { key: "status", label: "Status" },
      { key: "catatan", label: "Catatan" },
      { key: "dokumen_pendukung", label: "Lampiran", render: renderAttachments },
    ],
    fields: [
      { name: "unit_bisnis", label: "Unit Bisnis", type: "dynamic-select", source: "business_units", required: true },
      { name: "tanggal", label: "Tanggal", type: "date", required: true },
      { name: "lantai", label: "Lantai / Area", type: "text", required: true },
      { name: "ob", label: "Nama OB", type: "dynamic-select", source: "office_boys", required: true },
      { name: "aktivitas", label: "Aktivitas / Checklist", type: "text", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Belum Dikerjakan", "On Progress", "Selesai"],
        defaultValue: "Belum Dikerjakan",
      },
      { name: "catatan", label: "Temuan / Catatan", type: "textarea", fullWidth: true },
      { name: "dokumen_pendukung", label: "Dokumen Pendukung (PDF)", type: "file", accept: ".pdf,.png,.jpg,.jpeg", fullWidth: true },
      { name: "link_gdrive", label: "Link Google Drive", type: "url", placeholder: "https://drive.google.com/...", fullWidth: true },
      { name: "foto_temuan", label: "Foto Temuan / Sebelum Perbaikan (JPG/PNG)", type: "file", accept: ".jpg,.jpeg,.png", fullWidth: true },
      { name: "foto_setelah", label: "Foto Setelah Perbaikan (JPG/PNG)", type: "file", accept: ".jpg,.jpeg,.png", fullWidth: true },
    ],
  },
  supplies: {
    title: "Household Supplies",
    subtitle: "Monitoring kebutuhan rumah tangga dengan transaksi barang masuk dan keluar",
    addLabel: "Catat Transaksi",
    endpoint: API_ENDPOINTS.SUPPLIES,
    fileName: "household-supplies",
    nameField: "barang",
    columns: [
      { key: "unit_bisnis", label: "Unit Bisnis" },
      {
        key: "tanggal",
        label: "Tanggal",
        render: (r) => formatDateID(r.tanggal),
        exportValue: (r) => formatDateID(r.tanggal),
      },
      { key: "kode_barang", label: "Kode Barang" },
      { key: "barang", label: "Nama Barang" },
      { key: "jenis", label: "Jenis Transaksi" },
      {
        key: "jumlah",
        label: "Jumlah",
        render: (r) => `${r.jumlah} ${r.satuan}`,
        exportValue: (r) => `${r.jumlah} ${r.satuan}`,
      },
      { key: "pic", label: "PIC / Penerima" },
      { key: "catatan", label: "Keterangan" },
      { key: "dokumen_pendukung", label: "Lampiran", render: renderAttachments },
    ],
    fields: [
      { name: "unit_bisnis", label: "Unit Bisnis", type: "dynamic-select", source: "business_units", required: true },
      { name: "tanggal", label: "Tanggal Transaksi", type: "date", required: true },
      { name: "kode_barang", label: "Kode Barang", type: "text" },
      { name: "barang", label: "Nama Barang", type: "dynamic-select", source: "items", required: true },
      {
        name: "jenis",
        label: "Jenis Transaksi",
        type: "select",
        options: ["Barang Masuk", "Barang Keluar"],
        defaultValue: "Barang Masuk",
      },
      { name: "jumlah", label: "Jumlah", type: "number", required: true },
      {
        name: "satuan",
        label: "Satuan",
        type: "select",
        options: ["pcs", "box", "pack", "botol", "kg", "liter", "unit"],
        defaultValue: "pcs",
      },
      { name: "pic", label: "PIC / Penerima", type: "text", required: true },
      { name: "catatan", label: "Keterangan", type: "textarea", fullWidth: true },
      { name: "dokumen_pendukung", label: "Dokumen Pendukung (PDF/Gambar)", type: "file", accept: ".pdf,.png,.jpg,.jpeg", fullWidth: true },
      { name: "link_gdrive", label: "Link Google Drive", type: "url", placeholder: "https://drive.google.com/...", fullWidth: true },
    ],
  },
  purchasing: {
    title: "Purchasing & Invoice",
    subtitle: "Monitoring proses Pra-RO, RO, MRR, NPB, dan status pengadaan",
    addLabel: "Tambah Monitoring",
    endpoint: API_ENDPOINTS.PURCHASING,
    fileName: "purchasing-invoice",
    nameField: "uraian",
    columns: [
      { key: "uraian", label: "Deskripsi" },
      {
        key: "tanggal",
        label: "Req Date",
        render: (r) => formatDateID(r.tanggal),
        exportValue: (r) => formatDateID(r.tanggal),
      },
      { key: "unit_bisnis", label: "BU" },
      {
        key: "pra_ro_date",
        label: "Pra-RO Date",
        render: (r) => formatDateID(r.pra_ro_date),
        exportValue: (r) => formatDateID(r.pra_ro_date),
      },
      { key: "no_pra_ro", label: "No Pra RO" },
      { key: "ro", label: "No RO" },
      {
        key: "mrr_date",
        label: "MRR Date",
        render: (r) => formatDateID(r.mrr_date),
        exportValue: (r) => formatDateID(r.mrr_date),
      },
      { key: "no_mrr", label: "No. MRR" },
      {
        key: "npb_date",
        label: "NPB Date",
        render: (r) => formatDateID(r.npb_date),
        exportValue: (r) => formatDateID(r.npb_date),
      },
      { key: "status", label: "Status" },
      { key: "catatan", label: "Notes" },
      { key: "dokumen_pendukung", label: "Lampiran", render: renderAttachments },
    ],
    fields: [
      { name: "uraian", label: "Deskripsi", type: "text", required: true, fullWidth: true },
      { name: "tanggal", label: "Req Date", type: "date", required: true },
      { name: "unit_bisnis", label: "BU", type: "dynamic-select", source: "business_units", required: true },
      { name: "pra_ro_date", label: "Pra-RO Date", type: "date" },
      { name: "no_pra_ro", label: "No Pra RO", type: "text" },
      { name: "ro", label: "No RO", type: "text" },
      { name: "mrr_date", label: "MRR Date", type: "date" },
      { name: "no_mrr", label: "No. MRR", type: "text" },
      { name: "npb_date", label: "NPB Date", type: "date" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Done", "On progress", "Pending", "Waiting Approval", "Cancel"],
        defaultValue: "On progress",
      },
      { name: "catatan", label: "Notes", type: "textarea", fullWidth: true },
      { name: "dokumen_pendukung", label: "Dokumen Pendukung (PDF/Gambar)", type: "file", accept: ".pdf,.png,.jpg,.jpeg", fullWidth: true },
      { name: "link_gdrive", label: "Link Google Drive", type: "url", placeholder: "https://drive.google.com/...", fullWidth: true },
    ],
  },
  trips: {
    title: "Business Trip & Claim",
    subtitle: "Monitoring penyelesaian perjalanan dinas dan pemeriksaan klaim sesuai SK",
    addLabel: "Tambah Perjalanan",
    endpoint: API_ENDPOINTS.TRIPS,
    fileName: "business-trip-claim",
    nameField: "nomor",
    columns: [
      { key: "unit_bisnis", label: "Unit Bisnis" },
      { key: "karyawan", label: "Nama Karyawan" },
      { key: "nomor", label: "Nomor SPD" },
      { key: "tujuan", label: "Tujuan" },
      {
        key: "tanggal",
        label: "Tgl Berangkat",
        render: (r) => formatDateID(r.tanggal),
        exportValue: (r) => formatDateID(r.tanggal),
      },
      {
        key: "nominal",
        label: "Nominal Klaim",
        render: (r) => formatCurrencyID(r.nominal),
        exportValue: (r) => formatCurrencyID(r.nominal),
      },
      { key: "verifikasi", label: "Verifikasi" },
      { key: "status", label: "Status" },
      { key: "dokumen_pendukung", label: "Lampiran", render: renderAttachments },
    ],
    fields: [
      { name: "unit_bisnis", label: "Unit Bisnis", type: "dynamic-select", source: "business_units", required: true },
      { name: "karyawan", label: "Nama Karyawan", type: "text", required: true },
      { name: "nomor", label: "Nomor Perjalanan Dinas", type: "text", required: true },
      { name: "tujuan", label: "Tujuan Perjalanan", type: "text", required: true },
      { name: "tanggal", label: "Tanggal Berangkat", type: "date", required: true },
      { name: "selesai", label: "Tanggal Kembali", type: "date", required: true },
      { name: "sk", label: "Referensi SK / Ketentuan", type: "text" },
      { name: "nominal", label: "Nominal Klaim (Rp)", type: "number" },
      {
        name: "verifikasi",
        label: "Hasil Verifikasi",
        type: "select",
        options: ["Belum Diperiksa", "Sesuai SK", "Perlu Revisi"],
        defaultValue: "Belum Diperiksa",
      },
      {
        name: "status",
        label: "Status Penyelesaian",
        type: "select",
        options: ["Belum Diajukan", "Dalam Proses", "Selesai"],
        defaultValue: "Belum Diajukan",
      },
      { name: "catatan", label: "Catatan Pemeriksaan", type: "textarea", fullWidth: true },
      { name: "dokumen_pendukung", label: "Dokumen Pendukung (PDF/Gambar)", type: "file", accept: ".pdf,.png,.jpg,.jpeg", fullWidth: true },
      { name: "link_gdrive", label: "Link Google Drive", type: "url", placeholder: "https://drive.google.com/...", fullWidth: true },
    ],
  },
  sop: {
    title: "Standar Operational Procedure (SOP)",
    subtitle: "Monitoring daftar SOP, status dokumen, dan jadwal peninjauan berkala",
    addLabel: "Tambah SOP",
    endpoint: API_ENDPOINTS.SOPS,
    fileName: "standar-operational-procedure",
    nameField: "nama",
    columns: [
      { key: "unit_bisnis", label: "Unit Bisnis" },
      { key: "nama", label: "Nama SOP" },
      { key: "nomor", label: "Nomor SOP" },
      { key: "departemen", label: "Departemen" },
      { key: "pic", label: "PIC" },
      {
        key: "tanggal",
        label: "Tgl Berlaku",
        render: (r) => formatDateID(r.tanggal),
        exportValue: (r) => formatDateID(r.tanggal),
      },
      {
        key: "review",
        label: "Tgl Review",
        render: (r) => formatDateID(r.review),
        exportValue: (r) => formatDateID(r.review),
      },
      { key: "status", label: "Status SOP" },
      { key: "dokumen_pendukung", label: "Lampiran", render: renderAttachments },
    ],
    fields: [
      { name: "unit_bisnis", label: "Unit Bisnis", type: "dynamic-select", source: "business_units", required: true },
      { name: "nama", label: "Nama SOP", type: "text", required: true },
      { name: "nomor", label: "Nomor Dokumen SOP", type: "text", required: true },
      { name: "departemen", label: "Departemen / Fungsi", type: "dynamic-select", source: "departments", required: true },
      { name: "pic", label: "PIC / Penanggung Jawab", type: "text", required: true },
      { name: "tanggal", label: "Tanggal Berlaku", type: "date", required: true },
      { name: "review", label: "Tanggal Review Berikutnya", type: "date", required: true },
      {
        name: "status",
        label: "Status SOP",
        type: "select",
        options: ["Draft", "Dalam Review", "Aktif", "Perlu Revisi", "Tidak Berlaku"],
        defaultValue: "Draft",
      },
      { name: "catatan", label: "Catatan / Keterangan", type: "textarea", fullWidth: true },
      { name: "dokumen_pendukung", label: "Dokumen Pendukung (PDF/Gambar)", type: "file", accept: ".pdf,.png,.jpg,.jpeg", fullWidth: true },
      { name: "link_gdrive", label: "Link Google Drive", type: "url", placeholder: "https://drive.google.com/...", fullWidth: true },
    ],
  },
  business_units: {
    title: "Master Unit Bisnis",
    subtitle: "Kelola daftar unit bisnis (BU) untuk referensi seluruh modul",
    addLabel: "Tambah Unit Bisnis",
    endpoint: API_ENDPOINTS.BUSINESS_UNITS,
    fileName: "master-unit-bisnis",
    nameField: "nama",
    columns: [
      { key: "kode", label: "Kode BU" },
      { key: "nama", label: "Nama Unit Bisnis" },
      { key: "lokasi", label: "Lokasi / Gedung" },
      { key: "keterangan", label: "Keterangan" },
    ],
    fields: [
      { name: "kode", label: "Kode BU", type: "text", required: true },
      { name: "nama", label: "Nama Unit Bisnis", type: "text", required: true },
      { name: "lokasi", label: "Lokasi / Gedung", type: "text", fullWidth: true },
      { name: "keterangan", label: "Keterangan", type: "textarea", fullWidth: true },
    ],
  },
  office_boys: {
    title: "Master OB (Office Boy)",
    subtitle: "Kelola daftar Office Boy dan penempatan unit bisnis",
    addLabel: "Tambah OB",
    endpoint: API_ENDPOINTS.OFFICE_BOYS,
    fileName: "master-office-boy",
    nameField: "nama",
    columns: [
      { key: "nik", label: "NIK / ID" },
      { key: "nama", label: "Nama OB" },
      { key: "unit_bisnis", label: "Unit Bisnis" },
      { key: "no_hp", label: "No. HP" },
      { key: "status", label: "Status" },
      { key: "keterangan", label: "Keterangan" },
    ],
    fields: [
      { name: "nik", label: "NIK / ID", type: "text" },
      { name: "nama", label: "Nama OB", type: "text", required: true },
      { name: "unit_bisnis", label: "Unit Bisnis", type: "dynamic-select", source: "business_units", required: true },
      { name: "no_hp", label: "No. HP", type: "text" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Aktif", "Nonaktif"],
        defaultValue: "Aktif",
      },
    ],
  },
  vendors: {
    title: "Master Vendor",
    subtitle: "Kelola daftar vendor/supplier untuk modul Purchasing & Invoice",
    addLabel: "Tambah Vendor",
    endpoint: API_ENDPOINTS.VENDORS,
    fileName: "master-vendor",
    nameField: "nama",
    columns: [
      { key: "kode", label: "Kode Vendor" },
      { key: "nama", label: "Nama Vendor" },
      { key: "kategori", label: "Kategori" },
      { key: "pic", label: "PIC" },
      { key: "no_hp", label: "No. HP" },
      { key: "alamat", label: "Alamat" },
    ],
    fields: [
      { name: "kode", label: "Kode Vendor", type: "text" },
      { name: "nama", label: "Nama Vendor", type: "text", required: true },
      { name: "kategori", label: "Kategori", type: "text" },
      { name: "pic", label: "PIC", type: "text" },
      { name: "no_hp", label: "No. HP", type: "text" },
      { name: "alamat", label: "Alamat", type: "textarea", fullWidth: true },
    ],
  },
  departments: {
    title: "Master Departemen",
    subtitle: "Kelola daftar departemen/fungsi untuk referensi dokumen SOP",
    addLabel: "Tambah Departemen",
    endpoint: API_ENDPOINTS.DEPARTMENTS,
    fileName: "master-departemen",
    nameField: "nama",
    columns: [
      { key: "kode", label: "Kode" },
      { key: "nama", label: "Nama Departemen" },
      { key: "keterangan", label: "Keterangan" },
    ],
    fields: [
      { name: "kode", label: "Kode Departemen", type: "text" },
      { name: "nama", label: "Nama Departemen", type: "text", required: true },
      { name: "keterangan", label: "Keterangan", type: "textarea", fullWidth: true },
    ],
  },
  tasks: {
    title: "Task & Project",
    subtitle: "Monitoring tugas harian, project, deadline, dan status penyelesaian",
    addLabel: "Tambah Task / Project",
    endpoint: API_ENDPOINTS.TASKS,
    fileName: "task-and-project",
    nameField: "tugas",
    columns: [
      { key: "tugas", label: "Tugas / Project" },
      {
        key: "dari_tanggal",
        label: "Dari Tanggal",
        render: (r) => formatDateID(r.dari_tanggal),
        exportValue: (r) => formatDateID(r.dari_tanggal),
      },
      {
        key: "deadline",
        label: "Deadline",
        render: (r) => formatDateID(r.deadline),
        exportValue: (r) => formatDateID(r.deadline),
      },
      {
        key: "link_tugas",
        label: "Link Tugas",
        render: (r) =>
          r.link_tugas ? (
            <a
              href={r.link_tugas}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              Buka Link
            </a>
          ) : (
            <span className="text-xs text-slate-400">-</span>
          ),
      },
      { key: "status", label: "Status" },
      { key: "keterangan", label: "Keterangan" },
    ],
    fields: [
      { name: "tugas", label: "Tugas / Project", type: "text", required: true, fullWidth: true },
      { name: "dari_tanggal", label: "Dari Tanggal", type: "date", required: true },
      { name: "deadline", label: "Deadline", type: "date", required: true },
      { name: "link_tugas", label: "Link Tugas", type: "url", placeholder: "https://...", fullWidth: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          "Not started",
          "In progress",
          "On hold",
          "Pending",
          "Under review",
          "Completed",
          "Cancelled",
        ],
        defaultValue: "Not started",
      },
      { name: "keterangan", label: "Keterangan", type: "textarea", fullWidth: true },
    ],
  },
  items: {
    title: "Master Barang",
    subtitle: "Kelola daftar barang household supplies agar transaksi konsisten",
    addLabel: "Tambah Barang",
    endpoint: API_ENDPOINTS.ITEMS,
    fileName: "master-barang",
    nameField: "nama",
    columns: [
      { key: "kode_barang", label: "Kode Barang" },
      { key: "nama", label: "Nama Barang" },
      { key: "satuan", label: "Satuan" },
      { key: "keterangan", label: "Keterangan" },
    ],
    fields: [
      { name: "kode_barang", label: "Kode Barang", type: "text" },
      { name: "nama", label: "Nama Barang", type: "text", required: true },
      {
        name: "satuan",
        label: "Satuan",
        type: "select",
        options: ["pcs", "box", "pack", "botol", "kg", "liter", "unit"],
        defaultValue: "pcs",
      },
      { name: "keterangan", label: "Keterangan", type: "textarea", fullWidth: true },
    ],
  },
};
