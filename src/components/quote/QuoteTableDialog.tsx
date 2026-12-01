import { ReportWindow } from "@/components/customer-flow/ReportWindow";
import { HtmlZoomView } from "@/components/customer-flow/HtmlZoomView";
import { quoteHtml } from "@/lib/customer-flow/quote-document";
import { Button } from "@/components/ui/button";
import { useBackLayer } from "@/lib/customer-flow/use-back-layer";
import { presetPrice, type Preset } from "@/lib/sizing";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, FileBarChart2, Network, ShoppingCart, CheckCircle2 } from "lucide-react";
import { sendReportRequest } from "@/lib/acts.functions";
import { GOVERNORATES } from "@/lib/acts-data";

export function QuoteTableDialog({ p, open, onOpenChange, onChoose }: { p: Preset; open: boolean; onOpenChange: (v: boolean) => void; onChoose: () => void }) {
  useBackLayer(open, () => onOpenChange(false));
  const lines = p.lines.map((line, index) => ({ ...line, key: `preset-${index}`, specs: line.specs ?? [] }));
  const html = quoteHtml(p.title, lines);
  return <ReportWindow open={open} onOpenChange={onOpenChange} title={`عرض سعر ${p.title}`} actions={<ReportActions p={p} onChoose={onChoose} onBack={() => onOpenChange(false)} />}>
    <HtmlZoomView title="معاينة عرض السعر" html={html} />
  </ReportWindow>;
}

const MSG = {
  pvsyst: "تم استلام طلب دراسة PVsyst بنجاح! فريق أكتس الهندسي يعمل حالياً على دراسة منظومتك وسيرسل لك تقرير المحاكاة عبر الواتساب خلال الساعات القادمة.",
  sld: "تم استلام طلب مخطط التوصيل (SLD) بنجاح! فريق أكتس الهندسي يقوم بتجهيز المخطط وسيرسله لك عبر الواتساب خلال الساعات القادمة.",
};

function ReportActions({ p, onChoose, onBack }: { p: Preset; onChoose: () => void; onBack: () => void }) {
  const send = useServerFn(sendReportRequest);
  const [kind, setKind] = useState<null | "pvsyst" | "sld">(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<null | "pvsyst" | "sld">(null);
  const inp = "h-12 w-full rounded-md border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary";
  const submit = async () => {
    if (!kind) return;
    setErr("");
    if (name.trim().length < 2 || phone.replace(/\D/g, "").length < 7 || (kind === "pvsyst" && !city)) { setErr("يرجى تعبئة جميع الخانات"); return; }
    setBusy(true);
    try { await send({ data: { kind, name, phone, city: kind === "pvsyst" ? city : undefined, system: p.title, price: presetPrice(p) || 1 } }); setDone(kind); setKind(null); }
    catch (e) { setErr(e instanceof Error ? e.message : "تعذّر إرسال الطلب"); }
    finally { setBusy(false); }
  };
  const btn = (k: "pvsyst" | "sld", label: string, Icon: typeof Network) => (
    <Button variant="outline" type="button" onClick={() => { setKind(kind === k ? null : k); setDone(null); setErr(""); }}
      className={"flex h-12 flex-1 items-center justify-center gap-1.5 rounded-md border-2 font-display text-xs font-bold transition " + (kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground")}>
      <Icon className="size-4" />{label}
    </Button>
  );
  return (
    <div className="max-h-[40dvh] w-full space-y-2 overflow-y-auto bg-card">
      {done && <div className="flex gap-2 rounded-md bg-success/10 p-3 text-xs leading-6 text-success"><CheckCircle2 className="mt-1 size-4 shrink-0" />{MSG[done]}</div>}
      {kind && (
        <div className="space-y-2 rounded-md bg-muted p-3">
          <input className={inp} placeholder="الاسم الكامل" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inp} placeholder="رقم الواتساب" inputMode="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))))} />
          {kind === "pvsyst" && (
            <select className={inp} value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">المحافظة</option>
              {GOVERNORATES.map((g) => { const v = typeof g === "string" ? g : (g as { value: string }).value; const l = typeof g === "string" ? g : (g as { label?: string; value: string }).label ?? v; return <option key={v} value={v}>{l}</option>; })}
            </select>
          )}
          {err && <p className="text-xs font-bold text-destructive">{err}</p>}
          <Button variant="outline" type="button" disabled={busy} onClick={submit} className="h-11 w-full rounded-md bg-primary font-display text-sm font-bold text-primary-foreground disabled:opacity-60">{busy ? "جارٍ الإرسال…" : kind === "pvsyst" ? "إرسال طلب دراسة PVsyst" : "إرسال طلب مخطط SLD"}</Button>
        </div>
      )}
      <div className="flex gap-2">
        {btn("pvsyst", "دراسة PVsyst", FileBarChart2)}
        {btn("sld", "مخطط SLD", Network)}
      </div>
      <div className="flex gap-2"><Button variant="outline" type="button" onClick={onBack} aria-label="رجوع" className="flex size-12 shrink-0 items-center justify-center rounded-md border-2 border-border bg-card text-foreground active:scale-95"><ArrowRight className="size-5" /></Button><Button variant="outline" type="button" onClick={onChoose} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-gradient-red font-display text-sm font-bold text-primary-foreground shadow-glow"><ShoppingCart className="size-4" />متابعة الشراء</Button></div>
    </div>
  );
}
