"use client";

import { useState, useMemo } from "react";
import Header from "@/components/Header";
import Badge from "@/components/Badge";
import ProductModal from "@/components/ProductModal";
import MovementModal from "@/components/MovementModal";
import ConfirmModal from "@/components/ConfirmModal";
import { useStock } from "@/context/StockContext";
import { Product, ModalMode } from "@/types";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  ArrowLeftRight,
  Filter,
  ArrowUpDown,
  Package,
} from "lucide-react";

export default function ProductsPage() {
  const { products, categories, getCategoryById, deleteProduct } = useStock();

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStock, setFilterStock] = useState("");
  const [sortBy, setSortBy] = useState<
    "name" | "price" | "quantity" | "updated"
  >("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // Modals
  const [productModal, setProductModal] = useState(false);
  const [movementModal, setMovementModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>("create");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    let result = [...products];

    // Search
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          p.sku.toLowerCase().includes(s) ||
          p.supplier.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s),
      );
    }

    // Category filter
    if (filterCategory) {
      result = result.filter((p) => p.categoryId === filterCategory);
    }

    // Stock filter
    if (filterStock === "low") {
      result = result.filter((p) => p.quantity > 0 && p.quantity <= p.minStock);
    } else if (filterStock === "out") {
      result = result.filter((p) => p.quantity === 0);
    } else if (filterStock === "ok") {
      result = result.filter((p) => p.quantity > p.minStock);
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "price":
          cmp = a.price - b.price;
          break;
        case "quantity":
          cmp = a.quantity - b.quantity;
          break;
        case "updated":
          cmp = a.updatedAt.localeCompare(b.updatedAt);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [products, search, filterCategory, filterStock, sortBy, sortDir]);

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
  };

  const openCreate = () => {
    setModalMode("create");
    setSelectedProduct(null);
    setProductModal(true);
  };

  const openView = (p: Product) => {
    setModalMode("view");
    setSelectedProduct(p);
    setProductModal(true);
  };

  const openEdit = (p: Product) => {
    setModalMode("edit");
    setSelectedProduct(p);
    setProductModal(true);
  };

  const openDelete = (p: Product) => {
    setSelectedProduct(p);
    setConfirmModal(true);
  };

  const openMovement = (p: Product) => {
    setSelectedProduct(p);
    setMovementModal(true);
  };

  const getStockBadge = (p: Product) => {
    if (p.quantity === 0) return <Badge variant="danger">Rupture</Badge>;
    if (p.quantity <= p.minStock)
      return <Badge variant="warning">Stock bas</Badge>;
    return <Badge variant="success">En stock</Badge>;
  };

  return (
    <>
      <Header
        title="Produits"
        subtitle={`${products.length} produits au total · ${filtered.length} affichés`}
      />

      <div className="p-6 space-y-4 overflow-y-auto flex-1">
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par nom, SKU, fournisseur..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Category Filter */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="">Toutes catégories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Stock Filter */}
            <select
              value={filterStock}
              onChange={(e) => setFilterStock(e.target.value)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="">Tout stock</option>
              <option value="ok">En stock</option>
              <option value="low">Stock bas</option>
              <option value="out">Rupture</option>
            </select>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
          >
            <Plus size={18} />
            Nouveau Produit
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Produit
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Catégorie
                  </th>
                  <th
                    className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:text-gray-700"
                    onClick={() => handleSort("price")}
                  >
                    <span className="flex items-center gap-1">
                      Prix <ArrowUpDown size={12} />
                    </span>
                  </th>
                  <th
                    className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:text-gray-700"
                    onClick={() => handleSort("quantity")}
                  >
                    <span className="flex items-center gap-1">
                      Stock <ArrowUpDown size={12} />
                    </span>
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Statut
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Fournisseur
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <Package
                        size={48}
                        className="mx-auto text-gray-300 mb-3"
                      />
                      <p className="text-gray-500 font-medium">
                        Aucun produit trouvé
                      </p>
                      <p className="text-gray-400 text-sm">
                        Modifiez vos filtres ou ajoutez un nouveau produit
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => {
                    const cat = getCategoryById(p.categoryId);
                    return (
                      <tr
                        key={p.id}
                        className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{p.image}</span>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {p.name}
                              </p>
                              <p className="text-xs text-gray-500 font-mono">
                                {p.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {cat && (
                            <span
                              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-full"
                              style={{
                                backgroundColor: cat.color + "20",
                                color: cat.color,
                              }}
                            >
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: cat.color }}
                              />
                              {cat.name}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                          {p.price.toFixed(2)} €
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <span className="text-sm font-bold text-gray-900">
                              {p.quantity}
                            </span>
                            <span className="text-xs text-gray-500 ml-1">
                              {p.unit}
                            </span>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  p.quantity === 0
                                    ? "bg-red-500"
                                    : p.quantity <= p.minStock
                                      ? "bg-orange-500"
                                      : "bg-green-500"
                                }`}
                                style={{
                                  width: `${Math.min(
                                    (p.quantity / (p.minStock * 3)) * 100,
                                    100,
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">{getStockBadge(p)}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {p.supplier}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openView(p)}
                              className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Voir"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => openEdit(p)}
                              className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Modifier"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => openMovement(p)}
                              className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                              title="Mouvement"
                            >
                              <ArrowLeftRight size={16} />
                            </button>
                            <button
                              onClick={() => openDelete(p)}
                              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-500">
            Affichage de {filtered.length} sur {products.length} produits
          </div>
        </div>
      </div>

      {/* Modals */}
      <ProductModal
        isOpen={productModal}
        onClose={() => setProductModal(false)}
        mode={modalMode}
        product={selectedProduct}
      />
      <MovementModal
        isOpen={movementModal}
        onClose={() => setMovementModal(false)}
        preSelectedProductId={selectedProduct?.id}
      />
      <ConfirmModal
        isOpen={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={() => selectedProduct && deleteProduct(selectedProduct.id)}
        title="Supprimer le produit"
        message={`Êtes-vous sûr de vouloir supprimer "${selectedProduct?.name}" ? Cette action est irréversible.`}
      />
    </>
  );
}
