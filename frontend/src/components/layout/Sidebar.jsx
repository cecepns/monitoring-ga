import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Sparkles,
  FileBadge2,
  Package,
  ShoppingCart,
  Plane,
  BookOpenCheck,
  Building2,
  UserCheck,
  Store,
  Network,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

const MENU_GROUPS = [
  {
    group: "Utama",
    items: [
      { path: "/", label: "Dashboard", icon: LayoutDashboard },
      { path: "/tasks", label: "Task & Project", icon: CheckSquare },
    ],
  },
  {
    group: "Operasional GA",
    items: [
      { path: "/housekeeping", label: "Housekeeping & OB", icon: Sparkles },
      { path: "/licenses", label: "License & Agreement", icon: FileBadge2 },
      { path: "/supplies", label: "Household Supplies", icon: Package },
      { path: "/purchasing", label: "Purchasing & Invoice", icon: ShoppingCart },
      { path: "/trips", label: "Business Trip & Claim", icon: Plane },
      {
        path: "/sop",
        label: "Standar Operational Procedure (SOP)",
        icon: BookOpenCheck,
      },
    ],
  },
  {
    group: "Master Data",
    items: [
      { path: "/business-units", label: "Master Unit Bisnis", icon: Building2 },
      { path: "/office-boys", label: "Master OB", icon: UserCheck },
      { path: "/vendors", label: "Master Vendor", icon: Store },
      { path: "/departments", label: "Master Departemen", icon: Network },
      { path: "/items", label: "Master Barang", icon: Package },
    ],
  },
  {
    group: "Sistem",
    items: [
      { path: "/users", label: "Manajemen Users", icon: Users, adminOnly: true },
      { path: "/settings", label: "Pengaturan Akun", icon: Settings },
    ],
  },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const userRole = (() => {
    try {
      return JSON.parse(localStorage.getItem("ga_user") || "null")?.role || "Admin";
    } catch {
      return "Admin";
    }
  })();

  const [openGroups, setOpenGroups] = useState({
    Utama: true,
    "Operasional GA": true,
    "Master Data": true,
    Sistem: true,
  });

  const toggleGroup = (groupName) => {
    setOpenGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const visibleGroups = MENU_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => !item.adminOnly || userRole === "Admin"),
  })).filter((g) => g.items.length > 0);
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen flex-col border-r border-indigo-900/60 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-indigo-100 transition-all duration-300 ease-in-out lg:sticky lg:top-0 ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } ${
          mobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <BrandLogo compact={collapsed} dark />

          {/* Mobile close */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-indigo-200 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Perluas Sidebar" : "Kecilkan Sidebar"}
            className="hidden rounded-lg p-1.5 text-indigo-200 transition-colors hover:bg-white/10 hover:text-white lg:block"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
          {visibleGroups.map((group) => {
            const isOpen = openGroups[group.group] !== false;
            return (
              <div key={group.group} className="space-y-1">
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.group)}
                    className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300/70 transition-colors hover:bg-white/5 hover:text-indigo-200"
                  >
                    <span>{group.group}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isOpen ? "rotate-0" : "-rotate-90"
                      }`}
                    />
                  </button>
                )}
                {(collapsed || isOpen) &&
                  group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        onClick={onCloseMobile}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-gradient-to-r from-indigo-600 to-sky-500 text-white shadow-sm"
                              : "text-indigo-200/80 hover:bg-white/10 hover:text-white"
                          } ${collapsed ? "justify-center px-2" : ""}`
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    );
                  })}
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="border-t border-white/10 p-4">
            <p className="text-[11px] text-indigo-300/70">
              GA Monitoring Jakarta • v2.0
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
