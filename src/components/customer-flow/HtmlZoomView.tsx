import { useCallback, useRef, useState } from "react";
import { useDocumentZoom } from "@/lib/customer-flow/use-document-zoom";
import { DocumentToolbar } from "./DocumentToolbar";

const BASE_WIDTH = 840;
export function HtmlZoomView({ title, html }: { title: string; html: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1120);
  const viewer = useDocumentZoom({ width: BASE_WIDTH, height }, html);
  const measure = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    // The child content determines height; never measure the iframe viewport, which cannot shrink.
    const children = Array.from(doc.body.children).filter((el) => el.tagName !== "SCRIPT" && el.tagName !== "STYLE");
    const bottom = children.reduce((max, el) => Math.max(max, el.getBoundingClientRect().bottom + (doc.defaultView?.scrollY ?? 0)), 0);
    if (bottom > 0) setHeight(Math.ceil(bottom + 24));
  }, []);
  return <section className="document-viewer" aria-label={title}>
    <DocumentToolbar zoom={viewer.zoom} mode={viewer.mode} onZoom={viewer.change} onFit={viewer.fit} />
    <div ref={viewer.scroller} className="document-scroll" dir="ltr" aria-label="محتوى المستند">
      <div className="document-sheet" style={{ width: BASE_WIDTH * viewer.zoom, height: height * viewer.zoom }}>
        <iframe ref={iframeRef} title={title} srcDoc={html} scrolling="no" onLoad={() => { measure(); void iframeRef.current?.contentDocument?.fonts.ready.then(measure); }} style={{ width: BASE_WIDTH, height, transform: `scale(${viewer.zoom})` }} />
      </div>
    </div>
  </section>;
}
