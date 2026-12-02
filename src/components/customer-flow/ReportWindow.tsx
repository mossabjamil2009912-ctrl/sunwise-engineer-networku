import { useState, type ReactNode } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function ReportWindow({ open, onOpenChange, title, children, actions, headerActions, wide = false }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode; actions?: ReactNode; headerActions?: ReactNode; wide?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent showCloseButton={false} className={`report-window ${wide ? "report-window-wide" : ""} ${expanded ? "report-window-expanded" : ""}`} dir="rtl">
      <header className="report-window-header">
        <img src="/__l5e/assets-v1/e6daaf54-3df9-4bd9-ad4b-bc588277dec7/actes-logo-black.png" alt="ACTES" className="report-window-logo" width={505} height={218} />
        <DialogTitle className="min-w-0 truncate text-base sm:text-lg" title={title}>{title}</DialogTitle>
        <DialogDescription className="sr-only">معاينة المستند وأدوات عرضه وحفظه</DialogDescription>
        <div className="flex shrink-0 items-center gap-1">{headerActions}
          <Button variant="ghost" size="tool" className="shrink-0" aria-label={expanded ? "استعادة حجم النافذة" : "توسيع النافذة"} title={expanded ? "استعادة حجم النافذة" : "توسيع النافذة"} onClick={() => setExpanded((value) => !value)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button>
          <Button variant="ghost" size="tool" className="shrink-0" aria-label="إغلاق" title="إغلاق" onClick={() => onOpenChange(false)}><X /></Button>
        </div>
      </header>
      {children}
      {actions && <footer className="report-window-footer">{actions}</footer>}
    </DialogContent>
  </Dialog>;
}