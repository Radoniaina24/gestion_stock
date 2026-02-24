"use client";

import { Bell, Search, User } from "lucide-react";
import { useStock } from "@/context/StockContext";
import Link from "next/link";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const { getLowStockProducts, getOutOfStockProducts } = useStock();
  const alertCount =
    getLowStockProducts().length + getOutOfStockProducts().length;

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/alerts"
            className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Bell size={20} />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {alertCount}
              </span>
            )}
          </Link>
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <div className="bg-blue-600 text-white p-2 rounded-full">
              <User size={18} />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-700">Admin</p>
              <p className="text-xs text-gray-500">Gestionnaire</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
