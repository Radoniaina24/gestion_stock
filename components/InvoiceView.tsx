"use client";

import { Invoice } from "@/types";
import { Printer, Download, X } from "lucide-react";
import { useRef } from "react";

interface InvoiceViewProps {
  invoice: Invoice;
  onClose?: () => void;
  showActions?: boolean;
}

export default function InvoiceView({
  invoice,
  onClose,
  showActions = true,
}: InvoiceViewProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Facture ${invoice.invoiceNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1a1a1a; padding: 40px; }
            .invoice-header { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .company-info h1 { font-size: 28px; color: #2563eb; margin-bottom: 4px; }
            .company-info p { font-size: 12px; color: #6b7280; }
            .invoice-meta { text-align: right; }
            .invoice-meta h2 { font-size: 32px; color: #1f2937; margin-bottom: 8px; }
            .invoice-meta .number { font-size: 16px; color: #2563eb; font-weight: 600; }
            .invoice-meta .date { font-size: 13px; color: #6b7280; margin-top: 4px; }
            .parties { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .party { width: 48%; }
            .party-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af; font-weight: 700; margin-bottom: 8px; }
            .party-name { font-size: 16px; font-weight: 700; color: #1f2937; }
            .party-detail { font-size: 13px; color: #6b7280; line-height: 1.5; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            thead { background: #f3f4f6; }
            th { padding: 12px 16px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; font-weight: 700; border-bottom: 2px solid #e5e7eb; }
            td { padding: 14px 16px; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
            .text-right { text-align: right; }
            .product-name { font-weight: 600; color: #1f2937; }
            .product-sku { font-size: 11px; color: #9ca3af; font-family: monospace; }
            .totals { display: flex; justify-content: flex-end; }
            .totals-table { width: 320px; }
            .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
            .totals-row.total { border-top: 2px solid #1f2937; padding-top: 12px; margin-top: 4px; font-size: 20px; font-weight: 700; color: #1f2937; }
            .totals-label { color: #6b7280; }
            .totals-value { font-weight: 600; color: #1f2937; }
            .discount-row { color: #dc2626; }
            .notes { margin-top: 30px; padding: 16px; background: #f9fafb; border-radius: 8px; border: 1px solid #e5e7eb; }
            .notes-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af; font-weight: 700; margin-bottom: 6px; }
            .notes-text { font-size: 13px; color: #6b7280; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 20px; }
            .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
            .status-paid { background: #d1fae5; color: #065f46; }
            .status-pending { background: #fef3c7; color: #92400e; }
            .status-cancelled { background: #fee2e2; color: #991b1b; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          ${content.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const statusClass =
    invoice.status === "paid"
      ? "status-paid"
      : invoice.status === "pending"
        ? "status-pending"
        : "status-cancelled";

  const statusLabel =
    invoice.status === "paid"
      ? "Payée"
      : invoice.status === "pending"
        ? "En attente"
        : "Annulée";

  const paymentLabel = {
    cash: "Espèces",
    card: "Carte bancaire",
    transfer: "Virement bancaire",
    check: "Chèque",
  }[invoice.paymentMethod];

  const fmt = (n: number) =>
    n.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div>
      {/* Action bar */}
      {showActions && (
        <div className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Printer size={18} />
              Imprimer
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              <Download size={18} />
              Télécharger PDF
            </button>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
      )}

      {/* Invoice Content */}
      <div
        ref={printRef}
        className="bg-white rounded-xl border border-gray-200 p-8 lg:p-12 max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="invoice-header flex justify-between items-start mb-10">
          <div className="company-info">
            <h1 className="text-3xl font-bold text-blue-600">StockPro</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gestion de Stock Professionnelle
            </p>
            <div className="mt-3 text-sm text-gray-500 leading-relaxed">
              <p>123 Avenue des Champs-Élysées</p>
              <p>75008 Paris, France</p>
              <p>Tél: +33 1 23 45 67 89</p>
              <p>Email: contact@stockpro.fr</p>
              <p className="mt-1 font-medium text-gray-600">
                SIRET: 123 456 789 00012
              </p>
              <p className="font-medium text-gray-600">TVA: FR12 345678901</p>
            </div>
          </div>
          <div className="invoice-meta text-right">
            <h2 className="text-4xl font-extrabold text-gray-900">FACTURE</h2>
            <p className="number text-lg text-blue-600 font-bold mt-1">
              {invoice.invoiceNumber}
            </p>
            <div className="date text-sm text-gray-500 mt-3 space-y-1">
              <p>
                Date : <strong>{invoice.date}</strong>
              </p>
              <p>
                Échéance : <strong>{invoice.dueDate}</strong>
              </p>
            </div>
            <div className="mt-3">
              <span
                className={`status-badge inline-block px-3 py-1 rounded-full text-xs font-bold ${statusClass}`}
              >
                {statusLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Parties */}
        <div className="parties flex justify-between mb-8 gap-8">
          <div className="party flex-1 bg-gray-50 rounded-xl p-5 border border-gray-100">
            <p className="party-label text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
              Émetteur
            </p>
            <p className="party-name text-base font-bold text-gray-900">
              StockPro SAS
            </p>
            <div className="party-detail text-sm text-gray-500 mt-1 leading-relaxed">
              <p>123 Avenue des Champs-Élysées</p>
              <p>75008 Paris, France</p>
            </div>
          </div>
          <div className="party flex-1 bg-blue-50 rounded-xl p-5 border border-blue-100">
            <p className="party-label text-xs uppercase tracking-wider text-blue-400 font-bold mb-2">
              Facturé à
            </p>
            <p className="party-name text-base font-bold text-gray-900">
              {invoice.client.name}
            </p>
            <div className="party-detail text-sm text-gray-500 mt-1 leading-relaxed">
              <p>{invoice.client.address}</p>
              <p>
                {invoice.client.postalCode} {invoice.client.city},{" "}
                {invoice.client.country}
              </p>
              <p>{invoice.client.email}</p>
              <p>{invoice.client.phone}</p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto mb-8">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-800 text-white">
                <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider rounded-tl-lg">
                  #
                </th>
                <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider">
                  Produit
                </th>
                <th className="py-3 px-4 text-right text-xs font-bold uppercase tracking-wider">
                  Prix Unitaire
                </th>
                <th className="py-3 px-4 text-right text-xs font-bold uppercase tracking-wider">
                  Quantité
                </th>
                <th className="py-3 px-4 text-right text-xs font-bold uppercase tracking-wider">
                  TVA
                </th>
                <th className="py-3 px-4 text-right text-xs font-bold uppercase tracking-wider rounded-tr-lg">
                  Total HT
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, i) => (
                <tr
                  key={i}
                  className={`border-b border-gray-100 ${
                    i % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  <td className="py-4 px-4 text-sm text-gray-400 font-mono">
                    {String(i + 1).padStart(2, "0")}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{item.productImage}</span>
                      <div>
                        <p className="product-name font-semibold text-gray-900">
                          {item.productName}
                        </p>
                        <p className="product-sku text-xs text-gray-400 font-mono">
                          {item.sku}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right text-sm font-medium text-gray-700">
                    {fmt(item.unitPrice)} €
                  </td>
                  <td className="py-4 px-4 text-right text-sm font-bold text-gray-900">
                    {item.quantity}
                  </td>
                  <td className="py-4 px-4 text-right text-sm text-gray-500">
                    {item.tvaRate}%
                  </td>
                  <td className="py-4 px-4 text-right text-sm font-bold text-gray-900">
                    {fmt(item.total)} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="totals flex justify-end">
          <div className="totals-table w-80 space-y-2">
            <div className="totals-row flex justify-between py-2 text-sm">
              <span className="totals-label text-gray-500">Sous-total HT</span>
              <span className="totals-value font-semibold text-gray-900">
                {fmt(invoice.subtotal)} €
              </span>
            </div>

            {invoice.discount > 0 && (
              <div className="totals-row discount-row flex justify-between py-2 text-sm">
                <span className="text-red-500">
                  Remise{" "}
                  {invoice.discountType === "percent"
                    ? `(${invoice.discount}%)`
                    : ""}
                </span>
                <span className="font-semibold text-red-600">
                  -{" "}
                  {fmt(
                    invoice.discountType === "percent"
                      ? invoice.subtotal * (invoice.discount / 100)
                      : invoice.discount,
                  )}{" "}
                  €
                </span>
              </div>
            )}

            <div className="totals-row flex justify-between py-2 text-sm">
              <span className="totals-label text-gray-500">
                TVA ({invoice.items[0]?.tvaRate || 20}%)
              </span>
              <span className="totals-value font-semibold text-gray-900">
                {fmt(invoice.tvaAmount)} €
              </span>
            </div>

            <div className="totals-row total flex justify-between pt-4 mt-2 border-t-2 border-gray-900">
              <span className="text-xl font-extrabold text-gray-900">
                TOTAL TTC
              </span>
              <span className="text-xl font-extrabold text-blue-600">
                {fmt(invoice.total)} €
              </span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="mt-8 p-5 bg-green-50 rounded-xl border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-green-600 font-bold mb-1">
                Mode de paiement
              </p>
              <p className="text-sm font-semibold text-gray-900">
                {paymentLabel}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-green-600 font-bold mb-1">
                Montant dû
              </p>
              <p className="text-lg font-extrabold text-gray-900">
                {invoice.status === "paid" ? (
                  <span className="text-green-600">0,00 €</span>
                ) : (
                  <span className="text-red-600">{fmt(invoice.total)} €</span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="notes mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <p className="notes-label text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
              Notes
            </p>
            <p className="notes-text text-sm text-gray-600">{invoice.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="footer mt-10 text-center border-t border-gray-200 pt-6">
          <p className="text-xs text-gray-400">
            StockPro SAS — Capital 50 000€ — RCS Paris 123 456 789
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Conditions: Paiement à 30 jours. Pénalité de retard: 3 fois le taux
            légal. Indemnité de recouvrement: 40€.
          </p>
          <p className="text-xs text-gray-500 font-medium mt-3">
            Merci pour votre confiance ! 🙏
          </p>
        </div>
      </div>
    </div>
  );
}
