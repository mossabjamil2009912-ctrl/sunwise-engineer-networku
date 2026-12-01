import type { Engineer, Review } from "./acts.functions";
const p1 = "/__l5e/assets-v1/4dd51f15-1840-44e3-b105-a95ffb62e701/e1.jpg";
const p2 = "/__l5e/assets-v1/4ad28a1b-e2cd-4ec4-a91a-56ecace84aae/e2.jpg";
const p3 = "/__l5e/assets-v1/e4f85102-9aa2-44a1-a49e-c02f66ec4cf7/e3.jpg";
const p4 = "/__l5e/assets-v1/e8e5bc25-6f56-4430-8ff5-c5e0d73a7f5c/e4.jpg";
const p5 = "/__l5e/assets-v1/fad7722d-2acc-4b4c-ac89-7d338090afb4/e5.jpg";
const p6 = "/__l5e/assets-v1/7311b39b-b64c-4c5d-adeb-d6cfd32af350/e6.jpg";
const p7 = "/__l5e/assets-v1/bae2b53e-b93b-4c87-bd23-42bb5f78791e/e7.jpg";
const p8 = "/__l5e/assets-v1/398e27e9-6809-46f9-80ff-816fa713480f/e8.jpg";
const p9 = "/__l5e/assets-v1/b1cfe9b8-096e-418c-9345-b64a20eadd3f/e9.jpg";
const p10 = "/__l5e/assets-v1/d7681e81-de0c-4110-afac-d8d6f8b5836e/e10.jpg";
const p11 = "/__l5e/assets-v1/284f8230-b9fb-40a3-93bf-a309b9b25638/e11.jpg";
const p12 = "/__l5e/assets-v1/206d900f-9418-40fb-960d-18ef36c2832d/e12.jpg";
const w_design1 = "/__l5e/assets-v1/9ab0f563-562e-4d1f-90ce-4a0325eb7c28/design1.jpg";
const w_design2 = "/__l5e/assets-v1/fdd948af-4e63-44d9-adb7-c60c8df48a5f/design2.jpg";
const w_design3 = "/__l5e/assets-v1/7949cd63-debc-4b58-8a60-613553e23925/design3.jpg";
const w_install1 = "/__l5e/assets-v1/4a1ac56d-1645-4eb7-a39a-710d647e2f87/install1.jpg";
const w_install2 = "/__l5e/assets-v1/2a1c6db0-4e7c-4a63-8804-34e50c2ef78c/install2.jpg";
const w_install3 = "/__l5e/assets-v1/82ce00a4-3ea9-4f5b-8c42-d519068e5c5b/install3.jpg";
const w_hv1 = "/__l5e/assets-v1/660b80c3-c95e-4af6-b0f9-300eb526654a/hv1.jpg";
const w_hv2 = "/__l5e/assets-v1/b579ce18-c3de-451d-9e9f-d3d08b9e137f/hv2.jpg";
const w_hv3 = "/__l5e/assets-v1/d41859e1-cc1f-44e8-8696-e37d3b9b20ec/hv3.jpg";
const w_lv1 = "/__l5e/assets-v1/6e87dc73-e755-4bd9-9429-35cf8ed01cc8/lv1.jpg";
const w_lv2 = "/__l5e/assets-v1/7fff121c-a942-44bf-a066-27ef1cd29da4/lv2.jpg";
const w_lv3 = "/__l5e/assets-v1/87744d39-2cbd-4e95-a877-17f34d1b12bf/lv3.jpg";

const w_maint1 = "/__l5e/assets-v1/ab3fb305-d45a-417d-a8b0-028f20dc243b/maint1.jpg";
const w_maint2 = "/__l5e/assets-v1/458c12d1-1d0e-4620-961f-ad4694e1e055/maint2.jpg";
const w_maint3 = "/__l5e/assets-v1/2ae6d596-e1d9-4545-8798-29bb41f93ccb/maint3.jpg";
const w_telecom1 = "/__l5e/assets-v1/91c3f6bc-531c-48e3-b1be-db5e9313a6c8/telecom1.jpg";
const w_telecom2 = "/__l5e/assets-v1/67b52028-6e43-47d9-a8f9-5af98f0cd948/telecom2.jpg";
const w_telecom3 = "/__l5e/assets-v1/0e507ad3-7380-4082-a015-b8d32c17d615/telecom3.jpg";
const w_control1 = "/__l5e/assets-v1/a7859a85-877d-4504-9436-2e77956cce1e/control1.jpg";
const w_control2 = "/__l5e/assets-v1/917496d9-2ef3-4e22-9606-a7a9aadd093c/control2.jpg";
const w_control3 = "/__l5e/assets-v1/0c8cd81c-3dd2-49c9-908d-cdc13325cb89/control3.jpg";
const w_mech1 = "/__l5e/assets-v1/69339785-4b98-410d-bb9f-044255188f79/mech1.jpg";
const w_mech2 = "/__l5e/assets-v1/787ac7b0-7a68-4766-bc5e-94b22a29acb1/mech2.jpg";
const w_mech3 = "/__l5e/assets-v1/800ac9b7-166b-48c7-a80e-6db32ea32767/mech3.jpg";
const w_elec1 = "/__l5e/assets-v1/9ccad52b-feb6-41ee-8436-8d218e9a0105/elec1.jpg";
const w_elec2 = "/__l5e/assets-v1/bd96a376-033f-4201-8020-a6a94ddc414b/elec2.jpg";
const w_elec3 = "/__l5e/assets-v1/7927b2cd-eed4-4e2a-b8c7-7e56c65aea6e/elec3.jpg";
const WIMG: Record<string,string[]> = {design:[w_design1,w_design2,w_design3],install:[w_install1,w_install2,w_install3],hv:[w_hv1,w_hv2,w_hv3],lv:[w_lv1,w_lv2,w_lv3],maint:[w_maint1,w_maint2,w_maint3],telecom:[w_telecom1,w_telecom2,w_telecom3],control:[w_control1,w_control2,w_control3],mech:[w_mech1,w_mech2,w_mech3],elec:[w_elec1,w_elec2,w_elec3]};
type W = [string, string, string, number];
// 3 works per engineer, matching his actual role (title, description, scope, image index).
const WORKS: Record<string, W[]> = {
  hv: [
    ["تنفيذ محطة هجينة جهد عالي HV بقدرة 360 كيلوواط ذروة", "تركيب 500 لوح بقدرة 720 واط مع 4 إنفرترات هجينة جهد عالي وتخزين 1 ميجاوات/ساعة.", "500 لوح × 720W • 4 إنفرترات HV • تخزين 1MWh", 2],
    ["تنفيذ محطة تخزين صناعية جهد عالي 3 ميجاوات/ساعة", "تركيب كبائن بطاريات BESS جهد عالي وربطها بالمحطة الشمسية ولوحات الحماية.", "تخزين 3MWh • بطاريات HV • لوحات حماية وتوزيع", 0],
    ["تنفيذ محطة جهد عالي لمصنع بقدرة 250 كيلوواط", "تركيب الألواح والإنفرترات الصناعية وتشغيل المحطة واستلامها.", "350 لوح × 720W • إنفرترين HV • تخزين 500kWh", 1],
  ],
  lv: [
    ["تركيب منظومة جهد منخفض LV لمحل تجاري 15 كيلوواط", "تركيب ألواح وإنفرتر هجين وبطاريات ليثيوم 48 فولت.", "24 لوح × 720W • إنفرتر LV 15kW • بطاريات 30kWh", 1],
    ["تركيب منظومة سكنية جهد منخفض 8 كيلوواط", "تركيب وتمديدات DC/AC وتشغيل المنظومة للمنزل.", "12 لوح × 720W • إنفرتر LV 8kW • بطاريات 15kWh", 0],
    ["تركيب منظومة ضخ زراعي جهد منخفض 30 كيلوواط", "تركيب ألواح ومغير سرعة VFD لمضخة بئر.", "42 لوح × 720W • مغير سرعة VFD • حماية DC", 2],
  ],
  design: [
    ["دراسة ومحاكاة PVsyst لمحطة تجارية 120 كيلوواط", "تقرير إنتاجية سنوية وتحليل خسائر وتوجيه الألواح.", "دراسة إنتاجية • تقرير PVsyst • توصيات فنية", 2],
    ["مخططات SLD ونوتة حسابية لمنظومة ضخ زراعي 45 كيلوواط", "إعداد المخطط الأحادي وحساب الكابلات والحمايات.", "مخطط SLD • حساب مقاطع الكابلات • اختيار الحمايات", 1],
    ["إشراف هندسي واستلام محطة 250 كيلوواط لمصنع", "متابعة التنفيذ وفحص الجودة واستلام الأعمال.", "إشراف • فحص جودة • استلام نهائي", 3],
  ],
  install: [
    ["تنفيذ منظومة هجينة 30 كيلوواط لمستشفى", "تركيب الألواح والإنفرترات والتمديدات وتشغيل المنظومة.", "51 لوح 585 واط • إنفرتر هجين 30 كيلوواط • بطاريات 45 كيلوواط ساعة", 3],
    ["تنفيذ منظومة سكنية 10 كيلوواط", "تركيب وتشغيل واختبار الأداء.", "17 لوح 585 واط • إنفرتر 10 كيلوواط • بطاريات 15 كيلوواط ساعة", 0],
    ["تنفيذ منظومة ضخ بئر 22 كيلوواط", "تركيب الألواح والهياكل ومغير السرعة.", "38 لوح 585 واط • VFD 22 كيلوواط • بدون بطاريات", 1],
  ],
  maint: [
    ["فحص حراري وتشخيص أعطال محطة 60 كيلوواط", "كشف النقاط الساخنة واستبدال الألواح المتضررة.", "تصوير حراري • قياس عزل • تقرير أعطال", 2],
    ["صيانة ومعايرة بنك بطاريات ليثيوم ونظام BMS", "فحص الخلايا وموازنتها وتحديث إعدادات الشحن.", "فحص خلايا • موازنة • ضبط BMS", 3],
    ["صيانة دورية لـ 30 منظومة سكنية", "تنظيف وفحص التوصيلات والحمايات.", "عقد صيانة سنوي • فحص حمايات • تقارير دورية", 0],
  ],
  telecom: [
    ["ربط ومراقبة محطة 80 كيلوواط عن بُعد عبر IoT", "لوحة مراقبة لحظية وتنبيهات عند الأعطال.", "بوابة IoT • منصة سحابية • تنبيهات أعطال", 2],
    ["إعداد منصات المراقبة Deye Cloud وFusionSolar لـ 15 محطة", "ربط الإنفرترات بالإنترنت وتطبيق الجوال.", "Dataloggers • ربط سحابي • تطبيق الجوال", 0],
    ["معالجة انقطاع نقل البيانات لمحطة ري عبر 4G", "تشخيص الشبكة وإعادة ضبط الاتصال.", "شبكة 4G • Modbus/RS485 • تشخيص اتصال", 1],
  ],
  control: [
    ["برمجة نظام إدارة الطاقة EMS لمصنع ثلج", "دمج الشمسي والديزل والشبكة بأولوية ذكية.", "EMS • تكامل شمسي/ديزل/شبكة • Modbus", 3],
    ["برمجة وضبط مغير سرعة VFD لمضخة 75 حصان", "ضبط منحنيات التشغيل والحمايات.", "VFD • MPPT • حماية تشغيل جاف", 1],
    ["أتمتة منظومة هجينة لمجمع تجاري", "برمجة الإنفرترات ومنطق التحويل التلقائي.", "برمجة إنفرترات • ATS • مراقبة", 2],
  ],
  mech: [
    ["تصميم هياكل تثبيت لمحطة ساحلية 100 كيلوواط", "هياكل مقاومة للرياح والتآكل.", "حساب أحمال الرياح • مجلفن على الساخن • تصميم قواعد", 2],
    ["تصميم هياكل أرضية لمنظومة ضخ زراعي", "تحديد الميل الأمثل وتوزيع الأوزان.", "هياكل أرضية • زاوية ميل • خرسانة", 1],
    ["إشراف على تثبيت هياكل أسطح لمبنى تجاري", "فحص التثبيت وتحمل السطح.", "فحص أحمال السطح • إشراف تثبيت", 0],
  ],
  elec: [
    ["إصلاح بوردات تحكم إنفرترات صناعية", "تشخيص وإصلاح على مستوى المكونات.", "إصلاح بوردات • استبدال مكونات • اختبار", 3],
    ["تشخيص أعطال إنفرترات هجينة لـ 12 منظومة", "قراءة رموز الأعطال وتحديث البرامج.", "تشخيص • تحديث Firmware • اختبار تشغيل", 0],
    ["تصميم دائرة مراقبة جهد وتيار للبطاريات", "حساسات وقراءات لحظية.", "حساسات جهد وتيار • لوحة إلكترونية", 2],
  ],
};
const CITIES: Record<string, string[]> = {
  "أمانة العاصمة": ["صنعاء - حدة", "صنعاء - السبعين", "صنعاء - معين"], "تعز": ["تعز - القاهرة", "تعز - الحوبان"], "ذمار": ["ذمار - المدينة", "ذمار - عنس"],
  "عدن": ["عدن - المنصورة", "عدن - كريتر", "عدن - الشيخ عثمان"], "شبوة": ["عتق", "بيحان"], "حضرموت": ["المكلا", "سيئون"],
};
const HV = [3, 5, 8]; // وليد، فيصل، عمر
function genProjects(i: number, e: { services?: string[] | null; specialty?: string | null; governorate?: string | null }): Engineer["projects"] {
  const sv = e.services ?? []; const sp = e.specialty ?? "";
  const key = sv.includes("تنفيذ") ? (HV.includes(i) ? "hv" : "lv") : sp.includes("اتصالات") ? "telecom" : sp.includes("تحكم") ? "control" : sp.includes("ميكانيك") ? "mech" : sp.includes("إلكترون") ? "elec"
    : sv[0] === "صيانة" ? "maint" : sv[0] === "تنفيذ" ? "install" : "design";
  const cities = CITIES[e.governorate ?? ""] ?? [e.governorate ?? ""];
  return (WORKS[key] ?? []).map(([title, desc, system], k) => ({
    title, desc, system, location: `${cities[k % cities.length]}، ${e.governorate}`,
    images: WIMG[key]?.[k] ? [WIMG[key][k]] : [],
  }));
}
const PHOTOS = [p1,p2,p3,p4,p5,p6,p7,p8,p9,p10,p11,p12];
// Varied sample ratings (averages 5, 3.5, 4.3, 3, 4, 4.7 …)
const RATINGS = [[5,5],[3,4],[4,4,5],[3,3,3],[4,4],[5,4,5],[4,3,4],[5,4],[3,3,4],[5,5,5,4],[4,4,4],[4,4,5,4,4]];
const PTOTAL = [26,14,11,19,9,24,12,8,22,10,15,17];
const TOTALS = [324,47,186,32,93,271,58,142,39,215,76,118];
const NAMES = ["خالد","محمد","عبدالرحمن","فهد","سالم","ناصر"];


// Sample engineers requested by the owner; shown alongside CRM-approved engineers until real ones are added.
type E = Omit<Engineer, "avg" | "count" | "id" | "kind" | "photo_url" | "projects"> & { projects?: Engineer["projects"]; rv: [number, string, string][] };
const P = (t: string, d: string) => ({ title: t, desc: d, images: [] as string[] });

const RAW: E[] = [
  { name: "م. أحمد عبدالله الحمادي", specialty: "هندسة طاقة متجددة", university: "جامعة صنعاء", grad_year: 2014, qualifications: "ماجستير", skills: ["تصميم المنظومات", "حسابات الأحمال", "دراسات الجدوى"], tools: ["PVsyst", "AutoCAD", "Helioscope"], services: ["تصميم", "استشارات", "إشراف"], years_exp: 11, governorate: "أمانة العاصمة", city: "صنعاء", bio: "متخصص في تصميم ومحاكاة محطات الطاقة الشمسية التجارية والزراعية.", projects: [P("محطة 250 كيلوواط لمصنع أغذية", "تصميم ومحاكاة PVsyst وإشراف على التنفيذ.")], rv: [[5, "خالد", "دراسة دقيقة واحترافية عالية."], [5, "محمد", "التزام ممتاز بالمواعيد."]] },
  { name: "م. سامي علي الشرعبي", specialty: "هندسة طاقة متجددة", university: "جامعة تعز", grad_year: 2016, qualifications: "بكالوريوس", skills: ["تمديدات DC/AC", "هياكل التثبيت", "المنظومات الهجينة ومتحكمات MPPT"], tools: ["AutoCAD", "Excel"], services: ["تنفيذ", "صيانة", "برمجة"], years_exp: 9, governorate: "تعز", city: "تعز", bio: "تنفيذ منظومات سكنية وتجارية متكاملة.", projects: [P("منظومة 40 كيلوواط لمستشفى", "تركيب وبرمجة إنفرترات هجينة.")], rv: [[5, "عبدالرحمن", "عمل نظيف ومتقن."], [4, "فهد", "سريع الاستجابة."]] },
  { name: "م. عبدالكريم يحيى الآنسي", specialty: "هندسة طاقة متجددة", university: "جامعة ذمار", grad_year: 2018, qualifications: "بكالوريوس", skills: ["مغيرات سرعة المضخات VFD", "تصميم المنظومات"], tools: ["PVsyst", "Excel"], services: ["تصميم", "تنفيذ", "برمجة"], years_exp: 7, governorate: "ذمار", city: "ذمار", bio: "خبرة في منظومات ضخ الآبار الزراعية.", projects: [P("منظومة ضخ بئر 75 حصان", "تصميم وتركيب مع VFD.")], rv: [[5, "صالح", "وفّر علينا الديزل بالكامل."]] },
  { name: "م. وليد حسن باعباد", specialty: "هندسة كهربائية", university: "جامعة عدن", grad_year: 2012, qualifications: "بكالوريوس", skills: ["لوحات التوزيع والقواطع", "التأريض والحماية من الصواعق"], tools: ["AutoCAD", "ETAP"], services: ["تنفيذ", "تصميم", "إشراف"], years_exp: 13, governorate: "عدن", city: "المنصورة", bio: "لوحات توزيع ومنظومات تجارية.", projects: [P("مجمع تجاري 120 كيلوواط", "تصميم لوحات وإشراف.")], rv: [[5, "نبيل", "خبرة واضحة."], [4, "ماجد", "جيد جداً."]] },
  { name: "م. مروان عبده القاضي", specialty: "هندسة كهربائية", university: "جامعة إب", grad_year: 2017, qualifications: "بكالوريوس", skills: ["فحص البطاريات", "قياس العزل وتشخيص الأعطال"], tools: ["Excel"], services: ["صيانة", "تنفيذ"], years_exp: 8, governorate: "إب", city: "إب", bio: "صيانة وفحص منظومات البطاريات.", projects: [P("صيانة 30 منظومة سكنية", "فحص ومعايرة دورية.")], rv: [[4, "أيمن", "حل المشكلة بسرعة."]] },
  { name: "م. فيصل سالم العولقي", specialty: "هندسة كهربائية", university: "جامعة حضرموت", grad_year: 2015, qualifications: "بكالوريوس", skills: ["تمديدات DC/AC", "مراقبة الجودة والسلامة"], tools: ["AutoCAD", "MS Project"], services: ["تنفيذ", "إشراف", "استشارات"], years_exp: 10, governorate: "شبوة", city: "عتق", bio: "تنفيذ منظومات للمرافق الحكومية.", projects: [P("مدرسة 60 كيلوواط", "إشراف كامل على التنفيذ.")], rv: [[5, "علي", "محترف جداً."]] },
  { name: "م. هشام محمد الصبري", specialty: "هندسة اتصالات وشبكات", university: "جامعة صنعاء", grad_year: 2016, qualifications: "بكالوريوس", skills: ["إعداد المراقبة عن بُعد", "ربط الإنفرترات بالإنترنت ومراكز المراقبة", "ربط أجهزة الطاقة بإنترنت الأشياء IoT"], tools: ["FusionSolar", "Solarman", "Modbus Poll"], services: ["برمجة", "صيانة", "استشارات"], years_exp: 9, governorate: "أمانة العاصمة", city: "صنعاء", bio: "مراقبة المحطات وربطها بالمنصات السحابية.", projects: [P("مراقبة 15 محطة لحظياً", "لوحة مراقبة وتنبيهات أعطال.")], rv: [[5, "ياسر", "صرت أتابع المنظومة من الجوال."]] },
  { name: "م. عادل ناصر المرادي", specialty: "هندسة اتصالات وشبكات", university: "جامعة سبأ", grad_year: 2019, qualifications: "بكالوريوس", skills: ["معالجة انقطاع الاتصال ونقل البيانات", "ضبط شبكات Wi-Fi / 4G / LAN في المحطات"], tools: ["Wireshark", "Deye Cloud"], services: ["صيانة", "برمجة"], years_exp: 6, governorate: "مأرب", city: "مأرب", bio: "شبكات واتصال محطات الطاقة.", projects: [P("ربط محطة زراعية بـ 4G", "مراقبة عن بُعد.")], rv: [[4, "حمود", "شغل ممتاز."]] },
  { name: "م. عمر سعيد بن شملان", specialty: "هندسة تحكم وأتمتة", university: "جامعة حضرموت", grad_year: 2013, qualifications: "ماجستير", skills: ["أنظمة إدارة الطاقة", "مغيرات سرعة المضخات VFD", "بروتوكولات Modbus/RS485/CAN"], tools: ["TIA Portal", "VictronConnect"], services: ["برمجة", "تنفيذ", "إشراف"], years_exp: 12, governorate: "حضرموت", city: "المكلا", bio: "أنظمة إدارة الطاقة والأتمتة الصناعية.", projects: [P("EMS لمصنع ثلج", "دمج شمسي وديزل وشبكة.")], rv: [[5, "سالم", "نظام ذكي ووفّر كثيراً."]] },
  { name: "م. رامي عبدالسلام الأغبري", specialty: "هندسة تحكم وأتمتة", university: "جامعة صنعاء", grad_year: 2020, qualifications: "بكالوريوس", skills: ["برمجة وضبط الإنفرترات", "مغيرات سرعة المضخات VFD"], tools: ["TIA Portal", "Solarman"], services: ["برمجة", "صيانة"], years_exp: 5, governorate: "صنعاء", city: "بني الحارث", bio: "برمجة مضخات وإنفرترات.", projects: [P("برمجة 20 مضخة زراعية", "ضبط VFD وحماية.")], rv: [[4, "عبدالله", "متعاون جداً."]] },
  { name: "م. ياسين أحمد الزبيدي", specialty: "هندسة ميكانيكية", university: "جامعة الحديدة", grad_year: 2015, qualifications: "بكالوريوس", skills: ["هياكل التثبيت", "إدارة المشاريع"], tools: ["SolidWorks", "AutoCAD"], services: ["تصميم", "إشراف", "استشارات"], years_exp: 10, governorate: "الحديدة", city: "الحديدة", bio: "تصميم هياكل التثبيت المقاومة للرياح والملوحة.", projects: [P("هياكل محطة ساحلية", "تصميم مقاوم للتآكل.")], rv: [[5, "إبراهيم", "هيكل متين جداً."]] },
  { name: "م. نزار خالد السقاف", specialty: "هندسة إلكترونيات", university: "جامعة صنعاء", grad_year: 2014, qualifications: "بكالوريوس", skills: ["صيانة ومعايرة الإنفرترات", "المنظومات الهجينة ومتحكمات MPPT"], tools: ["Proteus"], services: ["صيانة", "برمجة", "تصميم"], years_exp: 11, governorate: "أمانة العاصمة", city: "صنعاء", bio: "إصلاح كروت الإنفرترات ومتحكمات الشحن.", projects: [P("إصلاح أكثر من 300 إنفرتر", "مختلف الماركات.")], rv: [[5, "طارق", "أصلح الإنفرتر بعد ما يئست."], [5, "مهيب", "أمين وسعره مناسب."]] },
];

const uuid = (i: number) => `5a3e0000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;

export const SAMPLE: { engineer: Omit<Engineer, "avg" | "count">; reviews: Review[] }[] = RAW.map(({ rv, ...e }, i) => ({
  engineer: { ...e, review_total: TOTALS[i] ?? 32, projects_total: PTOTAL[i] ?? 8, id: uuid(i), kind: "engineer", photo_url: PHOTOS[i] ?? null, projects: genProjects(i, e) },
  reviews: (RATINGS[i] ?? rv.map((x) => x[0])).map((r, j) => [r, rv[j]?.[1] ?? NAMES[j % NAMES.length], rv[j]?.[2] ?? (r >= 4 ? "تعامل محترم وعمل جيد." : "العمل مقبول ويحتاج سرعة أكبر.")] as [number, string, string]).map(([r, n, c], j) => ({ id: uuid(100 + i * 10 + j), rating: r, quality: r, punctuality: r, professionalism: r, responsiveness: Math.max(4, r - (j % 2)), comment: c, reviewer_name: n, created_at: "2026-10-01T10:00:00Z" })),
}));

export const sampleList = (): Engineer[] =>
  SAMPLE.map(({ engineer, reviews }, i) => ({ ...engineer, count: TOTALS[i] ?? reviews.length, avg: reviews.reduce((a, r) => a + r.rating, 0) / reviews.length }));
export const sampleById = (id: string) => SAMPLE.find((s) => s.engineer.id === id);
