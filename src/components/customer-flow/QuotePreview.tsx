import { useState } from "react";
import { Download, Printer, Share2 } from "lucide-react";
import { ReportWindow } from "./ReportWindow";
import { Button } from "@/components/ui/button";
import { HtmlZoomView } from "./HtmlZoomView";
import { quoteHtml, quotePdf } from "@/lib/customer-flow/quote-document";
import type { EqLine } from "@/lib/customer-flow/formulas";
import { useBackLayer } from "@/lib/customer-flow/use-back-layer";

export function QuotePreview({ open, onOpenChange, title, lines }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; lines: EqLine[] }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  useBackLayer(open, () => onOpenChange(false));
  const html = quoteHtml(title, lines);
  const run = async (share: boolean) => {
    setBusy(true); setError("");
    try {
      const bytes = await quotePdf(title, lines);
      const file = new File([bytes as BlobPart], "ACTES-Quote.pdf", { type: "application/pdf" });
      if (share && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
      const url = URL.createObjectURL(file), link = document.createElement("a"); link.href = url; link.download = file.name; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      if (share) window.open(`https://wa.me/?text=${encodeURIComponent(title + " — ACTES")}`, "_blank", "noopener,noreferrer");
    } catch (err) { if (!(err instanceof Error && err.name === "AbortError")) setError(err instanceof Error ? err.message : "تعذّر حفظ العرض"); }
    finally { setBusy(false); }
  };
  const print = () => {
    const frame = document.createElement("iframe"); frame.className = "customer-print-frame"; document.body.appendChild(frame);
    frame.onload = () => { frame.contentWindow?.focus(); frame.contentWindow?.print(); setTimeout(() => frame.remove(), 60000); };
    frame.srcdoc = html;
  };
  return <ReportWindow open={open} onOpenChange={onOpenChange} title="عرض سعر — ACTES-Quote.pdf"
    headerActions={<Button variant="ghost" size="tool" aria-label="طباعة" title="طباعة" onClick={print}><Printer /></Button>}
    actions={<>
    <Button variant="hero" disabled={busy} onClick={() => void run(false)}><Download />تحميل</Button>
    <Button variant="ink" disabled={busy} onClick={() => void run(true)}><Share2 />مشاركة</Button>
  </>}>
    <HtmlZoomView title="معاينة عرض السعر" html={html} />
    {error && <p role="alert" className="p-2 text-sm text-destructive">{error}</p>}
  </ReportWindow>;
}
