import {
  ChevronLeft,
  ChevronRight,
  Search,
  Inbox,
  AlertCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { SelectField } from "./SelectField";

const LIMIT_OPTIONS = [
  { value: 10, label: "10 / hal" },
  { value: 25, label: "25 / hal" },
  { value: 50, label: "50 / hal" },
  { value: 100, label: "100 / hal" },
];

export function DataTable({
  columns,
  data,
  loading,
  error,
  search,
  onSearchChange,
  pagination,
  onPageChange,
  onLimitChange,
  onEdit,
  onDelete,
  getRowClassName,
  emptyMessage = "Belum ada data yang tersedia.",
}) {
  const { page = 1, limit = 10, total = 0, totalPages = 1 } = pagination || {};

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari data..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs text-slate-500">Tampilkan:</span>
          <div className="w-28">
            <SelectField
              options={LIMIT_OPTIONS}
              value={limit}
              onChange={(val) => onLimitChange(Number(val) || 10)}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="whitespace-nowrap px-4 py-3 w-12">No</th>
              {columns.map((col) => (
                <th key={col.key} className="whitespace-nowrap px-4 py-3">
                  {col.label}
                </th>
              ))}
              {(onEdit || onDelete) && (
                <th className="whitespace-nowrap px-4 py-3 text-right">Aksi</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-6 rounded bg-slate-200" />
                  </td>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div className="h-4 w-24 rounded bg-slate-200" />
                    </td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td className="px-4 py-3.5 text-right">
                      <div className="ml-auto h-4 w-14 rounded bg-slate-200" />
                    </td>
                  )}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-4 py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-rose-600">
                    <AlertCircle className="h-8 w-8" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 2}
                  className="px-4 py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Inbox className="h-8 w-8" />
                    <p className="text-sm text-slate-500">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => {
                const rowNumber = (page - 1) * limit + idx + 1;
                const extraClass = getRowClassName ? getRowClassName(row) : "";
                return (
                  <tr
                    key={row.id || idx}
                    className={`transition-colors hover:bg-slate-50/80 ${extraClass}`}
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-500">
                      {rowNumber}
                    </td>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="px-4 py-3 text-slate-700 align-middle"
                      >
                        {col.render ? col.render(row) : row[col.key] || "-"}
                      </td>
                    ))}
                    {(onEdit || onDelete) && (
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(row)}
                              title="Edit"
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(row)}
                              title="Hapus"
                              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row">
        <p className="text-xs text-slate-500">
          Menampilkan{" "}
          <span className="font-medium text-slate-700">
            {data.length === 0 ? 0 : (page - 1) * limit + 1}
          </span>{" "}
          -{" "}
          <span className="font-medium text-slate-700">
            {(page - 1) * limit + data.length}
          </span>{" "}
          dari <span className="font-medium text-slate-700">{total}</span> data
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          {getPageNumbers().map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onPageChange(num)}
              className={`h-8 min-w-[32px] rounded-lg px-2 text-xs font-medium transition-colors ${
                num === page
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
