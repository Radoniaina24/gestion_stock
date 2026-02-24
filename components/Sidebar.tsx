"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ArrowLeftRight,
  AlertTriangle,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { useStock } from "@/context/StockContext";

const navItems = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/products", label: "Produits", icon: Package },
  { href: "/categories", label: "Catégories", icon: FolderOpen },
  { href: "/movements", label: "Mouvements", icon: ArrowLeftRight },
  { href: "/sales", label: "Point de Vente", icon: ShoppingCart },
  { href: "/invoices", label: "Factures", icon: FileText },
  { href: "/alerts", label: "Alertes", icon: AlertTriangle },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { getLowStockProducts, getOutOfStockProducts, invoices } = useStock();

  const alertCount =
    getLowStockProducts().length + getOutOfStockProducts().length;
  const pendingInvoices = invoices.filter(
    (inv) => inv.status === "pending",
  ).length;

  return (
    <aside
      className={`bg-gray-900 text-white flex flex-col transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      } min-h-screen`}
    >
      {/* Logo */}
      <div className="p-4 border-b border-gray-700 flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg flex-shrink-0">
          <Boxes size={24} />
        </div>
        {!collapsed && (
          <div>
            <h1 className="font-bold text-lg leading-tight">StockPro</h1>
            <p className="text-xs text-gray-400">Gestion de Stock</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;

          let badgeCount = 0;
          if (item.href === "/alerts") badgeCount = alertCount;
          if (item.href === "/invoices") badgeCount = pendingInvoices;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 relative group ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
              {badgeCount > 0 && (
                <span
                  className={`${
                    collapsed ? "absolute -top-1 -right-1" : "ml-auto"
                  } ${
                    item.href === "/alerts" ? "bg-red-500" : "bg-orange-500"
                  } text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center`}
                >
                  {badgeCount}
                </span>
              )}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse */}
      <div className="p-3 border-t border-gray-700">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors w-full"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!collapsed && <span className="text-sm">Réduire</span>}
        </button>
      </div>
    </aside>
  );
}
