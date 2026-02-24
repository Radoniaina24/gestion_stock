"use client";

import { useState, useMemo } from "react";
import Header from "@/components/Header";
import MovementModal from "@/components/MovementModal";
import { useStock } from "@/context/StockContext";
import {
  Plus,
  Search,
  ArrowDownCircle,
  ArrowUpCircle,
  Filter,
  ArrowLeftRight,
} from "lucide-react";

export default function MovementsPage() {
  const { movements } = useStock();

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"" | "entry" | "exit">("");
  const [movementModal, setMovementModal] = useState(false);

  const filtered = useMemo(() => {
    let result = [...movements];

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (m) =>
          m.productName.toLowerCase().includes(s) ||
          m.reference.toLowerCase().includes(s) ||
          m.reason.toLowerCase().includes(s) ||
          m.note.toLowerCase().includes(s),
      );
    }

    if (filterType) {
      result = result.filter((m) => m.type === filterType);
    }

    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [movements, search, filterType]);

  const totalEntries = filtered
    .filter((m) => m.type === "entry")
    .reduce((sum, m) => sum + m.quantity, 0);
  const totalExits = filtered
    .filter((m) => m.type === "exit")
    .reduce((sum, m) => sum + m.quantity, 0);

  return (
    <>
      <Header
        title="Mouvements de Stock"
        subtitle={`${movements.length} mouvements enregistrés`}
      />

      <div className="p-6 space-y-4 overflow-y-auto flex-1">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <ArrowLeftRight size={24} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total mouvements</p>
              <p className="text-2xl font-bold text-gray-900">
                {filtered.length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-xl">
              <ArrowDownCircle size={24} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total entrées</p>
              <p className="text-2xl font-bold text-green-600">
                +{totalEntries}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
            <div className="bg-red-50 p-3 rounded-xl">
              <ArrowUpCircle size={24} className="text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total sorties</p>
              <p className="text-2xl font-bold text-red-600">-{totalExits}</p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-1 gap-3 w-full">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par produit, référence..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) =>
                setFilterType(e.target.value as "" | "entry" | "exit")
              }
              className="px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="">Tous types</option>
              <option value="entry">Entrées</option>
              <option value="exit">Sorties</option>
            </select>
          </div>
          <button
            onClick={() => setMovementModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap"
          >
            <Plus size={18} />
            Nouveau Mouvement
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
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
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">
                    Note
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <ArrowLeftRight
                        size={48}
                        className="mx-auto text-gray-300 mb-3"
                      />
                      <p className="text-gray-500 font-medium">
                        Aucun mouvement trouvé
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((m) => (
                    <tr
                      key={m.id}
                      className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-sm text-gray-600 whitespace-nowrap">
                        {m.date}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-gray-900">
                        {m.productName}
                      </td>
                      <td className="py-3 px-4">
                        {m.type === "entry" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                            <ArrowDownCircle size={12} /> Entrée
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-100 px-2.5 py-1 rounded-full">
                            <ArrowUpCircle size={12} /> Sortie
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-sm font-bold ${
                            m.type === "entry"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {m.type === "entry" ? "+" : "-"}
                          {m.quantity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {m.reason}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500 font-mono">
                        {m.reference || "-"}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500 max-w-[200px] truncate">
                        {m.note || "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-500">
            {filtered.length} mouvement{filtered.length > 1 ? "s" : ""}
          </div>
        </div>
      </div>

      <MovementModal
        isOpen={movementModal}
        onClose={() => setMovementModal(false)}
      />
    </>
  );
}
