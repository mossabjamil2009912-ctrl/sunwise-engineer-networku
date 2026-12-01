import { useState } from "react";
import { Download, Printer, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="customer-document-dialog" dir="rtl">
      <DialogTitle>عرض السعر</DialogTitle><DialogDescription className="sr-only">أصناف المنظومة وأسعارها ومواصفاتها</DialogDescription>
      <HtmlZoomView title="معاينة عرض السعر" html={html} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-3 gap-2">
        <Button variant="hero" disabled={busy} onClick={() => void run(false)}><Download />حفظ PDF</Button>
        <Button variant="glass" onClick={print}><Printer />طباعة</Button>
        <Button variant="glass" disabled={busy} onClick={() => void run(true)}><Share2 />مشاركة</Button>
      </div>
    </DialogContent>
  </Dialog>;
}