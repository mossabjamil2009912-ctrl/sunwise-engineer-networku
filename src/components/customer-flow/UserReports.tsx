import { Button } from "@/components/ui/button";
import { required } from "@/lib/customer-flow/required";
import { PdfView } from "@/components/customer-flow/PdfView";
import { HtmlZoomView } from "@/components/customer-flow/HtmlZoomView";
// User-mode study buttons shown after the quote: PVsyst, SLD diagram, economic feasibility.
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { X, Download, Printer, Sun, Moon, RotateCw } from "lucide-react";
import { itemsFromLines, itemLabel } from "@/lib/customer-flow/report-items";
import { getStudySite } from "@/lib/customer-flow/user-reports.functions";
import { CITY_AR, DIR_LABEL, simulate, SANAA_SITE, type Direction, type SystemSpec } from "@/lib/customer-flow/pvsyst-calc";
import type { SldOrientation, SldTheme } from "@/lib/customer-flow/sld-pdf";
import { useBackLayer } from "@/lib/customer-flow/use-back-layer";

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
const big = "h-auto w-full rounded-lg border px-3 py-3 text-sm font-bold";
const chip = (on: boolean) => `rounded-lg border px-2 py-2 text-xs font-bold ${on ? "border-primary bg-primary/10 text-primary" : "bg-card"}`;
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
  const [sldTheme, setSldTheme] = useState<SldTheme>("dark");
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
    setSldTheme("dark"); setSldOrient("landscape");
    const { buildSld } = await import("@/lib/customer-flow/sld-pdf"); const { buildSldDxf } = await import("@/lib/customer-flow/sld-dxf");
    pdfView("مخطط SLD", await buildSld(who, required(spec), new Date(), items, { theme: "dark", orientation: "landscape" }), `${who}_SLD.pdf`, { label: "ملف أوتوكاد DXF", file: `${who}_SLD.dxf`, data: buildSldDxf(who, required(spec), items.battery?.qty, items) }, true);
  });
  const updateSld = (nextTheme: SldTheme, nextOrient: SldOrientation) => run(async () => {
    setSldTheme(nextTheme); setSldOrient(nextOrient);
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
  const close = () => { if (view?.url) URL.revokeObjectURL(view.url); setView(null); };
  useBackLayer(dlg !== null, () => { if (!busy) setDlg(null); });
  useBackLayer(view !== null, close);

  if (!spec) return null;
  return <>
    <Button variant="glass" type="button" onClick={() => setDlg("pv")} className={big}>دراسة PVsyst</Button>
    <Button variant="glass" type="button" disabled={busy} onClick={() => void sld()} className={big}>{busy && !dlg ? "جارٍ الإنشاء..." : "مخطط SLD"}</Button>
    <Button variant="glass" type="button" onClick={() => setDlg("fe")} className={big}>دراسة الجدوى الاقتصادية</Button>
    {err && !dlg && <p className="text-center text-xs font-semibold text-destructive">{err}</p>}
    {dlg && <div role="dialog" aria-modal="true" aria-label={dlg === "pv" ? "دراسة PVsyst" : "دراسة الجدوى الاقتصادية"} className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/60 p-4" onClick={() => !busy && setDlg(null)}>
      <div className="flex max-h-[92dvh] w-full max-w-sm flex-col gap-3 overflow-y-auto rounded-lg bg-elevated p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><b>{dlg === "pv" ? "دراسة PVsyst" : "دراسة الجدوى الاقتصادية"}</b><Button variant="glass" type="button" aria-label="إغلاق" onClick={() => setDlg(null)}><X className="h-4 w-4" /></Button></div>
        {dlg === "pv" ? <>
          <div className="text-xs font-bold">الميلان (درجة)</div>
          <div className="grid grid-cols-5 gap-1">{["5", "10", "15", "20", "25"].map((v) => <Button variant="glass" key={v} type="button" onClick={() => setTilt(v)} className={chip(tilt === v)}>{v}°</Button>)}</div>
          <input value={tilt} onChange={(e) => setTilt(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" aria-label="ميلان آخر" placeholder="ميلان آخر" className="h-10 rounded-lg border bg-background px-3 text-center text-sm" />
          <div className="text-xs font-bold">الاتجاه</div>
          <div className="grid grid-cols-3 gap-1">{(Object.keys(DIR_LABEL) as Direction[]).map((d) => <Button variant="glass" key={d} type="button" onClick={() => setDir(d)} className={chip(dir === d)}>{DIR_LABEL[d]}</Button>)}</div>
          <div className="text-xs font-bold">التباعد بين الصفوف (متر)</div>
          <div className="grid grid-cols-4 gap-1">{["3", "4", "5", "6"].map((v) => <Button variant="glass" key={v} type="button" onClick={() => setPitch(v)} className={chip(pitch === v)}>{v} م</Button>)}</div>
          <input value={pitch} onChange={(e) => setPitch(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" aria-label="التباعد بين الصفوف" placeholder="التباعد بالمتر" className="h-10 rounded-lg border bg-background px-3 text-center text-sm" />
        </> : <>
          <input value={company} onChange={(e) => setCompany(e.target.value)} aria-label="اسم الشركة" placeholder="اسم الشركة" className="h-11 rounded-lg border bg-background px-3 text-center text-sm" />
          <label className="flex items-center justify-between gap-2 text-xs font-bold">سعر لتر الديزل بالدولار<input value={diesel} onChange={(e) => setDiesel(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" className="h-9 w-24 rounded-lg border bg-background px-2 text-center text-sm" /></label>
          {batteryCapex > 0 && <>
            <label className="flex items-center justify-between gap-2 text-xs font-bold">سنة استبدال البطاريات (0 = بدون)<input value={repYear} onChange={(e) => setRepYear(e.target.value.replace(/[^\d٠-٩]/g, ""))} inputMode="numeric" className="h-9 w-24 rounded-lg border bg-background px-2 text-center text-sm" /></label>
            <label className="flex items-center justify-between gap-2 text-xs font-bold">نسبة تكلفة الاستبدال (%)<input value={repPct} onChange={(e) => setRepPct(e.target.value.replace(/[^\d.٠-٩]/g, ""))} inputMode="decimal" className="h-9 w-24 rounded-lg border bg-background px-2 text-center text-sm" /></label>
          </>}
        </>}
        <label className="flex flex-col gap-1 text-xs font-bold">المحافظة
          <select value={cty} onChange={(e) => setCty(e.target.value)} className="h-10 rounded-lg border bg-background px-2 text-sm">{Object.entries(CITY_AR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        {err && <p className="text-center text-xs font-semibold text-destructive">{err}</p>}
        <Button variant="glass" type="button" disabled={busy} onClick={() => void (dlg === "pv" ? pvsyst() : feas())} className="rounded-lg bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "جارٍ الإنشاء..." : "إنشاء الدراسة"}</Button>
      </div>
    </div>}
    {view && <div role="dialog" aria-modal="true" aria-label={view.title} className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/70 p-2" onClick={close}>
      <div className="flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-elevated shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-1.5 border-b p-2">
          <b className="min-w-0 flex-1 truncate text-sm">{view.title}</b>
          {view.isSld && <>
            <Button variant="glass" type="button" disabled={busy} onClick={() => void updateSld(sldTheme === "dark" ? "light" : "dark", sldOrient)} className="flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50" aria-label={sldTheme === "dark" ? "تغيير الخلفية إلى أبيض" : "تغيير الخلفية إلى أزرق"}>
              {sldTheme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{sldTheme === "dark" ? "خلفية بيضاء" : "خلفية زرقاء"}</span>
            </Button>
            <Button variant="glass" type="button" disabled={busy} onClick={() => void updateSld(sldTheme, sldOrient === "landscape" ? "portrait" : "landscape")} className="flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-semibold hover:bg-muted disabled:opacity-50" aria-label={sldOrient === "landscape" ? "تحويل إلى طولي" : "تحويل إلى عرضي"}>
              <RotateCw className="h-3.5 w-3.5" />
              <span>{sldOrient === "landscape" ? "طولي" : "عرضي"}</span>
            </Button>
          </>}
          <Button variant="glass" type="button" aria-label="إغلاق" onClick={close} className="rounded-md p-1.5 hover:bg-muted"><X className="h-4 w-4" /></Button>
        </div>
        <div className="flex min-h-0 w-full flex-1 flex-col bg-background">
          {view.url ? <PdfView url={view.url} autoRotate={!view.isSld} /> : <HtmlZoomView title={view.title} html={view.html ?? ""} />}
        </div>
        <div className="flex flex-wrap gap-2 border-t p-2">
          {view.url ? <Button variant="glass" type="button" onClick={() => save(required(view.url), view.file)} className="flex flex-1 items-center justify-center gap-1 rounded-md bg-primary py-2 text-sm font-bold text-primary-foreground"><Download className="h-4 w-4" />حفظ PDF</Button>
            : <Button variant="glass" type="button" onClick={printHtml} className="flex flex-1 items-center justify-center gap-1 rounded-md bg-primary py-2 text-sm font-bold text-primary-foreground"><Printer className="h-4 w-4" />طباعة / حفظ PDF</Button>}
          {view.extra && <Button variant="glass" type="button" onClick={() => { const u = URL.createObjectURL(new Blob([required(view.extra).data], { type: "application/dxf" })); save(u, required(view.extra).file); setTimeout(() => URL.revokeObjectURL(u), 5000); }} className="flex flex-1 items-center justify-center gap-1 rounded-md py-2 text-sm font-bold text-foreground"><Download className="h-4 w-4" />{view.extra.label}</Button>}
        </div>
      </div>
    </div>}
  </>;
}
