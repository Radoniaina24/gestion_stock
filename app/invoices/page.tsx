"use client";

import { useState, useMemo } from "react";
import Header from "@/components/Header";
import Badge from "@/components/Badge";
import { useStock } from "@/context/StockContext";
import Link from "next/link";
import {
  Search,
  Eye,
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  Filter,
} from "lucide-react";

export default function InvoicesPage() {
  const { invoices, updateInvoiceStatus } = useStock();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const totalRevenue = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + inv.total, 0);
  const totalPending = invoices
    .filter((inv) => inv.status === "pending")
    .reduce((sum, inv) => sum + inv.total, 0);

  const filtered = useMemo(() => {
    let result = [...invoices];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(s) ||
          inv.client.name.toLowerCase().includes(s) ||
          inv.client.email.toLowerCase().includes(s),
      );
    }
    if (filterStatus) {
      result = result.filter((inv) => inv.status === filterStatus);
    }
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [invoices, search, filterStatus]);

  const fmt = (n: number) =>
    n.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
            <CheckCircle size={12} /> Payée
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 bg-orange-100 px-2.5 py-1 rounded-full">
            <Clock size={12} /> En attente
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-100 px-2.5 py-1 rounded-full">
            <XCircle size={12} /> Annulée
          </span>
        );
      default:
        return null;
    }
  };

  const getPaymentLabel = (m: string) =>
    ({
      cash: "Espèces",
      card: "Carte",
      transfer: "Virement",
      check: "Chèque",
    })[m] || m;

  return (
    <>
      <Header
        title="Factures"
        subtitle={`${invoices.length} factures au total`}
      />

      <div className="p-6 space-y-4 overflow-y-auto flex-1">
        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <FileText size={24} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total factures</p>
              <p className="text-2xl font-bold text-gray-900">
                {invoices.length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-xl">
              <CheckCircle size={24} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Revenus encaissés</p>
              <p className="text-2xl font-bold text-green-600">
                {fmt(totalRevenue)} €
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
            <div className="bg-orange-50 p-3 rounded-xl">
              <Clock size={24} className="text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">En attente</p>
              <p className="text-2xl font-bold text-orange-600">
                {fmt(totalPending)} €
              </p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par n° facture, client..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Tous les statuts</option>
            <option value="paid">Payées</option>
            <option value="pending">En attente</option>
            <option value="cancelled">Annulées</option>
          </select>
          <Link
            href="/sales"
            className="px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-center"
          >
            + Nouvelle Vente
          </Link>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Facture
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Client
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Articles
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Total TTC
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Paiement
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Statut
                  </th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <FileText
                        size={48}
                        className="mx-auto text-gray-300 mb-3"
                      />
                      <p className="text-gray-500 font-medium">
                        Aucune facture trouvée
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((inv) => (
                    <tr
                      key={inv.id}
                      className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="text-sm font-bold text-blue-600 font-mono">
                          {inv.invoiceNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm font-semibold text-gray-900">
                          {inv.client.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {inv.client.email}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {inv.date}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          {inv.items.slice(0, 3).map((item, i) => (
                            <span
                              key={i}
                              className="text-lg"
                              title={item.productName}
                            >
                              {item.productImage}
                            </span>
                          ))}
                          {inv.items.length > 3 && (
                            <span className="text-xs text-gray-400 ml-1">
                              +{inv.items.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm font-bold text-gray-900">
                        {fmt(inv.total)} €
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {getPaymentLabel(inv.paymentMethod)}
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(inv.status)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/invoices/${inv.id}`}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Voir la facture"
                          >
                            <Eye size={16} />
                          </Link>
                          {inv.status === "pending" && (
                            <button
                              onClick={() =>
                                updateInvoiceStatus(inv.id, "paid")
                              }
                              className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Marquer payée"
                            >
                              <CheckCircle size={16} />
                            </button>
                          )}
                          {inv.status !== "cancelled" && (
                            <button
                              onClick={() =>
                                updateInvoiceStatus(inv.id, "cancelled")
                              }
                              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Annuler"
                            >
                              <XCircle size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-500">
            {filtered.length} facture{filtered.length > 1 ? "s" : ""}
          </div>
        </div>
      </div>
    </>
  );
}
