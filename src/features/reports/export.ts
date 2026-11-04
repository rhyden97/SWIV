import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Report } from "@/lib/contracts";
import { PAYMENT_LABELS, type PaymentMethod } from "@/lib/contracts";
import { formatCurrency, formatDate } from "@/lib/format";

function paymentLabel(metodo: string): string {
  return PAYMENT_LABELS[metodo as PaymentMethod] ?? metodo;
}

export function exportReportCsv(report: Report): void {
  const rows: string[][] = [
    ["Reporte SWGVI"],
    ["Desde", report.desde],
    ["Hasta", report.hasta],
    ["Total vendido", report.totalVendido.toFixed(2)],
    ["Órdenes", String(report.ordenes)],
    ["Ticket promedio", report.ticketPromedio.toFixed(2)],
    [],
    ["Producto", "SKU", "Cantidad", "Total"],
    ...report.topProductos.map((item) => [
      item.nombre,
      item.sku,
      String(item.cantidad),
      item.total.toFixed(2),
    ]),
    [],
    ["Método", "Órdenes", "Total"],
    ...report.porMetodoPago.map((item) => [
      paymentLabel(item.metodo),
      String(item.ordenes),
      item.total.toFixed(2),
    ]),
  ];

  const csv = rows
    .map((row) =>
      row
        .map((cell) => (/[",;\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell))
        .join(","),
    )
    .join("\r\n");

  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `reporte-${report.desde}-a-${report.hasta}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function exportReportPdf(report: Report): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("SWGVI · Reporte de ventas", 14, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  doc.text(`Periodo ${formatDate(report.desde)} — ${formatDate(report.hasta)}`, 14, 24);
  doc.text("Datos de demostración generados por la API simulada.", 14, 29);

  doc.setTextColor(20);
  doc.setFontSize(10);
  doc.text(`Total vendido: ${formatCurrency(report.totalVendido)}`, 14, 38);
  doc.text(`Órdenes: ${report.ordenes}`, 14, 44);
  doc.text(`Ticket promedio: ${formatCurrency(report.ticketPromedio)}`, 14, 50);

  autoTable(doc, {
    startY: 56,
    head: [["Producto", "SKU", "Cantidad", "Total"]],
    body: report.topProductos.map((item) => [
      item.nombre,
      item.sku,
      String(item.cantidad),
      formatCurrency(item.total),
    ]),
    styles: { fontSize: 8, cellPadding: 1.8 },
    headStyles: { fillColor: [24, 74, 92], textColor: 255 },
    columnStyles: { 2: { halign: "right" }, 3: { halign: "right" } },
    theme: "grid",
  });

  const afterTop = doc.lastAutoTable?.finalY ?? 120;

  autoTable(doc, {
    startY: afterTop + 8,
    head: [["Método de pago", "Órdenes", "Total"]],
    body: report.porMetodoPago.map((item) => [
      paymentLabel(item.metodo),
      String(item.ordenes),
      formatCurrency(item.total),
    ]),
    styles: { fontSize: 8, cellPadding: 1.8 },
    headStyles: { fillColor: [24, 74, 92], textColor: 255 },
    columnStyles: { 1: { halign: "right" }, 2: { halign: "right" } },
    theme: "grid",
  });

  doc.save(`reporte-${report.desde}-a-${report.hasta}.pdf`);
}
