import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, FileDown, Upload, FileSpreadsheet } from "lucide-react";
import * as XLSX from "xlsx";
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
import { MODULE_CONFIGS } from "@/config/modules";

const buildInitialForm = (fields) => {
  const initial = {};
  fields.forEach((f) => {
    initial[f.name] = f.defaultValue ?? "";
  });
  return initial;
};

export function ModuleCrudPage({ moduleKey }) {
  const config = MODULE_CONFIGS[moduleKey];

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
  const [form, setForm] = useState(() => buildInitialForm(config.fields));
  const [fileInputs, setFileInputs] = useState({});
  const [saving, setSaving] = useState(false);
  const [dynamicOptions, setDynamicOptions] = useState({
    business_units: [],
    office_boys: [],
    vendors: [],
    departments: [],
    items: [],
  });
  const [stockSummary, setStockSummary] = useState([]);
  const [suppliesTab, setSuppliesTab] = useState("transactions");
  const [importOpen, setImportOpen] = useState(false);
  const [importRows, setImportRows] = useState([]);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const loadMasterOptions = async () => {
      try {
        const [buRes, obRes, vndRes, deptRes, itemRes] = await Promise.all([
          request.get(API_ENDPOINTS.BUSINESS_UNITS.LIST, { page: 1, limit: 200 }),
          request.get(API_ENDPOINTS.OFFICE_BOYS.LIST, { page: 1, limit: 200 }),
          request.get(API_ENDPOINTS.VENDORS.LIST, { page: 1, limit: 200 }),
          request.get(API_ENDPOINTS.DEPARTMENTS.LIST, { page: 1, limit: 200 }),
          request.get(API_ENDPOINTS.ITEMS.LIST, { page: 1, limit: 200 }),
        ]);
        setDynamicOptions({
          business_units: (buRes.data || []).map((b) => b.nama),
          office_boys: (obRes.data || []).map((o) => o.nama),
          vendors: (vndRes.data || []).map((v) => v.nama),
          departments: (deptRes.data || []).map((d) => d.nama),
          items: (itemRes.data || []).map((i) => i.nama),
        });
      } catch {
        // Ignore if backend not ready
      }
    };
    loadMasterOptions();
  }, [modalOpen]);

  useEffect(() => {
    setSearch("");
    setPage(1);
    setForm(buildInitialForm(config.fields));
  }, [moduleKey, config.fields]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await request.get(config.endpoint.LIST, {
        page,
        limit,
        search: debouncedSearch,
      });
      setRows(res.data || []);
      setPagination(res.pagination || { page: 1, limit, total: 0, totalPages: 1 });
      if (moduleKey === "supplies") {
        request
          .get(API_ENDPOINTS.SUPPLIES.STOCK)
          .then((sRes) => setStockSummary(sRes.data || []))
          .catch(() => {});
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint.LIST, moduleKey, page, limit, debouncedSearch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditingId(null);
    setForm(buildInitialForm(config.fields));
    setFileInputs({});
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditingId(row.id);
    const nextForm = {};
    config.fields.forEach((f) => {
      if (f.type !== "file") {
        nextForm[f.name] = row[f.name] ?? f.defaultValue ?? "";
      }
    });
    setForm(nextForm);
    setFileInputs({});
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (const field of config.fields) {
      if (field.required && !form[field.name] && form[field.name] !== 0) {
        toast.error(`Field ${field.label} wajib diisi`);
        return;
      }
    }

    setSaving(true);
    try {
      const hasFileField = config.fields.some((f) => f.type === "file");
      let payload = form;
      let reqConfig = {};

      if (hasFileField) {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ""));
        Object.entries(fileInputs).forEach(([k, file]) => {
          if (file) fd.append(k, file);
        });
        payload = fd;
        reqConfig = { headers: { "Content-Type": "multipart/form-data" } };
      }

      if (editingId) {
        await request.put(config.endpoint.DETAIL(editingId), payload, reqConfig);
        toast.success("Data berhasil diperbarui");
      } else {
        await request.post(config.endpoint.LIST, payload, reqConfig);
        toast.success("Data berhasil ditambahkan");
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
    confirmDeleteToast(row[config.nameField] || "ini", async () => {
      try {
        await request.delete(config.endpoint.DETAIL(row.id));
        toast.success("Data berhasil dihapus");
        fetchData();
      } catch (err) {
        toast.error(err.message);
      }
    });
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <MainLayout title={config.title} subtitle={config.subtitle}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {moduleKey === "supplies" ? (
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setSuppliesTab("transactions")}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  suppliesTab === "transactions"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Transaksi
              </button>
              <button
                type="button"
                onClick={() => setSuppliesTab("stock")}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  suppliesTab === "stock"
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Sisa Stok ({stockSummary.length})
              </button>
            </div>
          ) : (
            <div />
          )}

          <div className="flex flex-wrap items-center gap-2">
            {moduleKey === "items" && !isViewer && (
              <button
                type="button"
                onClick={() => {
                  setImportRows([]);
                  setImportOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-medium text-indigo-700 shadow-xs transition-colors hover:bg-indigo-100"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Import Excel
              </button>
            )}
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
                {config.addLabel}
              </button>
            )}
          </div>
        </div>

        {moduleKey === "supplies" && suppliesTab === "stock" ? (
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 w-12">No</th>
                  <th className="px-4 py-3">Kode Barang</th>
                  <th className="px-4 py-3">Nama Barang</th>
                  <th className="px-4 py-3">Total Masuk</th>
                  <th className="px-4 py-3">Total Keluar</th>
                  <th className="px-4 py-3">Sisa Stok</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockSummary.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">
                      Belum ada data stok.
                    </td>
                  </tr>
                ) : (
                  stockSummary.map((item, idx) => {
                    const sisa = Number(item.sisa_stok || 0);
                    const badgeClass =
                      sisa <= 7
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-700";
                    const statusLabel =
                      sisa <= 0 ? "Habis" : sisa <= 7 ? "Menipis" : "Aman";
                    const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
                      <tr key={`${item.kode_barang}-${item.barang}-${idx}`} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-xs font-medium text-slate-500">{idx + 1}</td>
                        <td className="px-4 py-3 text-slate-600">{item.kode_barang || "-"}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{item.barang}</td>
                        <td className="px-4 py-3 text-slate-600">{item.total_masuk} {item.satuan}</td>
                        <td className="px-4 py-3 text-slate-600">{item.total_keluar} {item.satuan}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{sisa} {item.satuan}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
                            {statusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <DataTable
            columns={config.columns}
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
          />
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit ${config.title}` : config.addLabel}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {config.fields.map((field) => {
              if (field.type === "select" || field.type === "dynamic-select") {
                const opts =
                  field.type === "dynamic-select"
                    ? dynamicOptions[field.source] || []
                    : field.options;
                const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
                  <div key={field.name} className={field.fullWidth ? "sm:col-span-2" : ""}>
                    <SelectField
                      label={field.label}
                      required={field.required}
                      options={opts}
                      value={form[field.name]}
                      onChange={(val) => setForm({ ...form, [field.name]: val })}
                    />
                  </div>
                );
              }
              if (field.type === "date") {
                const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
                  <div key={field.name} className={field.fullWidth ? "sm:col-span-2" : ""}>
                    <DatePickerField
                      label={field.label}
                      required={field.required}
                      value={form[field.name]}
                      onChange={(val) => setForm({ ...form, [field.name]: val })}
                    />
                  </div>
                );
              }
              if (field.type === "textarea") {
                const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
                  <div key={field.name} className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      {field.label}
                    </label>
                    <textarea
                      rows={3}
                      value={form[field.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                );
              }
              if (field.type === "file") {
                const pickedFile = fileInputs[field.name];
                const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
                  <div key={field.name} className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      {field.label}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-600 hover:bg-slate-100">
                      <Upload className="h-4 w-4 text-slate-500" />
                      <span>
                        {pickedFile ? pickedFile.name : "Pilih file (maks. 10 MB)..."}
                      </span>
                      <input
                        type="file"
                        accept={field.accept || ".pdf,.png,.jpg,.jpeg"}
                        onChange={(e) =>
                          setFileInputs((prev) => ({
                            ...prev,
                            [field.name]: e.target.files?.[0] || null,
                          }))
                        }
                        className="hidden"
                      />
                    </label>
                  </div>
                );
              }
              const handleDownloadTemplate = () => {
    const templateData = [
      {
        "Kode Barang": "BRG-001",
        "Nama Barang": "Kertas A4 80gsm",
        Satuan: "box",
        Keterangan: "Contoh pengisian",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Barang");
    XLSX.writeFile(wb, "template-master-barang.xlsx");
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const mapped = json
        .map((r) => ({
          kode_barang: r["Kode Barang"] ?? r.kode_barang ?? "",
          nama: r["Nama Barang"] ?? r.nama ?? "",
          satuan: r["Satuan"] ?? r.satuan ?? "pcs",
          keterangan: r["Keterangan"] ?? r.keterangan ?? "",
        }))
        .filter((r) => String(r.nama).trim() !== "");
      setImportRows(mapped);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkImport = async () => {
    if (importRows.length === 0) {
      toast.error("Pilih file Excel yang berisi data barang");
      return;
    }
    setImporting(true);
    try {
      const res = await request.post(API_ENDPOINTS.ITEMS.BULK, { items: importRows });
      toast.success(res.message || "Import berhasil");
      setImportOpen(false);
      setImportRows([]);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
                <div key={field.name} className={`space-y-1.5 ${field.fullWidth ? "sm:col-span-2" : ""}`}>
                  <label className="block text-xs font-medium text-slate-700">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>
                  <input
                    type={field.type}
                    placeholder={field.placeholder || ""}
                    value={form[field.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              );
            })}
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
        endpoint={config.endpoint.LIST}
        columns={config.columns}
        fileName={config.fileName}
        title={`Export ${config.title} ke Excel`}
      />

      <Modal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Bulk Master Barang (Excel)"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div>
              <p className="text-xs font-semibold text-slate-800">Template Excel</p>
              <p className="text-[11px] text-slate-500">
                Gunakan template agar format kolom sesuai.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <FileDown className="h-3.5 w-3.5 text-emerald-600" />
              Download Template
            </button>
          </div>

          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-5 text-center hover:bg-slate-100/70">
            <Upload className="h-6 w-6 text-indigo-500" />
            <span className="text-xs font-medium text-slate-700">
              {importRows.length > 0
                ? `${importRows.length} baris barang siap diimport`
                : "Pilih file Excel (.xlsx / .xls)"}
            </span>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImportFileChange}
              className="hidden"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={importing || importRows.length === 0}
              onClick={handleBulkImport}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {importing ? "Mengimport..." : `Import ${importRows.length} Data`}
            </button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
}
