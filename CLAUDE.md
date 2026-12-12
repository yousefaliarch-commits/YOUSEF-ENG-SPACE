# EngSpace — project memory

Anonymous career and salary network for Egyptian engineers. **Arabic-first, RTL**, English interface available; money in
**EGP**. Owner: Yousef (architect / BIM coordinator) — works on a Windows PC; GitHub `yousefaliarch-commits/YOUSEF-ENG-SPACE`.

## Roadmap and status
- Phase 1 ✅ single-file prototype → Vite + React 18 + TypeScript (docs/MIGRATION.md).
- Phase 2 ✅ Supabase (Frankfurt, eu-central-1, project cyziykbqldtxyquqvvkr) + Capacitor 8 (docs/PHASE2.md). Migrations deploy via
  the "Deploy database" workflow (secrets SUPABASE_ACCESS_TOKEN / SUPABASE_DB_PASSWORD). Owner is the first admin.
- Sprint 1 ✅ live salary explorer + give-to-get. Feature 2 ✅ offer evaluator + yearly net calculator. Features 13/15 ✅ realtime,
  branded icons/splash. Features 6/7 ✅ site tools (concrete, rebar, masonry, units) + QA/QC checklists with PDF export.
  Features 3/4 ✅ company scorecards (`company_ratings`, unreadable; `company_scorecard()` ≥ 5 distinct reviewers per factor) +
  raise & inflation tracker (`raise_reports`, unreadable; `market_raises()` ≥ 5; `inflation_rates` — staff add each CAPMAS month
  in Admin → Settings; `src/data/inflation.ts` must match the migration seed).
- Auth: e-mail, Google, Apple, phone (SMS); accounts without the form complete their profile once (profiles.onboarded).
- Next: the brainstormed "high-impact features" (market transparency, daily engineering tools) — chosen with the owner
  AFTER Phase 2, on the real backend. Phase 3: admin console as its own web app behind MFA. Phase 4: store releases.

## Non-negotiables
- **Privacy model** (enforced in SQL, tested in supabase/tests): server-built author snapshots; no client-readable
  account id on content (`private.authorship`); anonymous snapshots carry no name/age/city/employer/grad year; threads
  only via functions; staff see `mod_ref`, never names behind anonymous items.
- **Salaries are NET (الصافي) everywhere** — model (`marketFor` converts gross anchors with `src/domain/pay.ts`), companies,
  shares (`salary_shares.salary` is net; pre-net rows converted, `gross_original` kept), tools, labels. Gross appears only in
  the net ⇄ gross calculator. `private.net_of_gross()` mirrors `netPay()` (tests pin both).
- Money by role: engineers individual figures; HR/owner aggregates (≥ 5 reports per cell); field staff none — their Tools tab
  shows only the site tools + checklists (`blockedFor(...).toolsOnly`, `toolOpen`). HR's Tools tab: CV review only.
- Staff (`profiles.staff` moderator/admin; `role` stays engineer) reach the console from the header on every device.
  Moderators hide/restore; only admins delete for good (`admin_delete_content` — replies, reactions, authorship and the
  post image go too). Every member can answer a team thread and reach the team from Messages (support tickets).
- Admin member directory (`admin_directory`, admins only) is keyed by pid and NEVER shows mod_ref or moderation state; the
  mod_ref list (`admin_accounts`) carries only moderation fields — so names can't be joined to anonymous reports. Team messages
  (`admin_message`) arrive as «فريق EngSpace». Support tickets: `support_tickets`/`ticket_messages`, private `support` bucket.
- Verification documents: private bucket, own folder only, deleted at decision/withdrawal, **7 days max** (pg_cron +
  `purge-verification` sweep). Employer accounts are never verified.
- Deleting an account deletes everything it wrote.
- One tap = one salary report: the client sends once (button locked, `contribute` guarded) and the server refuses an identical
  report from the same member within 10 minutes (23505, treated as «already recorded»). Give-to-get (`contributed`) is read
  from `my_salary_status()` on every hydrate, so a new phone or install is unlocked like the old one.
- Brand: the E+S mark lives in `src/ui/brand-mark.json` (polygons in the 1024 space of `assets/icon-only.png`, the owner's master
  icon — never redraw it). `scripts/brand/render.mjs` (adaptive layers, splash) + `web.mjs` (favicon, apple-touch) +
  `npx @capacitor/assets generate` (delete the `icons/` and `public/manifest.webmanifest` it also writes) make every size.
- Push (docs/PUSH.md): notices are written by SQL triggers (replies/mentions, DMs, tickets, job matches, inflation, salary cells), then
  queued in `private.push_outbox` only if the member's master + type switch is on and a device exists; `send-push` (Edge Function,
  shared code in `supabase/functions/_shared/push.ts`) delivers through FCM / APNs. Reply / mention / message pushes carry NO
  text and NO sender. Tokens live in `user_push_tokens` — never readable by a client. Categories (jobs · community · support ·
  system) and preference keys are pinned to the SQL by `tests/push-notifications.test.ts`. Credentials only as function secrets /
  GitHub secrets; absent credentials mean "not ready in this build", never an error screen.
- Sharing (header button on post/job/company/room): `shareContent()` in native.ts — phone share sheet → `navigator.share` → copy
  link. Links: `https://<VITE_PUBLIC_URL>/#app/<type>/<id>` when set, else the web hash route, else `app.engspace://open/<type>/<id>`
  (Android filter host `open`); a link opened signed-out waits for the sign-in (`takePendingOpen`).
- Member-written text is never translated; every new Arabic UI string needs English in `i18n/en/*.tsv`
  (`npm run i18n`, then `node scripts/i18n/build.mjs todo`). CI fails if `i18n/keys.json` / `src/i18n/en.generated.json`
  are not committed and current.

- v0.1.8: **zoom is locked** (viewport meta, `touch-action`, gesture listeners, Android `MainActivity.disableZoom()`, iOS `EngViewController`).
  Member text (posts, comments, chat) is `translate="no" dir="auto"` with `unicode-bidi: isolate` and numbers in `<bdi dir="ltr">` (`ui/bidi.tsx`).
  Feeds merge the member's own in-flight / just-confirmed posts into every hydrate (`mergeLocalPosts`) so nothing vanishes or doubles.
  Realtime: private channels `member:<id>` (verification, profile, notices), `feed` (post/moderation changes), `staff` (console reload).
  Job matching is **discipline-first**: SQL filter + client `matchJob` gate (experience / city only count after the discipline matches);
  `jobs.co_name` links an ad to its company scorecard. Salary shares keep the employer type in `salary_shares.employer`
  (مقاولات / استشاري / مالك), never in `company`. Pull-to-refresh always lets go (12 s guard).
- Test accounts (`scripts/seed/`, `@engspace.test`, no mailbox): civil, architect, mep, electrical, survey, supervisor, hr, owner, moderator, admin.
  Hosted: Actions → **Seed test accounts** (`seed` / `remove` — remove them before launch); local/CI: `npm run db:seed`. Passwords are never in the repo
  (bcrypt hashes only). E2E: `npm run e2e` (Playwright, iPhone 15 + Pixel 7 profiles; `E2E_LIVE=1` adds the signed-in suite; `E2E_WEBKIT=1` real WebKit).

- v0.1.9: **author controls on posts** — `edit_my_post()` (own post only, not hidden / suspended, counts only real text changes in the server-set
  `posts.edit_count` / `edited_at`) and `delete_my_post()` (replies, reactions, authorship go too; the image is removed from Storage — `media: read own`
  select policy makes that work). Which posts are mine comes from `my_posts()` on every hydrate (`mine` is never guessed from the client). Every edited
  post shows «معدّل · مرة / مرتان / N مرات» (`EditedBadge`); the feed gets an `edit` event (id only). Delete always asks first. Tests: pgTAP 16,
  `tests/post-author.test.ts`, the cloud suite, `e2e/posts.spec.ts` (every seeded role + cross-role live checks).

- v0.1.11: **live web updates** (docs/OTA.md). `@capgo/capacitor-updater` in manual mode (no Capgo endpoints); `src/native/updater.ts` +
  `updater-core.ts` read `app-updates/<channel>/manifest.json` from Supabase Storage, download a newer bundle (SHA-256 checked) and apply it at the next
  launch; an unhealthy bundle is rolled back and never retried. Publish with the **Publish web update** workflow (`scripts/ota/publish.mjs`).
  **`ota.config.json → nativeLine` must be bumped for any change that needs a new APK / IPA** (plugins, manifest / Info.plist, MainActivity,
  google-services); shells only take bundles of their own line. Settings → التحديثات الفورية shows the active bundle. A downloaded update shows the top `UpdateBanner` (تحديث الآن / ✕); e2e drives it through the dev-only `window.__engspaceOta`.
  **Every updater step is time-limited** (`LIMITS` in updater.ts: manifest 10 s, plugin calls 6 s, download watchdog 30 s idle / 3 min) — never await a
  plugin call without `withTimeout`; a manual check always ends in a toast (up to date / banner / reason).
  **Never resolve a promise with a Capacitor plugin object** (it is a Proxy whose `then` is a native call that never answers): destructure plugins
  from the awaited module (`const { X } = await import(...)`) — never `async () => plugin` / `.then((m) => m.Plugin)`.

- v0.1.14: **navigation** — a pushed screen is a layer (`[data-screen-layer]`) over the kept tab; pop is a compositor-only CSS animation
  (`.screen-layer.is-leaving`), no View Transitions for push/pop; tab panes are memoised (`PaneBody`) and re-render only when `paneSig`
  (store keys in `PANE_KEYS` + lang/theme/mode) changes — **add any new store key a tab renders to `PANE_KEYS`**. Layout effects never read
  `scrollTop` (use `scrollMem`). Edge swipe-back writes transforms directly. Long-lived listeners read the latest `app` via `appNow`.
  **QA/QC builder**: checklists from scratch (`qcbuilder`, `UserTemplate` in `data/checklists.ts`, synced as member_state `qcTemplates`
  with tombstones; an inspection keeps a `tpl` snapshot so deleting a checklist never breaks it). Executive A4 report in `lib/report-pdf.ts`
  (`inspectionPdf`, signatures; white-label since v0.30: the issuing party heads it, no app mark or promo). **CV review** (`features/cv/hr.ts`): birth date, marital status, nationality,
  photo and a local phone are normal — only the national ID is flagged; Syndicate registration is optional (shown when stated, never scored or flagged — its 3 points are spread over the other codes checks); military-service status is checked for male Egyptian engineers;
  every report carries the HR director's assessment (`result.hr`) and the regional block (`result.regional`). **Update notice**:
  Publish web update → broadcast → `broadcast_app_update()` (service role) → `update` notice → tap opens Home + `requestUpdate()` (docs/OTA.md).

- v0.27.0 (native line 2): **camera** — every photo point goes through `useImagePicker` (verify: `useCameraShot`); in the phone apps a chooser
  «التقاط صورة» / «اختيار من الصور» → `src/native/camera.ts` (permission checked / requested BEFORE `getPhoto`, plugin scales to 1600 px, every outcome a
  value, any failure → the plain input with `capture="environment"`). Info.plist privacy texts, Android CAMERA + `<queries>`, `MainActivity.onRenderProcessGone`
  rebuilds the screen. Never call `Camera.getPhoto` outside camera.ts. e2e drives the chooser through the dev-only `window.__engspaceCamera`.

- v0.28.0: **Tools suite wave 1** (blueprint: docs/TOOLS-BLUEPRINT.md). `src/tools/registry.ts` (pure data, one role allow-list per tool, `aliases`
  rebar→bbs / masonry→tradeKit) + `gate.ts` (`toolAllowed` / `toolKindsForRole` / `toolOfStack`): supervisors never reach a money tool, HR only the CV
  review — checked in push, the render switch, AppHeader and `openTool`. Stack types `tool` (#app/tool/<id>) and `tooldoc` (#app/tooldoc/<kind>:<docId|new>;
  a new document gets its id on the first edit via `app.replaceTop`). **Document kit** `src/doc/`: DocSpec → `docLayout` (pure mm, issuer's title block,
  running header, a white-label footer (document type · number · page — no app mark or credit since v0.30), paged tables with «يُرحّل / ما قبله») → raster backend (240 dpi, lossless 16-colour Flate pages, JPEG photos,
  real PDF metadata; `renderDoc` never rejects). Canvas ignores LRI/PDI: lines without Arabic are drawn LTR. **Tool store** `src/lib/tool-store.ts`:
  IndexedDB first, member_state shards `toolIndex` + `toolShelfA…L` (loadAll excludes `tool%`; `cloud.toolStamps/toolRows`), per-document merge
  (conflict copy, tombstones), never rejects. Projects: member_state `siteProjects`. Engines are pure in `src/domain/tools/*` with the blueprint's
  vectors in `tests/tools-*.test.ts`; screens in `src/features/tools/<family>/` (each a lazy chunk listed in `module.ts`), UI kit `src/ui/kit.tsx`
  (dialogs portal to <body>). Field tools have no price fields. e2e: `e2e/tools.spec.ts`.

- v25 CV review: **the hiring panel** (`features/cv/panel.ts`, pure, on the device, no AI). Four readers over the same audit — the ATS screen,
  the hiring manager, the recruiter (top third of page one ≈ 14 printed rows) and the teammate (coordination across disciplines, the consultant /
  client / subcontractor interface, team, meetings) — each with a verdict; `ISSUE_OWNERS` names who raised each issue (`i.by`). The honesty line
  names the reader closest to rejecting a strong CV. `gradeIntel` reads Egyptian grades (امتياز / جيد جدًا [مع مرتبة الشرف] / جيد / مقبول, %, GPA) —
  advice only, **never scored**. `interviewQuestions` come from the CV's own gaps. `projectScore` = what each check reaches with facts the CV already
  has (never a tool, code, certificate or year it lacks). `rebuild.ts`: the rebuilt draft (same facts, rewrites, every gap as `[ADD: …]` / `[أضف: …]`,
  national ID / religion / street address dropped, military made explicit, never the Syndicate), re-screened on a filled copy (`rescreen`), printed
  as A4 through the document kit's **plain letterhead mode** (`meta.plain` + `para` blocks: no title block, revisions, draft band or colophon).
  The rebuilt CV is **English by default** with an EN ⇄ AR toggle; the other language is built from structure by `translate.ts` (titles, the company
  dataset's names, places, universities, degrees, grades, dates, personal block, languages, certificates, units; a bullet from its TASK template +
  measured figures, the result left as a slot; original → rebuilt pairs shown to check). Anything uncertain (an Arabic name, an unknown employer) is an
  [ADD: … — «original»] slot; the engineer fills every slot in the app (`slotsOf` / `applyFills`) before exporting. **The exported CV is white-label**:
  plain mode prints no EngSpace mark, credit or document number, and the PDF metadata carries only the engineer's name (no Producer).
  The draft also exports as an **editable .docx** built on the device (`cv/docx.ts`: minimal OOXML zipped with fflate — styles, a real bullet
  list, A4 / 2 cm, RTL for Arabic, the engineer as author, no docProps/app.xml). The report opens with the **executive snapshot** (dual ring
  now → projected, screen before → after, top 3 fixes from `actionPlan`), the readers as segmented tabs, and the action plan in collapsible
  Critical / High / Recommendations groups; touch targets ≥ 44 px.
  Draft numbers must all come from the CV in both languages (`tests/cv-panel.test.ts`). cv/panel.ts, rebuild.ts, translate.ts and PanelViews.tsx are
  NO_DICT in the i18n extractor.

- v0.29.0: **«المهندس الذكي»** (docs/AI.md) — Gemini Flash only through the `ai-chat` Edge Function (key = function secret
  `GEMINI_API_KEY`, never in the client; prompts / JSON schemas server-side in `_shared/ai-prompts.ts` / `ai-schemas.ts`; bump
  `PROMPT_VERSION`). Every call: auth → validate → `ai_take` (25 / Cairo day, `private.ai_config`) → SSE → `ai_refund` on an early
  failure → `ai_tokens` (counts, never text). Client door `src/services/ai-service.ts` (`ask` / `askJson`, quota store, dev fake
  `window.__engspaceAi`). CV text is redacted on the phone (`ai-redact.ts`) and the on-device rule engine stays the fallback; salary
  insights get only `salary_explorer` aggregates fetched AS the member (`rpcAs`, `marketOnly`); supervisors' `noMoney` comes from
  `ai_take`, never the app. New «المساعد» tab (`features/ai/AssistantScreen.tsx`), smart forms (`AiFillCard`; office tools rfi /
  submittal / custody + toolbox / permit), 💡 tool tips, Word export for every tool doc (`src/doc/docx.ts`). Thinking levels:
  `low` / `medium` only (`minimal` → 400). Model `gemini-3.5-flash-lite` (migration 27; 3.8-flash was ~38 s to the first word);
  on 429 / 5xx the proxy falls back through `FALLBACK_MODELS` (`_shared/ai.ts`) — measure on the live key before changing models.

- v0.30.0: **export triad** — every tool document exports A4 PDF · editable Word (`src/doc/docx.ts`) · live Excel (`src/doc/xlsx.ts`:
  SpreadsheetML zipped with fflate; summary sheet + one sheet per table with a frozen, filterable, print-repeated header, typed numbers,
  RTL for Arabic, `fullCalcOnLoad`). A column's `xl.f` template (`{key}` = same row) becomes a real formula only when `evalFormula`
  reproduces the engine's value at the printed decimals; summed columns (`carry.sumCols`) end in `SUM` (`SUBTOTAL(9,…)` with subtotal
  rows). **White-label**: no app mark, credit or name in any export (PDF footer = type · number · page; PDF Creator = issuer, no Producer;
  inspection report headed by the issuing party). `ExportBar`: PDF primary + 48 px Preview / Word / Excel / Share (fits 360 px).

- v0.31.0: **technical office** — `qto` (حصر الكميات, quantities pack, field roles, no prices; engine `domain/tools/qto-calc.ts`: kind
  geometry, openings deducted per a rule **profile** — IS 1200 · deduct-all · contract thresholds, never claimed as an Egyptian code
  clause; every deduction states its rule) and `ipc` (المستخلص الجاري, **money tool** — never supervisors; engine `ipc-calc.ts`:
  previous · current · total, retention with cap, advance recovery proportional or FIDIC 1999 14.2 (history carried in `advPrev`),
  VAT 14 % since Law 157/2025 / 5 % legacy / exempt, on gross or net; «المستخلص التالي» via `ctx.spawn`). Modules may supply
  `workbook()` (custom live Excel: parameter cells, cross-row formulas, cached values resolved by `evalFormula`, which now knows
  IF and comparisons); tests re-evaluate every formula and match the sheet's totals to the engine (`tests/office-workbooks.test.ts`).

- v0.32.0: **project WBS** — every tool document files under zone / building · level · element (`ToolDoc.wbs`, kept by NAME so it
  stays readable when the project's list changes; `wbsPath()`; the index header carries it only when set). A project may list its
  zones and their levels (`ToolProject.wbs`, ProjectEditor → «تقسيم المشروع (WBS)»); `WbsCard` suggests those plus the names its
  documents already use (datalists — anything can be typed). The path prints first in the title block's location (`buildSpec`:
  «WBS — site»), so PDF / Word / Excel all say where the work is. Search is `src/tools/doc-search.ts` (pure: every word must match
  title · number · WBS · tool name · date, Arabic normalised — أ إ آ → ا, ة → ه, ى → ي, no tashkeel / kashida): the tool's list has a
  search box (> 3 documents) and zone chips; the Tools tab search also lists saved documents (only kinds `toolAllowed` for the role).

- v0.33.0: **design checks that show their working** — `rcSection` (مراجعة القطاعات الخرسانية, structural pack, `DESIGN` roles =
  engineers + owners, never supervisors; engine `domain/tools/rc-calc.ts`): rectangular beam or one-way slab strip, flexure by strain
  compatibility (`solveSection`, single or double reinforcement, 1–2 layers), φ by εt (Table 21.2.2), shear (22.5.5.1 (a) / size-effect
  (c)), As,min, bar fit (25.2.1), crack-control spacing (24.3.2), span / depth (9.3.1.1 / 7.3.1.1) — every TraceStep and Check names
  its ACI 318-19 clause. **ECP 203-2020 is transcribed, never claimed verified**: every check `unverified`, a pass reads «ضمن الحد ⚑»
  (kit `Checks` now shows ⚑ passes and `warn` levels), PDF / summary never say «مطابق» under ECP. Failures come with a reviewer's
  note (`advice`: steel needed + bar count, two layers, «لا تحلها الكانات»…). `ductSizer` (مقاسات الدكت, mechanical, FIELD;
  `duct-calc.ts`): Darcy + Altshul–Tsal, Huebscher De, standard air ρ 1.20 / μ 18.13 µPa·s, ε 0.09 mm — reproduces the blueprint
  pins (441.2 mm · 0.907 · 0.840 Pa/m); fittings and unit losses are the engineer's figures. PDF headings never mix Arabic with
  «a × b» figures (the canvas drops LRI/PDI) — figures go in kv cells.

- v0.34.0: **engspace.org on a desktop** (`src/app/desk.tsx`; web only — `useDesk(!embed && !NATIVE)`, never the phone apps or the
  device mockups). ≥ 1024 px: `DeskNav` sidebar (carries `data-tour="tabbar"` / `tab-<id>` / `notifs` / `settings` / `profile`, so the tour
  and every e2e helper work) instead of the tab bar; tabs in centred columns (`.desk-col`, 760 px; Tools / Market 1120 px); the web
  preview bar hides (`html[data-desk-shell]`); sheets are centred dialogs (`.desk .sheet`). ≥ 1280 px: **two panes** — the left pane is
  the screen under the top one (or the tab), rendered through `screenFor(entry, masterApp)`; `masterApp.push` = `app.push(s, { beside:
  true })` replaces the right pane, and pushing the same type as the open screen replaces it too (left pane title only, `noBack`).
  «توسيع» (`useDeskFocus`, per browser) folds the left pane. Grids size to their **column** (container queries on `.desk-col`:
  `.desk-packs`, `.desk-grid`); a tool document whose column is ≥ 1100 px shows the **live A4 preview** (`LivePreview`: docLayout +
  drawPage 600 ms after the last edit, ≤ 8 pages). Tool / document / checklist / CV links open on the Tools tab (`TOOLS_TAB_TYPES`).
  **Live document sync** (migration 28): a write to `tool%` / `siteProjects` pings «tools» (key + time only) on the member's own
  channel; `toolsSoon` pulls (the store serialises pull ⇄ push: `pulling`), and an open `ToolDocScreen` takes a newer copy when it
  holds no unsaved edit («وصل تعديل من جهاز آخر»; deleted elsewhere → missing). Dev-only `window.__engspaceTools.store()` for e2e.
  e2e project `desktop` (1440 × 900): `desktop.spec.ts` + the tool suites.

- v0.35.0: **registers** — the RFI, submittal and VO logs are built from the documents themselves (`domain/tools/registers.ts`,
  pure: docs + today → rows, counts, overdue, average turnaround, VO money). RFI: due = date + reply days, `answeredOn` / `closed`;
  submittal: consultant code A·B·C·D + `codeOn`, review period `days` (14); a **draft is listed but never late**. Shown under the tool
  («المستندات | السجل», `RegisterView` in `features/tools/register.tsx`) and exported through the triad by `registerSpec` (a dated
  `<code>-<TYPE>-LOG`, status issued, no hash → no draft band, no fingerprint; landscape; the VO log ends in live SUMs). A status
  is a state, not a verdict: register columns never use `mark` (it would print «مطابق / غير مطابق»). New **`vo`** tool (أوامر
  التغيير, office, **money** — never supervisors; `vo-calc.ts`): priced additions and omissions (omissions are negative lines),
  net, share of the contract against the contract's own alert % (never a figure claimed for a law), extra time, the engineer's
  decision. Kit: `DateField`.

- v0.36.0: **craftsmanship** — motion comes from physics, not taste: `src/ui/motion.ts` samples damped springs into CSS `linear()`
  (`--spring-snap` / `--spring-soft` / `--spring-pop` + `-d` durations, cubic-bezier fallback before an `@supports` block);
  `tests/motion.test.ts` recomputes the tokens — **change a spring in motion.ts, then paste its new output into app.css**. Kit:
  `Pick` with ≤ 3 short options (`isSegmented`) is a 44 px segmented control with a sliding pill (`.seg-ind`, transform only;
  still buttons with aria-pressed); `FilterChip` has a 44 px hit area (`.hit44`); `Checks` draws a tick on a pass (`.tick`);
  `Working` and `RowCards` unfold (`.unfold`, opacity/transform — layout never animates; chevron `.chev` turns); `ScoreRing` /
  `ResultHero ring` (utilisation colours itself; `ringTone="accent"` for progress — IPC); document screens load as a skeleton.
  Arabic is never letter-spaced (`[lang="ar"] :not(bdi)[class*="tracking-"]`), headings `text-wrap: balance`. Every new animation
  stops under prefers-reduced-motion (pinned by the test).

- v0.37.0: **BOQ in, measured quantities out** (`domain/tools/boq.ts`, pure): `importBoq` reads rows from an .xlsx (`doc/xlsx-read.ts` —
  fflate + regex, first values only, never throws), a CSV / TSV (UTF-8, else Windows-1256) or a paste; columns found from Arabic /
  English headers (`detectColumns`) or chosen by hand; section rows label the items under them; numbers with Arabic digits and
  separators (`toNumber`). Errors (not a number, duplicate code) **block** the import until the file is fixed; warnings (no unit, no
  rate, qty × rate ≠ amount) are shown. In the certificate (`BoqImportCard` in `office/boq-ui.tsx`): «استبدال البنود» keeps `qp` /
  `qq` of items whose code is unchanged (`itemsFromBoq`), «إضافة للبنود» appends. QTO lines carry `boq` (BOQ item code, printed when
  any line has one); **«أرسل للمستخلص»** (`SendToIpc`, only where `toolAllowed(role, "ipc")`) writes current = measured − previous
  into a **draft** certificate of the same project; a different unit (`unitKey`), an unknown item or a line with no code is listed,
  never applied. `replaceTop` keeps the screen key (`k`), so a new document taking its id is never remounted (focus and keyboard kept).

- v0.38.0 (Phase 3a): **staff two-factor sign-in** (migration 29, `backend/mfa.ts`, `features/settings/two-factor.tsx`). TOTP through
  Supabase Auth; `private.security_config.staff_mfa` (**off** by default) makes `is_staff()` / `is_admin()` also require JWT `aal = aal2`
  (`private.staff_mfa_ok()`), so every staff policy, RPC and the «staff» channel refuse a password-only session. `my_staff_security()`
  gives the app the raw staff role + switch + session level; `admin_set_staff_mfa()` = administrators **from an aal2 session only**,
  audited. Settings → «التحقق بخطوتين — فريق الإدارة» (staff, cloud) enrols / removes; `AdminGate` (cloud only — the demo console is
  unchanged) runs `gateState`: aal2 → open · enrolled → code · switch on and not enrolled → enrol · else open with a reminder. Admin →
  الإعدادات → «أمان فريق الإدارة» flips the switch. Local `config.toml` enables TOTP; tests: pgTAP 22, `tests/staff-mfa.test.ts`, and
  the cloud suite enrols a real authenticator (RFC 6238 codes) and checks password-only sessions lose staff powers when on.

- v0.39.0 (docs/WORKSTATION.md): **the editable workstation**. Document controls (`data/doc-controls.ts`, card `features/tools/doc-settings.tsx`):
  revision scheme + issued history (`withRevision` → the title block's revision table), custom signature boxes, scale / reference, per-project
  numbering pattern — applied by the host over any tool's DocSpec (`applyDocControls`), so no tool needs code for them; the fingerprint covers them
  only when set. **Firm templates** = documents of kind `tpl.<tool>` (never in lists of real documents); a tool clears history in `module.template`;
  files enter only through `data/template-file.ts` (zod, lazy) + `safeJson` + `conformBody` + a dry-run `templateFits`. Every constant a calculation
  used is a field whose default is the old constant (`Advanced` card; blank → default) — keep that rule for new fields. Kit: `RowCards` reorders,
  `RollNumber`, `IsoBox` / `DraftSheet` (`ui/drafting.tsx`). **Command palette** (Ctrl/⌘K, `tools/palette.ts`): index built from `toolsForRole` — it
  inherits the money / HR gates. **Public page** at the bare address (`app/entry.ts` decides; **a sign-in return `?code=` / `?error=` / `?reset=` / tokens
  must always open the app**; never native). Dialogs mount in `[data-app-root]` (`ui/portal.ts`), not `<body>`. **Typing ratchet**
  (`scripts/strict-check.mjs`, in `npm run typecheck`): a file absent from `scripts/strict-baseline.json` must be strict and `any`-free; counts only go
  down (`npm run strict:update` after fixing). Every tool table must sum to its page width (guard test in `tests/tools-parameters.test.ts`).

- v0.40.0 (docs/OMNISEARCH-VOICE.md): **omnisearch + disciplines + export parity + voice.** `GROUPS` / `GROUP_OF` in `tools/registry.ts` organise tools by discipline everywhere.
  The palette indexes tools, documents, projects, screens **and posts / jobs / companies** (categories, badges, timestamps; context built in `AppView.paletteContext` from what the
  role may already open). Word / Excel carry the PDF's revision table, code profile, fingerprint and status (`tests/export-parity.test.ts` guards it). CV AI: `facts.militaryRelevance`
  + `forbiddenFinding` keep military talk off female CVs and never penalise the Syndicate card. **Voice take-off**: pure parser `domain/tools/voice-parse.ts` + `features/ai/VoiceTool.tsx`
  (no AI call, no native plugin — native line stays 2; Web Speech where present, keyboard dictation elsewhere); a missing dimension is asked for, never guessed.

- v0.41.0 (docs/SOFT-UI.md): **«ناعم» Soft UI is the default interface style**; «كلاسيك» stays in Settings → المظهر → شكل الواجهة
  (`src/ui/ui-style.ts`, per device, `html[data-style]`; `index.html` sets style + mode before first paint — a test keeps both equal).
  ONE CSS block in app.css (after the glass rules), every rule scoped to `html[data-style="soft"]`: raised = pressable, inset = holds a
  value, flat = reading; a choice takes the opposite depth to its container. Soft text / status tokens are COMPUTED to ≥ 4.5 : 1 (0 audit
  failures; classic keeps its 116 / 595). Focus is an outline; shadows never animate; no live blur; `data-glass="lite"` → short shadows.
  **PDF closing line**: an issued document ends with one line «أُصدر <Cairo day> · بصمة المستند <fingerprint>» (`colophon()` in
  doc/layout.ts, `ColophonData.issuedOn` from `doc.issuedAt` via `cairoDay`); a draft or a register ends with nothing — no generation
  time, app version, engines, code profiles or unverified count on paper (they stay in the app; ⚑ stays beside clauses).
  **New screens: use the kit or the usual classes (card `rounded-2xl bg-surface border`, field `bg-canvas border`, well `bg-canvas/60`)
  and soft follows.** Classic must stay pixel-identical — any soft change goes inside the block. Tests: `tests/ui-style.test.ts`,
  `e2e/soft-ui.spec.ts`.

- Design review 2026-12 (docs/DESIGN-REVIEW.md): **design review + القائمة المنبثقة.** Every choice is a button that says its value and opens a
  stacked list (`src/ui/menu.tsx`: `MenuButton` in a `FilterBar` for filters, `MenuField` for form / document fields, `TitleMenu` for a
  screen with 4+ sections): bottom sheet on phones, popover under the button on desktops, search past 8 options, groups, counts.
  `Pick` with more than three options IS a `MenuField`; **no sideways chip row for 4+ options and no native `<select>` in new code.**
  Wave 1 fixes: calculator links open the sheet (`parseHash.sheetTool`); the translator never lets a short pattern swallow a list
  (fallback) and translates placeholders of member-typed fields (`attrSkip`); context words in `i18n/extra.tsv`; months via `Intl`;
  «صافي» on every salary; no scrim blur; no emoji. Tests: `tests/menu.test.ts`, `tests/design-review.test.ts`, `e2e/menus.spec.ts`.

- **Website** (docs/WEB.md): **Deploy website** workflow → Cloudflare Pages (`engspace.pages.dev`; pull requests get
  `<branch>.engspace.pages.dev`). Secrets `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` (absent → a notice, never a failure); variables
  `PAGES_PROJECT`, `PUBLIC_URL`. Each deploy adds the site to Supabase Auth redirect URLs (merged, never replaced). `public/_headers` sets caching.

- Phase 1 (docs/SECURITY.md): **default deny** — no function callable by PUBLIC / anon, none by members without an explicit
  `grant execute … to authenticated` in its migration; no TRUNCATE / TRIGGER / REFERENCES for members (pgTAP 18 fails otherwise;
  `pg_temp` test helpers need `grant execute … to public`). Rate limits on every member write path (`private.limit_writes`); role
  changes once in 30 days after onboarding; jsonb size caps. **Every image goes through `upload-media`** (Edge Function, plain fetch,
  logic in `_shared/media*.ts`) after the on-device pipeline `src/lib/compress.ts` (≤ 1600 px, WebP / JPEG, 150–250 KB, no metadata):
  public files get random names (`p/`, `a/`), private ones stay in the owner's folder; members never write to Storage directly.
  Post image paths live in `post_images`, handed out by `post_media()`; HR / owner / supervisor see an image only after staff review
  it clean (Admin → مراجعة الصور). QA/QC items take up to 3 photos (12 per inspection; private bucket `inspections`), printed in the
  report's photo appendix. Local: `npm run db:functions` serves the functions (`test:cloud` needs it).

## How the code is organised
- `src/app/AppView.tsx` holds member-app state (one store, keys like posts/jobs/threads) and every handler; handlers update
  locally, then `sync(() => cloud.x())` in cloud mode. Demo mode (no `VITE_SUPABASE_*`) must keep working unchanged.
- `src/backend/` config · client (lazy supabase-js) · map (pure row⇄shape) · cloud (all server calls, Arabic errors).
- `src/features/admin/` console; `cloud-admin.ts` adapts live data to the console's demo shapes.
- `src/native/native.ts` Capacitor glue. `supabase/migrations/` schema + RLS (add new files; never edit applied ones
  once the hosted project exists). `tests/` Vitest with stub React (`tests/harness.ts`).

## Knowledge graph (graphify)
- `graphify-out/graph.json` + `GRAPH_REPORT.md` map the repo: every TS / SQL / workflow symbol (AST), the docs as concepts linked to
  the code and SQL they describe, 171 named communities. For a codebase question run `graphify query "<question>"` (or
  `graphify path "<A>" "<B>"`, `graphify explain "<X>"`) before grepping or reading files, and tell subagents that explore code to
  do the same; read raw files only for the lines the graph located. No CLI in the session → `pip install "graphifyy[sql]==0.9.97"`.
- After code changes: `graphify update .` (AST only, free, seconds) and commit `graphify-out/` with the change — a large graph.json
  diff is expected. Changed docs need the `/graphify . --update` skill run (`graphify install` adds the skill); unchanged docs come
  from the committed extraction cache `graphify-out/cache/semantic/`.
- `graphify-out/.graphify_build.json` excludes images and `prototype/`; SQL needs the `[sql]` extra (without it the migrations
  contribute nothing). `graphify export html` rebuilds the browser view (not committed).

## Commands
`npm run check` (typecheck + tests + build = CI gate) · `npm run live` (laptop + phone preview, rebuild on save) ·
`npm run db:start | db:reset | db:test | db:env | db:admin -- email` · `npm run test:cloud` · `npm run cap:sync`.
CI: check, database (pgTAP + cloud e2e on local Supabase), android (debug APK artifact). Phone builds: Actions → "Release
  preview builds" (APK + unsigned IPA for Sideloadly). `android/app/debug.keystore` is committed on purpose: one fixed debug key so
  each preview APK installs over the last (a random CI key makes Android refuse the update). Settings shows the build stamp.

## Performance rules (120 Hz target — see docs/PHASE2.md → Performance)
- No infinite/idle animation below 64 px or inside bars and lists; no backdrop blur over scrolling content.
- Animate transform/opacity only; gestures write styles directly, never React state per touchmove.
- Long lists render through `ui/windowed.tsx`.
- Pushed screens (post, chat, forms) hide the tab bar (`.pushed`, `--tabbar-space: 0`); a bottom action bar carries `.foot`
  and pads for the home indicator itself.
- Glass (`.glass`): only the floating tab bar; Android without headroom gets `html[data-glass=lite]` (no live blur). The tour
  animates opacity/transform only and suppresses view transitions (`liveState().tourOn`).

## Conventions
- Match the surrounding style: comments explaining *why*, Arabic product copy. **New code is multi-line and readable** (approved by the
  owner, Phase 2.1 adopts Biome and reformats the rest in one mechanical commit) — no more long single-line handlers.
- Security-definer SQL functions: `set search_path = ''`, fully qualified names, explicit `grant execute ... to authenticated`.
- Policies use `(select auth.uid())`; index every column a policy filters on.
