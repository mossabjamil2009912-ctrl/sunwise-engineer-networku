import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatHourAr, nightPctFromHours, operatingHoursCount, type HourPeriod } from "@/lib/customer-flow/load-hours";

const FROM_HOURS = Array.from({ length: 24 }, (_, i) => i);
const TO_HOURS = Array.from({ length: 24 }, (_, i) => i + 1);

export function HoursPicker({
  periods,
  onChange,
  compact = false,
  dailyPreview = null,
}: {
  periods: HourPeriod[];
  onChange: (next: HourPeriod[]) => void;
  compact?: boolean;
  dailyPreview?: number | null;
}) {
  const totalHours = operatingHoursCount(periods);
  const nightPct = Math.round(nightPctFromHours(periods));
  const dayPct = 100 - nightPct;

  const update = (idx: number, patch: Partial<HourPeriod>) => {
    onChange(periods.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };
  const addPeriod = () => {
    if (periods.length >= 4) return;
    onChange([...periods, { from: 18, to: 23 }]);
  };
  const removePeriod = (idx: number) => {
    if (periods.length <= 1) return;
    onChange(periods.filter((_, i) => i !== idx));
  };

  const selCls = "h-10 min-w-0 flex-1 rounded-md border border-input bg-card px-2 text-sm text-foreground";

  return (
    <div className={compact ? "hours-picker hours-picker-compact" : "hours-picker"}>
      {periods.map((p, i) => (
        <div key={i} className="flex min-w-0 items-center gap-1.5">
          <span className="text-xs text-muted-foreground">من</span>
          <select aria-label={`بداية الفترة ${i + 1}`} value={p.from} onChange={(e) => update(i, { from: Number(e.target.value) })} className={selCls}>
            {FROM_HOURS.map((h) => <option key={h} value={h}>{formatHourAr(h)}</option>)}
          </select>
          <span className="text-xs text-muted-foreground">إلى</span>
          <select aria-label={`نهاية الفترة ${i + 1}`} value={p.to} onChange={(e) => update(i, { to: Number(e.target.value) })} className={selCls}>
            {TO_HOURS.map((h) => <option key={h} value={h}>{formatHourAr(h)}</option>)}
          </select>
          {periods.length > 1 && (
            <Button variant="ghost" size="tool" type="button" aria-label="حذف الفترة" title="حذف الفترة" onClick={() => removePeriod(i)} className="shrink-0 text-muted-foreground hover:text-destructive">
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {periods.length < 4 && (
          <Button variant="ghost" size="compact" type="button" onClick={addPeriod} className="gap-1 text-primary">
            <Plus className="h-3 w-3" />إضافة فترة
          </Button>
        )}
        {totalHours > 0 ? (
          <div className="text-xs font-bold text-primary">
            {totalHours} ساعة · نهار {dayPct}% · ليل {nightPct}%
            {dailyPreview != null && dailyPreview > 0 && ` · ${Math.round(dailyPreview).toLocaleString("en-US")} ك.و/يوم`}
          </div>
        ) : (
          <div className="text-xs font-semibold text-destructive">حدد فترة تشغيل صالحة</div>
        )}
      </div>
    </div>
  );
}