import { useCallback, useEffect, useRef, useState } from "react";
import { useDocumentZoom } from "@/lib/customer-flow/use-document-zoom";
import { DocumentToolbar } from "./DocumentToolbar";

const BASE_WIDTH = 840;
export function HtmlZoomView({ title, html }: { title: string; html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1120);
  const isQuote = html.includes("<th>الصنف والمواصفات</th>");
  const [width, setWidth] = useState(isQuote ? 760 : BASE_WIDTH);
  const viewer = useDocumentZoom({ width, height }, html, "width", isQuote ? 0.75 : 0);
  const measure = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    // The child content determines height; never measure the iframe viewport, which cannot shrink.
    const children = Array.from(doc.body.children).filter((el) => el.tagName !== "SCRIPT" && el.tagName !== "STYLE");
    const bottom = children.reduce((max, el) => Math.max(max, el.getBoundingClientRect().bottom + (doc.defaultView?.scrollY ?? 0)), 0);
    if (bottom > 0) setHeight(Math.ceil(bottom + 24));
  }, []);
  const prepare = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const theme = getComputedStyle(document.documentElement);
    for (const token of ["primary", "primary-foreground", "foreground", "card", "muted", "muted-foreground", "border"]) doc.documentElement.style.setProperty(`--${token}`, theme.getPropertyValue(`--${token}`));
    const style = doc.createElement("style");
    style.textContent = `
      *{box-sizing:border-box;letter-spacing:0!important}
      body{background:var(--card);color:var(--foreground);margin:0}
      .page{width:100%;margin:0 auto 12px}
      @media(max-width:680px){
        body{font-size:14px;line-height:1.7}
        .page{height:auto;min-height:0;overflow:visible;padding:14px;gap:10px}
        h1,.cover h1{font-size:20px}h2,.cover h2{font-size:18px}h3,.sec-h h3{font-size:16px}
        p,footer,.cover p,.sec-h .sub{font-size:12px}
        .sec-h,.cover,.kv-row,.foot{flex-wrap:wrap;gap:8px}
        .kpis,.mini-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
        .kpi .lbl,.kpi .hint,.mini span{font-size:11px}.kpi .val,.mini b{font-size:15px}
        .kv-row,.kv-row b{font-size:14px}.foot{margin-top:16px}
        svg,canvas,img{max-width:100%;height:auto}
        table.tbl{font-size:11px;table-layout:fixed;overflow-wrap:anywhere}table.tbl th{font-size:11px;padding:6px 3px}table.tbl td{padding:6px 3px}
      }`;
    doc.head.appendChild(style);
    measure();
    void doc.fonts.ready.then(measure);
    if (isQuote) requestAnimationFrame(() => {
      const el = viewer.scroller.current;
      if (el) el.scrollLeft = el.scrollWidth - el.clientWidth;
    });
  }, [measure, isQuote, viewer.scroller]);
  useEffect(() => {
    const el = viewer.scroller.current;
    if (!el) return;
    const resize = () => setWidth(isQuote ? 760 : el.clientWidth < 700 ? Math.max(280, el.clientWidth - 12) : BASE_WIDTH);
    resize();
    const observer = new ResizeObserver(resize); observer.observe(el);
    return () => observer.disconnect();
  }, [viewer.scroller, isQuote]);
  useEffect(() => {
    const el = viewer.scroller.current;
    if (isQuote && el && viewer.mode !== "custom") {
      const frame = requestAnimationFrame(() => { el.scrollLeft = el.scrollWidth - el.clientWidth; });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [isQuote, viewer.mode, viewer.zoom, width, height, viewer.scroller]);
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const observer = new ResizeObserver(measure);
    for (const child of Array.from(doc.body.children)) if (child.tagName !== "SCRIPT" && child.tagName !== "STYLE") observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, [width, html, measure, height]);
  return <section className="document-viewer" aria-label={title}>
    <DocumentToolbar zoom={viewer.zoom} mode={viewer.mode} onZoom={viewer.change} onFit={viewer.fit} />
    <div ref={viewer.scroller} className="document-scroll" dir="ltr" aria-label="محتوى المستند">
      <div className="document-sheet" style={{ width: width * viewer.zoom, height: height * viewer.zoom }}>
        <iframe ref={iframeRef} title={title} srcDoc={html} scrolling="no" onLoad={prepare} style={{ width, height, transform: `scale(${viewer.zoom})` }} />
      </div>
    </div>
  </section>;
}
