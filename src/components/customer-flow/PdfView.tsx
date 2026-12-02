import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { canvasSize } from "@/lib/customer-flow/document-view";
import { useDocumentZoom } from "@/lib/customer-flow/use-document-zoom";
import { DocumentToolbar } from "./DocumentToolbar";

export function PdfView({ url, autoRotate: _autoRotate = false, initialFit = "width" }: { url: string; autoRotate?: boolean; initialFit?: "width" | "page" }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [error, setError] = useState("");
  const [rendering, setRendering] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const viewer = useDocumentZoom(size, `${url}-${pageNumber}-${rotation}`, initialFit, initialFit === "page" ? 0.65 : 0);
  const [sharpZoom, setSharpZoom] = useState(1);
  useEffect(() => { const timer = setTimeout(() => setSharpZoom(viewer.zoom), 180); return () => clearTimeout(timer); }, [viewer.zoom]);
  useEffect(() => {
    let dead = false;
    let loaded: PDFDocumentProxy | null = null;
    setDoc(null); setError(""); setSize({ width: 0, height: 0 }); setPageNumber(1); setRendering(true);
    void (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        const worker = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
        pdfjs.GlobalWorkerOptions.workerSrc = worker;
        loaded = await pdfjs.getDocument({ url, useSystemFonts: true, useWasm: false }).promise;
        if (dead) { await loaded.loadingTask.destroy(); return; }
        setDoc(loaded);
      } catch (err) { if (!dead) { setError(err instanceof Error ? err.message : "تعذّر تحميل المستند"); setRendering(false); } }
    })();
    return () => { dead = true; if (loaded) void loaded.loadingTask.destroy(); };
  }, [url]);
  useEffect(() => {
    if (!doc) return;
    let dead = false;
    setRendering(true);
    void doc.getPage(pageNumber).then((page) => {
      if (dead) return;
      const base = page.getViewport({ scale: 1, rotation });
      setSize({ width: base.width, height: base.height });
    }).catch((err: unknown) => { if (!dead) setError(err instanceof Error ? err.message : "تعذّر فتح الصفحة"); });
    return () => { dead = true; };
  }, [doc, pageNumber, rotation]);
  useEffect(() => {
    if (!doc || !size.width) return;
    let dead = false;
    let task: { cancel: () => void } | null = null;
    void (async () => {
      try {
        const page = await doc.getPage(pageNumber);
        if (dead) return;
        const resolution = canvasSize(size.width, size.height, sharpZoom, window.devicePixelRatio || 1);
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("تعذّر عرض الصفحة على هذا الجهاز");
        canvas.width = resolution.width; canvas.height = resolution.height;
        canvas.className = "customer-report-canvas";
        const render = page.render({ canvas, canvasContext: context, viewport: page.getViewport({ scale: resolution.ratio, rotation }) });
        task = render; await render.promise;
        if (!dead) { box.current?.replaceChildren(canvas); setRendering(false); setError(""); }
      } catch (err) {
        if (!dead && !(err instanceof Error && err.name === "RenderingCancelledException")) { setError(err instanceof Error ? err.message : "تعذّر عرض الصفحة"); setRendering(false); }
      }
    })();
    return () => { dead = true; task?.cancel(); };
  }, [doc, pageNumber, rotation, size.width, size.height, sharpZoom]);
  return <section className="document-viewer" aria-label="معاينة PDF">
    <DocumentToolbar zoom={viewer.zoom} mode={viewer.mode} onZoom={viewer.change} onFit={viewer.fit} onRotate={() => setRotation((value) => (value + 90) % 360)} page={pageNumber} pages={doc?.numPages ?? 1} onPage={setPageNumber} disabled={!doc} />
    <div ref={viewer.scroller} className="document-scroll" dir="ltr" aria-label="محتوى المستند">
      {error && <p role="alert" className="p-4 text-center text-sm text-destructive">{error}</p>}
      {rendering && <p role="status" className="p-2 text-center text-sm text-muted-foreground">جارٍ عرض الصفحة...</p>}
      <div ref={box} className="document-sheet" aria-label={`صفحة ${pageNumber}`} style={{ width: size.width * viewer.zoom, minHeight: size.height * viewer.zoom }} />
    </div>
  </section>;
}
