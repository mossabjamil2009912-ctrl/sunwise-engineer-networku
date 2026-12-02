import { Button } from "@/components/ui/button";
import { required } from "@/lib/customer-flow/required";
import { PdfView } from "@/components/customer-flow/PdfView";
import { HtmlZoomView } from "@/components/customer-flow/HtmlZoomView";
// User-mode study buttons shown after the quote: PVsyst, SLD diagram, economic feasibility.
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { X, Download, Printer, RotateCw, Share2 } from "lucide-react";
import { itemsFromLines, itemLabel } from "@/lib/customer-flow/report-items";
import { getStudySite } from "@/lib/customer-flow/user-reports.functions";
import { CITY_AR, DIR_LABEL, simulate, SANAA_SITE, type Direction, type SystemSpec } from "@/lib/customer-flow/pvsyst-calc";
import type { SldOrientation, SldTheme } from "@/lib/customer-flow/sld-pdf";
import { useBackLayer } from "@/lib/customer-flow/use-back-layer";
import { ReportWindow } from "./ReportWindow";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export type ReportLine = { key: string; name: string; qty: number; price?: number | undefined; category?: string | null | undefined; specs?: string[] | undefined };
const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
const num = (s: string, re: RegExp) => { const m = digits(s).match(re); return m?.[1] ? parseFloat(m[1]) : 0; };

export function specFromLines(lines: ReportLine[]): SystemSpec | null {
  const inv = lines.filter((l) => l.category === "inverters");
  const pv = lines.filter((l) => l.category === "panels");
  const bat = lines.filter((l) => l.category === "batteries");
  const kw = inv.length ? num(required(inv[0]).name, /(\d+(?:\.\d+)?)\s*كيلو/) : 0;
  const panels = pv.reduce((a, l) => a + l.qty, 0);
  if (!kw || !panels) return null;
  return {
    kw, invCount: inv.reduce((a, l) => a + l.qty, 0) || 1,
    three: inv.some((l) => /_3P/.test(l.key) || /3\s*فاز/.test(l.name)),
    panels, panelW: num(required(pv[0]).name, /(\d{3,4})\s*وات/) || 720,
    batKwh: bat.reduce((a, l) => a + l.qty * num(l.name, /(\d+(?:\.\d+)?)\s*كيلو/), 0),
  };
}

type View = { title: string; url?: string; html?: string; file: string; isSld?: boolean; extra?: { label: string; file: string; data: string } | undefined };
const big = "report-entry min-h-11 w-full justify-center rounded-md px-3 py-2 text-sm font-semibold";
const save = (url: string, file: string) => { const a = document.createElement("a"); a.href = url; a.download = file; a.click(); };

export function UserReports({ lines, total, dailyKwh, loads, city, customer }: { lines: ReportLine[]; total: number; dailyKwh: number | null; loads?: number[] | null | undefined; city: string; customer: string }) {
  const siteFn = useServerFn(getStudySite);
  const spec = specFromLines(lines);
  const items = itemsFromLines(lines);
  const [dlg, setDlg] = useState<"pv" | "fe" | null>(null);
  const [tilt, setTilt] = useState("15"); const [dir, setDir] = useState<Direction>("s"); const [pitch, setPitch] = useState("5");
  const [cty, setCty] = useState<string>(Object.entries(CITY_AR).find(([, l]) => city && city.includes(required(l.split(" ")[0])))?.[0] ?? "sanaa");
  const [company, setCompany] = useState(customer); const [diesel, setDiesel] = useState("1.1");
  const [repYear, setRepYear] = useState("12"); const [repPct, setRepPct] = useState("100");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const [view, setView] = useState<View | null>(null);
  
  const [sldOrient, setSldOrient] = useState<SldOrientation>("landscape");
  const who = (customer || company || "Customer").trim();
  const batteryCapex = lines.filter((l) => l.category === "batteries").reduce((s, l) => s + (l.price ?? 0) * l.qty, 0);

  const pdfView = (title: string, bin: Uint8Array, file: string, extra?: View["extra"], isSld = false) => setView((prev) => {
    if (prev?.url) URL.revokeObjectURL(prev.url);
    return { title, url: URL.createObjectURL(new Blob([bin as BlobPart], { type: "application/pdf" })), file, extra, isSld };
  });
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(null); try { await fn(); setDlg(null); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };

  const pvsyst = () => run(async () => {
    const t = Number(digits(tilt)); if (!(t >= 0 && t <= 60)) throw new Error("الميلان بين 0 و 60 درجة");
    const p = Number(digits(pitch)); if (!(p > 2.38 && p <= 30)) throw new Error("التباعد بين الصفوف يجب أن يكون بين 2.5 و 30 متر");
    const site = await siteFn({ data: { city: cty, tilt: t, dir } });
    const { buildReport } = await import("@/lib/customer-flow/pvsyst-pdf");
    pdfView("دراسة PVsyst", await buildReport(who, { ...required(spec), dailyKwh, loads: loads ?? null, pitch: p }, site, new Date(), items), `${who}_PVsyst.pdf`);
  });
  const sld = () => run(async () => {
    setSldOrient("landscape");
    const { buildSld } = await import("@/lib/customer-flow/sld-pdf"); const { buildSldDxf } = await import("@/lib/customer-flow/sld-dxf");
    pdfView("مخطط SLD", await buildSld(who, required(spec), new Date(), items, { theme: "light", orientation: "landscape" }), `${who}_SLD.pdf`, { label: "ملف أوتوكاد DXF", file: `${who}_SLD.dxf`, data: buildSldDxf(who, required(spec), items.battery?.qty, items) }, true);
  });
  const updateSld = (nextTheme: SldTheme, nextOrient: SldOrientation) => run(async () => {
    setSldOrient(nextOrient);
    const { buildSld } = await import("@/lib/customer-flow/sld-pdf");
    const bin = await buildSld(who, required(spec), new Date(), items, { theme: nextTheme, orientation: nextOrient });
    setView((prev) => {
      if (!prev) return prev;
      if (prev.url) URL.revokeObjectURL(prev.url);
      return { ...prev, url: URL.createObjectURL(new Blob([bin as BlobPart], { type: "application/pdf" })) };
    });
  });
  const feas = () => run(async () => {
    if (!company.trim()) throw new Error("أدخل اسم الشركة");
    const dp = Number(digits(diesel)); if (!(dp > 0)) throw new Error("أدخل سعر لتر الديزل");
    const ry = Number(digits(repYear)); const rp = Number(digits(repPct));
    if (batteryCapex > 0 && (!(ry >= 0 && ry <= 25) || !(rp >= 0 && rp <= 200))) throw new Error("تحقق من سنة ونسبة استبدال البطاريات");
    const [{ feasibility }, { simulateDay }, { feasibilityHtml }] = await Promise.all([
      import("@/lib/customer-flow/feasibility-calc"),
      import("@/lib/customer-flow/feasibility-day"),
      import("@/lib/customer-flow/feasibility-report"),
    ]);
    const site = await siteFn({ data: { city: cty, tilt: 15, dir: "s" } }).catch(() => SANAA_SITE);
    const sim = simulate({ ...required(spec), dailyKwh, loads: loads ?? null }, site);
    const annualKwh = Math.round(dailyKwh ? Math.min(sim.produced, dailyKwh * 365) : sim.produced);
    const f = feasibility({ capex: total, annualKwh, dieselPrice: dp, batteryCapex, batteryReplaceYear: ry, batteryReplacePct: rp / 100 });
    const day = simulateDay({ dailyPvKwh: sim.produced / 365, batKwh: required(spec).batKwh, invKw: required(spec).kw * required(spec).invCount, loads: loads ?? null, dailyLoadKwh: dailyKwh });
    const pos = lines.filter((l) => l.qty > 0);
    const firstSpecs = (cats: string[], fallback: string) => pos.filter((l) => l.category && cats.includes(l.category)).flatMap((l) => l.specs ?? []).slice(0, 3).join(" • ") || fallback;
    const hasCat = (cats: string[]) => pos.some((l) => l.category && cats.includes(l.category));
    const panelBrand = items.panel?.brand ? `${items.panel.brand} ` : "";
    const equipment = [
      { component: "الألواح الشمسية", qtyPower: `${required(spec).panels} لوح ${panelBrand}${required(spec).panelW}W — ${sim.kwp.toFixed(2)} kWp`, spec: firstSpecs(["panels"], "ألواح شمسية عالية الكفاءة Tier-1 ثنائية الوجه") },
      { component: "الإنفرترات الهجينة", qtyPower: itemLabel(items.inverter) || `${required(spec).invCount} × ${required(spec).kw} kW`, spec: firstSpecs(["inverters"], "تحويل نقي Pure Sine، تتبع MPPT متعدد، حماية من الغبار والرطوبة، مراقبة عن بعد") },
      ...(required(spec).batKwh > 0 ? [{ component: "سعة التخزين", qtyPower: `${items.battery?.qty ? `${items.battery.qty} بطارية ` : ""}${itemLabel(items.battery)} — ${required(spec).batKwh} kWh`, spec: firstSpecs(["batteries"], "كيمياء LiFePO4 آمنة، عمق تفريغ 90%، نظام إدارة بطاريات BMS ذكي") }] : []),
      ...(hasCat(["cables", "ac_cables"]) ? [{ component: "كابلات DC/AC", qtyPower: "حسب التصميم الهندسي", spec: firstSpecs(["cables", "ac_cables"], "كابلات شمسية مقاومة للأشعة فوق البنفسجية، مقاطع محسوبة لفاقد جهد أقل من 2%") }] : []),
      ...(hasCat(["dc_boxes", "ac_panels", "grounding", "lightning"]) ? [{ component: "الحمايات", qtyPower: "لوحات DC و AC", spec: firstSpecs(["dc_boxes", "ac_panels", "grounding", "lightning"], "قواطع وفيوزات DC، مانعات صواعق SPD، تأريض كامل للمنظومة") }] : []),
      ...(hasCat(["mounts"]) ? [{ component: "الهياكل", qtyPower: "هياكل تثبيت", spec: firstSpecs(["mounts"], "حديد مجلفن أو ألمنيوم مقاوم للصدأ وبزاوية ميل مثالية") }] : []),
    ];
    setView({
      title: "دراسة الجدوى الاقتصادية",
      html: feasibilityHtml(f, {
        company: company.trim(),
        city: CITY_AR[cty] ?? "صنعاء",
        reference: `ACT-FS-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
        kwp: sim.kwp,
        panels: required(spec).panels,
        panelW: required(spec).panelW,
        panelLabel: `${required(spec).panels} لوح ${panelBrand}${required(spec).panelW}W`,
        invKw: required(spec).kw * required(spec).invCount,
        invCount: required(spec).invCount,
        invName: itemLabel(items.inverter),
        batKwh: required(spec).batKwh,
        batCount: items.battery?.qty,
        batName: itemLabel(items.battery),
        areaM2: sim.area,
        gcrPct: sim.gcr,
        equipment,
        day,
      }),
      file: `دراسة جدوى - ${company.trim()}`,
    });
  });
  const printHtml = () => { const w = window.open("", "_blank"); if (!w || !view?.html) return; w.document.write(view.html.replace("</body>", "<script>onload=()=>print()</script></body>")); w.document.close(); };
  const shareView = async () => {
    if (!view) return;
    try {
      if (view.url) {
        const blob = await fetch(view.url).then((response) => response.blob());
        const file = new File([blob], view.file, { type: "application/pdf" });
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: view.title }); return; }
        save(view.url, view.file);
      } else if (view.html) {
        const file = new File([view.html], `${view.file}.html`, { type: "text/html" });
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: view.title }); return; }
        printHtml();
      }
    } catch (error) { if (!(error instanceof Error && error.name === "AbortError")) setErr(error instanceof Error ? error.message : "تعذرت المشاركة"); }
  };
  const close = () => { if (view?.url) URL.revokeObjectURL(view.url); setView(null); };
  useBackLayer(dlg !== null, () => { if (!busy) setDlg(null); });
  useBackLayer(view !== null, close);

  if (!spec) return null;
  return <>
    <Button variant="outline" type="button" onClick={() => setDlg("pv")} className={big}>دراسة PVsyst</Button>
    <Button variant="outline" type="button" disabled={busy} onClick={() => void sld()} className={big}>{busy && !dlg ? "جارٍ الإنشاء..." : "مخطط SLD"}</Button>
    <Button variant="outline" type="button" onClick={() => setDlg("fe")} className={big}>دراسة الجدوى الاقتصادية</Button>
    {err && !dlg && <p role="alert" className="text-center text-sm text-destructive">{err}</p>}
    <Dialog open={dlg !== null} onOpenChange={(open) => { if (!open && !busy) setDlg(null); }}>
      <DialogContent showCloseButton={false} className="study-settings" dir="rtl">
        <header className="report-window-header">
          <DialogTitle>{dlg === "pv" ? "دراسة PVsyst" : "دراسة الجدوى الاقتصادية"}</DialogTitle>
          <DialogDescription className="sr-only">إعدادات الدراسة</DialogDescription>
          <Button variant="outline" size="icon" aria-label="إغلاق" title="إغلاق" disabled={busy} onClick={() => setDlg(null)}><X /></Button>
        </header>
        <div className="study-settings-body">
          {dlg === "pv" ? <>
            <label className="space-y-2 font-semibold">الميلان (درجة)<Input value={tilt} onChange={(e) => setTilt(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" aria-label="ميلان آخر" className="mt-2 text-center" /></label>
            <div className="grid grid-cols-5 gap-2">{["5", "10", "15", "20", "25"].map((v) => <Button variant={tilt === v ? "secondary" : "outline"} aria-pressed={tilt === v} key={v} onClick={() => setTilt(v)} className="px-2">{v}°</Button>)}</div>
            <div className="font-semibold">الاتجاه</div>
            <div className="grid grid-cols-3 gap-2">{(Object.keys(DIR_LABEL) as Direction[]).map((d) => <Button variant={dir === d ? "secondary" : "outline"} aria-pressed={dir === d} key={d} onClick={() => setDir(d)} className="px-2">{DIR_LABEL[d]}</Button>)}</div>
            <label className="space-y-2 font-semibold">التباعد بين الصفوف (متر)<Input value={pitch} onChange={(e) => setPitch(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" aria-label="التباعد بين الصفوف" className="mt-2 text-center" /></label>
            <div className="grid grid-cols-4 gap-2">{["3", "4", "5", "6"].map((v) => <Button variant={pitch === v ? "secondary" : "outline"} aria-pressed={pitch === v} key={v} onClick={() => setPitch(v)}>{v} م</Button>)}</div>
          </> : <>
            <label className="space-y-2 font-semibold">اسم الشركة<Input value={company} onChange={(e) => setCompany(e.target.value)} aria-label="اسم الشركة" className="mt-2" /></label>
            <label className="space-y-2 font-semibold">سعر لتر الديزل بالدولار<Input value={diesel} onChange={(e) => setDiesel(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" className="mt-2" /></label>
            {batteryCapex > 0 && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-2 font-semibold">سنة استبدال البطاريات (0 = بدون)<Input value={repYear} onChange={(e) => setRepYear(e.target.value.replace(/[^\d٠-٩]/g, ""))} inputMode="numeric" className="mt-2" /></label>
              <label className="space-y-2 font-semibold">نسبة تكلفة الاستبدال (%)<Input value={repPct} onChange={(e) => setRepPct(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" className="mt-2" /></label>
            </div>}
          </>}
          <label className="space-y-2 font-semibold">المحافظة<select value={cty} onChange={(e) => setCty(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-card px-3">{Object.entries(CITY_AR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          {err && <p role="alert" className="text-center text-sm text-destructive">{err}</p>}
        </div>
        <footer className="report-window-footer"><Button variant="hero" disabled={busy} onClick={() => void (dlg === "pv" ? pvsyst() : feas())}>{busy ? "جارٍ الإنشاء..." : "إنشاء الدراسة"}</Button></footer>
      </DialogContent>
    </Dialog>
    {view && <ReportWindow open wide={Boolean(view.isSld)} onOpenChange={(open) => { if (!open) close(); }} title={view.title}
      headerActions={<>
        {view.extra && <Button variant="ghost" size="tool" aria-label="تحميل ملف أوتوكاد DXF" title="تحميل ملف أوتوكاد DXF" onClick={() => { const u = URL.createObjectURL(new Blob([required(view.extra).data], { type: "application/dxf" })); save(u, required(view.extra).file); setTimeout(() => URL.revokeObjectURL(u), 5000); }}><Download /></Button>}
        {view.isSld && <Button variant="ghost" size="tool" disabled={busy} onClick={() => void updateSld("light", sldOrient === "landscape" ? "portrait" : "landscape")} aria-label={sldOrient === "landscape" ? "تحويل إلى طولي" : "تحويل إلى عرضي"} title={sldOrient === "landscape" ? "تحويل إلى طولي" : "تحويل إلى عرضي"}><RotateCw /></Button>}
      </>}
      actions={<>
        {view.url ? <Button variant="hero" onClick={() => save(required(view.url), view.file)}><Download />تحميل</Button> : <Button variant="hero" onClick={printHtml}><Printer />حفظ PDF</Button>}
        <Button variant="ink" onClick={() => void shareView()}><Share2 />مشاركة</Button>
      </>}>
      {view.url ? <PdfView url={view.url} initialFit="width" /> : <HtmlZoomView title={view.title} html={view.html ?? ""} />}
    </ReportWindow>}
  </>;
}
