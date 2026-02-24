"use client";

import { useParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import InvoiceView from "@/components/InvoiceView";
import { useStock } from "@/context/StockContext";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getInvoiceById, updateInvoiceStatus } = useStock();

  const invoice = getInvoiceById(params.id as string);

  if (!invoice) {
    return (
      <>
        <Header title="Facture introuvable" />
        <div className="p-6 flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 text-lg mb-4">
              Cette facture n'existe pas.
            </p>
            <button
              onClick={() => router.push("/invoices")}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
            >
              Retour aux factures
            </button>
          </div>
        </div>
      </>
    );
  }

  const fmt = (n: number) =>
    n.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <>
      <Header
        title={`Facture ${invoice.invoiceNumber}`}
        subtitle={`${invoice.client.name} — ${fmt(invoice.total)} €`}
      />

      <div className="p-6 overflow-y-auto flex-1">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
          <button
            onClick={() => router.push("/invoices")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft size={18} />
            Retour à la liste
          </button>
          <div className="flex gap-2">
            {invoice.status === "pending" && (
              <button
                onClick={() => updateInvoiceStatus(invoice.id, "paid")}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                <CheckCircle size={16} />
                Marquer comme payée
              </button>
            )}
            {invoice.status !== "cancelled" && (
              <button
                onClick={() => updateInvoiceStatus(invoice.id, "cancelled")}
                className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors"
              >
                <XCircle size={16} />
                Annuler
              </button>
            )}
          </div>
        </div>

        {/* Invoice */}
        <InvoiceView invoice={invoice} showActions={true} />
      </div>
    </>
  );
}
