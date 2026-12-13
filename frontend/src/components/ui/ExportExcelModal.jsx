import { useState } from "react";
import toast from "react-hot-toast";
import { Download } from "lucide-react";
import { Modal } from "./Modal";
import { DatePickerField } from "./DatePickerField";
import { request } from "@/utils/request";
import { exportToExcel } from "@/utils/excel";

export function ExportExcelModal({
  isOpen,
  onClose,
  endpoint,
  columns,
  fileName,
  title = "Export Data ke Excel",
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);

  const handleExport = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await request.get(endpoint, {
        page: 1,
        limit: 1000,
        startDate,
        endDate,
      });

      const rows = res.data || [];
      if (rows.length === 0) {
        toast.error("Tidak ada data pada rentang tanggal tersebut.");
        return;
      }

      const suffix =
        startDate && endDate ? `_${startDate}_sd_${endDate}` : "_semua";
      exportToExcel(rows, columns, `${fileName}${suffix}`);
      toast.success(`Berhasil export ${rows.length} baris ke Excel`);
      onClose();
    } catch (err) {
      toast.error(err.message || "Gagal melakukan export Excel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <form onSubmit={handleExport} className="space-y-4">
        <p className="text-xs text-slate-500">
          Pilih rentang tanggal untuk memfilter data yang akan di-export, atau
          kosongkan untuk meng-export seluruh data.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DatePickerField
            label="Dari Tanggal"
            value={startDate}
            onChange={setStartDate}
            isClearable
            placeholder="Pilih tanggal mulai"
          />
          <DatePickerField
            label="Sampai Tanggal"
            value={endDate}
            onChange={setEndDate}
            isClearable
            placeholder="Pilih tanggal akhir"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {loading ? "Mengunduh..." : "Download Excel (.xlsx)"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
