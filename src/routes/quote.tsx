import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/acts/PageHeader";
import { QuoteWizard } from "@/components/quote/QuoteWizard";
import { catalogQuery } from "@/lib/queries";

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: [
      { title: "احسب منظومتك واطلب عرض سعر — ACTES أكتس للطاقة" },
      { name: "description", content: "احسب منظومة الطاقة الشمسية المناسبة لمنزلك أو منشأتك في خطوات بسيطة واطلب عرض سعر من أكتس." },
      { property: "og:title", content: "احسب منظومتك واطلب عرض سعر — ACTES" },
      { property: "og:description", content: "قدّر منظومتك السكنية أو التجارية وفق الفاتورة وساعات التشغيل، واختر الإنفرتر والتخزين واعرض السعر ودراسات الطاقة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery()),
  component: QuotePage,
});

function QuotePage() {
  return (
    <>
      <PageHeader compact title="طلب عرض سعر" />
      <main className="mx-auto max-w-xl px-5">
        <QuoteWizard />
      </main>
    </>
  );
}
