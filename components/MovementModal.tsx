"use client";

import { useState } from "react";
import { X, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useStock } from "@/context/StockContext";

interface MovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  preSelectedProductId?: string;
}

export default function MovementModal({
  isOpen,
  onClose,
  preSelectedProductId,
}: MovementModalProps) {
  const { products, addMovement } = useStock();
  const [form, setForm] = useState({
    productId: preSelectedProductId || "",
    type: "entry" as "entry" | "exit",
    quantity: 1,
    reason: "",
    reference: "",
    note: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find((p) => p.id === form.productId);
    if (!product) return;

    addMovement({
      ...form,
      productName: product.name,
      date: new Date().toISOString().split("T")[0],
    });

    setForm({
      productId: "",
      type: "entry",
      quantity: 1,
      reason: "",
      reference: "",
      note: "",
    });
    onClose();
  };

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === form.productId);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Nouveau Mouvement</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Type de mouvement
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "entry" })}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all font-medium ${
                  form.type === "entry"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                <ArrowDownCircle size={20} />
                Entrée
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "exit" })}
                className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all font-medium ${
                  form.type === "exit"
                    ? "border-red-500 bg-red-50 text-red-700"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                <ArrowUpCircle size={20} />
                Sortie
              </button>
            </div>
          </div>

          {/* Produit */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Produit *
            </label>
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Sélectionner un produit...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.image} {p.name} (Stock: {p.quantity})
                </option>
              ))}
            </select>
            {selectedProduct && form.type === "exit" && (
              <p className="text-xs text-gray-500 mt-1">
                Stock actuel:{" "}
                <span className="font-bold">{selectedProduct.quantity}</span>{" "}
                {selectedProduct.unit}(s)
              </p>
            )}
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
              required
              min={1}
              max={
                form.type === "exit" && selectedProduct
                  ? selectedProduct.quantity
                  : undefined
              }
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Raison */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Raison *
            </label>
            <select
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Sélectionner...</option>
              {form.type === "entry" ? (
                <>
                  <option value="Réception commande fournisseur">
                    Réception commande fournisseur
                  </option>
                  <option value="Retour client">Retour client</option>
                  <option value="Réapprovisionnement">
                    Réapprovisionnement
                  </option>
                  <option value="Ajustement inventaire">
                    Ajustement inventaire
                  </option>
                  <option value="Nouveau stock">Nouveau stock</option>
                </>
              ) : (
                <>
                  <option value="Vente client">Vente client</option>
                  <option value="Vente en gros">Vente en gros</option>
                  <option value="Retour fournisseur">Retour fournisseur</option>
                  <option value="Produit endommagé">Produit endommagé</option>
                  <option value="Ajustement inventaire">
                    Ajustement inventaire
                  </option>
                  <option value="Usage interne">Usage interne</option>
                </>
              )}
            </select>
          </div>

          {/* Référence */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Référence
            </label>
            <input
              type="text"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ex: CMD-2024-006"
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Note
            </label>
            <textarea
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              rows={2}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              placeholder="Note optionnelle..."
            />
          </div>

          {/* Actions */}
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
              className={`flex-1 px-4 py-2.5 text-white rounded-lg font-medium transition-colors ${
                form.type === "entry"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
