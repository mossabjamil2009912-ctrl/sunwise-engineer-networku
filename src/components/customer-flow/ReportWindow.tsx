import { useState, type ReactNode } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function ReportWindow({ open, onOpenChange, title, children, actions, headerActions }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode; actions?: ReactNode; headerActions?: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent showCloseButton={false} className={`report-window ${expanded ? "report-window-expanded" : ""}`} dir="rtl">
      <header className="report-window-header">
        <DialogTitle className="min-w-0 flex-1 text-base sm:text-lg">{title}</DialogTitle>
        <DialogDescription className="sr-only">معاينة المستند وأدوات عرضه وحفظه</DialogDescription>
        {headerActions}
        <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label={expanded ? "استعادة حجم النافذة" : "توسيع النافذة"} title={expanded ? "استعادة حجم النافذة" : "توسيع النافذة"} onClick={() => setExpanded((value) => !value)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button>
        <Button variant="outline" size="icon" aria-label="إغلاق" title="إغلاق" onClick={() => onOpenChange(false)}><X /></Button>
      </header>
      {children}
      {actions && <footer className="report-window-footer">{actions}</footer>}
    </DialogContent>
  </Dialog>;
}