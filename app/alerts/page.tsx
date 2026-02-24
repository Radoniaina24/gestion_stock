"use client";

import Header from "@/components/Header";
import MovementModal from "@/components/MovementModal";
import { useStock } from "@/context/StockContext";
import { useState } from "react";
import {
  AlertTriangle,
  XCircle,
  ArrowLeftRight,
  TrendingDown,
  Package,
} from "lucide-react";

export default function AlertsPage() {
  const { getLowStockProducts, getOutOfStockProducts, getCategoryById } =
    useStock();

  const lowStock = getLowStockProducts();
  const outOfStock = getOutOfStockProducts();

  const [movementModal, setMovementModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const openRestock = (productId: string) => {
    setSelectedProductId(productId);
    setMovementModal(true);
  };

  return (
    <>
      <Header
        title="Alertes de Stock"
        subtitle={`${outOfStock.length + lowStock.length} alertes actives`}
      />

      <div className="p-6 space-y-6 overflow-y-auto flex-1">
        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className="bg-red-100 p-3 rounded-xl">
              <XCircle size={24} className="text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Rupture de stock</p>
              <p className="text-3xl font-bold text-red-600">
                {outOfStock.length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className="bg-orange-100 p-3 rounded-xl">
              <AlertTriangle size={24} className="text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Stock faible</p>
              <p className="text-3xl font-bold text-orange-600">
                {lowStock.length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-xl">
              <TrendingDown size={24} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total alertes</p>
              <p className="text-3xl font-bold text-blue-600">
                {outOfStock.length + lowStock.length}
              </p>
            </div>
          </div>
        </div>

        {/* Out of Stock */}
        {outOfStock.length > 0 && (
          <div className="bg-white rounded-xl border border-red-200 overflow-hidden">
            <div className="bg-red-50 px-6 py-4 border-b border-red-200 flex items-center gap-2">
              <XCircle size={20} className="text-red-600" />
              <h3 className="font-bold text-red-900">
                Rupture de Stock ({outOfStock.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-100">
              {outOfStock.map((p) => {
                const cat = getCategoryById(p.categoryId);
                return (
                  <div
                    key={p.id}
                    className="px-6 py-4 flex items-center justify-between hover:bg-red-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{p.image}</span>
                      <div>
                        <p className="font-semibold text-gray-900">{p.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-gray-500 font-mono">
                            {p.sku}
                          </span>
                          {cat && (
                            <span
                              className="text-xs font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: cat.color + "20",
                                color: cat.color,
                              }}
                            >
                              {cat.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-red-600">
                          0 en stock
                        </p>
                        <p className="text-xs text-gray-500">
                          Min: {p.minStock} {p.unit}
                        </p>
                      </div>
                      <button
                        onClick={() => openRestock(p.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                      >
                        <ArrowLeftRight size={14} />
                        Réapprovisionner
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Low Stock */}
        {lowStock.length > 0 && (
          <div className="bg-white rounded-xl border border-orange-200 overflow-hidden">
            <div className="bg-orange-50 px-6 py-4 border-b border-orange-200 flex items-center gap-2">
              <AlertTriangle size={20} className="text-orange-600" />
              <h3 className="font-bold text-orange-900">
                Stock Faible ({lowStock.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-100">
              {lowStock.map((p) => {
                const cat = getCategoryById(p.categoryId);
                const percentage = Math.round((p.quantity / p.minStock) * 100);
                return (
                  <div
                    key={p.id}
                    className="px-6 py-4 flex items-center justify-between hover:bg-orange-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{p.image}</span>
                      <div>
                        <p className="font-semibold text-gray-900">{p.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-gray-500 font-mono">
                            {p.sku}
                          </span>
                          {cat && (
                            <span
                              className="text-xs font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: cat.color + "20",
                                color: cat.color,
                              }}
                            >
                              {cat.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm">
                          <span className="font-bold text-orange-600">
                            {p.quantity}
                          </span>
                          <span className="text-gray-400">
                            {" "}
                            / {p.minStock}{" "}
                          </span>
                          <span className="text-gray-500">{p.unit}</span>
                        </p>
                        <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
                          <div
                            className="bg-orange-500 h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => openRestock(p.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors"
                      >
                        <ArrowLeftRight size={14} />
                        Réapprovisionner
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* All Good */}
        {outOfStock.length === 0 && lowStock.length === 0 && (
          <div className="bg-white rounded-xl border border-green-200 p-12 text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package size={32} className="text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Tout est en ordre ! ✅
            </h3>
            <p className="text-gray-500">
              Tous vos produits ont un niveau de stock suffisant.
            </p>
          </div>
        )}
      </div>

      <MovementModal
        isOpen={movementModal}
        onClose={() => setMovementModal(false)}
        preSelectedProductId={selectedProductId}
      />
    </>
  );
}
