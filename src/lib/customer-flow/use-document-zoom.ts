import { useEffect, useRef, useState } from "react";
import { fitDocument, type ViewSize } from "./document-view";
import { usePinchZoom } from "./use-pinch-zoom";

export function useDocumentZoom(size: ViewSize, identity: string | number, initialFit: "width" | "page" = "width", phoneReadingZoom = 0) {
  const [mode, setMode] = useState<"width" | "page" | "custom">(initialFit);
  const controller = usePinchZoom({ min: 0.05, max: 5, initial: 1, onInteraction: () => setMode("custom") });
  const { scroller, setZoom, zoomAt } = controller;
  const [available, setAvailable] = useState<ViewSize>({ width: 0, height: 0 });
  const applied = useRef<string | number | null>(null);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const css = getComputedStyle(el);
      setAvailable({ width: Math.max(1, el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)), height: Math.max(1, el.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)) });
    };
    measure();
    const observer = new ResizeObserver(measure); observer.observe(el);
    return () => observer.disconnect();
  }, [scroller]);
  useEffect(() => {
    if (!available.width || !size.width || !size.height) return;
    if (applied.current !== identity) {
      const fitted = fitDocument(size, available, initialFit);
      const reading = available.width < 600 ? Math.max(fitted, phoneReadingZoom) : fitted;
      applied.current = identity; setMode(reading > fitted ? "custom" : initialFit); setZoom(reading);
      if (scroller.current) { scroller.current.scrollLeft = 0; scroller.current.scrollTop = 0; }
    } else if (mode !== "custom") setZoom(fitDocument(size, available, mode));
  }, [size.width, size.height, available.width, available.height, identity, initialFit, phoneReadingZoom, mode, setZoom, scroller]);
  const change = (zoom: number) => { setMode("custom"); zoomAt(zoom); };
  const fit = (next: "width" | "page") => { setMode(next); setZoom(fitDocument(size, available, next)); if (scroller.current) { scroller.current.scrollLeft = 0; scroller.current.scrollTop = 0; } };
  return { ...controller, mode, change, fit };
}