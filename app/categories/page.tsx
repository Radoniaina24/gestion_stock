"use client";

import { useState } from "react";
import Header from "@/components/Header";
import CategoryModal from "@/components/CategoryModal";
import ConfirmModal from "@/components/ConfirmModal";
import { useStock } from "@/context/StockContext";
import { Category, ModalMode } from "@/types";
import { Plus, Edit, Trash2, Package } from "lucide-react";

export default function CategoriesPage() {
  const { categories, products, deleteCategory } = useStock();

  const [categoryModal, setCategoryModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );

  const getCategoryProducts = (catId: string) =>
    products.filter((p) => p.categoryId === catId);

  const openCreate = () => {
    setModalMode("create");
    setSelectedCategory(null);
    setCategoryModal(true);
  };

  const openEdit = (c: Category) => {
    setModalMode("edit");
    setSelectedCategory(c);
    setCategoryModal(true);
  };

  const openDelete = (c: Category) => {
    setSelectedCategory(c);
    setConfirmModal(true);
  };

  return (
    <>
      <Header
        title="Catégories"
        subtitle={`${categories.length} catégories configurées`}
      />

      <div className="p-6 space-y-6 overflow-y-auto flex-1">
        <div className="flex justify-end">
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={18} />
            Nouvelle Catégorie
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const catProducts = getCategoryProducts(cat.id);
            const totalQty = catProducts.reduce(
              (sum, p) => sum + p.quantity,
              0,
            );
            const totalValue = catProducts.reduce(
              (sum, p) => sum + p.price * p.quantity,
              0,
            );
            const lowStock = catProducts.filter(
              (p) => p.quantity <= p.minStock,
            ).length;

            return (
              <div
                key={cat.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Color Header */}
                <div className="h-2" style={{ backgroundColor: cat.color }} />

                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <h3 className="text-lg font-bold text-gray-900">
                          {cat.name}
                        </h3>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {cat.description}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(cat)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => openDelete(cat)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-5">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xl font-bold text-gray-900">
                        {catProducts.length}
                      </p>
                      <p className="text-xs text-gray-500">Produits</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xl font-bold text-gray-900">
                        {totalQty}
                      </p>
                      <p className="text-xs text-gray-500">En stock</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xl font-bold text-gray-900">
                        {lowStock}
                      </p>
                      <p className="text-xs text-gray-500">Alertes</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Valeur totale
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        {totalValue.toLocaleString("fr-FR", {
                          minimumFractionDigits: 2,
                        })}{" "}
                        €
                      </span>
                    </div>
                  </div>

                  {/* Mini product list */}
                  {catProducts.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                        Produits
                      </p>
                      <div className="space-y-1">
                        {catProducts.slice(0, 4).map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="flex items-center gap-2 text-gray-700">
                              <span>{p.image}</span>
                              <span className="truncate">{p.name}</span>
                            </span>
                            <span
                              className={`font-semibold ${
                                p.quantity === 0
                                  ? "text-red-600"
                                  : p.quantity <= p.minStock
                                    ? "text-orange-600"
                                    : "text-gray-900"
                              }`}
                            >
                              {p.quantity}
                            </span>
                          </div>
                        ))}
                        {catProducts.length > 4 && (
                          <p className="text-xs text-gray-400 text-center mt-1">
                            +{catProducts.length - 4} autres
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <CategoryModal
        isOpen={categoryModal}
        onClose={() => setCategoryModal(false)}
        mode={modalMode}
        category={selectedCategory}
      />
      <ConfirmModal
        isOpen={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={() =>
          selectedCategory && deleteCategory(selectedCategory.id)
        }
        title="Supprimer la catégorie"
        message={`Êtes-vous sûr de vouloir supprimer la catégorie "${selectedCategory?.name}" ?`}
      />
    </>
  );
}
