import { useReducer, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, BatteryCharging, Building2, Calculator, Check, ChevronDown, Fuel, Gauge, Moon, Network, Receipt, Sun, SunMoon, Wrench, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChoiceCard, Field, SelectBox, StepTitle, SuccessCard, errMsg } from "@/components/acts/kit";
import { catalogQuery } from "@/lib/queries";
import { sendCustomerQuoteRequest } from "@/lib/acts.functions";
import { GOVERNORATES } from "@/lib/acts-data";
import { afterEquipment, availableInverters, batteryOptions, buildQuote, dailyFor, equationType, flowReducer, hasExtras, hourlyLoads, hoursInput, initialFlow, nightFor, nightOptions, replaceBattery, replaceStorage, stageAfterValue, storageOptions, withExtras, type FlowState, type Stage } from "@/lib/customer-flow/flow";
import { brandOf, BRAND_LABEL, groupBySize, type InvPick } from "@/lib/customer-flow/sizing";
import { F, acPanelWarning, applyFormulas } from "@/lib/customer-flow/formulas";
import { LV_BAT_LABELS } from "@/lib/customer-flow/lv-battery";
import { MOUNT_PREFIX } from "@/lib/customer-flow/extra-bundles";
import { STORAGE_LABELS } from "@/lib/customer-flow/storage";
import { operatingHoursCount } from "@/lib/customer-flow/load-hours";
import { configureRemoteOptions, parseRemoteFlow, remoteStep, remoteTitle, resolveRemoteStage, type RemoteFlowConfig, type RemoteStage } from "@/lib/customer-flow/remote-flow";
import { useBackLayer } from "@/lib/customer-flow/use-back-layer";
import { HoursPicker } from "./HoursPicker";
import { UserReports } from "./UserReports";
import { QuotePreview } from "./QuotePreview";
import { quoteTotal } from "@/lib/customer-flow/quote-document";

const TITLE: Record<Stage, string> = { method: "طريقة التقدير", value: "الاستهلاك", voltage: "نظام التشغيل", "inv-mode": "تحديد الإنفرتر", load: "حمل الذروة", brand: "ماركة الإنفرتر", inverter: "قدرة الإنفرتر", night: "نسبة الاستهلاك", storage: "البطاريات والتخزين", extras: "بنود إضافية", result: "عرض السعر", purchase: "طلب الشراء" };
const DIGITS = (v: string) => v.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[^\d.]/g, "");
const money = (v: number) => "$" + v.toLocaleString("en-US", { maximumFractionDigits: 2 });
export function CustomerWizard({ path, onExit }: { path: "res" | "com"; onExit: () => void }) {
  const { data: catalog } = useSuspenseQuery(catalogQuery()), items = catalog.items, price = catalog.kwh_price;
  applyFormulas(catalog.formulas);
  const remoteFlow = parseRemoteFlow(catalog.flow);
  const [flow, dispatch] = useReducer(flowReducer, { current: initialFlow(path), past: [] });
  const s = flow.current, stage = s.stage;
  const [error, setError] = useState(""), [preview, setPreview] = useState(false), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", gov: "", city: "", pay: "" });
  const [mountsOpen, setMountsOpen] = useState(false);
  const mounts = configureRemoteOptions(remoteFlow, "extras", items.filter((i) => i.key.startsWith(MOUNT_PREFIX)).map((item) => ({ id: item.key, item, title: item.name, desc: `${money(Number(item.price))} للوح الواحد` })));
  const selectedMount = mounts.find((option) => option.item.key === s.extras.mount);
  const send = useServerFn(sendCustomerQuoteRequest);
  const edit = (patch: Partial<FlowState>) => { setError(""); dispatch({ type: "edit", patch }); };
  const go = (next: Stage, patch: Partial<FlowState> = {}) => {
    const target = resolveRemoteStage(remoteFlow, stage, next);
    if (!target) { setError("إعدادات المسار المنشورة غير مكتملة؛ تواصل مع فريق أكتس"); return; }
    setError(""); dispatch({ type: "next", stage: target, patch });
  };
  const back = () => { setError(""); setDone(false); if (flow.past.length) dispatch({ type: "back" }); else onExit(); };
  useBackLayer(true, back);
  const safely = (fn: () => void) => { try { fn(); } catch (err) { setError(errMsg(err)); } };
  const options = stage === "brand" || stage === "inverter" ? availableInverters(s, items, price) : [];
  const brands = [...new Set(options.map((o) => brandOf(o.key)))];
  const chooseOptions = (nextState: FlowState) => {
    const opts = availableInverters(nextState, items, price);
    if (!opts.length) { setError("لا يوجد إنفرتر مناسب لهذا النوع والحمل ضمن حدود المنظومة؛ اختر النوع الآخر أو تواصل مع فريق أكتس"); return; }
    const list = [...new Set(opts.map((o) => brandOf(o.key)))];
    go(list.length > 1 ? "brand" : "inverter", { invMode: nextState.invMode, load: nextState.load, brand: "", inverter: null });
  };
  const finishBuild = (nextState: FlowState) => {
    const quote = buildQuote(nextState, items, price), built = { ...nextState, ...quote };
    go(afterEquipment(built, items, price), { ...quote, inverter: nextState.inverter, night: nextState.night, useHours: nextState.useHours });
  };
  const pickInverter = (inverter: InvPick) => safely(() => {
    const next = { ...s, inverter };
    if (hoursInput(s)) finishBuild(next); else go("night", { inverter, useHours: false });
  });
  const nextAfterStorage = (lines: FlowState["lines"]) => { const state = { ...s, lines }; go(hasExtras(state, items) ? "extras" : "result", { lines }); };
  const battery = stage === "storage" ? batteryOptions(s, items, price) : null;
  const storage = stage === "storage" ? storageOptions(s, items, price) : [];
  const resultLines = stage === "result" || stage === "purchase" ? withExtras(s, items) : s.lines;
  const total = quoteTotal(resultLines), need = dailyFor(s, price), warning = acPanelWarning(resultLines, items, F);
  const valueReady = Number(s.amount) > 0 && (!hoursInput(s) || operatingHoursCount(s.periods) > 0);
  const valueLabel = path === "res" || s.method === "bill" ? "كم تدفع الفاتورة الشهرية بالريال اليمني؟" : s.method === "diesel" ? "كم لتر ديزل تستهلك شهرياً؟" : s.unit === "month" ? "كم استهلاكك الشهري بالكيلووات؟" : s.unit === "day" ? "كم استهلاكك اليومي بالكيلووات؟" : "ما متوسط الحمل بالكيلووات في الساعة؟";

  if (done) return <SuccessCard title="تم تأكيد طلب الشراء" desc="سيتواصل معك قسم المبيعات لتأكيد العنوان وموعد التسليم." onBack={onExit} backLabel="الرجوع للبداية" />;
  return <div className="customer-wizard space-y-3">
    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
      <Button variant="ghost" size="sm" onClick={back}><ArrowRight />رجوع</Button>
      <span className="min-w-0 text-right text-xs font-semibold text-muted-foreground">{path === "res" ? "السكني" : "التجاري"} · {remoteTitle(remoteFlow, stage, TITLE[stage])}</span>
    </div>
    {!catalog.ok ? <div role="alert" className="space-y-3 text-sm text-destructive"><p>{catalog.error}</p><Button variant="glass" onClick={() => window.location.reload()}>إعادة المحاولة</Button></div> : <div className="customer-flow-body space-y-3" data-stage={stage} key={stage}>
      {stage === "method" && <>
        <FlowStepTitle config={remoteFlow} stage="method" title="ما متوسط استهلاكك للطاقة؟" />
        {configureRemoteOptions(remoteFlow, "method", [{ id: "bill", key: "bill", title: "فاتورة شهرية (ريال)", icon: Receipt }, { id: "kwh", key: "kwh", title: "استهلاك (كيلووات)", icon: Gauge }, { id: "diesel", key: "diesel", title: "استهلاك الديزل (لتر)", icon: Fuel }] as const).map((m) => <ChoiceCard compact key={m.key} title={m.title} selected={s.method === m.key} icon={<m.icon />} onClick={() => go("value", { method: m.key, amount: "", unit: "month", useHours: false })} />)}
      </>}
      {stage === "value" && <>
        {path === "com" && s.method === "kwh" && <div className="consumption-segments" role="group" aria-label="فترة الاستهلاك">{([['month', 'شهري'], ['day', 'يومي'], ['hour', 'بالساعة']] as const).map(([unit, label]) => <Button key={unit} variant="segment" size="compact" aria-pressed={s.unit === unit} onClick={() => edit({ unit, useHours: unit === "hour", lines: [], inverter: null })}>{label}</Button>)}</div>}
        <Field label={remoteTitle(remoteFlow, "value", valueLabel)}><Input autoFocus aria-label={remoteTitle(remoteFlow, "value", valueLabel)} placeholder="0" inputMode="decimal" dir="ltr" value={s.amount} onChange={(e) => edit({ amount: DIGITS(e.target.value), lines: [], inverter: null })} className="h-12 text-center text-xl" /></Field>
        {hoursInput(s) && <HoursPicker periods={s.periods} onChange={(periods) => edit({ periods })} dailyPreview={Number(s.amount) * operatingHoursCount(s.periods)} />}
        <p className="text-center text-xs text-muted-foreground">سعر الكيلووات: <b>{price} ريال</b></p>
        <Button variant="hero" size="lg" className="choice-confirm-action w-full" disabled={!valueReady} onClick={() => safely(() => {
          const next = stageAfterValue(s, price);
          if (next === "night" && hoursInput(s)) finishBuild(s); else go(next, { inverter: null, voltage: null, invMode: null, brand: "", lines: [] });
        })}>متابعة</Button>
      </>}
      {stage === "voltage" && <>
        <FlowStepTitle config={remoteFlow} stage="voltage" title="ما نوع نظام التشغيل والبطاريات المطلوب لمنظومتك؟" />
        <p className="text-sm text-muted-foreground">الاحتياج اليومي: {need.toFixed(1)} كيلووات ساعة</p>
        {configureRemoteOptions(remoteFlow, "voltage", [
          { id: "hv", key: "hv", title: "نظام جهد عالي (High Voltage - HV)", icon: Zap },
          { id: "lv", key: "lv", title: "نظام جهد منخفض (Low Voltage - 48V)", icon: BatteryCharging },
        ] as const).map((option) => <ChoiceCard compact key={option.key} title={option.title} selected={s.voltage === option.key} icon={<option.icon />} onClick={() => go("inv-mode", { voltage: option.key, inverter: null, brand: "" })} />)}
      </>}
      {stage === "inv-mode" && <>
        <FlowStepTitle config={remoteFlow} stage="inv-mode" title="كيف تحب نحدد الإنفرتر؟" />
        {configureRemoteOptions(remoteFlow, "inv-mode", [
          { id: "load", key: "load", title: "أقصى حمل تشغيلي (تكتب الكيلووات)", icon: Zap },
          { id: "pick", key: "pick", title: "اختيار الإنفرتر بنفسك", icon: Wrench },
        ] as const).map((option) => <ChoiceCard compact key={option.key} title={option.title} icon={<option.icon />} selected={s.invMode === option.key} onClick={() => option.key === "load" ? go("load", { invMode: "load", load: "", brand: "" }) : safely(() => chooseOptions({ ...s, invMode: "pick", load: "" }))} />)}
      </>}
      {stage === "load" && <>
        <Field label={remoteTitle(remoteFlow, "load", "أدخل حمل الذروة (kW) لتحديد قدرة الإنفرتر المناسب:")}><Input inputMode="decimal" dir="ltr" value={s.load} placeholder="كيلووات (مثال 10)" onChange={(e) => edit({ load: DIGITS(e.target.value) })} /></Field>
        <Button variant="hero" size="lg" className="choice-confirm-action w-full" disabled={!(Number(s.load) > 0)} onClick={() => safely(() => chooseOptions(s))}>اختر الأنسب</Button>
      </>}
      {stage === "brand" && <>
        <FlowStepTitle config={remoteFlow} stage="brand" title="اختر ماركة الإنفرتر:" />
        {configureRemoteOptions(remoteFlow, "brand", brands.map((brand) => ({ id: brand, brand, title: BRAND_LABEL[brand] ?? brand }))).map((option) => <ChoiceCard compact key={option.brand} title={option.title} selected={s.brand === option.brand} icon={<Zap />} onClick={() => go("inverter", { brand: option.brand })} />)}
      </>}
      {stage === "inverter" && <>
        <FlowStepTitle config={remoteFlow} stage="inverter" title={s.invMode === "load" ? `الإنفرترات التي تغطي حمل ${s.load} kW — اختر القدرة والعدد:` : "اختر الإنفرتر:"} />
        {groupBySize(options.filter((o) => !s.brand || brandOf(o.key) === s.brand)).map((group) => {
          const pick = group.brands[0]; if (!pick) return null;
          return <ChoiceCard compact key={`${group.kw}-${group.three}-${group.hv}`} title={`${pick.units > 1 ? `${pick.units} × ` : ""}${pick.kw}kw إنفرتر ${pick.hv ? "هاي فولتج" : pick.three ? "ثري فاز" : "سنجل فاز"}`} desc={`${money(pick.price)} للوحدة — الإجمالي ${money(pick.cost)}`} selected={s.inverter?.key === pick.key} icon={<Zap />} onClick={() => pickInverter(pick)} />;
        })}
      </>}
      {stage === "night" && <>
        <FlowStepTitle config={remoteFlow} stage="night" title="اختر نسبة الاستهلاك" />
        {configureRemoteOptions(remoteFlow, "night", nightOptions(s.inverter ? equationType(s, price) : path).map((night) => ({ id: String(night), night, title: `نهار ${100 - night}٪ / ليل ${night}٪` }))).map((option) => <ChoiceCard compact key={option.night} selected={s.night === option.night && !s.useHours} title={option.title} icon={option.night === 50 ? <SunMoon /> : option.night === 70 ? <Moon /> : <Sun />} onClick={() => safely(() => finishBuild({ ...s, night: option.night, useHours: false }))} />)}
        {(s.inverter ? equationType(s, price) === "com" : path === "com") && <>
          <Button variant={s.useHours ? "hero" : "glass"} size="lg" className="w-full" onClick={() => edit({ useHours: true })}>حسب ساعات التشغيل</Button>
          {s.useHours && <><HoursPicker periods={s.periods} onChange={(periods) => edit({ periods })} /><Button variant="hero" size="lg" className="w-full" disabled={operatingHoursCount(s.periods) === 0} onClick={() => safely(() => finishBuild(s))}>متابعة بالساعات المحددة</Button></>}
        </>}
      </>}
      {stage === "storage" && <>
        <FlowStepTitle config={remoteFlow} stage="storage" title={storage.length ? "اختر نظام تخزين الطاقة:" : "اختر نوع البطارية:"} />
        {configureRemoteOptions(remoteFlow, "storage", (battery?.opts ?? []).map((option) => ({ id: option, option, title: LV_BAT_LABELS[option] }))).map((item) => <ChoiceCard compact key={item.option} title={item.title} selected={battery?.current === item.option} icon={<BatteryCharging />} onClick={() => safely(() => nextAfterStorage(replaceBattery(s, item.option, items, price)))} />)}
        <div className="grid gap-2 md:grid-cols-2">{storage.flatMap((group) => configureRemoteOptions(remoteFlow, "storage", group.opts.map((option) => ({ id: option, option, title: STORAGE_LABELS[option] }))).map((item) => <ChoiceCard compact key={item.option} title={item.title} {...(group.label !== item.title ? { desc: group.label } : {})} selected={false} icon={<BatteryCharging />} onClick={() => safely(() => nextAfterStorage(replaceStorage(s, item.option, items, price)))} />))}</div>
      </>}
      {stage === "extras" && <>
        <FlowStepTitle config={remoteFlow} stage="extras" title="هل تريد إضافة هذه البنود إلى عرض السعر؟" />
        {configureRemoteOptions(remoteFlow, "extras", ([{ id: "gnd", key: "gnd", category: "grounding", title: "بند التأريض" }, { id: "lp", key: "lp", category: "lightning", title: "بند مانعات الصواعق" }] as const)).filter((option) => items.some((i) => i.category === option.category)).map((option) => <ChoiceCard compact key={option.key} title={option.title} selected={s.extras[option.key]} icon={<Check />} onClick={() => edit({ extras: { ...s.extras, [option.key]: !s.extras[option.key] } })} />)}
        {mounts.length > 0 && <section className="mount-choices">
          <Button variant="ghost" className="mount-choices-trigger" aria-expanded={mountsOpen} aria-controls="panel-mount-options" onClick={() => setMountsOpen((open) => !open)}>
            <span className="min-w-0 flex-1 text-right"><span className="block text-sm font-semibold">قواعد الألواح</span>{selectedMount && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{selectedMount.title}</span>}</span>
            {selectedMount && <Check className="text-primary" />}<ChevronDown className={mountsOpen ? "rotate-180 transition-transform" : "transition-transform"} />
          </Button>
          {mountsOpen && <div id="panel-mount-options" className="mount-choices-options">{mounts.map((option) => <ChoiceCard compact key={option.item.key} title={option.title} desc={option.desc} selected={s.extras.mount === option.item.key} onClick={() => edit({ extras: { ...s.extras, mount: s.extras.mount === option.item.key ? null : option.item.key } })} />)}</div>}
        </section>}
        <Button variant="hero" size="lg" className="choice-confirm-action w-full" onClick={() => go("result")}>متابعة</Button>
      </>}
      {stage === "result" && <>
        <div className="text-center"><FlowStepTitle config={remoteFlow} stage="result" title={s.title} /><p className="mt-3 font-display text-3xl font-bold text-primary">{money(total)}</p></div>
        <Button variant="hero" size="lg" className="w-full" onClick={() => setPreview(true)}><Calculator />عرض السعر</Button>
        <UserReports lines={resultLines.map((line) => ({ ...line, category: items.find((i) => i.key === line.key)?.category ?? null }))} total={total} dailyKwh={need} loads={hourlyLoads(s, price)} city={customer.gov} customer={customer.name} />
        <Button variant="glass" size="lg" className="w-full" onClick={() => go("purchase")}><Building2 />متابعة الشراء</Button>
        <Button variant="ghost" size="lg" className="w-full" onClick={onExit}>الرجوع للبداية</Button>
      </>}
      {stage === "purchase" && <>
        <FlowStepTitle config={remoteFlow} stage="purchase" title="بيانات الشراء وموقع التسليم" />
        <Field label="الاسم *"><Input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} maxLength={120} /></Field>
        <Field label="رقم الهاتف / واتساب *"><Input dir="ltr" inputMode="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[^\d+\s-]/g, "") })} maxLength={20} /></Field>
        <Field label="المحافظة"><SelectBox value={customer.gov} onChange={(gov) => setCustomer({ ...customer, gov })} options={GOVERNORATES} placeholder="اختر" /></Field>
        <Field label="المدينة"><Input value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} maxLength={40} /></Field>
        <Field group label="طريقة الدفع">{configureRemoteOptions(remoteFlow, "purchase", [{ id: "cod", key: "cod", title: "الدفع عند الاستلام", icon: Receipt }, { id: "net", key: "net", title: "التحويل عبر شبكة محلية", icon: Network }, { id: "wallet", key: "wallet", title: "التحويل عبر المحافظ الإلكترونية", icon: Zap }] as const).map((pay) => <ChoiceCard compact key={pay.key} title={pay.title} selected={customer.pay === pay.key} icon={<pay.icon />} onClick={() => setCustomer({ ...customer, pay: pay.key })} />)}</Field>
        {customer.pay && customer.pay !== "cod" && <p className="text-sm leading-relaxed text-muted-foreground">أكتس لاستيراد أنظمة الطاقة · <bdi>773903901</bdi><br />حوّل المبلغ ثم أرسل إشعار التحويل عبر واتساب لتأكيد الطلب.</p>}
        <Button variant="hero" size="lg" className="w-full" disabled={busy || !customer.pay || !customer.name.trim() || !customer.gov || customer.phone.replace(/\D/g, "").length < 9} onClick={async () => {
          setBusy(true); setError("");
          try { await send({ data: { path, method: "kwh", amount: need * 30, night: nightFor(s) >= 60 ? 70 : nightFor(s) <= 40 ? 30 : 50, name: customer.name, phone: customer.phone, city: [customer.gov, customer.city].filter(Boolean).join(" - "), system: `${path === "res" ? "[النظام السكني]" : "[النظام التجاري]"} ${s.title} — ${money(total)} — دفع: ${customer.pay}`.slice(0, 300), reports: [] } }); setDone(true); }
          catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
        }}>{busy ? "جارٍ الإرسال..." : "تأكيد الشراء"}</Button>
      </>}
    </div>}
    {warning && <p role="alert" className="text-sm text-destructive">{warning}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <QuotePreview open={preview} onOpenChange={setPreview} title={s.title} lines={resultLines} />
  </div>;
}

function FlowStepTitle({ config, stage, title }: { config: RemoteFlowConfig | null; stage: RemoteStage; title: string }) {
  const description = remoteStep(config, stage)?.description;
  return <StepTitle title={remoteTitle(config, stage, title)} {...(description ? { desc: description } : {})} />;
}
