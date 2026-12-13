import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Save } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { request } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";

export function SettingsPage() {
  const [form, setForm] = useState({
    id: 1,
    name: "",
    email: "",
    unit_bisnis: "Jakarta",
    password: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("ga_user") || "null");
        const res = await request.get(API_ENDPOINTS.AUTH.PROFILE, {
          id: storedUser?.id,
        });
        if (res.data) {
          setForm({
            id: res.data.id,
            name: res.data.name || "",
            email: res.data.email || "",
            unit_bisnis: res.data.unit_bisnis || "Jakarta",
            password: "",
          });
        }
      } catch {
        // Ignore if backend not yet running
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await request.put(API_ENDPOINTS.AUTH.PROFILE, form);
      if (res.data) {
        localStorage.setItem("ga_user", JSON.stringify(res.data));
      }
      toast.success("Pengaturan akun berhasil disimpan");
      setForm((prev) => ({ ...prev, password: "" }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout
      title="Pengaturan Akun"
      subtitle="Pengaturan akses administrator aplikasi Monitoring General Affair"
    >
      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Unit Bisnis / Lokasi
            </label>
            <input
              type="text"
              value={form.unit_bisnis}
              onChange={(e) => setForm({ ...form, unit_bisnis: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              Password Baru (Opsional)
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Kosongkan jika tidak ingin mengubah password"
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
