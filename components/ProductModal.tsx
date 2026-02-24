"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Product, ModalMode } from "@/types";
import { useStock } from "@/context/StockContext";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: ModalMode;
  product?: Product | null;
}

const emptyForm = {
  name: "",
  description: "",
  categoryId: "",
  price: 0,
  costPrice: 0,
  quantity: 0,
  minStock: 10,
  unit: "pièce",
  supplier: "",
  sku: "",
  location: "",
  image: "📦",
};

const emojis = [
  "📦",
  "🖥️",
  "⌨️",
  "🖱️",
  "☕",
  "🍵",
  "👕",
  "👖",
  "🪑",
  "💺",
  "📄",
  "🖊️",
  "⚽",
  "🧘",
  "🎧",
  "🍫",
  "📱",
  "💡",
  "🔧",
  "🎒",
];

export default function ProductModal({
  isOpen,
  onClose,
  mode,
  product,
}: ProductModalProps) {
  const { categories, addProduct, updateProduct } = useStock();
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (product && (mode === "edit" || mode === "view")) {
      setForm({
        name: product.name,
        description: product.description,
        categoryId: product.categoryId,
        price: product.price,
        costPrice: product.costPrice,
        quantity: product.quantity,
        minStock: product.minStock,
        unit: product.unit,
        supplier: product.supplier,
        sku: product.sku,
        location: product.location,
        image: product.image,
      });
    } else {
      setForm(emptyForm);
    }
  }, [product, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "create") {
      addProduct(form);
    } else if (mode === "edit" && product) {
      updateProduct(product.id, form);
    }
    onClose();
  };

  if (!isOpen) return null;

  const isView = mode === "view";
  const title =
    mode === "create"
      ? "Nouveau Produit"
      : mode === "edit"
        ? "Modifier le Produit"
        : "Détails du Produit";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Emoji Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Icône
            </label>
            {isView ? (
              <span className="text-4xl">{form.image}</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setForm({ ...form, image: emoji })}
                    className={`text-2xl p-2 rounded-lg border-2 transition-all ${
                      form.image === emoji
                        ? "border-blue-500 bg-blue-50"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Nom */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Nom du produit *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={isView}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Ex: Écran LED 27 pouces"
              />
            </div>

            {/* SKU */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Référence SKU *
              </label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                disabled={isView}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Ex: ELEC-MON-001"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              disabled={isView}
              rows={2}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 resize-none"
              placeholder="Description du produit..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Catégorie */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Catégorie *
              </label>
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                disabled={isView}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              >
                <option value="">Sélectionner...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Fournisseur */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Fournisseur
              </label>
              <input
                type="text"
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                disabled={isView}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Nom du fournisseur"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {/* Prix de vente */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Prix vente (€) *
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: parseFloat(e.target.value) || 0 })
                }
                disabled={isView}
                required
                min={0}
                step={0.01}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            {/* Prix d'achat */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Prix achat (€)
              </label>
              <input
                type="number"
                value={form.costPrice}
                onChange={(e) =>
                  setForm({
                    ...form,
                    costPrice: parseFloat(e.target.value) || 0,
                  })
                }
                disabled={isView}
                min={0}
                step={0.01}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            {/* Quantité */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Quantité *
              </label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: parseInt(e.target.value) || 0 })
                }
                disabled={isView}
                required
                min={0}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            {/* Stock minimum */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Stock min
              </label>
              <input
                type="number"
                value={form.minStock}
                onChange={(e) =>
                  setForm({ ...form, minStock: parseInt(e.target.value) || 0 })
                }
                disabled={isView}
                min={0}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Unité */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Unité
              </label>
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                disabled={isView}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              >
                <option value="pièce">Pièce</option>
                <option value="kg">Kilogramme</option>
                <option value="litre">Litre</option>
                <option value="mètre">Mètre</option>
                <option value="lot">Lot</option>
                <option value="paquet">Paquet</option>
                <option value="ramette">Ramette</option>
                <option value="tablette">Tablette</option>
              </select>
            </div>

            {/* Emplacement */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Emplacement
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                disabled={isView}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Ex: Entrepôt A - Étagère 3"
              />
            </div>
          </div>

          {/* Actions */}
          {!isView && (
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                {mode === "create" ? "Créer le Produit" : "Enregistrer"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
