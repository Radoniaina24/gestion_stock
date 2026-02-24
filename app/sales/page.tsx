"use client";

import { useState, useMemo } from "react";
import Header from "@/components/Header";
import InvoiceView from "@/components/InvoiceView";
import { useStock } from "@/context/StockContext";
import { CartItem, Client, Invoice } from "@/types";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Receipt,
  User,
  CreditCard,
  Banknote,
  Building2,
  FileCheck,
  CheckCircle,
  X,
  UserPlus,
} from "lucide-react";

export default function SalesPage() {
  const { products, clients, addClient, createInvoice, getNextInvoiceNumber } =
    useStock();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"percent" | "fixed">(
    "percent",
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "cash" | "card" | "transfer" | "check"
  >("cash");
  const [tvaRate, setTvaRate] = useState(20);
  const [notes, setNotes] = useState("");
  const [showNewClient, setShowNewClient] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(
    null,
  );

  // New client form
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "France",
  });

  // Filtered products
  const filteredProducts = useMemo(() => {
    if (!search) return products.filter((p) => p.quantity > 0);
    const s = search.toLowerCase();
    return products.filter(
      (p) =>
        p.quantity > 0 &&
        (p.name.toLowerCase().includes(s) ||
          p.sku.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s)),
    );
  }, [products, search]);

  // Cart calculations
  const subtotal = cart.reduce(
    (sum, ci) => sum + ci.product.price * ci.quantity,
    0,
  );
  const discountAmount =
    discountType === "percent"
      ? subtotal * (discount / 100)
      : Math.min(discount, subtotal);
  const afterDiscount = subtotal - discountAmount;
  const tvaAmount = afterDiscount * (tvaRate / 100);
  const total = afterDiscount + tvaAmount;

  const addToCart = (product: (typeof products)[0]) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((ci) =>
          ci.product.id === product.id
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((ci) => ci.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((ci) =>
        ci.product.id === productId ? { ...ci, quantity: qty } : ci,
      ),
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((ci) => ci.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setNotes("");
  };

  const handleCreateClient = () => {
    if (!newClient.name) return;
    addClient(newClient);
    const createdClient: Client = {
      ...newClient,
      id: `cli-${Date.now()}`,
    };
    setSelectedClient(createdClient);
    setShowNewClient(false);
    setNewClient({
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      country: "France",
    });
  };

  const handleCheckout = () => {
    if (!selectedClient || cart.length === 0) return;

    const invoice = createInvoice(
      selectedClient,
      cart,
      discount,
      discountType,
      paymentMethod,
      notes,
      tvaRate,
    );

    setGeneratedInvoice(invoice);
    setCart([]);
    setDiscount(0);
    setNotes("");
    setSelectedClient(null);
  };

  const fmt = (n: number) =>
    n.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Show generated invoice
  if (generatedInvoice) {
    return (
      <>
        <Header
          title="Facture Générée"
          subtitle="Votre facture a été créée avec succès"
        />
        <div className="p-6 overflow-y-auto flex-1">
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle size={24} className="text-green-600" />
            <div>
              <p className="font-bold text-green-800">
                Vente enregistrée avec succès !
              </p>
              <p className="text-sm text-green-600">
                Facture {generatedInvoice.invoiceNumber} — Total:{" "}
                {fmt(generatedInvoice.total)} € — Le stock a été mis à jour
                automatiquement.
              </p>
            </div>
          </div>

          <InvoiceView
            invoice={generatedInvoice}
            onClose={() => setGeneratedInvoice(null)}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Point de Vente"
        subtitle={`Facture suivante: ${getNextInvoiceNumber()}`}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left — Products */}
        <div className="flex-1 p-6 overflow-y-auto border-r border-gray-200">
          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un produit (nom, SKU)..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-sm"
            />
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredProducts.map((product) => {
              const inCart = cart.find((ci) => ci.product.id === product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={
                    inCart ? inCart.quantity >= product.quantity : false
                  }
                  className={`bg-white rounded-xl border p-4 text-left hover:shadow-md transition-all relative group ${
                    inCart
                      ? "border-blue-300 bg-blue-50/50"
                      : "border-gray-200 hover:border-blue-300"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <span className="text-3xl block mb-2">{product.image}</span>
                  <p className="font-semibold text-gray-900 text-sm truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-gray-400 font-mono mt-0.5">
                    {product.sku}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-blue-600 text-sm">
                      {fmt(product.price)} €
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        product.quantity <= product.minStock
                          ? "bg-orange-100 text-orange-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.quantity}
                    </span>
                  </div>
                  {inCart && (
                    <div className="absolute -top-2 -right-2 bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                      {inCart.quantity}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <ShoppingCart size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">
                Aucun produit disponible
              </p>
            </div>
          )}
        </div>

        {/* Right — Cart & Checkout */}
        <div className="w-[440px] flex flex-col bg-white">
          {/* Client Selection */}
          <div className="p-4 border-b border-gray-200">
            <label className="text-xs font-bold uppercase text-gray-500 tracking-wider mb-2 block">
              Client
            </label>
            <div className="flex gap-2">
              <select
                value={selectedClient?.id || ""}
                onChange={(e) => {
                  const cl = clients.find((c) => c.id === e.target.value);
                  setSelectedClient(cl || null);
                }}
                className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sélectionner un client...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setShowNewClient(true)}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="Nouveau client"
              >
                <UserPlus size={18} className="text-gray-600" />
              </button>
            </div>
            {selectedClient && (
              <div className="mt-2 p-2.5 bg-blue-50 rounded-lg text-xs text-blue-700">
                <p className="font-semibold">{selectedClient.name}</p>
                <p>
                  {selectedClient.email} · {selectedClient.phone}
                </p>
              </div>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <ShoppingCart size={18} />
                Panier ({cart.length})
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Vider
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart
                  size={40}
                  className="mx-auto text-gray-200 mb-2"
                />
                <p className="text-sm text-gray-400">
                  Cliquez sur un produit pour l'ajouter
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((ci) => (
                  <div
                    key={ci.product.id}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-100"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-xl mt-0.5">{ci.product.image}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm truncate">
                          {ci.product.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {fmt(ci.product.price)} € / unité
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() =>
                              updateCartQty(ci.product.id, ci.quantity - 1)
                            }
                            className="p-1 bg-white border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <input
                            type="number"
                            value={ci.quantity}
                            onChange={(e) =>
                              updateCartQty(
                                ci.product.id,
                                Math.min(
                                  parseInt(e.target.value) || 0,
                                  ci.product.quantity,
                                ),
                              )
                            }
                            className="w-14 text-center py-1 border border-gray-300 rounded text-sm font-bold"
                            min={1}
                            max={ci.product.quantity}
                          />
                          <button
                            onClick={() =>
                              updateCartQty(
                                ci.product.id,
                                Math.min(ci.quantity + 1, ci.product.quantity),
                              )
                            }
                            className="p-1 bg-white border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            onClick={() => removeFromCart(ci.product.id)}
                            className="p-1 text-red-400 hover:text-red-600 ml-auto transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="font-bold text-gray-900 text-sm whitespace-nowrap">
                        {fmt(ci.product.price * ci.quantity)} €
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Discount, TVA, Payment */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-gray-200 space-y-3">
              {/* Discount */}
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    Remise
                  </label>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) =>
                      setDiscount(parseFloat(e.target.value) || 0)
                    }
                    min={0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <select
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "percent" | "fixed")
                  }
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="percent">%</option>
                  <option value="fixed">€</option>
                </select>
                <div>
                  <label className="text-xs font-semibold text-gray-500 block mb-1">
                    TVA %
                  </label>
                  <select
                    value={tvaRate}
                    onChange={(e) => setTvaRate(parseInt(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value={0}>0%</option>
                    <option value={5.5}>5.5%</option>
                    <option value={10}>10%</option>
                    <option value={20}>20%</option>
                  </select>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-2">
                  Paiement
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: "cash" as const, icon: Banknote, label: "Espèces" },
                    { key: "card" as const, icon: CreditCard, label: "Carte" },
                    {
                      key: "transfer" as const,
                      icon: Building2,
                      label: "Virement",
                    },
                    { key: "check" as const, icon: FileCheck, label: "Chèque" },
                  ].map(({ key, icon: Icon, label }) => (
                    <button
                      key={key}
                      onClick={() => setPaymentMethod(key)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-xs font-medium transition-all ${
                        paymentMethod === key
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes sur la vente..."
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
              />
            </div>
          )}

          {/* Totals & Checkout */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="space-y-1 text-sm mb-4">
              <div className="flex justify-between text-gray-500">
                <span>Sous-total HT</span>
                <span className="font-medium">{fmt(subtotal)} €</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-red-500">
                  <span>
                    Remise {discountType === "percent" ? `(${discount}%)` : ""}
                  </span>
                  <span className="font-medium">- {fmt(discountAmount)} €</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>TVA ({tvaRate}%)</span>
                <span className="font-medium">{fmt(tvaAmount)} €</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-gray-900 pt-2 border-t border-gray-300">
                <span>Total TTC</span>
                <span className="text-blue-600">{fmt(total)} €</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || !selectedClient}
              className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold text-base hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25"
            >
              <Receipt size={20} />
              Valider & Générer la Facture
            </button>
            {!selectedClient && cart.length > 0 && (
              <p className="text-xs text-red-500 text-center mt-2">
                Veuillez sélectionner un client
              </p>
            )}
          </div>
        </div>
      </div>

      {/* New Client Modal */}
      {showNewClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                Nouveau Client
              </h2>
              <button
                onClick={() => setShowNewClient(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">
                  Nom complet *
                </label>
                <input
                  type="text"
                  value={newClient.name}
                  onChange={(e) =>
                    setNewClient({ ...newClient, name: e.target.value })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Nom du client ou entreprise"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newClient.email}
                    onChange={(e) =>
                      setNewClient({ ...newClient, email: e.target.value })
                    }
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Téléphone
                  </label>
                  <input
                    type="text"
                    value={newClient.phone}
                    onChange={(e) =>
                      setNewClient({ ...newClient, phone: e.target.value })
                    }
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">
                  Adresse
                </label>
                <input
                  type="text"
                  value={newClient.address}
                  onChange={(e) =>
                    setNewClient({ ...newClient, address: e.target.value })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={newClient.city}
                    onChange={(e) =>
                      setNewClient({ ...newClient, city: e.target.value })
                    }
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">
                    Code Postal
                  </label>
                  <input
                    type="text"
                    value={newClient.postalCode}
                    onChange={(e) =>
                      setNewClient({
                        ...newClient,
                        postalCode: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowNewClient(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreateClient}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  Créer le Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
