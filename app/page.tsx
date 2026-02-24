"use client";

import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import Badge from "@/components/Badge";
import { useStock } from "@/context/StockContext";
import {
  Package,
  DollarSign,
  AlertTriangle,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  ArrowDownCircle,
  ArrowUpCircle,
  XCircle,
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const {
    products,
    categories,
    movements,
    getStats,
    getLowStockProducts,
    getOutOfStockProducts,
    getCategoryById,
  } = useStock();

  const stats = getStats();
  const lowStock = getLowStockProducts();
  const outOfStock = getOutOfStockProducts();
  const recentMovements = movements.slice(0, 8);

  // Stock by category data
  const categoryData = categories.map((cat) => {
    const catProducts = products.filter((p) => p.categoryId === cat.id);
    const totalQty = catProducts.reduce((sum, p) => sum + p.quantity, 0);
    const totalValue = catProducts.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0,
    );
    return {
      ...cat,
      productCount: catProducts.length,
      totalQty,
      totalValue,
    };
  });

  const maxQty = Math.max(...categoryData.map((c) => c.totalQty), 1);

  return (
    <>
      <Header
        title="Tableau de bord"
        subtitle="Vue d'ensemble de votre inventaire"
      />

      <div className="p-6 space-y-6 overflow-y-auto flex-1">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Produits"
            value={stats.totalProducts}
            icon={Package}
            color="blue"
            trend={`${stats.categoriesCount} catégories`}
            trendUp={true}
          />
          <StatCard
            title="Valeur du Stock"
            value={`${stats.totalStockValue.toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
            })} €`}
            icon={DollarSign}
            color="green"
            trend={`Coût: ${stats.totalCostValue.toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
            })} €`}
            trendUp={true}
          />
          <StatCard
            title="Alertes Stock"
            value={stats.lowStockCount + stats.outOfStockCount}
            icon={AlertTriangle}
            color="red"
            trend={`${stats.outOfStockCount} en rupture`}
            trendUp={false}
          />
          <StatCard
            title="Mouvements"
            value={stats.totalMovements}
            icon={ArrowLeftRight}
            color="purple"
            trend={`↑${stats.totalEntries} ↓${stats.totalExits}`}
            trendUp={true}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stock par Catégorie */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Stock par Catégorie
            </h3>
            <div className="space-y-4">
              {categoryData.map((cat) => (
                <div key={cat.id} className="flex items-center gap-4">
                  <div className="w-32 text-sm font-medium text-gray-700 truncate">
                    {cat.name}
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-100 rounded-full h-8 relative overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 flex items-center px-3"
                        style={{
                          width: `${Math.max((cat.totalQty / maxQty) * 100, 8)}%`,
                          backgroundColor: cat.color,
                        }}
                      >
                        <span className="text-xs font-bold text-white whitespace-nowrap">
                          {cat.totalQty}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 w-24 text-right">
                    {cat.productCount} produit{cat.productCount > 1 ? "s" : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Alertes Stock Bas */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Alertes Stock</h3>
              <Link
                href="/alerts"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Voir tout →
              </Link>
            </div>
            <div className="space-y-3">
              {outOfStock.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100"
                >
                  <span className="text-xl">{p.image}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {p.name}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-red-600">
                      <XCircle size={12} />
                      Rupture de stock
                    </div>
                  </div>
                </div>
              ))}
              {lowStock.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border border-orange-100"
                >
                  <span className="text-xl">{p.image}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {p.name}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-orange-600">
                      <AlertTriangle size={12} />
                      {p.quantity}/{p.minStock} {p.unit}
                    </div>
                  </div>
                </div>
              ))}
              {outOfStock.length === 0 && lowStock.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  ✅ Tous les stocks sont normaux
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Movements */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">
              Mouvements Récents
            </h3>
            <Link
              href="/movements"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Voir tout →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Produit
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Quantité
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Raison
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Référence
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentMovements.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {m.date}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-900">
                      {m.productName}
                    </td>
                    <td className="py-3 px-4">
                      {m.type === "entry" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded-full">
                          <ArrowDownCircle size={12} /> Entrée
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-100 px-2 py-1 rounded-full">
                          <ArrowUpCircle size={12} /> Sortie
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                      {m.quantity}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {m.reason}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500 font-mono">
                      {m.reference}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products by Value */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Top Produits par Valeur en Stock
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {products
              .sort((a, b) => b.price * b.quantity - a.price * a.quantity)
              .slice(0, 5)
              .map((p, i) => {
                const cat = getCategoryById(p.categoryId);
                return (
                  <div
                    key={p.id}
                    className="bg-gray-50 rounded-lg p-4 border border-gray-100 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{p.image}</span>
                      <span className="text-xs font-bold text-gray-400">
                        #{i + 1}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900 text-sm truncate">
                      {p.name}
                    </p>
                    {cat && (
                      <p
                        className="text-xs mt-1 font-medium"
                        style={{ color: cat.color }}
                      >
                        {cat.name}
                      </p>
                    )}
                    <p className="text-lg font-bold text-gray-900 mt-2">
                      {(p.price * p.quantity).toLocaleString("fr-FR", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      €
                    </p>
                    <p className="text-xs text-gray-500">
                      {p.quantity} × {p.price.toFixed(2)} €
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </>
  );
}
