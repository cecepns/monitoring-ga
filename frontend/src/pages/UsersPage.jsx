import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, FileDown } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { SelectField } from "@/components/ui/SelectField";
import { ExportExcelModal } from "@/components/ui/ExportExcelModal";
import { confirmDeleteToast } from "@/components/ui/ConfirmToast";
import { useDebounce } from "@/hooks/useDebounce";
import { request } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";

const ROLE_OPTIONS = ["Admin", "Staff", "Viewer"];

const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  role: "Staff",
  unit_bisnis: "Jakarta",
};

export function UsersPage({ user, onLogout }) {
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
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await request.get(API_ENDPOINTS.USERS.LIST, {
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
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    setForm({
      name: row.name || "",
      email: row.email || "",
      password: "",
      role: row.role || "Staff",
      unit_bisnis: row.unit_bisnis || "Jakarta",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.role) {
      toast.error("Nama, email, dan role wajib diisi");
      return;
    }
    if (!editingId && !form.password) {
      toast.error("Password wajib diisi untuk user baru");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form };
      if (editingId && !payload.password) {
        delete payload.password;
      }

      if (editingId) {
        await request.put(API_ENDPOINTS.USERS.DETAIL(editingId), payload);
        toast.success("User berhasil diperbarui");
      } else {
        await request.post(API_ENDPOINTS.USERS.LIST, payload);
        toast.success("User baru berhasil ditambahkan");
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
    confirmDeleteToast(row.name, async () => {
      try {
        await request.delete(API_ENDPOINTS.USERS.DETAIL(row.id));
        toast.success("User berhasil dihapus");
        fetchData();
      } catch (err) {
        toast.error(err.message);
      }
    });
  };

  const columns = [
    { key: "name", label: "Nama Lengkap" },
    { key: "email", label: "Email" },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            row.role === "Admin"
              ? "bg-indigo-50 text-indigo-700"
              : row.role === "Staff"
              ? "bg-sky-50 text-sky-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {row.role}
        </span>
      ),
    },
    { key: "unit_bisnis", label: "Unit Bisnis" },
  ];

  return (
    <MainLayout
      title="Manajemen Users"
      subtitle="Kelola akun pengguna, hak akses role, dan unit bisnis"
      user={user}
      onLogout={onLogout}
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
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Tambah User
          </button>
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
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit User" : "Tambah User Baru"}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Nama Lengkap <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Role"
              required
              options={ROLE_OPTIONS}
              value={form.role}
              onChange={(val) => setForm({ ...form, role: val })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700">
                Unit Bisnis
              </label>
              <input
                type="text"
                value={form.unit_bisnis}
                onChange={(e) => setForm({ ...form, unit_bisnis: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Password {editingId ? "(Kosongkan jika tidak diubah)" : "*"}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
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

      <ExportExcelModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        endpoint={API_ENDPOINTS.USERS.LIST}
        columns={columns}
        fileName="daftar-users-ga"
        title="Export Daftar Users ke Excel"
      />
    </MainLayout>
  );
}
