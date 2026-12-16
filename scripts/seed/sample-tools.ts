// Sample tool documents for the test.civil@engspace.test account — two projects and a filled document for every tool, written in
// the shape the app saves (ToolDoc envelope, member_state shards toolShelfA…L, projects in «siteProjects», inspections).
// Built with the app's own modules (blank body, profile, title, document number, revision table, content hash), then written to
// scripts/seed/sample-tools.json (SAMPLE_TOOLS_UPDATE=1 npx vitest run tests/sample-tools.test.ts) — sample-data.mjs reads that file.
// Every sample id starts with "dsmpl" (documents), "smpl-" (projects) or "qc-smpl" (inspections), so the removal can take out
// exactly these and nothing the member made.
import { TOOL_MODULES } from "../../src/features/tools/module";
import { nextDocNo, snapOf } from "../../src/features/tools/spec";
import { withRevision } from "../../src/data/doc-controls";
import { contentHash } from "../../src/doc/hash";
import { TEMPLATES, newInspection } from "../../src/data/checklists";
import { shardOf, type ToolDoc } from "../../src/data/tool-docs";
import type { ToolProject } from "../../src/data/tool-projects";

const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 16, 9, 0, 0);
const iso = (daysAgo: number) => new Date(NOW - daysAgo * DAY).toISOString().slice(0, 10);

let serial = 0;
const B32 = "abcdefghijklmnopqrstuvwxyz234567";
const docId = () => {
  serial += 1;
  let s = "";
  let x = serial * 2654435761;
  for (let i = 0; i < 15; i++) {
    s += B32[x & 31];
    x = Math.floor(x / 32) + serial * 7 + i;
  }
  return "dsmpl" + s;   // "d" + 20 base-32 characters, like newDocId()
};
const rowId = () => "r" + (++serial).toString(36).padStart(6, "0");

// ------------------------------------------------------------------ projects
const party = (name: string, nameEn: string, rep: string) => ({ name, nameEn, rep });
const tower: ToolProject = {
  id: "smpl-tower",
  at: NOW - 60 * DAY,
  code: "NCT",
  name: "برج سكني — التجمع الخامس (قطعة 27)",
  nameEn: "Residential tower — Fifth Settlement (Plot 27)",
  client: party("شركة الأفق للتطوير العقاري", "Al Ofoq Real Estate Development", "م. هشام الشافعي"),
  consultant: party("دلتا للاستشارات الهندسية", "Delta Engineering Consultants", "م. منى عبد الله"),
  contractor: party("النيل للإنشاءات المتكاملة", "Nile Integrated Construction", "م. أحمد سمير"),
  issuerRole: "contractor",
  location: { governorate: "cairo", city: "newcairo", site: "التجمع الخامس — الحي الثالث", plot: "27" },
  contractNo: "NIC/2026/014",
  discipline: "civil",
  signatories: [
    { role: "prepared", name: "م. كريم فؤاد", title: "مهندس موقع" },
    { role: "checked", name: "م. عمر رمضان", title: "مهندس مكتب فني" },
    { role: "approved", name: "م. أحمد سمير", title: "مدير المشروع" },
    { role: "consultantRep", name: "م. منى عبد الله", title: "المهندس المقيم" },
  ],
  numbering: { scheme: "simple", counters: {} },
  profiles: {},
  overrides: [],
  wbs: { zones: [
    { name: "البرج A", levels: ["الأساسات", "البدروم", "الأرضي", "الأول", "الثاني", "الثالث", "الرابع"] },
    { name: "الجراج", levels: ["الأساسات", "البدروم"] },
  ] },
};
const school: ToolProject = {
  ...tower,
  id: "smpl-school",
  at: NOW - 40 * DAY,
  code: "MSC",
  name: "مدرسة تجريبية — المنصورة الجديدة",
  nameEn: "Experimental school — New Mansoura",
  client: party("هيئة الأبنية التعليمية", "General Authority for Educational Buildings", "م. سامح عوض"),
  consultant: party("المكتب الهندسي الحديث للاستشارات", "Modern Engineering Consultants", "م. نهى زكي"),
  location: { governorate: "dakahlia", city: "newmansoura", site: "المنصورة الجديدة — المنطقة التعليمية" },
  contractNo: "GAEB/DK/2026/07",
  wbs: { zones: [{ name: "المبنى التعليمي", levels: ["الأساسات", "الأرضي", "الأول", "الثاني"] }, { name: "المبنى الإداري", levels: ["الأساسات", "الأرضي"] }] },
};
const projects = [tower, school];

// ------------------------------------------------------------------ bodies (merged over each tool's own blank())
type Spec = { kind: string; project: ToolProject | null; days: number; status: "draft" | "issued"; wbs?: { zone?: string; level?: string; element?: string };
  title?: string; body: (b: any) => any };

const SPECS: Spec[] = [
  { kind: "concrete", project: tower, days: 9, status: "issued", wbs: { zone: "البرج A", level: "الثالث", element: "بلاطة السقف S3" },
    body: (b) => ({ ...b, zone: "البرج A", level: "سقف الدور الثالث", start: "06:30", grade: "C30", supplier: "خرسانة جاهزة — محطة القطامية", slump: "120",
      rows: [
        { kind: "slab", label: "بلاطة مسطحة S3", n: "1", dims: { L: "24.6", B: "18.2", t: "0.22", open: "6.5" }, waste: "3" },
        { kind: "beam", label: "كمرات ساقطة B1–B6", n: "6", dims: { b: "0.30", h: "0.70", ts: "0.22", L: "6.2" }, waste: "3" },
      ] }) },
  { kind: "concrete", project: school, days: 2, status: "draft", wbs: { zone: "المبنى التعليمي", level: "الأساسات", element: "قواعد F1–F12" },
    body: (b) => ({ ...b, scope: "pour", zone: "المبنى التعليمي", level: "الأساسات", grade: "C25", supplier: "محطة خرسانة المنصورة",
      rows: [{ kind: "footing", label: "قواعد منفصلة F1–F12", n: "12", dims: { L: "2.4", B: "2.4", H: "0.70" }, waste: "4" }] }) },
  { kind: "bbs", project: tower, days: 11, status: "issued", wbs: { zone: "البرج A", level: "الثالث", element: "كمرات B1–B6" },
    body: (b) => ({ ...b, group: "كمرات سقف الدور الثالث", drawingRef: "S-301", drawingRev: "C",
      lines: [
        { ...b.lines[0], member: "B1", mark: "01", d: 16, shape: "00", dims: { A: "6600" }, nMembers: "6", nPer: "3", pos: "bottom" },
        { ...b.lines[0], member: "B1", mark: "02", d: 16, shape: "21", dims: { A: "450", B: "6400", C: "450" }, nMembers: "6", nPer: "2", pos: "top" },
        { ...b.lines[0], member: "B1", mark: "03", d: 8, shape: "51", dims: { A: "220", B: "620" }, nMembers: "6", nPer: "42", pos: "unknown" },
      ] }) },
  { kind: "tradeKit", project: tower, days: 6, status: "issued", wbs: { zone: "البرج A", level: "الأول", element: "حوائط الشقة 101" },
    body: (b) => ({ ...b, zone: "البرج A — الدور الأول", element: "حوائط داخلية — شقة 101", neededBy: iso(-3), requester: "م. كريم فؤاد",
      mode: "masonry", inputs: { masonry: { unit: "red", leaves: "0.5", L: "46", H: "2.9", open: "9.6", mix: "250" } } }) },
  { kind: "levelBook", project: tower, days: 15, status: "issued", wbs: { zone: "البرج A", level: "الأساسات", element: "منسوب ظهر اللبشة" },
    body: (b) => ({ ...b, purpose: "check", instrument: "Leica NA720", openId: "BM1", openRl: "32.450", openSource: "روبير الاستشاري", closeId: "BM1", closeRl: "32.450",
      close: "loop", observer: "م. حسام منصور", booker: "م. كريم فؤاد", weather: "صافٍ", routeKm: "0.4",
      rows: [
        { pt: "BM1", type: "bs", v: "1.425", v2: "", dist: "30", design: "", remark: "روبير" },
        { pt: "P1", type: "is", v: "2.875", v2: "", dist: "", design: "31.000", remark: "ركن اللبشة" },
        { pt: "P2", type: "is", v: "2.880", v2: "", dist: "", design: "31.000", remark: "" },
        { pt: "P3", type: "is", v: "2.868", v2: "", dist: "", design: "31.000", remark: "" },
        { pt: "CP1", type: "cp", v: "1.902", v2: "1.288", dist: "35", design: "", remark: "نقطة دوران" },
        { pt: "BM1", type: "fs", v: "0.813", v2: "", dist: "33", design: "", remark: "إغلاق" },
      ] }) },
  { kind: "siteDiary", project: tower, days: 1, status: "issued", wbs: { zone: "البرج A" },
    body: (b) => ({ ...b, preparedBy: "م. كريم فؤاد", weather: ["صافٍ"], maxC: "24", minC: "13",
      manpower: [
        { company: "النيل للإنشاءات", trade: "نجارين مسلح", n: "14", hours: "8" },
        { company: "النيل للإنشاءات", trade: "حدادين مسلح", n: "11", hours: "8" },
        { company: "مقاول الباطن — المباني", trade: "بنّائين", n: "8", hours: "8" },
        { company: "النيل للإنشاءات", trade: "عمالة عادية", n: "16", hours: "8" },
      ],
      equipment: [
        { type: "ونش برجي", tag: "TC-01", owner: "own", work: "7", idle: "1", down: "0" },
        { type: "مضخة خرسانة", tag: "PMP-42", owner: "hired", work: "5", idle: "0", down: "0" },
      ],
      work: [
        { loc: "البرج A — الدور الرابع", activity: "تركيب شدات الأعمدة", qty: "18", unit: "عمود" },
        { loc: "البرج A — الدور الأول", activity: "مباني طوب أحمر نصف طوبة", qty: "62", unit: "م²" },
      ],
      pours: [{ element: "أعمدة الدور الرابع C1–C18", m3: "21.5", grade: "C35" }],
      materials: [{ item: "حديد تسليح 16 مم", supplier: "حديد عز", dn: "DN-55821", qty: "24", unit: "طن", status: "accepted" }],
      inspections: [{ ir: "IR-112", title: "استلام حديد أعمدة الدور الرابع", result: "A" }],
      instructions: [{ no: "SI-019", from: "الاستشاري", summary: "تعديل فتحة الشفاط في الحمام 402", time: false, commercial: true }],
      visitors: [{ name: "م. منى عبد الله", org: "دلتا للاستشارات", purpose: "استلام حديد" }],
      hse: { ...b.hse, talk: "العمل على ارتفاع", nearMiss: "1", notes: "سقوط أداة من الدور الرابع بدون إصابات — تم تركيب شبكة حماية." },
      nextDay: "صب أعمدة الدور الرابع وبدء شدات سقفه." }) },
  { kind: "toolboxTalk", project: tower, days: 1, status: "issued", wbs: { zone: "البرج A", level: "الرابع" },
    body: (b) => ({ ...b, zone: "البرج A — الدور الرابع", presenter: "م. أيمن ناصر — مسؤول السلامة", topic: "height", hazards: "حواف الأدوار المفتوحة وفتحات المناور",
      attendees: [
        { name: "محمود عادل", trade: "نجار مسلح", company: "النيل للإنشاءات", badge: "N-114", ppe: { helmet: true, shoes: true, vest: true, gloves: true, harness: true }, needsHarness: true, action: "" },
        { name: "سيد رمضان", trade: "حداد مسلح", company: "النيل للإنشاءات", badge: "N-131", ppe: { helmet: true, shoes: true, vest: true, gloves: true }, needsHarness: true, action: "issued" },
        { name: "عبد الله فتحي", trade: "عامل", company: "مقاول الباطن", badge: "S-022", ppe: { helmet: true, shoes: true, vest: false }, needsHarness: false, action: "issued" },
      ] }) },
  { kind: "workPermit", project: tower, days: 0, status: "draft", wbs: { zone: "البرج A", level: "السطح" },
    body: (b) => ({ ...b, type: "hot", location: "سطح البرج A — غرفة الخزانات", work: "لحام قواعد حديدية لخزانات المياه", start: "08:00", hours: "6",
      issuer: "م. أيمن ناصر", performer: "ورشة الحدادة — المعلم سامي", acceptor: "م. كريم فؤاد" }) },
  { kind: "acInstall", project: tower, days: 5, status: "issued", wbs: { zone: "البرج A", level: "الأول", element: "الشقة 101" },
    body: (b) => ({ ...b, units: [
      { ...b.units[0], tag: "AC-101-1", room: "الريسبشن", model: "سبليت 2.25 حصان", btuh: "18000", maxLen: "25", maxLift: "15", pre: "7.5", gpm: "20", mLiq: "6.35", mGas: "12.7", len: "11", lift: "3", liq: "6.35", gas: "12.7", run: "9", slope: "1", trap: true },
      { ...b.units[0], tag: "AC-101-2", room: "غرفة النوم الرئيسية", model: "سبليت 1.5 حصان", btuh: "12000", maxLen: "20", maxLift: "10", pre: "7.5", gpm: "20", mLiq: "6.35", mGas: "9.52", len: "6", lift: "2", liq: "6.35", gas: "9.52", run: "5", slope: "1", trap: true },
    ] }) },
  { kind: "drainRun", project: school, days: 8, status: "issued", wbs: { zone: "المبنى التعليمي", element: "خط الصرف الرئيسي" },
    body: (b) => ({ ...b, startMh: "MH1", startIl: "14.20", startGl: "15.60", outfall: "غرفة الشبكة العامة", reaches: [
      { mh: "MH2", len: "28", gl: "15.55", dn: "200", slope: "0.8", drop: "" },
      { mh: "MH3", len: "32", gl: "15.48", dn: "200", slope: "0.8", drop: "" },
      { mh: "MH4", len: "25", gl: "15.40", dn: "250", slope: "0.6", drop: "" },
    ] }) },
  { kind: "sprinklerCheck", project: school, days: 12, status: "issued", wbs: { zone: "المبنى التعليمي", level: "الأرضي" },
    body: (b) => ({ ...b, rooms: [
      { ...b.rooms[0], name: "فصل 1", l: "8", w: "6", hazard: "LH", sx: "3.6", sy: "3.0", wx: "1.8", wy: "1.5", hmin: "" },
      { ...b.rooms[0], name: "المعمل", l: "10", w: "7", hazard: "OH1", sx: "3.4", sy: "3.5", wx: "1.6", wy: "1.75", hmin: "" },
    ] }) },
  { kind: "cableCheck", project: tower, days: 7, status: "issued", wbs: { zone: "البرج A", element: "اللوحة العمومية" },
    body: (b) => ({ ...b, circuits: [
      { ...b.circuits[0], tag: "F-01", from: "MDB", to: "SMDB-01 (الدور الأول)", kw: "45", len: "38", inA: "100", isc: "18" },
      { ...b.circuits[0], tag: "F-02", from: "MDB", to: "مضخات الحريق", kw: "30", len: "55", inA: "63", isc: "18" },
      { ...b.circuits[0], tag: "F-03", from: "MDB", to: "المصاعد", kw: "22", len: "70", inA: "50", isc: "18" },
    ] }) },
  { kind: "rfi", project: tower, days: 20, status: "issued", wbs: { zone: "البرج A", level: "البدروم" },
    body: (b) => ({ ...b, to: "دلتا للاستشارات الهندسية", discipline: "civil", location: "البدروم — محور C/4", priority: "high",
      question: "يوجد تعارض بين منسوب ظهر اللبشة في لوحة S-101 (‎-4.20) ولوحة المعماري A-001 (‎-4.05). برجاء تأكيد المنسوب المعتمد.",
      refs: [{ ref: "S-101 Rev B" }, { ref: "A-001 Rev C" }], proposal: "اعتماد ‎-4.20 حسب الإنشائي وتعديل الردم.", impact: "يوقف أعمال العزل في البدروم.",
      days: "7", answer: "يُعتمد منسوب ‎-4.20 حسب اللوحة الإنشائية، وتُعدل لوحة المعماري في الإصدار القادم.", answeredBy: "م. منى عبد الله", answeredOn: iso(15), closed: true }) },
  { kind: "rfi", project: tower, days: 9, status: "issued", wbs: { zone: "البرج A", level: "الثالث" },
    body: (b) => ({ ...b, to: "دلتا للاستشارات الهندسية", discipline: "mep", location: "سقف الدور الثالث — الحمامات",
      question: "فتحات الصرف في لوحة P-203 لا تتوافق مع مواقع الكمرات في S-301. هل يمكن نقل الفتحات 15 سم؟", refs: [{ ref: "P-203" }, { ref: "S-301 Rev C" }],
      days: "5" }) },
  { kind: "rfi", project: school, days: 3, status: "draft", wbs: { zone: "المبنى التعليمي", level: "الأساسات" },
    body: (b) => ({ ...b, to: "المكتب الهندسي الحديث للاستشارات", location: "القاعدة F7",
      question: "تقرير التربة يوصي بإحلال 1.0 م، واللوحة تذكر 0.6 م. برجاء التوضيح.", days: "7" }) },
  { kind: "submittal", project: tower, days: 18, status: "issued", wbs: { zone: "البرج A" },
    body: (b) => ({ ...b, material: "عزل مائي — رولات بيتومينية معدلة SBS 4 مم", manufacturer: "شركة العزل الحديثة", model: "SBS-4P", origin: "مصر",
      supplier: "مؤسسة الأمل للتوريدات", specs: [{ property: "السمك", value: "4 مم" }, { property: "مقاومة الشد", value: "≥ 700 N/50mm" }],
      area: "البدروم والسطح", quantity: "2,400 م²", specRef: "07 13 52", code: "B", codeOn: iso(6), remarks: "معتمد بملاحظات: تقديم شهادة اختبار من معمل معتمد." }) },
  { kind: "submittal", project: school, days: 4, status: "issued", wbs: { zone: "المبنى التعليمي" },
    body: (b) => ({ ...b, material: "طوب طفلي مفرغ 25×12×6", manufacturer: "مصنع طوب المنصورة", origin: "مصر", supplier: "مصنع طوب المنصورة",
      specs: [{ property: "مقاومة الضغط", value: "≥ 7 N/mm²" }], area: "الحوائط الداخلية", quantity: "180,000 طوبة", specRef: "04 21 13" }) },
  { kind: "custody", project: tower, days: 25, status: "issued",
    body: (b) => ({ ...b, from: "م. عمر رمضان", fromRole: "مهندس مكتب فني", to: "م. كريم فؤاد", toRole: "مهندس موقع", purpose: "أعمال الرفع والتوقيع في البرج A", returnBy: iso(-30),
      items: [{ desc: "جهاز ميزان ليزر", qty: "1", unit: "عدد", cond: "good", serial: "LZ-2231" }, { desc: "شريط قياس 50 م", qty: "2", unit: "عدد", cond: "good", serial: "" }] }) },
  { kind: "qto", project: tower, days: 4, status: "issued", wbs: { zone: "البرج A", level: "الأول", element: "الشقة 101" },
    body: (b) => ({ ...b, lines: [
      { ...b.lines[0], id: rowId(), kind: "masonry", wbs: "الشقة 101", desc: "مباني طوب أحمر نصف طوبة", boq: "04-01", n: "1", L: "46", H: "2.9", t: "0.12", openings: [
        { id: rowId(), label: "باب D1", n: "5", w: "0.9", h: "2.2" }, { id: rowId(), label: "شباك W1", n: "3", w: "1.4", h: "1.4" }] },
      { ...b.lines[0], id: rowId(), kind: "plaster", wbs: "الشقة 101", desc: "بياض داخلي للحوائط", boq: "09-02", n: "1", L: "46", H: "2.9", faces: "2", openings: [
        { id: rowId(), label: "باب D1", n: "5", w: "0.9", h: "2.2" }, { id: rowId(), label: "شباك W1", n: "3", w: "1.4", h: "1.4" }] },
      { ...b.lines[0], id: rowId(), kind: "tiles", wbs: "الشقة 101", desc: "بورسلين أرضيات 60×60", boq: "09-05", n: "1", L: "14.2", W: "9.6", openings: [] },
    ] }) },
  { kind: "ipc", project: tower, days: 35, status: "issued",
    body: (b) => ({ ...b, certNo: "3", from: iso(65), to: iso(35), contractRef: "NIC/2026/014", contract: "48500000", ret: "5", retLimit: "5", adv: "10", advMethod: "proportional", vat: "14", vatOn: "gross",
      items: [
        { id: rowId(), section: "أعمال الخرسانة", ref: "03-01", desc: "خرسانة مسلحة للأسقف C30", unit: "م³", qc: "2850", rate: "6200", qp: "640", qq: "315" },
        { id: rowId(), section: "أعمال الخرسانة", ref: "03-02", desc: "خرسانة مسلحة للأعمدة C35", unit: "م³", qc: "620", rate: "6800", qp: "140", qq: "72" },
        { id: rowId(), section: "أعمال المباني", ref: "04-01", desc: "مباني طوب أحمر نصف طوبة", unit: "م²", qc: "11400", rate: "390", qp: "0", qq: "1250" },
      ], deductions: [{ id: rowId(), name: "تأمينات اجتماعية", mode: "pct", pct: "0.5", prev: "0", cur: "0" }] }) },
  { kind: "ipc", project: tower, days: 2, status: "draft",
    body: (b) => ({ ...b, certNo: "4", from: iso(35), to: iso(2), contractRef: "NIC/2026/014", contract: "48500000", ret: "5", retLimit: "5", adv: "10", advMethod: "proportional", vat: "14", vatOn: "gross",
      items: [
        { id: rowId(), section: "أعمال الخرسانة", ref: "03-01", desc: "خرسانة مسلحة للأسقف C30", unit: "م³", qc: "2850", rate: "6200", qp: "955", qq: "298" },
        { id: rowId(), section: "أعمال الخرسانة", ref: "03-02", desc: "خرسانة مسلحة للأعمدة C35", unit: "م³", qc: "620", rate: "6800", qp: "212", qq: "68" },
        { id: rowId(), section: "أعمال المباني", ref: "04-01", desc: "مباني طوب أحمر نصف طوبة", unit: "م²", qc: "11400", rate: "390", qp: "1250", qq: "1780" },
      ], deductions: [] }) },
  { kind: "vo", project: tower, days: 10, status: "issued",
    body: (b) => ({ ...b, contract: "48500000", alertPct: "10", origin: "client", instruction: "SI-019", reason: "طلب المالك إضافة غرفة حارس على السطح وإلغاء البرجولة الخشبية.",
      items: [
        { item: "VO-1", desc: "خرسانة مسلحة لغرفة الحارس", unit: "م³", qty: "18", rate: "6200", omit: false },
        { item: "VO-2", desc: "مباني طوب لغرفة الحارس", unit: "م²", qty: "95", rate: "390", omit: false },
        { item: "VO-3", desc: "برجولة خشبية للسطح (ملغاة)", unit: "م²", qty: "60", rate: "2400", omit: true },
      ], daysReq: "10", status: "approved", approvedValue: "", approvedDays: "7", approvedOn: iso(4), approvedRef: "VO-APP-03" }) },
  { kind: "rcSection", project: school, days: 14, status: "issued", wbs: { zone: "المبنى التعليمي", level: "الأول" },
    body: (b) => ({ ...b, members: [
      { ...b.members[0], tag: "B12 — منتصف البحر", kind: "beam", b: "250", h: "600", nT: "4", dT: "20", mu: "165", vu: "140", span: "6000", support: "bothEnds" },
      { ...b.members[0], tag: "B14 — طرف", kind: "beam", b: "250", h: "500", nT: "3", dT: "16", mu: "175", vu: "190", span: "5200", support: "simple" },
    ] }) },
  { kind: "ductSizer", project: school, days: 6, status: "draft", wbs: { zone: "المبنى التعليمي", level: "الأرضي" },
    body: (b) => ({ ...b, runs: [
      { ...b.runs[0], tag: "S-1", desc: "الخط الرئيسي من الوحدة", q: "1250", len: "18", shape: "rect", fit: "25" },
      { ...b.runs[0], tag: "S-2", desc: "فرع الفصول 1–3", q: "600", len: "12", shape: "rect", fit: "12", index: false },
      { ...b.runs[0], tag: "S-3", desc: "فرع المعمل", q: "400", len: "9", shape: "round", fit: "8", index: false },
    ] }) },
];

// ------------------------------------------------------------------ build
export async function buildSampleTools() {
  const docs: ToolDoc[] = [];
  const counters: Record<string, Record<string, number>> = {};
  for (const s of SPECS) {
    const mod = await TOOL_MODULES[s.kind]();
    const body = s.body(mod.blank());
    const at = NOW - s.days * DAY;
    let doc: ToolDoc = {
      id: docId(), kind: s.kind, v: mod.v, at, createdAt: at - 3 * 3600000, projectId: s.project ? s.project.id : null,
      title: s.title || mod.defaultTitle(body), dateIso: iso(s.days), docNo: null, rev: "00", status: "draft",
      ...(s.wbs ? { wbs: s.wbs } : {}), profile: mod.profile, body, photos: {}, log: [{ at: at - 3 * 3600000, what: "create" }],
    };
    if (s.status === "issued" && s.project) {
      const p = { ...s.project, numbering: { ...s.project.numbering, counters: counters[s.project.id] || {} } };
      const { docNo, n } = nextDocNo(p, mod.docType, doc.dateIso);
      counters[s.project.id] = { ...(counters[s.project.id] || {}), [mod.docType]: n };
      const snap = snapOf(s.project);
      const who = (role: string) => snap.signatories.find((x) => x.role === role)?.name;
      const revs = withRevision(doc.revs, { rev: doc.rev, dateIso: doc.dateIso, desc: "للتنفيذ", prepared: who("prepared"), checked: who("checked"), approved: who("approved") });
      const frozen = { ...doc, docNo, status: "issued" as const, issuedAt: at, project: { ...snap, at }, revs };
      const hash = await contentHash({ kind: frozen.kind, v: frozen.v, body: frozen.body, profile: frozen.profile, project: frozen.project, docNo, rev: frozen.rev,
        engine: mod.engine, controls: undefined });
      doc = { ...frozen, hash, log: [...doc.log, { at, what: "issue", note: `${docNo} Rev ${doc.rev}` }] };
    }
    // the module must be able to print and summarise it, or the sample is wrong
    mod.build(doc, doc.project || (s.project ? { ...snapOf(s.project), at } : null));
    mod.summary(doc);
    docs.push(doc);
  }
  const outProjects = projects.map((p) => ({ ...p, numbering: { ...p.numbering, counters: counters[p.id] || {} } }));

  // QA/QC inspections (member_state «inspections»): two from the built-in checklists, marked as a site engineer would
  const inspections = [
    ["rebar", 1, "accepted", "IR-112", "البرج A — أعمدة الدور الرابع", []],
    ["blockwork", 5, "conditional", "IR-108", "البرج A — الدور الأول، الشقة 101", ["0.2"]],
  ].map(([tplId, days, verdict, irNo, zone, fails], i) => {
    const t = TEMPLATES.find((x: any) => x.id === tplId)!;
    const x: any = newInspection(t, "م. كريم فؤاد");
    const marks: Record<string, string> = {};
    const notes: Record<string, string> = {};
    t.sections.forEach(([, items]: any, s: number) => items.forEach((_: any, k: number) => { marks[`${s}.${k}`] = "pass"; }));
    for (const k of fails as string[]) { marks[k] = "fail"; notes[k] = "يُعاد تنفيذ الجزء الموضح قبل البياض."; }
    return { ...x, id: `qc-smpl${i + 1}`, project: tower.name, zone, irNo, ref: irNo, contractor: tower.contractor.name, consultant: tower.consultant.name,
      date: iso(days as number), marks, notes, verdict, general: verdict === "accepted" ? "مطابق للوحات والمواصفات." : "مقبول بعد معالجة الملاحظة.", at: NOW - (days as number) * DAY };
  });

  const shards: Record<string, ToolDoc[]> = {};
  for (const d of docs) (shards[shardOf(d.id)] ||= []).push(d);
  return { projects: outProjects, docs, shards, inspections };
}
