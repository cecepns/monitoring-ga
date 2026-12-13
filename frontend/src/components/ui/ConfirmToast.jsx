import toast from "react-hot-toast";
import { AlertTriangle } from "lucide-react";

export function confirmDeleteToast(itemName, onConfirm) {
  toast(
    (t) => (
      <div className="flex flex-col gap-3 p-1">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Hapus Data?</p>
            <p className="text-xs text-slate-600">
              Data <span className="font-medium text-slate-800">{itemName}</span> akan
              dihapus permanen.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              toast.dismiss(t.id);
              onConfirm();
            }}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    ),
    {
      duration: 6000,
      position: "top-center",
      style: {
        borderRadius: "0.75rem",
        border: "1px solid #e2e8f0",
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.1)",
      },
    }
  );
}
