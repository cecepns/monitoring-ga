export function BrandLogo({ compact = false, dark = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 shadow-sm shadow-indigo-500/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
          <path d="M12 22V12" />
          <path d="M21 7l-9 5-9-5" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <p
            className={`text-[10px] font-semibold uppercase tracking-widest ${
              dark ? "text-indigo-300" : "text-indigo-600"
            }`}
          >
            General Affair
          </p>
          <p
            className={`text-sm font-bold tracking-tight ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            GA Monitor
          </p>
        </div>
      )}
    </div>
  );
}
