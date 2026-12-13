import DatePicker from "react-datepicker";
import { Calendar, X } from "lucide-react";
import { toISODate } from "@/utils/excel";

export function DatePickerField({
  label,
  value,
  onChange,
  placeholder = "Pilih tanggal",
  required = false,
  isClearable = false,
  error,
}) {
  const selectedDate = value ? new Date(`${value}T00:00:00`) : null;
  const validDate =
    selectedDate && !Number.isNaN(selectedDate.getTime()) ? selectedDate : null;

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <div className="relative">
        <DatePicker
          selected={validDate}
          onChange={(date) => onChange(date ? toISODate(date) : "")}
          dateFormat="dd/MM/yyyy"
          placeholderText={placeholder}
          showMonthDropdown
          showYearDropdown
          dropdownMode="select"
          portalId="root"
          className={`w-full h-10 rounded-lg border border-slate-300 bg-white pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 ${
            isClearable && validDate ? "pr-16" : "pr-9"
          }`}
        />
        <div className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {isClearable && validDate && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Hapus tanggal"
              className="pointer-events-auto rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <Calendar className="h-4 w-4 text-slate-400" />
        </div>
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
