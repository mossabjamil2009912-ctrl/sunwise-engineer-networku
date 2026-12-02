import { useCallback, useEffect, useRef, useState } from "react";
import { useDocumentZoom } from "@/lib/customer-flow/use-document-zoom";
import { DocumentToolbar } from "./DocumentToolbar";

const BASE_WIDTH = 840;
export function HtmlZoomView({ title, html }: { title: string; html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1120);
  const [width, setWidth] = useState(BASE_WIDTH);
  const viewer = useDocumentZoom({ width, height }, html);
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
        .preview-quote table,.preview-quote tbody{display:block;width:100%}
        .preview-quote thead{display:none}
        .preview-quote tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:2px solid var(--primary);margin-top:12px;padding:8px 0;gap:6px}
        .preview-quote td{border:0;padding:4px;font-size:13px;overflow-wrap:anywhere}
        .preview-quote td:nth-child(1){color:var(--muted-foreground);font-size:11px}
        .preview-quote td:nth-child(2),.preview-quote td[colspan]{grid-column:1/-1}
        .preview-quote small{font-size:12px;line-height:1.8;color:var(--muted-foreground)}
        .preview-quote td[data-label]:before{content:attr(data-label);display:block;color:var(--muted-foreground);font-size:11px}
        .preview-quote tbody tr:last-child{background:var(--muted)}
      }`;
    doc.head.appendChild(style);
    if (doc.querySelector("table thead tr")?.children.length === 6 && !doc.querySelector("table.tbl")) {
      doc.body.classList.add("preview-quote");
      const labels = Array.from(doc.querySelectorAll("thead th")).map((cell) => cell.textContent ?? "");
      doc.querySelectorAll("tbody tr").forEach((row) => { if (row.children.length === 6) Array.from(row.children).forEach((cell, index) => { if (index > 1) cell.setAttribute("data-label", labels[index] ?? ""); }); });
    }
    measure();
    void doc.fonts.ready.then(measure);
  }, [measure]);
  useEffect(() => {
    const el = viewer.scroller.current;
    if (!el) return;
    const resize = () => setWidth(el.clientWidth < 700 ? Math.max(280, el.clientWidth - 16) : BASE_WIDTH);
    resize();
    const observer = new ResizeObserver(resize); observer.observe(el);
    return () => observer.disconnect();
  }, [viewer.scroller]);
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
