import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  FileBadge2,
  Package,
  ShoppingCart,
  Plane,
  BookOpenCheck,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { request } from "@/utils/request";
import { API_ENDPOINTS } from "@/utils/endpoints";
import { formatDateID } from "@/utils/excel";

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await request.get(API_ENDPOINTS.DASHBOARD.SUMMARY);
        setData(res.data);
      } catch {
        // Handled gracefully with empty state
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const counts = data?.counts || {};
  const expiringLicenses = data?.expiringLicenses || [];

  const cards = [
    {
      title: "Housekeeping & OB",
      value: counts.housekeeping?.total ?? 0,
      sub: `${counts.housekeeping?.selesai ?? 0} selesai`,
      icon: Sparkles,
      to: "/housekeeping",
      cardBg: "border-sky-200/80 bg-gradient-to-br from-sky-50 to-white",
      color: "text-sky-600 bg-sky-100/80",
    },
    {
      title: "License & Agreement",
      value: counts.licenses?.total ?? 0,
      sub: `${counts.licenses?.expiring ?? 0} perlu perhatian (≤14 hari)`,
      icon: FileBadge2,
      to: "/licenses",
      cardBg:
        (counts.licenses?.expiring ?? 0) > 0
          ? "border-rose-200/80 bg-gradient-to-br from-rose-50 to-white"
          : "border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-white",
      color:
        (counts.licenses?.expiring ?? 0) > 0
          ? "text-rose-600 bg-rose-100/80"
          : "text-emerald-600 bg-emerald-100/80",
    },
    {
      title: "Household Supplies",
      value: counts.supplies?.total ?? 0,
      sub: "Total transaksi keluar/masuk",
      icon: Package,
      to: "/supplies",
      cardBg: "border-amber-200/80 bg-gradient-to-br from-amber-50 to-white",
      color: "text-amber-600 bg-amber-100/80",
    },
    {
      title: "Purchasing & Invoice",
      value: counts.purchasing?.total ?? 0,
      sub: `${counts.purchasing?.terbuka ?? 0} proses terbuka`,
      icon: ShoppingCart,
      to: "/purchasing",
      cardBg: "border-indigo-200/80 bg-gradient-to-br from-indigo-50 to-white",
      color: "text-indigo-600 bg-indigo-100/80",
    },
    {
      title: "Business Trip & Claim",
      value: counts.trips?.total ?? 0,
      sub: `${counts.trips?.proses ?? 0} dalam proses`,
      icon: Plane,
      to: "/trips",
      cardBg: "border-violet-200/80 bg-gradient-to-br from-violet-50 to-white",
      color: "text-violet-600 bg-violet-100/80",
    },
    {
      title: "Standar Operational Procedure (SOP)",
      value: counts.sops?.total ?? 0,
      sub: `${counts.sops?.aktif ?? 0} dokumen aktif`,
      icon: BookOpenCheck,
      to: "/sop",
      cardBg: "border-teal-200/80 bg-gradient-to-br from-teal-50 to-white",
      color: "text-teal-600 bg-teal-100/80",
    },
  ];

  return (
    <MainLayout
      title="Dashboard"
      subtitle="Ringkasan operasional General Affair & pengingat masa berlaku dokumen"
    >
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.to}
                className={`group rounded-xl border p-5 shadow-xs transition-all hover:shadow-md ${card.cardBg}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {card.title}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {loading ? "..." : card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
                  </div>
                  <div className={`rounded-lg p-2.5 ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* 2-Week Expiration Reminder Section */}
        <div className="rounded-xl border border-rose-200 bg-white shadow-xs">
          <div className="flex flex-col gap-2 border-b border-rose-100 bg-rose-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              <div>
                <h3 className="text-sm font-semibold text-rose-900">
                  Reminder Masa Berlaku License & Agreement (≤ 14 Hari)
                </h3>
                <p className="text-xs text-rose-700">
                  Dokumen berikut akan segera berakhir dalam 2 minggu atau sudah
                  melewati masa berlaku.
                </p>
              </div>
            </div>
            <Link
              to="/licenses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900"
            >
              Kelola License & Agreement
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Bisnis Unit (BU)</th>
                  <th className="px-4 py-3">Nama Perizinan</th>
                  <th className="px-4 py-3">PKS/Perizinan</th>
                  <th className="px-4 py-3">Masa Berlaku</th>
                  <th className="px-4 py-3">Ownership</th>
                  <th className="px-4 py-3">Status Reminder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-400">
                      Memuat pengingat...
                    </td>
                  </tr>
                ) : expiringLicenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">
                      Semua dokumen License & Agreement masih dalam masa berlaku aman (&gt; 14 hari).
                    </td>
                  </tr>
                ) : (
                  expiringLicenses.map((item) => {
                    const isExpired = item.days_left < 0;
                    return (
                      <tr key={item.id} className="bg-rose-50/30 hover:bg-rose-50/60">
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {item.bisnis_unit}
                        </td>
                        <td className="px-4 py-3 font-semibold text-rose-700">
                          {item.nama_perizinan}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.pks_perizinan}
                        </td>
                        <td className="px-4 py-3 font-medium text-rose-700">
                          {formatDateID(item.masa_berlaku)}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.ownership}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                            {isExpired
                              ? `Expired (${Math.abs(item.days_left)} hari lalu)`
                              : item.days_left === 0
                              ? "Expired Hari Ini"
                              : `H-${item.days_left} Hari`}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
