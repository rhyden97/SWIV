import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Sale } from "@/lib/contracts";
import { PAYMENT_LABELS } from "@/lib/contracts";
import { formatCurrency, formatDateTime } from "@/lib/format";

export function downloadReceipt(sale: Sale): void {
  const doc = new jsPDF({ unit: "mm", format: "a5" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("SWGVI · Ferretería", 12, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90);
  doc.text("Comprobante de venta — datos de demostración", 12, 21);

  doc.setTextColor(20);
  doc.setFontSize(9);
  doc.text(`Folio: ${sale.folio}`, 12, 31);
  doc.text(`Fecha: ${formatDateTime(sale.fecha)}`, 12, 36);
  doc.text(`Cliente: ${sale.clienteNombre}`, 12, 41);
  doc.text(`Vendedor: ${sale.usuarioNombre}`, 12, 46);

  autoTable(doc, {
    startY: 52,
    head: [["Producto", "SKU", "Cant.", "P. unit.", "Subtotal"]],
    body: sale.items.map((item) => [
      item.nombre,
      item.sku,
      String(item.cantidad),
      formatCurrency(item.precioUnitario),
      formatCurrency(item.subtotal),
    ]),
    styles: { fontSize: 7.5, cellPadding: 1.6 },
    headStyles: { fillColor: [24, 74, 92], textColor: 255 },
    columnStyles: {
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right" },
    },
    theme: "grid",
  });

  const finalY = doc.lastAutoTable?.finalY ?? 120;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Total: ${formatCurrency(sale.total)}`, 12, finalY + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(90);
  doc.text(`Método de pago: ${PAYMENT_LABELS[sale.metodoPago]}`, 12, finalY + 14);
  doc.text("Gracias por su compra.", 12, finalY + 19);

  doc.save(`${sale.folio}.pdf`);
}
