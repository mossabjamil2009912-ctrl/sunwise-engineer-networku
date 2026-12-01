import { ChevronLeft, ChevronRight, Maximize, RotateCw, ScanLine, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { zoom: number; onZoom: (zoom: number) => void; onFit: (mode: "width" | "page") => void; mode: string; onRotate?: () => void; page?: number; pages?: number; onPage?: (page: number) => void; disabled?: boolean };
export function DocumentToolbar({ zoom, onZoom, onFit, mode, onRotate, page = 1, pages = 1, onPage, disabled = false }: Props) {
  return <div className="document-toolbar" role="toolbar" aria-label="أدوات عرض المستند" dir="ltr">
    <Button variant="outline" size="icon" aria-label="تصغير" title="تصغير" disabled={disabled || zoom <= 0.05} onClick={() => onZoom(zoom / 1.25)}><ZoomOut /></Button>
    <Button variant="ghost" className="document-zoom-value" aria-label="الحجم الأصلي" title="الحجم الأصلي" disabled={disabled} onClick={() => onZoom(1)}><span aria-live="polite" data-zoom-value>{Math.round(zoom * 100)}%</span></Button>
    <Button variant="outline" size="icon" aria-label="تكبير" title="تكبير" disabled={disabled || zoom >= 5} onClick={() => onZoom(zoom * 1.25)}><ZoomIn /></Button>
    <Button variant={mode === "width" ? "secondary" : "outline"} size="icon" aria-label="ملاءمة العرض" title="ملاءمة العرض" aria-pressed={mode === "width"} disabled={disabled} onClick={() => onFit("width")}><ScanLine /></Button>
    <Button variant={mode === "page" ? "secondary" : "outline"} size="icon" aria-label="ملاءمة الصفحة" title="ملاءمة الصفحة" aria-pressed={mode === "page"} disabled={disabled} onClick={() => onFit("page")}><Maximize /></Button>
    {onRotate && <Button variant="outline" size="icon" aria-label="تدوير الصفحة" title="تدوير الصفحة" disabled={disabled} onClick={onRotate}><RotateCw /></Button>}
    {onPage && <div className="document-pages">
      <Button variant="ghost" size="icon" aria-label="الصفحة السابقة" title="الصفحة السابقة" disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft /></Button>
      <span className="document-page-value" aria-live="polite" aria-label="رقم الصفحة">{page} / {pages}</span>
      <Button variant="ghost" size="icon" aria-label="الصفحة التالية" title="الصفحة التالية" disabled={disabled || page >= pages} onClick={() => onPage(page + 1)}><ChevronRight /></Button>
    </div>}
  </div>;
}