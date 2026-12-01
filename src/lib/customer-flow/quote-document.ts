import type { EqLine } from "./formulas";
import headerAsset from "@/assets/quote-header.jpg.asset.json";
import { shapeArabic } from "./arabic-shape";
import { FONT_B64 } from "./report-assets/font";

export const quoteTotal = (lines: EqLine[]) => lines.reduce((n, l) => n + l.price * l.qty, 0);
const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
const money = (value: number) => "$" + value.toLocaleString("en-US", { maximumFractionDigits: 2 });
export function quoteHtml(title: string, lines: EqLine[]): string {
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
  body{margin:0;background:#fff;color:#171717;font-family:Arial,sans-serif}.page{width:760px;box-sizing:border-box;padding:24px}img{width:100%;height:auto}h1{font-size:20px}table{border-collapse:collapse;width:100%;font-size:12px}th{background:#ed1c24;color:#fff}td,th{border:1px solid #ccc;padding:8px}small{display:block;font-size:10px;line-height:1.7}bdi{white-space:nowrap}footer{font-size:12px;margin-top:20px}@page{size:A4;margin:8mm}@media print{.page{width:100%;padding:0}th{print-color-adjust:exact}}
  </style></head><body><div class="page"><img src="${escape(headerAsset.url)}" alt="ACTES"><h1>${escape(title)}</h1><p>التاريخ: ${new Date().toLocaleDateString("ar-YE")} · العملة: الدولار الأمريكي</p><table><thead><tr><th>م</th><th>الصنف والمواصفات</th><th>الوحدة</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>${lines.map((line, index) => `<tr><td>${index + 1}</td><td><b>${escape(line.name)}</b><small>${line.specs.map(escape).join("<br>")}</small></td><td>${escape(line.unit ?? "حبة")}</td><td>${line.qty}</td><td><bdi>${money(line.price)}</bdi></td><td><bdi>${money(line.price * line.qty)}</bdi></td></tr>`).join("")}<tr><td colspan="5"><b>الإجمالي الكلي</b></td><td><bdi>${money(quoteTotal(lines))}</bdi></td></tr></tbody></table><footer>الأسعار غير شاملة أعمال التركيب ما لم يُذكر خلاف ذلك.<br>www.actesgroup.com · info@actesgroup.com</footer></div></body></html>`;
}
export async function quotePdf(title: string, lines: EqLine[]): Promise<Uint8Array> {
  const [{ PDFDocument, rgb }, { default: fontkit }] = await Promise.all([import("pdf-lib"), import("@pdf-lib/fontkit")]);
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
  const font = await doc.embedFont(Uint8Array.from(atob(FONT_B64), (x) => x.charCodeAt(0)), { subset: true });
  let page = doc.addPage([595, 842]), y = 790;
  const ink = rgb(0.1, 0.1, 0.1), primary = rgb(0.88, 0.08, 0.12);
  const text = (value: string, size = 10, color = ink) => {
    if (y < 55) { page = doc.addPage([595, 842]); y = 790; }
    const shaped = shapeArabic(value);
    const width = font.widthOfTextAtSize(shaped, size);
    page.drawText(shaped, { x: Math.max(35, 560 - width), y, size, font, color }); y -= size + 10;
  };
  text("ACTES — عرض سعر", 20, primary); text(title, 12); text(new Date().toLocaleDateString("ar-YE")); y -= 10;
  for (const [index, line] of lines.entries()) {
    text(`${index + 1}. ${line.name}`, 11);
    text(`الكمية: ${line.qty} ${line.unit ?? "حبة"} — السعر: ${money(line.price)} — الإجمالي: ${money(line.qty * line.price)}`);
    for (const specification of line.specs) {
      for (let offset = 0; offset < specification.length; offset += 95) text(specification.slice(offset, offset + 95), 8);
    }
    y -= 7;
  }
  text(`الإجمالي الكلي: ${money(quoteTotal(lines))}`, 15, primary);
  text("الأسعار غير شاملة أعمال التركيب ما لم يذكر خلاف ذلك", 9);
  return doc.save();
}