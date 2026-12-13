import Select from "react-select";

const customStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "40px",
    borderRadius: "0.5rem",
    borderColor: state.isFocused ? "#0f172a" : "#cbd5e1",
    boxShadow: state.isFocused ? "0 0 0 1px #0f172a" : "none",
    backgroundColor: "#ffffff",
    fontSize: "0.875rem",
    "&:hover": {
      borderColor: state.isFocused ? "#0f172a" : "#94a3b8",
    },
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 70,
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.5rem",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 15px -3px rgba(15, 23, 42, 0.08)",
    zIndex: 60,
    fontSize: "0.875rem",
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#0f172a"
      : state.isFocused
      ? "#f1f5f9"
      : "transparent",
    color: state.isSelected ? "#ffffff" : "#1e293b",
    cursor: "pointer",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
  }),
};

export function SelectField({
  label,
  options = [],
  value,
  onChange,
  placeholder = "Pilih...",
  isClearable = false,
  required = false,
  error,
}) {
  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const selectedOption =
    normalizedOptions.find((opt) => opt.value === value) || null;

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-xs font-medium text-slate-700">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <Select
        options={normalizedOptions}
        value={selectedOption}
        onChange={(selected) => onChange(selected ? selected.value : "")}
        placeholder={placeholder}
        isClearable={isClearable}
        styles={customStyles}
        menuPortalTarget={typeof document !== "undefined" ? document.body : null}
        menuPosition="fixed"
      />
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
