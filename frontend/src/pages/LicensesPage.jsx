import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, FileDown, FileText, Upload } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { DatePickerField } from "@/components/ui/DatePickerField";
import { ExportExcelModal } from "@/components/ui/ExportExcelModal";
import { confirmDeleteToast } from "@/components/ui/ConfirmToast";
import { useDebounce } from "@/hooks/useDebounce";
import { request } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { formatDateID } from "@/utils/excel";

const PKS_OPTIONS = ["Perizinan", "PKS", "Asuransi", "Lainnya"];
const ASSET_URL =
  import.meta.env.VITE_ASSET_URL ||
  "https://api.kingcreativestudio.my.id/monitoring-ga";

const INITIAL_FORM = {
  bisnis_unit: "",
  nama_perizinan: "",
  pks_perizinan: "Perizinan",
  tanggal_terbit: "",
  masa_berlaku: "",
  ownership: "",
  keterangan: "",
};

export function LicensesPage() {
  const isViewer = (() => {
    try {
      return JSON.parse(localStorage.getItem("ga_user") || "null")?.role === "Viewer";
    } catch {
      return false;
    }
  })();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [softfile, setSoftfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [buOptions, setBuOptions] = useState([]);

  useEffect(() => {
    request
      .get(API_ENDPOINTS.BUSINESS_UNITS.LIST, { page: 1, limit: 200 })
      .then((res) => setBuOptions((res.data || []).map((b) => b.nama)))
      .catch(() => {});
  }, [modalOpen]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await request.get(API_ENDPOINTS.LICENSES.LIST, {
        page,
        limit,
        search: debouncedSearch,
      });
      setRows(res.data || []);
      setPagination(res.pagination || { page: 1, limit, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setSoftfile(null);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      bisnis_unit: row.bisnis_unit || "",
      nama_perizinan: row.nama_perizinan || "",
      pks_perizinan: row.pks_perizinan || "Perizinan",
      tanggal_terbit: row.tanggal_terbit || "",
      masa_berlaku: row.masa_berlaku || "",
      ownership: row.ownership || "",
      keterangan: row.keterangan || "",
    });
    setSoftfile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.bisnis_unit ||
      !form.nama_perizinan ||
      !form.tanggal_terbit ||
      !form.masa_berlaku ||
      !form.ownership
    ) {
      toast.error("Mohon lengkapi semua field yang wajib diisi");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v ?? ""));
      if (softfile) {
        formData.append("softfile", softfile);
      }

      if (editingId) {
        await request.put(API_ENDPOINTS.LICENSES.DETAIL(editingId), formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Data License & Agreement berhasil diperbarui");
      } else {
        await request.post(API_ENDPOINTS.LICENSES.LIST, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Data License & Agreement berhasil ditambahkan");
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (row) => {
    confirmDeleteToast(row.nama_perizinan, async () => {
      try {
        await request.delete(API_ENDPOINTS.LICENSES.DETAIL(row.id));
        toast.success("Data berhasil dihapus");
        fetchData();
      } catch (err) {
        toast.error(err.message);
      }
    });
  };

  const columns = [
    { key: "bisnis_unit", label: "Bisnis Unit (BU)" },
    {
      key: "nama_perizinan",
      label: "Nama Perizinan",
      render: (row) => {
        const isWarning = row.days_left !== undefined && row.days_left <= 14;
        return (
          <span className={isWarning ? "font-semibold text-rose-700" : "font-medium text-slate-900"}>
            {row.nama_perizinan}
          </span>
        );
      },
    },
    { key: "pks_perizinan", label: "PKS/Perizinan" },
    {
      key: "tanggal_terbit",
      label: "Tanggal Terbit",
      render: (row) => formatDateID(row.tanggal_terbit),
      exportValue: (row) => formatDateID(row.tanggal_terbit),
    },
    {
      key: "masa_berlaku",
      label: "Masa Berlaku",
      render: (row) => {
        const isWarning = row.days_left !== undefined && row.days_left <= 14;
        const isExpired = row.days_left !== undefined && row.days_left < 0;
        return (
          <div className="flex flex-col gap-1">
            <span className={isWarning ? "font-semibold text-rose-700" : ""}>
              {formatDateID(row.masa_berlaku)}
            </span>
            {isWarning && (
              <span className="inline-flex w-fit rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                {isExpired
                  ? `Expired (${Math.abs(row.days_left)} hari)`
                  : `Reminder H-${row.days_left}`}
              </span>
            )}
          </div>
        );
      },
      exportValue: (row) => formatDateID(row.masa_berlaku),
    },
    { key: "ownership", label: "Ownership" },
    {
      key: "softfile",
      label: "Softfile",
      render: (row) =>
        row.softfile ? (
          <a
            href={`${ASSET_URL}${row.softfile}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            <FileText className="h-3.5 w-3.5" />
            Lihat File
          </a>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        ),
      exportValue: (row) => (row.softfile ? `${ASSET_URL}${row.softfile}` : "-"),
    },
    { key: "keterangan", label: "Keterangan" },
  ];

  return (
    <MainLayout
      title="License & Agreement"
      subtitle="Rekap perizinan, PKS, dan pengingat masa berlaku otomatis (H-14)"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <FileDown className="h-4 w-4 text-emerald-600" />
            Export Excel
          </button>
          {!isViewer && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Tambah Dokumen
            </button>
          )}
        </div>

        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          error={error}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={(newLimit) => {
            setLimit(newLimit);
            setPage(1);
          }}
          onEdit={isViewer ? undefined : openEdit}
          onDelete={isViewer ? undefined : handleDelete}
          getRowClassName={(row) =>
            row.days_left !== undefined && row.days_left <= 14
              ? "bg-rose-50/60"
              : ""
          }
        />
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit License & Agreement" : "Tambah License & Agreement"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Bisnis Unit (BU)"
              required
              options={buOptions}
              value={form.bisnis_unit}
              onChange={(val) => setForm({ ...form, bisnis_unit: val })}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Nama Perizinan <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.nama_perizinan}
                onChange={(e) => setForm({ ...form, nama_perizinan: e.target.value })}
                placeholder="Contoh: Izin Domisili (SKDP)"
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <SelectField
              label="PKS/Perizinan"
              required
              options={PKS_OPTIONS}
              value={form.pks_perizinan}
              onChange={(val) => setForm({ ...form, pks_perizinan: val })}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Ownership <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.ownership}
                onChange={(e) => setForm({ ...form, ownership: e.target.value })}
                placeholder="Contoh: Legal & GA"
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <DatePickerField
              label="Tanggal Terbit"
              required
              value={form.tanggal_terbit}
              onChange={(val) => setForm({ ...form, tanggal_terbit: val })}
            />

            <DatePickerField
              label="Masa Berlaku"
              required
              value={form.masa_berlaku}
              onChange={(val) => setForm({ ...form, masa_berlaku: val })}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Softfile (PDF / Gambar / DOC)
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:bg-slate-100">
              <Upload className="h-4 w-4 text-slate-500" />
              <span>{softfile ? softfile.name : "Pilih file softfile..."}</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                onChange={(e) => setSoftfile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Keterangan
            </label>
            <textarea
              rows={3}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Catatan tambahan..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Export Excel Modal */}
      <ExportExcelModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        endpoint={API_ENDPOINTS.LICENSES.LIST}
        columns={columns}
        fileName="license-and-agreement"
        title="Export License & Agreement ke Excel"
      />
    </MainLayout>
  );
}
