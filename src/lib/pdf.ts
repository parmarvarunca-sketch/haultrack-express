import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { translate, type Lang } from "./i18n";
import type { pastShipments } from "./data";

type S = (typeof pastShipments)[number];
export async function makeDocPdf(s: S, kind: "pod" | "bol" | "invoice", lang: Lang) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const t = (k: Parameters<typeof translate>[1]) => translate(lang, k);
  const navy = rgb(0.12, 0.2, 0.4);
  page.drawRectangle({ x: 0, y: 772, width: 595, height: 70, color: navy });
  page.drawText("94086063 QUÉBEC INC. — TRANSPORT", { x: 40, y: 800, size: 16, font: bold, color: rgb(1, 1, 1) });
  page.drawText(t(kind).toUpperCase(), { x: 40, y: 720, size: 22, font: bold, color: navy });
  const rows: [string, string][] = [
    [lang === "fr" ? "No de chargement" : "Load #", s.id],
    [t("origin"), s.from], [t("destination"), s.to],
    [lang === "fr" ? "Date de livraison" : "Delivery date", s.date],
  ];
  if (kind !== "invoice") rows.push([lang === "fr" ? "Signé par" : "Signed by", s.signedBy]);
  if (kind === "invoice") {
    const fmt = new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA", { style: "currency", currency: "CAD" });
    rows.push([lang === "fr" ? "Transport" : "Freight charge", fmt.format(s.amount)],
      ["TPS/GST 5%", fmt.format(s.amount * 0.05)], ["TVQ/QST 9.975%", fmt.format(s.amount * 0.09975)],
      ["TOTAL", fmt.format(s.amount * 1.14975)]);
  }
  rows.forEach(([k, v], i) => {
    const y = 670 - i * 28;
    page.drawText(k, { x: 40, y, size: 11, font: bold });
    page.drawText(v, { x: 220, y, size: 11, font });
  });
  if (kind !== "invoice") {
    page.drawLine({ start: { x: 40, y: 300 }, end: { x: 260, y: 300 }, thickness: 1 });
    page.drawText(s.signedBy, { x: 40, y: 310, size: 18, font, color: navy });
    page.drawText(lang === "fr" ? "Signature du destinataire" : "Receiver signature", { x: 40, y: 285, size: 9, font });
  }
  page.drawText(lang === "fr" ? "Document exemple" : "Sample document", { x: 40, y: 40, size: 8, font, color: rgb(0.5, 0.5, 0.5) });
  return new Blob([await doc.save() as BlobPart], { type: "application/pdf" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
