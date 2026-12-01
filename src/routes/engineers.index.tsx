import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search, SlidersHorizontal, WifiOff } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/acts/PageHeader";
import { Chip, SelectBox } from "@/components/acts/kit";
import { EngineerCard } from "@/components/engineers/EngineerCard";
import { serviceLabel } from "@/lib/acts-data";
import { engineersQuery } from "@/lib/queries";

export const Route = createFileRoute("/engineers/")({
  head: () => ({
    meta: [
      { title: "دليل المهندسين المعتمدين — ACTES أكتس" },
      { name: "description", content: "ابحث عن مهندسي الطاقة المعتمدين حسب التخصص والمحافظة ونوع الخدمة واطلب خدمة هندسية." },
      { property: "og:title", content: "دليل المهندسين المعتمدين — ACTES" },
      { property: "og:description", content: "كفاءات هندسية معتمدة في التركيب والصيانة والتصميم والإشراف مع تقييمات العملاء." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(engineersQuery()),
  component: EngineersPage,
});

function EngineersPage() {
  const { data, refetch, isRefetching } = useSuspenseQuery(engineersQuery());
  const list = data.items;
  const [q, setQ] = useState("");
  const [sp, setSp] = useState("");
  const [gov, setGov] = useState("");
  const [svc, setSvc] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const filterOptions = useMemo(() => ({
    specialties: [...new Set(list.map((e) => e.specialty).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar")),
    governorates: [...new Set(list.map((e) => e.governorate).filter((v): v is string => Boolean(v)))].sort((a, b) => a.localeCompare(b, "ar")),
    services: [...new Set(list.flatMap((e) => e.services).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar")),
  }), [list]);

  const shown = useMemo(() => {
    const t = q.trim();
    return list
      .filter((e) => (!sp || e.specialty === sp) && (!gov || e.governorate === gov) && (!svc || e.services.includes(svc)))
      .filter((e) => !t || `${e.name} ${e.specialty} ${e.skills.join(" ")} ${e.tools.join(" ")} ${e.city ?? ""}`.toLowerCase().includes(t.toLowerCase()))
      .sort((a, b) => b.avg - a.avg);
  }, [list, q, sp, gov, svc]);
  const active = [sp, gov, svc].filter(Boolean).length;

  return (
    <>
      <PageHeader compact title="دليل المهندسين" subtitle="كفاءات هندسية معتمدة من أكتس — اختر المهندس المناسب واطلب خدمتك.">
        <div className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pr-11" placeholder="ابحث بالاسم، المهارة أو البرنامج" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
          </div>
          <button type="button" onClick={() => setShowFilters(!showFilters)} aria-label="الفلاتر" aria-expanded={showFilters}
            className="surface relative flex size-12 items-center justify-center rounded-xl">
            <SlidersHorizontal className="size-5" />
            {active > 0 && <span className="absolute -left-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{active}</span>}
          </button>
        </div>
      </PageHeader>
      <main className="mx-auto max-w-xl space-y-4 px-5">
        {showFilters && (
          <div className="surface animate-rise space-y-3 rounded-3xl p-4">
            <SelectBox value={sp} onChange={setSp} options={filterOptions.specialties} placeholder="كل التخصصات" />
            <SelectBox value={gov} onChange={setGov} options={filterOptions.governorates} placeholder="كل المحافظات" />
            <div className="flex flex-wrap gap-2">
              <Chip on={!svc} onClick={() => setSvc("")}>كل الخدمات</Chip>
              {filterOptions.services.map((s) => <Chip key={s} on={svc === s} onClick={() => setSvc(svc === s ? "" : s)}>{serviceLabel(s)}</Chip>)}
            </div>
            {active > 0 && <button type="button" className="text-xs font-semibold text-primary" onClick={() => { setSp(""); setGov(""); setSvc(""); }}>مسح الفلاتر</button>}
          </div>
        )}

        {data.offline && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-secondary p-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-2"><WifiOff className="size-4" />تعذّر تحديث القائمة من المشروع الرئيسي الآن.</p>
            <Button variant="outline" size="sm" disabled={isRefetching} onClick={() => void refetch()}>{isRefetching ? "جارٍ التحديث..." : "إعادة المحاولة"}</Button>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{shown.length} مهندس</span><span>مرتبة حسب التقييم</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {shown.map((e) => <EngineerCard key={e.id} e={e} />)}
          {!shown.length && <p className="surface col-span-2 rounded-3xl p-8 text-center text-sm text-muted-foreground">{list.length ? "لا يوجد مهندسون مطابقون لبحثك." : "لا يوجد مهندسون معتمدون حالياً — اطلب خدمتك وسيختار لك فريق أكتس المهندس المناسب."}</p>}
        </div>
      </main>
    </>
  );
}
