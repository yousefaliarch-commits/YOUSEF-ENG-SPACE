// Sample data for reviewing the live app: realistic members, salaries, raises, company reviews, jobs, posts, replies,
// reactions, polls, a support ticket and a moderation report — ALL of it written by sample accounts in ONE place:
//   sample.01@engspace.test … sample.NN@engspace.test  (no password, no mailbox: nobody can sign in to them)
//
//   node scripts/seed/sample-data.mjs            > seed.sql    → creates the accounts and everything they write
//   node scripts/seed/sample-data.mjs --remove   > remove.sql  → deletes every item they wrote, then the accounts
//
// The seed SQL starts with the removal, so running it twice never doubles anything. It runs as the database owner but writes
// AS each sample member (request.jwt.claims), so the app's own triggers stamp authors, keep authorship private and count tallies —
// the rows look exactly like what the app writes. Salaries are NET and drawn from the app's own model (sample-market.json is a
// snapshot of marketFor() for the combinations used). Triggers that would notify REAL members (job matches, salary cells, replies,
// realtime feed pings) are switched off inside the same transaction and switched back on before it commits.
// Deterministic: the same script always produces the same data (seeded random).
import { readFileSync } from "node:fs";

const MARKET = JSON.parse(readFileSync(new URL("./sample-market.json", import.meta.url), "utf8"));
// tool documents, projects and inspections for test.civil (built by scripts/seed/sample-tools.ts with the app's own modules)
const TOOLS = JSON.parse(readFileSync(new URL("./sample-tools.json", import.meta.url), "utf8"));
const DOMAIN = "engspace.test";
const PREFIX = "sample.";
const DAY = 86400000;
const NOW = Date.now();

// ------------------------------------------------------------------ removal (also the first half of the seed)
const REMOVE = `
-- remove every sample account and everything it wrote (posts / comments / reviews / shares / jobs / raises go through authorship;
-- reactions, ballots, tickets, reports, notifications, rate events cascade from the account)
create temp table if not exists _sample_ids on commit drop as
  select id from auth.users where email like '${PREFIX}%@${DOMAIN}';
delete from public.posts where id in (select item_id from private.authorship where kind = 'posts' and account_id in (select id from _sample_ids));
delete from public.comments where id in (select item_id from private.authorship where kind = 'comments' and account_id in (select id from _sample_ids));
delete from public.company_reviews where id in (select item_id from private.authorship where kind = 'company_reviews' and account_id in (select id from _sample_ids));
delete from public.salary_shares where id in (select item_id from private.authorship where kind = 'salary_shares' and account_id in (select id from _sample_ids));
delete from public.jobs where id in (select item_id from private.authorship where kind = 'jobs' and account_id in (select id from _sample_ids));
delete from public.raise_reports where id in (select item_id from private.authorship where kind = 'raise_reports' and account_id in (select id from _sample_ids));
delete from auth.users where id in (select id from _sample_ids);
drop table _sample_ids;

-- the sample tool documents on ${TOOLS.account}: only ids that start with dsmpl / smpl- / qc-smpl, nothing the member made.
-- Documents leave their shard and get a tombstone in toolIndex (so a phone that still holds them deletes them instead of
-- uploading them again); sample projects become deleted projects; sample inspections leave the list.
do $$
declare civ uuid := (select id from auth.users where email = '${TOOLS.account}');
begin
  if civ is null then return; end if;
  insert into public.member_state (account_id, key, value, updated_at)
  values (civ, 'toolIndex', jsonb_build_object('v', 1, 'tombs', '[]'::jsonb), now())
  on conflict (account_id, key) do nothing;
  update public.member_state set updated_at = now(), value = jsonb_set(coalesce(value, '{}'::jsonb), '{tombs}',
    coalesce((select jsonb_agg(t) from jsonb_array_elements(coalesce(value -> 'tombs', '[]'::jsonb)) t where t ->> 'id' not like 'dsmpl%'), '[]'::jsonb)
    || coalesce((select jsonb_agg(jsonb_build_object('id', d ->> 'id', 'kind', d ->> 'kind', 'deleted', true, 'at', (extract(epoch from now()) * 1000)::bigint))
       from public.member_state s, jsonb_array_elements(coalesce(s.value -> 'docs', '[]'::jsonb)) d
       where s.account_id = civ and s.key like 'toolShelf%' and d ->> 'id' like 'dsmpl%'), '[]'::jsonb))
  where account_id = civ and key = 'toolIndex';
  update public.member_state set updated_at = now(), value = jsonb_set(value, '{docs}',
    coalesce((select jsonb_agg(d) from jsonb_array_elements(value -> 'docs') d where d ->> 'id' not like 'dsmpl%'), '[]'::jsonb))
  where account_id = civ and key like 'toolShelf%' and jsonb_typeof(value -> 'docs') = 'array';
  update public.member_state set updated_at = now(), value = coalesce((select jsonb_agg(case when p ->> 'id' like 'smpl-%'
      then p || jsonb_build_object('deleted', true, 'at', (extract(epoch from now()) * 1000)::bigint) else p end) from jsonb_array_elements(value) p), '[]'::jsonb)
  where account_id = civ and key = 'siteProjects' and jsonb_typeof(value) = 'array';
  update public.member_state set updated_at = now(), value = coalesce((select jsonb_agg(x) from jsonb_array_elements(value) x where x ->> 'id' not like 'qc-smpl%'), '[]'::jsonb)
  where account_id = civ and key = 'inspections' and jsonb_typeof(value) = 'array';
end $$;
`;

if (process.argv.includes("--remove")) {
  process.stdout.write(`begin;\n${REMOVE}\ncommit;\n`);
  process.exit(0);
}

// ------------------------------------------------------------------ helpers
let seed = 20261216;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (list) => list[Math.floor(rnd() * list.length)];
const weighted = (pairs) => {
  const total = pairs.reduce((a, [, w]) => a + w, 0);
  let r = rnd() * total;
  for (const [v, w] of pairs) {
    r -= w;
    if (r <= 0) return v;
  }
  return pairs[pairs.length - 1][0];
};
const between = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const uuid = () => {
  const h = [...Array(32)].map(() => Math.floor(rnd() * 16).toString(16));
  h[12] = "4";
  h[16] = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  const s = h.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
};
const q = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;
const ago = (days, hours = 0) => q(new Date(NOW - days * DAY - hours * 3600000).toISOString());
const round250 = (n) => Math.round(n / 250) * 250;


// a NET salary from the app's own percentiles: u ∈ [0,1] is interpolated through p10 … p90 (and a little beyond)
function netSalary(disc, band, gov, track, u = rnd()) {
  const p = MARKET[[disc, band, gov, track].join("|")] || MARKET[[disc, band, "cairo", "site"].join("|")];
  const x = Math.min(0.999, Math.max(0, u)) * 4.4 - 0.2;   // −0.2 … 4.2 over the 5 points
  const i = Math.max(0, Math.min(3, Math.floor(x)));
  const f = x - i;
  return round250(p[i] + (p[i + 1] - p[i]) * f);
}

// ------------------------------------------------------------------ taxonomy used by the sample
const BANDS = [
  ["0-2", 0, 2, ["fresh", "junior"]],
  ["3-5", 3, 5, ["mid"]],
  ["5-8", 5, 8, ["senior"]],
  ["8-12", 8, 12, ["lead", "section"]],
  ["12+", 12, 22, ["tom", "pm"]],
];
const GOVS = {
  cairo: ["newcairo", "nasr", "nac", "madinaty", "shorouk", "rehab"],
  giza: ["oct", "zayed", "mohandessin", "dokki", "hadayekoct"],
  alexandria: ["smouha", "sharq", "montaza"],
  dakahlia: ["mansoura", "newmansoura"],
  matrouh: ["alamein", "hekma"],
};
const TRACKS = {
  civil: [["site", 34], ["tech", 24], ["design", 10], ["supervision", 10], ["planning", 8], ["qa", 5], ["contracts", 5], ["bim", 4]],
  architecture: [["tech", 30], ["design", 28], ["site", 16], ["bim", 16], ["supervision", 10]],
  mechanical: [["site", 40], ["tech", 25], ["design", 20], ["supervision", 15]],
  electrical: [["site", 40], ["tech", 25], ["design", 20], ["supervision", 15]],
  survey: [["site", 60], ["gis", 25], ["tech", 15]],
};
const TITLES = {
  civil: { site: "مهندس موقع", tech: "مهندس مكتب فني", design: "مهندس تصميم إنشائي", supervision: "مهندس إشراف", planning: "مهندس تخطيط",
    qa: "مهندس جودة QA/QC", contracts: "مهندس حصر وعقود", bim: "BIM Modeler إنشائي", pm: "مدير مشروع" },
  architecture: { tech: "مهندس معماري — مكتب فني", design: "مهندس معماري — تصميم", site: "مهندس تشطيبات", bim: "BIM Architect",
    supervision: "مهندس إشراف معماري", pm: "مدير مشروع" },
  mechanical: { site: "مهندس ميكانيكا موقع", tech: "مهندس ميكانيكا مكتب فني", design: "مهندس تصميم HVAC", supervision: "مهندس إشراف ميكانيكا", pm: "مدير مشروع MEP" },
  electrical: { site: "مهندس كهرباء موقع", tech: "مهندس كهرباء مكتب فني", design: "مهندس تصميم كهرباء", supervision: "مهندس إشراف كهرباء", pm: "مدير مشروع MEP" },
  survey: { site: "مهندس مساحة", gis: "مهندس GIS", tech: "مهندس مساحة مكتب فني", pm: "مدير مساحة" },
};
// companies from the app's dataset (id, category) — weighted so a few gather 5+ reports and show in the breakdowns
const COS = {
  civil: [["hassanallam", 6], ["orascom", 6], ["arabcontractors", 5], ["redcon", 4], ["rme", 3], ["ecg", 3], ["sabbour", 2], ["tmg", 2], ["concord", 2], ["samcrete", 1]],
  architecture: [["ecg", 5], ["sabbour", 4], ["ace", 3], ["sodic", 3], ["tmg", 3], ["hassanallam", 2], ["orascom", 2]],
  mechanical: [["hassanallam", 4], ["orascom", 4], ["arabcontractors", 3], ["ecg", 2], ["rme", 2]],
  electrical: [["hassanallam", 4], ["orascom", 4], ["arabcontractors", 3], ["ecg", 2], ["redcon", 2]],
  survey: [["arabcontractors", 4], ["hassanallam", 3], ["orascom", 3], ["rme", 2]],
};
const CO_CAT = { hassanallam: "contracting", orascom: "contracting", arabcontractors: "contracting", redcon: "contracting", rme: "contracting",
  concord: "contracting", samcrete: "contracting", ecg: "consulting", ace: "consulting", sabbour: "consulting", tmg: "developer", sodic: "developer" };
const EXTRAS = ["بدل موقع 2,000", "تأمين طبي", "بدل انتقال 1,500 · تأمين طبي", "سكن في الموقع", "بدل سكن 3,000 · تأمين طبي", "مواصلات الشركة", null, null, null];

const MALE = ["أحمد", "محمد", "محمود", "مصطفى", "عمر", "يوسف", "كريم", "عبد الرحمن", "خالد", "إسلام", "أيمن", "طارق", "حسام", "شريف", "عمرو", "مينا",
  "بيتر", "مروان", "زياد", "إبراهيم", "هشام", "وليد", "تامر", "رامي", "حازم", "سامح", "أشرف", "ماجد", "هاني", "فادي"];
const FEMALE = ["سارة", "منى", "ياسمين", "نورهان", "مريم", "دينا", "هبة", "آية", "رنا", "سلمى", "نهى", "إسراء", "مي", "شيماء", "ريهام", "ندى"];
const LAST = ["سمير", "عبد الله", "حسن", "فؤاد", "الشافعي", "رمضان", "عادل", "النجار", "جمال", "صبري", "الشريف", "منصور", "فتحي", "عزت", "رشاد",
  "البنا", "ناصر", "زكي", "سليمان", "عوض", "مجدي", "حمدي", "صلاح", "كامل", "يسري"];

// ------------------------------------------------------------------ the people
const people = [];
let serial = 0;
const add = (p) => {
  serial += 1;
  const female = p.gender === "female";
  const name = `${female ? pick(FEMALE) : pick(MALE)} ${pick(LAST)}`;
  people.push({ id: uuid(), n: serial, email: `${PREFIX}${String(serial).padStart(2, "0")}@${DOMAIN}`, name, ...p });
};
// engineers: per discipline, a fixed spread over the experience bands (so most explorer cells reach the 5-report floor)
const ENGINEERS = { civil: [8, 10, 8, 5, 3], architecture: [5, 6, 4, 2, 1], mechanical: [3, 4, 3, 1, 1], electrical: [3, 4, 3, 1, 1], survey: [3, 3, 2, 1, 0] };
for (const [disc, counts] of Object.entries(ENGINEERS)) {
  counts.forEach((count, b) => {
    const [band, lo, hi, poss] = BANDS[b];
    for (let i = 0; i < count; i++) {
      const gov = weighted([["cairo", 46], ["giza", 26], ["alexandria", 12], ["dakahlia", 7], ["matrouh", 9]]);
      let track = weighted(TRACKS[disc]);
      if (band === "12+" && rnd() < 0.5) track = "pm";
      const years = between(lo, hi);
      const female = disc === "architecture" ? rnd() < 0.5 : rnd() < 0.18;
      add({ role: "engineer", disc, band, years, track, pos: track === "pm" ? "pm" : pick(poss), gov, city: pick(GOVS[gov]),
        gender: female ? "female" : "male", age: 22 + years + between(0, 2), grad: new Date().getFullYear() - years });
    }
  });
}
const engineers = people.slice();
// site supervisors (no money), HR and employers (aggregates only — they post the jobs)
for (let i = 0; i < 3; i++) add({ role: "supervisor", disc: "civil", gov: pick(["cairo", "giza"]), city: null, gender: "male", age: between(36, 52) });
const EMPLOYERS = [
  ["hr", "female", "النيل للإنشاءات المتكاملة", "cairo"],
  ["hr", "female", "دلتا للاستشارات الهندسية", "giza"],
  ["hr", "male", "الساحل للتطوير العمراني", "alexandria"],
  ["hr", "female", "المحور للمقاولات", "cairo"],
  ["owner", "male", "مكتب الهندسي الحديث للاستشارات", "cairo"],
  ["owner", "male", "الأفق للمقاولات المتخصصة (MEP)", "giza"],
];
for (const [role, gender, companyName, gov] of EMPLOYERS) add({ role, gender, companyName, gov, city: null, age: between(30, 52) });

// ------------------------------------------------------------------ SQL builder
const out = [];
const sql = (s) => out.push(s);
const as = (p) => sql(`select set_config('request.jwt.claims', ${q(JSON.stringify({ sub: p.id, role: "authenticated" }))}, true);`);
const asNobody = () => sql(`select set_config('request.jwt.claims', '', true);`);

sql("begin;");
sql(REMOVE);
// quiet: nothing here may reach a real member (pushes, job-match / salary-cell notices, realtime feed pings)
const QUIET = [["public.jobs", "jobs_notify"], ["public.salary_shares", "salary_cell_notify"], ["public.comments", "comments_notify"],
  ["public.posts", "posts_feed_new"], ["public.comments", "comments_feed_new"], ["public.reports", "reports_staff_ping"]];
for (const [t, g] of QUIET) sql(`alter table ${t} disable trigger ${g};`);

// accounts: the sign-up trigger makes each profile from the metadata, as for a real sign-up; no password → no sign-in
for (const p of people) {
  const meta = { name: p.name, role: p.role, disc: p.disc, track: p.track, pos: p.pos, gov: p.gov, city: p.city, gender: p.gender,
    age: p.age != null ? String(p.age) : undefined, gradYear: p.grad ? String(p.grad) : undefined, companyName: p.companyName, identity: "anon", sample: true };
  const created = ago(between(40, 260));
  sql(`insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
values ('00000000-0000-0000-0000-000000000000', ${q(p.id)}, 'authenticated', 'authenticated', ${q(p.email)}, '', ${created},
  '{"provider":"email","providers":["email"],"sample":true}'::jsonb, ${j(meta)}, ${created}, ${created}, '', '', '', '');`);
}
// a few verified engineers (the badge) and their sign-up dates — written as the owner, the way staff decisions land
const verified = engineers.filter(() => rnd() < 0.3).map((p) => q(p.id));
sql(`update public.profiles set verified = true, verify_kind = 'syndicate' where id in (${verified.join(",")});`);

// ---- salary shares: one current share each (the last 3–80 days: unlocks give-to-get) and, for half, an older one (a year+ ago)
const shares = [];
for (const p of engineers) {
  const co = weighted(COS[p.disc]);
  const u = rnd();
  const salary = netSalary(p.disc, p.band, p.gov, p.track, u);
  const title = TITLES[p.disc][p.track] || TITLES[p.disc].site;
  shares.push({ p, salary, co, title, years: p.years, days: between(3, 80) });
  if (rnd() < 0.5 && p.years >= 2) {
    const prevBand = BANDS.find(([, lo, hi]) => p.years - 1 >= lo && p.years - 1 <= hi)[0];
    shares.push({ p, salary: netSalary(p.disc, prevBand, p.gov, p.track, u), co: rnd() < 0.7 ? co : weighted(COS[p.disc]), title, years: p.years - 1, days: between(380, 620) });
  }
  p.co = co;
  p.salary = salary;
}
for (const s of shares.sort((a, b) => b.days - a.days)) {
  as(s.p);
  const extras = pick(EXTRAS);
  sql(`insert into public.salary_shares (disc, track, pos, gov, years, salary, company, employer, title, extras, author_mode, created_at)
values (${q(s.p.disc)}, ${q(s.p.track)}, ${q(s.p.pos)}, ${q(s.p.gov)}, ${s.years}, ${s.salary}, ${q(s.co)}, ${q(CO_CAT[s.co])}, ${q(s.title)}, ${q(extras)}, 'anon', ${ago(s.days, between(0, 20))});`);
}

// ---- raise reports: annual raises over the last 10 months (inflation was 12–17 %), plus promotions and job switches
for (const p of engineers) {
  as(p);
  const kind = weighted([["annual", 70], ["promotion", 15], ["switch", 15]]);
  const pct = kind === "annual" ? between(8, 30) + (rnd() < 0.5 ? 0.5 : 0) : kind === "promotion" ? between(20, 45) : between(25, 70);
  const monthsAgo = between(0, 10);
  const d = new Date(NOW);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - monthsAgo);
  const month = d.toISOString().slice(0, 10);
  sql(`insert into public.raise_reports (disc, track, pos, pct, kind, month, created_at) values (${q(p.disc)}, ${q(p.track)}, ${q(p.pos)}, ${pct}, ${q(kind)}, ${q(month)}, ${ago(monthsAgo * 30 + between(0, 20))});`);
}

// ---- company reviews + factor ratings (rate_company runs as the reviewer, like the app)
const PROS = {
  contracting: ["تتعلم بسرعة في مشاريع كبيرة", "المرتب بيوصل في ميعاده", "بدل الموقع محترم", "فريق شغل قوي ومديرين فاهمين"],
  consulting: ["بيئة تعليمية ممتازة", "مواعيد ثابتة نسبيًا", "مراجعات فنية على مستوى عالي", "مشاريع متنوعة"],
  developer: ["استقرار وتأمين طبي كويس", "مشاريع كبيرة ومنظمة", "مواعيد محترمة"],
};
const CONS = {
  contracting: ["ساعات طويلة في الموقع", "الزيادة السنوية أقل من التضخم", "الأوفرتايم مش دايمًا بيتحسب", "التنقل بين المواقع متعب"],
  consulting: ["المرتبات أقل من المقاولات في نفس الخبرة", "الترقيات بطيئة", "ضغط تسليمات في آخر الشهر"],
  developer: ["البيروقراطية في الموافقات", "الزيادات بطيئة", "التعلّم الفني أقل من المقاولات"],
};
const reviewers = engineers.filter(() => rnd() < 0.65);
for (const p of reviewers) {
  as(p);
  const cat = CO_CAT[p.co];
  const base = between(2, 5);
  const f = () => Math.max(1, Math.min(5, base + between(-1, 1)));
  const scores = { pay: f(), raises: Math.max(1, f() - 1), ontime: f(), overtime: Math.max(1, f() - 1), site: f() };
  const id = uuid();
  const text = `${pick(PROS[cat])}. ${pick(CONS[cat])}.`;
  sql(`insert into public.company_reviews (id, company_id, rating, text, data, author_mode, created_at) values (${q(id)}, ${q(p.co)}, ${base}, ${q(text)}, ${j({ pros: pick(PROS[cat]), cons: pick(CONS[cat]), title: TITLES[p.disc][p.track] || "مهندس" })}, 'anon', ${ago(between(2, 120))});`);
  sql(`select public.rate_company(${q(id)}, ${j(scores)});`);
}

// ---- jobs from the HR and employer accounts (fictional companies; contact on example.com)
const employers = people.filter((p) => p.role === "hr" || p.role === "owner");
const JOBS = [
  ["مهندس موقع مدني — أبراج سكنية", "civil", "site", "mid", [3, 6], "cairo", "newcairo", "site", ["خبرة تنفيذ هيكل خرساني", "إدارة مقاولي الباطن", "رخصة قيادة"], ["AutoCAD", "MS Project"]],
  ["مهندس مكتب فني — حصر ومستخلصات", "civil", "tech", "mid", [3, 5], "cairo", "nac", "site", ["حصر كميات من اللوحات التنفيذية", "إعداد المستخلصات الشهرية"], ["Excel", "AutoCAD", "Primavera"]],
  ["مهندس تصميم إنشائي", "civil", "design", "senior", [5, 8], "giza", "dokki", "office", ["تصميم بالكود المصري و ACI", "مراجعة لوحات التسليح"], ["ETABS", "SAFE", "Revit"]],
  ["مهندس تخطيط ومراقبة", "civil", "planning", "senior", [5, 9], "matrouh", "alamein", "site", ["إعداد البرامج الزمنية وتحديثها", "تقارير تقدّم أسبوعية"], ["Primavera P6", "Power BI"]],
  ["BIM Coordinator — معماري", "architecture", "bim", "senior", [5, 8], "cairo", "newcairo", "hybrid", ["تنسيق نماذج التخصصات", "Clash detection وتقارير التنسيق"], ["Revit", "Navisworks", "Dynamo"]],
  ["مهندس معماري — لوحات تنفيذية (Shop Drawings)", "architecture", "tech", "mid", [2, 5], "giza", "zayed", "office", ["إعداد لوحات تنفيذية للتشطيبات", "متابعة الاعتمادات مع الاستشاري"], ["AutoCAD", "Revit"]],
  ["مهندس تشطيبات", "architecture", "site", "junior", [1, 3], "alexandria", "smouha", "site", ["متابعة أعمال التشطيبات الداخلية", "استلام البنود من المقاولين"], ["AutoCAD"]],
  ["مهندس ميكانيكا موقع — HVAC", "mechanical", "site", "mid", [3, 6], "cairo", "nac", "site", ["تنفيذ أعمال التكييف والدكت", "اختبارات التشغيل"], ["AutoCAD", "HAP"]],
  ["مهندس تصميم صحي وحريق", "mechanical", "design", "mid", [3, 6], "giza", "oct", "office", ["تصميم شبكات صحي وحريق بالكود المصري و NFPA"], ["Revit MEP", "AutoCAD"]],
  ["مهندس كهرباء موقع", "electrical", "site", "junior", [1, 3], "cairo", "madinaty", "site", ["تنفيذ لوحات توزيع وكابلات", "قراءة لوحات تنفيذية"], ["AutoCAD", "DIALux"]],
  ["مهندس تصميم كهرباء — جهد منخفض", "electrical", "design", "senior", [5, 8], "cairo", "nasr", "hybrid", ["حسابات الأحمال والكابلات", "تصميم أنظمة التيار الخفيف"], ["ETAP", "DIALux", "Revit MEP"]],
  ["مهندس مساحة — طرق", "survey", "site", "mid", [3, 6], "matrouh", "hekma", "site", ["أعمال الرفع والتوقيع بالـ Total Station و GPS"], ["Civil 3D", "AutoCAD"]],
  ["مهندس جودة QA/QC مدني", "civil", "qa", "mid", [3, 6], "dakahlia", "newmansoura", "site", ["إعداد ITP و Checklists", "استلام الأعمال مع الاستشاري"], ["Excel"]],
  ["مهندس حديث التخرج — برنامج تدريب", "civil", "site", "fresh", [0, 1], "cairo", "shorouk", "site", ["تقدير جيد على الأقل", "استعداد للعمل في المواقع"], ["AutoCAD"]],
  ["مدير مشروع — إسكان متوسط", "civil", "pm", "pm", [12, 20], "giza", "hadayekoct", "site", ["إدارة مشروع سكني كامل", "خبرة تعاقدات FIDIC"], ["Primavera", "MS Project"]],
  ["مهندس إشراف كهرباء — استشاري", "electrical", "supervision", "mid", [3, 6], "alexandria", "sharq", "site", ["مراجعة الاعتمادات والاستلامات الكهربائية"], ["AutoCAD"]],
];
JOBS.forEach(([title, disc, sub, pos, years, gov, city, mode, reqs, skills], i) => {
  const e = employers[i % employers.length];
  as(e);
  const descr = `${e.companyName} تطلب ${title} للعمل في ${mode === "office" ? "المكتب الرئيسي" : mode === "hybrid" ? "نظام مختلط (مكتب وموقع)" : "الموقع"}. ` +
    `الراتب يُحدد حسب الخبرة، مع تأمين طبي واجتماعي. يُرجى إرسال السيرة الذاتية وذكر رقم الإعلان.`;
  sql(`insert into public.jobs (title, co, co_name, gov, city, disc, sub, pos, years, mode, type, descr, reqs, skills, contact, author_mode, created_at, view_count)
values (${q(title)}, null, ${q(e.companyName)}, ${q(gov)}, ${q(city)}, ${q(disc)}, ${q(sub)}, ${q(pos)}, '[${years[0]},${years[1]}]', ${q(mode)}, 'full', ${q(descr)},
  array[${reqs.map(q).join(",")}]::text[], array[${skills.map(q).join(",")}]::text[], ${j({ name: "إدارة التوظيف", email: `careers${(i % 6) + 1}@example.com`, phone: null })}, 'public', ${ago(between(0, 25), between(1, 20))}, ${between(12, 340)});`);
});

// ---- the community: posts in the general room (the other rooms are closed on the live project), replies, reactions, polls
const byDisc = (d) => engineers.filter((p) => p.disc === d);
const other = (not) => {
  let p;
  do p = pick(engineers);
  while (not.includes(p));
  return p;
};
// one member's reaction: agree XOR disagree (the table's check), at least one switch on
const reaction = (disagreeRate) => {
  const dis = rnd() < disagreeRate;
  const ag = !dis && rnd() < 0.65;
  const use = rnd() < 0.6 || (!ag && !dis);
  return [ag, dis, use];
};
const POSTS = [
  { who: () => pick(byDisc("civil").filter((p) => p.band === "3-5")), type: "question",
    body: "عرض عليّ مكتب فني في مشروع بالعاصمة الإدارية بـ 17,000 صافي عند 4 سنين خبرة، وأنا حاليًا موقع بـ 14,500. الفرق يستاهل ولا الموقع أحسن للخبرة؟",
    replies: [["text", "المكتب الفني هيفتح لك باب التخطيط والعقود بعدين. 17 عند 4 سنين رقم كويس — فاوض على بدل الانتقال لأن العاصمة بعيدة."],
      ["number", "ده رقمي الحالي تقريبًا في مكتب فني.", { title: "مهندس مكتب فني", years: 4, salary: 16500, company: "حسن علام للإنشاءات" }],
      ["exp", "عملت النقلة دي من سنتين ومندمتش. أهم حاجة تتعلم الحصر والمستخلصات صح.", { outcome: "قبلت", note: "نقلت من موقع لمكتب فني" }]], best: 0 },
  { who: () => pick(byDisc("civil").filter((p) => p.band === "5-8")), type: "reveal",
    reveal: { title: "مهندس تخطيط", years: 6, salary: 26500, company: "شركة مقاولات كبرى", employer: "مقاولات عامة", extras: "بدل انتقال 1,500 · تأمين طبي" },
    body: "بنشر رقمي عشان اللي بعدي يعرف يفاوض. Primavera و PMP فرقوا معايا في آخر زيادة.",
    replies: [["text", "شكرًا على الشفافية. الزيادة اللي فاتت كانت كام في المية؟"], ["text", "20% سنوي + 15% مع الترقية."]] },
  { who: () => pick(byDisc("mechanical")), type: "poll",
    poll: { q: "أهم ميزة بعد الأساسي عند مقارنة عرضين؟", options: ["تأمين طبي عائلي", "بدل موقع أو سكن", "زيادة سنوية بنسبة ثابتة", "مواصلات"] },
    body: "بقارن بين عرضين متقاربين في الأساسي. إيه اللي يفرق معاكم؟", votes: [6, 5, 11, 2],
    replies: [["text", "الزيادة الثابتة. أي حاجة تانية بتتغير بتغيّر المشروع."]] },
  { who: () => pick(byDisc("architecture").filter((p) => p.band === "0-2")), type: "vote",
    body: "عرض أول شغل: مهندسة معمارية Junior في مكتب استشاري بالجيزة، 9,500 صافي، 6 أيام في الأسبوع. أقبل ولا أستنى؟",
    ends: 3, votes: [14, 9],
    replies: [["text", "اقبلي لو المكتب بيشتغل على مشاريع تنفيذية حقيقية — أول سنة قيمتها في اللي بتتعلميه."], ["text", "6 أيام كتير بالرقم ده. اسألي عن مراجعة بعد 6 شهور مكتوبة."]] },
  { who: () => pick(byDisc("electrical")), type: "question",
    body: "حد اشتغل بـ ETAP في حسابات قصر الدائرة لمحطة محولات؟ محتاج أعرف السوق بيطلب إيه بالظبط في مهندس التصميم بعد 5 سنين.",
    replies: [["text", "ETAP + DIALux + معرفة كويسة بالكود المصري للتركيبات. ولو عندك Revit MEP يبقى أحسن جدًا."], ["text", "اعمل portfolio صغير فيه حساب short circuit و coordination — بيفرق في الإنترفيو."]] },
  { who: () => pick(byDisc("civil").filter((p) => p.band === "0-2")), type: "question",
    body: "حديث تخرج مدني، تقدير جيد جدًا. أبدأ بموقع ولا مكتب تصميم؟ والمرتب المعقول للبداية كام صافي في القاهرة؟",
    replies: [["text", "الموقع أول سنتين بيبني أساس محدش يقدر ياخده منك. البداية المعقولة 7,000–9,000 صافي في القاهرة."],
      ["number", "ده أول مرتب ليا من سنة.", { title: "مهندس موقع", years: 1, salary: 8500, company: "المقاولون العرب" }]], best: 0 },
  { who: () => pick(byDisc("survey")), type: "reveal",
    reveal: { title: "مهندس مساحة", years: 4, salary: 15500, company: "مشروع طرق بالساحل الشمالي", employer: "مقاولات عامة", extras: "سكن في الموقع" },
    body: "مساحة في الساحل: الرقم ده مع السكن. الإجازات 10 أيام كل 20 يوم.",
    replies: [["text", "رقم كويس مع السكن. البدل لو نقدي بيفرق في التأمينات."]] },
  { who: () => pick(byDisc("civil").filter((p) => p.band === "8-12")), type: "question",
    body: "نصيحة للي داخل مكتب فني: اتعلّم تقرأ العقد قبل اللوحة. نص مشاكل المستخلصات سببها بند مش مفهوم في الـ BOQ. إيه أكتر غلطة شفتوها في المستخلصات؟",
    replies: [["text", "حساب نسبة استرداد الدفعة المقدمة غلط، والمقاول بيكتشفها بعد 4 مستخلصات."], ["text", "خصم الفتحات في المباني من غير ما تتفق على القاعدة مع الاستشاري."],
      ["text", "تكرار نفس الكمية في مستخلصين بسبب إن الحصر مش مربوط بالـ WBS."]], best: 2 },
  { who: () => pick(byDisc("architecture").filter((p) => p.track === "bim" || p.track === "design")), type: "poll",
    poll: { q: "بتستخدم إيه في التنسيق بين التخصصات؟", options: ["Navisworks", "Revit فقط", "BIM 360 / ACC", "AutoCAD overlays"] },
    body: "فضول: الشركات في مصر وصلت لفين في الـ BIM فعليًا؟", votes: [9, 6, 5, 7] },
  { who: () => pick(byDisc("mechanical")), type: "vote",
    body: "عرض سفر للسعودية: ميكانيكا موقع، 9 سنين، 14,000 ريال شامل السكن. مقارنة بـ 42,000 صافي هنا. أسافر؟",
    ends: 5, votes: [12, 7],
    replies: [["text", "احسب تكلفة السكن والمدارس لو العيلة معاك — الرقم الشامل بيفرق كتير."]] },
  { who: () => pick(engineers.filter((p) => p.band === "5-8")), type: "question",
    body: "الزيادة السنوية عندنا 12% والتضخم حوالين 12–14%. يعني فعليًا مفيش زيادة. أتفاوض إزاي من غير ما أخسر المكان؟",
    replies: [["text", "هات أرقام السوق من الاستكشاف هنا واطلب مراجعة على أساس الدور مش السنة."], ["text", "اربط الطلب بإنجاز محدد: مشروع سلّمته أو توفير حققته."],
      ["exp", "طلبت 20% وأخدت 17% + بدل انتقال.", { outcome: "اتفاوضت", note: "زيادة سنوية" }]] },
  { who: () => pick(byDisc("civil").filter((p) => p.track === "qa" || p.track === "site")), type: "question",
    body: "حد عنده Checklist استلام حديد تسليح للأسقف مختصر؟ الاستشاري بيرفض الـ ITP بتاعنا كل مرة.",
    replies: [["text", "استخدم قائمة الفحص في أدوات الجودة هنا وعدّلها — بتطلع PDF بتوقيع الطرفين."]] },
];
const posts = [];
POSTS.forEach((d, i) => {
  const author = d.who();
  const id = uuid();
  const days = Math.max(0, 13 - i) + rnd();
  const data = {};
  if (d.reveal) data.reveal = d.reveal;
  if (d.poll) data.poll = d.poll;
  if (d.type === "vote") data.vote = { ends: `ينتهي بعد ${d.ends || 3} أيام` };   // the composer stores this as text
  as(author);
  sql(`insert into public.posts (id, room, type, body, data, author_mode, dm, created_at) values (${q(id)}, 'general', ${q(d.type)}, ${q(d.body)}, ${j(data)}, ${rnd() < 0.85 ? "'anon'" : "'public'"}, ${rnd() < 0.7}, ${q(new Date(NOW - days * DAY).toISOString())});`);
  const used = [author];
  const commentIds = [];
  (d.replies || []).forEach(([type, text, cdata], k) => {
    const who = other(used);
    used.push(who);
    const cid = uuid();
    commentIds.push(cid);
    as(who);
    sql(`insert into public.comments (id, post_id, type, text, data, author_mode, created_at) values (${q(cid)}, ${q(id)}, ${q(type)}, ${q(text)}, ${j(cdata || {})}, 'anon', ${q(new Date(NOW - days * DAY + (k + 1) * 3600000 * (1 + rnd())).toISOString())});`);
  });
  // the author answers the first reply (a thread one level deep)
  if (commentIds.length && rnd() < 0.6) {
    as(author);
    sql(`insert into public.comments (post_id, parent_id, type, text, author_mode, created_at) values (${q(id)}, ${q(commentIds[0])}, 'text', ${q("شكرًا، كلامك منطقي. هعمل كده.")}, 'anon', ${q(new Date(NOW - days * DAY + 6 * 3600000).toISOString())});`);
  }
  if (d.best != null && commentIds[d.best]) sql(`update public.posts set best_comment = ${q(commentIds[d.best])} where id = ${q(id)};`);
  // reactions on the post and on its replies, from other members
  const fans = between(4, 18);
  for (let k = 0; k < fans; k++) {
    const who = other([author]);
    as(who);
    const [ag, dis, use] = reaction(0.06);
    sql(`insert into public.reactions (account_id, kind, item_id, agree, disagree, useful) values (${q(who.id)}, 'posts', ${q(id)}, ${ag}, ${dis}, ${use}) on conflict do nothing;`);
  }
  for (const cid of commentIds) {
    for (let k = 0; k < between(0, 6); k++) {
      const who = other([]);
      as(who);
      const [ag, dis, use] = reaction(0);
      sql(`insert into public.reactions (account_id, kind, item_id, agree, disagree, useful) values (${q(who.id)}, 'comments', ${q(cid)}, ${ag}, ${dis}, ${use}) on conflict do nothing;`);
    }
  }
  // ballots on polls (option index) and on «take it or not» votes (0 = yes, 1 = no)
  if (d.votes) {
    const voters = engineers.filter((p) => p !== author).sort(() => rnd() - 0.5);
    let v = 0;
    d.votes.forEach((count, choice) => {
      for (let k = 0; k < count && v < voters.length; k++, v++) {
        as(voters[v]);
        sql(`insert into public.ballots (account_id, post_id, choice, author_mode) values (${q(voters[v].id)}, ${q(id)}, ${choice}, 'anon') on conflict do nothing;`);
      }
    });
  }
  posts.push({ id, author, d });
});
// one post edited by its author (shows «معدّل»), through the same function the app calls
{
  const p = posts[10];
  as(p.author);
  sql(`select public.edit_my_post(${q(p.id)}, ${q(p.d.body + " (تعديل: النسبة كانت 12% بالظبط والتضخم السنوي حسب آخر رقم للجهاز المركزي.)")});`);
}

// ---- support: two tickets, one answered by the team, one waiting (the console's queue has something to show)
{
  const a = engineers[3];
  const b = engineers[20];
  as(a);
  sql(`with t as (select public.open_ticket('verification', 'توثيق الحساب متأخر', 'رفعت كارنيه النقابة من 3 أيام والطلب لسه قيد المراجعة. هل ناقص مستند؟') as id)
select 1 from t;`);
  asNobody();
  sql(`insert into public.ticket_messages (ticket_id, from_staff, body, created_at)
select t.id, true, 'أهلًا بك، الطلب وصل وكان ينقصه وضوح صورة الكارنيه من الخلف. ارفع صورة أوضح من شاشة التوثيق وسنراجعه خلال 24 ساعة. — فريق EngSpace', now() - interval '20 hours'
from public.support_tickets t where t.account_id = ${q(a.id)};`);
  sql(`update public.support_tickets set status = 'answered' where account_id = ${q(a.id)};`);
  as(b);
  sql(`select public.open_ticket('technical', 'الحاسبة لا تحفظ المستند', 'في أداة حصر الكميات، بعد ما أضيف 20 بند وأقفل التطبيق بلاقي آخر بندين مش محفوظين.');`);
}

// ---- moderation: one report on a reply, so the moderators' queue shows how a case looks
{
  const target = posts[7];
  as(other([target.author]));
  sql(`select public.file_report('post', ${q(target.id)}, 'spam', 'بيانات تجريبية: بلاغ لعرض شكل قائمة الإشراف.');`);
}

asNobody();

// ---- the tool documents on test.civil: the removal above left tombstones for the sample ids; take those back out, then file
// each document in its shard, the projects in siteProjects (replacing the deleted copies) and the inspections at the top
{
  sql(`do $$
declare civ uuid := (select id from auth.users where email = '${TOOLS.account}');
begin
  if civ is null then raise notice 'no ${TOOLS.account}: tool samples skipped'; return; end if;
  update public.member_state set value = jsonb_set(value, '{tombs}',
    coalesce((select jsonb_agg(t) from jsonb_array_elements(coalesce(value -> 'tombs', '[]'::jsonb)) t where t ->> 'id' not like 'dsmpl%'), '[]'::jsonb)), updated_at = now()
  where account_id = civ and key = 'toolIndex';`);
  for (const [shard, docs] of Object.entries(TOOLS.shards)) {
    sql(`  insert into public.member_state (account_id, key, value, updated_at) values (civ, ${q(shard)}, jsonb_build_object('v', 1, 'docs', ${j(docs)}), now())
  on conflict (account_id, key) do update set updated_at = now(),
    value = jsonb_set(coalesce(public.member_state.value, '{}'::jsonb), '{docs}', coalesce(public.member_state.value -> 'docs', '[]'::jsonb) || ${j(docs)});`);
  }
  sql(`  insert into public.member_state (account_id, key, value, updated_at) values (civ, 'siteProjects', ${j(TOOLS.projects)}, now())
  on conflict (account_id, key) do update set updated_at = now(), value =
    coalesce((select jsonb_agg(p) from jsonb_array_elements(case when jsonb_typeof(public.member_state.value) = 'array' then public.member_state.value else '[]'::jsonb end) p
      where p ->> 'id' not like 'smpl-%'), '[]'::jsonb) || ${j(TOOLS.projects)};
  insert into public.member_state (account_id, key, value, updated_at) values (civ, 'inspections', ${j(TOOLS.inspections)}, now())
  on conflict (account_id, key) do update set updated_at = now(), value = ${j(TOOLS.inspections)} ||
    coalesce((select jsonb_agg(x) from jsonb_array_elements(case when jsonb_typeof(public.member_state.value) = 'array' then public.member_state.value else '[]'::jsonb end) x
      where x ->> 'id' not like 'qc-smpl%'), '[]'::jsonb);
end $$;`);
}

for (const [t, g] of QUIET) sql(`alter table ${t} enable trigger ${g};`);
sql("commit;");

// summary on stderr (the SQL goes to stdout)
const cnt = { toolDocs: TOOLS.ids.length, accounts: people.length, engineers: engineers.length, shares: shares.length, reviews: reviewers.length, jobs: JOBS.length, posts: POSTS.length };
process.stderr.write(`sample data: ${JSON.stringify(cnt)}\n`);
process.stdout.write(out.join("\n") + "\n");

