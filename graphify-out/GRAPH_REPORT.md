# Graph Report - YOUSEF-ENG-SPACE  (2026-12-11)

## Corpus Check
- 439 files · ~701,731 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 100 file(s) not represented in the graph (top: .tsv 62, .xml 12, (none) 8)

## Summary
- 4975 nodes · 15717 edges · 200 communities (149 shown, 51 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 722 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `de62f9b8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- stack.tsx
- auth.tsx
- fmtNum
- AppView.tsx
- Phase 5: vector backend and wave-2 tools
- Moderation & Admin Console
- updater.ts
- voice-parse.ts
- MEP & Cable Tools
- Panel
- Rebar BBS & Cutting
- Supabase Cloud Client
- CV Audit Engine
- CV Parsing & Extraction
- landing.test.ts
- concrete.tsx
- permit.tsx
- PDF Page Layout
- Push Notifications Schema
- SalaryInsight.tsx
- Content Schema (Posts, Jobs)
- Profiles & Moderation Schema
- Project Rules (CLAUDE.md)
- package.json
- doc/docx.ts
- CV Rebuild & Translate
- AI Proxy (ai-chat)
- Prototype Migration Generator
- Verification Flow
- host.tsx
- qaqc.tsx
- Row Mapping & Hydrate
- registry.ts
- Level Book Tool
- Trade Kit Calculator
- AI CV Review & Redaction
- README.md — EngSpace
- CV Hiring Panel
- tool-docs.ts
- CapApp-SPM README (Capacitor SPM host package)
- CI Workflow Steps
- vitest
- Push Delivery (FCM/APNs)
- Text Guard (Language Filter)
- AppDelegate
- dependencies
- render.ts
- Release Builds Workflow
- PanelViews.tsx
- Media Upload Function
- Test React Stubs
- tool-store.ts
- palette.test.ts
- MainActivity.java
- helpers.ts
- Seed Accounts Workflow
- Salary Explorer Schema
- npm Scripts
- App.tsx
- AI.md — «المهندس الذكي» Smart Engineer (v0.29.0)
- ui/kit.tsx
- native/push.ts
- harness.ts
- native.ts
- ipc.tsx
- Native Camera Flow
- Image Compression
- Media Privacy Schema
- Security Armor Schema
- settle
- Deploy DB Steps
- i18n.ts
- OCR & Vendor Loading
- i18n Build & Vitest Config
- Migration Analyzer Script
- Messaging Schema
- Brand Mark Rendering
- Num
- bbs.tsx
- i18n String Extractor
- PDF Writer
- Support Tickets Schema
- Net Pay & Offers
- CV HR Assessment
- DocMeasurer
- menu.tsx
- publish.mjs
- Scorecards & Raises Schema
- Realtime Feed Schema
- ui-style.ts
- env
- Gradual Typing Scripts
- templates.tsx
- ai-service.ts
- EngSpace Tools master blueprint (TOOLS-BLUEPRINT.md)
- Smoke Render Tests
- TypeScript Config
- phone-server.mjs
- ipc-calc.ts
- site-tools.tsx
- Verification Schema
- Company Scorecard UI
- UI Crawler Tool
- Android Test Stubs
- ai-tools.spec.ts
- SECURITY.md — security and media rules
- AssistantScreen.tsx
- raises.ts
- test-accounts.mjs
- client.ts
- sheets.tsx
- friendly
- AI Response Schemas
- Publish Workflow Inputs
- Admin Cloud Adapter
- Publish Workflow Env
- xlsx.ts
- tools-wbs.test.ts
- office-workbooks.test.ts
- Publish Workflow Steps
- qto.tsx
- Publish Job Config
- Node TS Config
- public.profiles
- Checklists E2E
- Publish Workflow Header
- doc-controls.test.ts
- Product scope review (§9.3)
- Broadcast Input
- register.tsx
- Document hash and fingerprint «بصمة المستند»
- qto-calc.ts
- Notes Input
- Push Body Input
- Push Title Input
- Push Title (EN) Input
- pgTAP Push Tests
- pgTAP Media Tests
- ReactDOM
- pgTAP Author Tests
- pgTAP Security Tests
- pgTAP Moderation Tests
- pgTAP Verification Tests
- pgTAP Admin Delete Tests
- Brand Polygon Data
- Document kit src/doc (DocSpec → docLayout → backends)
- SceneDelegate
- export-parity.test.ts
- deploy-db.yml
- mfa.ts
- toolbox.tsx
- TopBar.tsx
- ipc · المستخلص الجاري 💲 (Interim payment certificate)
- strict-check.mjs
- MIGRATION.md — Phase 1 prototype migration
- ref_node_fs
- media.spec.ts
- updater-flow.test.ts
- The website (Cloudflare Pages)
- MainActivity
- v21.test.ts
- Zoom lock (v0.1.8: viewport meta, touch-action, gesture listeners, native views)
- native-camera-config.test.ts
- «ناعم» — the Soft UI style
- live-update-ui.test.ts
- post-author.test.ts
- Account deletion wipes the device store (toolStore.destroy)
- v22.test.ts
- The editable workstation (v0.39) — architectural report
- update-banner.test.ts
- clean

## God Nodes (most connected - your core abstractions)
1. `AppView()` - 166 edges
2. `Num()` - 150 edges
3. `CLAUDE.md — EngSpace project memory` - 115 edges
4. `Panel()` - 93 edges
5. `supabase()` - 87 edges
6. `vitest` - 85 edges
7. `Secondary()` - 75 edges
8. `Primary()` - 74 edges
9. `react` - 65 edges
10. `lucide-react` - 62 edges

## Surprising Connections (you probably didn't know these)
- `2. Omnisearch (Ctrl/⌘K)` --references--> `AppView()`  [INFERRED]
  docs/OMNISEARCH-VOICE.md → src/app/AppView.tsx
- `Decisions worth knowing` --references--> `applyDocControls()`  [INFERRED]
  docs/WORKSTATION.md → src/data/doc-controls.ts
- `Tools i18n plan (Arabic in code, English TSV 52–61, split tool dictionary)` --references--> `DICT`  [INFERRED]
  docs/TOOLS-BLUEPRINT.md → src/i18n/i18n.ts
- `What changed, by layer` --references--> `Advanced()`  [INFERRED]
  docs/WORKSTATION.md → src/ui/kit.tsx
- `Lazy tool chunks with gzip budgets (scripts/bundle-budget.mjs)` --references--> `__preloadLazy()`  [INFERRED]
  docs/TOOLS-BLUEPRINT.md → tests/stubs/react.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Data-loss prevention mechanisms (§8.3)** — docs_tools_blueprint_tool_document_store, docs_tools_blueprint_tool_merge, docs_tools_blueprint_write_path_pacing, docs_tools_blueprint_write_ahead_journal, docs_tools_blueprint_tombstone_delete_undo, docs_tools_blueprint_size_guards, docs_tools_blueprint_issue_freeze, docs_tools_blueprint_storage_meter [EXTRACTED 1.00]
- **Diary self-assembly from today's documents (no double entry)** — docs_tools_blueprint_sitediary, docs_tools_blueprint_concrete, docs_tools_blueprint_toolboxtalk, docs_tools_blueprint_workpermit, docs_tools_blueprint_checklists, docs_tools_blueprint_no_double_entry [EXTRACTED 1.00]
- **Money kept away from supervisors at three levels (registry, schemas, tab / address / chunk)** — docs_tools_blueprint_tool_registry, docs_tools_blueprint_role_gating, docs_tools_blueprint_no_money_guard, docs_tools_blueprint_lazy_chunks, docs_tools_blueprint_tools_tab [EXTRACTED 1.00]
- **OTA live web update flow (publish → app-updates bucket → check → banner → broadcast)** — github_workflows_publish_update, scripts_ota_publish, docs_ota_app_updates_bucket, src_native_updater_core, src_native_updater, src_ui_update_banner_updatebanner, docs_ota_broadcast_app_update [EXTRACTED 1.00]
- **Deletion leaves nothing behind (content, authorship and media go together)** — claude_admin_delete_content, claude_delete_my_post, docs_phase2_account_deletion, docs_security_media_janitor [INFERRED 0.85]
- **Secrets stay server-side (function secrets / Vault / GitHub secrets, never the client or repo)** — docs_phase2_publishable_key_rule, docs_ai_gemini_api_key, docs_push_fcm_setup, docs_push_apns_setup, docs_push_vault_wake_setup, docs_security_media_janitor, docs_phase2_purge_verification_cron [INFERRED 0.85]

## Communities (200 total, 51 thin omitted)

### Community 0 - "stack.tsx"
Cohesion: 0.04
Nodes (120): bo(), CAT_DESC, catName(), co(), company(), CompanyLogo(), companyMult(), GENERAL_ROOM (+112 more)

### Community 1 - "auth.tsx"
Cohesion: 0.07
Nodes (83): divTitle(), ACCOUNT_KEY, ageError(), anonTitle(), checkPassword(), confirmError(), createAccountRecord(), credentialOf() (+75 more)

### Community 2 - "fmtNum"
Cohesion: 0.12
Nodes (64): Adding a screen, The one rule: depth has a meaning, fmtNum(), parseDelimited(), AiFillCard(), Editor(), Editor(), Editor() (+56 more)

### Community 3 - "AppView.tsx"
Cohesion: 0.05
Nodes (90): AppView(), AssistantScreen, ChecklistsScreen, CVReviewScreen, isWorker(), PaneBody, sameSig(), TabPane() (+82 more)

### Community 4 - "Phase 5: vector backend and wave-2 tools"
Cohesion: 0.07
Nodes (50): areaSchedule · جدول المساحات والاشتراطات (Area schedule, zoning & parking), bearingTest · قراءة اختبارات التحمل (CBR / DCP / plate-load reader), chwPipe · مواسير المياه المثلجة (Chilled-water pipe sizing), curveSetOut · توقيع المنحنيات (Horizontal curve setting-out), dayworkSheet · يوميات الأعمال الإضافية (Daywork sheet, no rates), detectors · توزيع الكواشف (Detector & call-point spacing), drainSize · مقاسات الصرف والتهوية (DFU drainage & vent sizing), ductSizer · مقاسات الدكت (Duct sizer, equal friction) (+42 more)

### Community 5 - "Moderation & Admin Console"
Cohesion: 0.05
Nodes (95): COMPANIES, ROOMS, JOBS, NOTIFS0, POSTS0, PUB_KARIM, PUB_MONA, SEED_IMG_BEAM (+87 more)

### Community 6 - "updater.ts"
Cohesion: 0.08
Nodes (46): RFC-6238, OTA.md — live web updates, app-updates Storage bucket (<channel>/<version>.zip + manifest.json), @capgo/capacitor-updater plugin (CapacitorUpdater, manual mode), Settings → التحديثات الفورية (active bundle, status, manual check), rel(), applyUpdateNow(), bad() (+38 more)

### Community 7 - "voice-parse.ts"
Cohesion: 0.11
Nodes (34): CONC_PROFILE, answerNumber(), applyAnswers(), Bilingual, defaultWaste(), FIELD, KIND_NAME, kindField() (+26 more)

### Community 8 - "MEP & Cable Tools"
Cohesion: 0.06
Nodes (71): acInstall · فحص تركيب التكييف (AC installation check), cableCheck · الكابل وهبوط الجهد (Cable & voltage-drop check), drainRun · مناسيب غرف التفتيش (Drain run invert schedule + sight rails), ac-site@1 (drain table, minimum slope, ρ), drain-metric@1 / drain-ipc@1 (minimum slopes), iec60364-2009@1 (factor tables with a verified flag per table), nfpa13-2022@1 (sprinkler limits), sprinklerCheck · توزيع وفحص الرشاشات (Sprinkler count & spacing check) (+63 more)

### Community 9 - "Panel"
Cohesion: 0.06
Nodes (103): Module ↔ prototype part map, lucide-react, react, room(), fmtClock(), snapUGC(), AuditSection(), CaseDetail() (+95 more)

### Community 10 - "Rebar BBS & Cutting"
Cohesion: 0.09
Nodes (45): bbs · جدول تفريد وقص الحديد (Bar bending schedule & 12 m cutting optimiser), lapLength · التماسك والوصلات (Development & lap length), Rebar pack (rebar), aci318-19@1 (ACI profile), bs8666-2020@1 (scheduling standard, typed laps), ecp203-2020-bbs@1 (rebar: radius rule, rounding, kg/m, Ld factors), rebar · أوزان الحديد (legacy weight calculator, alias of bbs), Engineering review corrections (§9.1) (+37 more)

### Community 11 - "Supabase Cloud Client"
Cohesion: 0.08
Nodes (65): @capacitor/browser, supabase(), addComment(), closeTicket(), companyScorecard(), contribute(), countJobView(), deleteAccount() (+57 more)

### Community 12 - "CV Audit Engine"
Cohesion: 0.05
Nodes (62): anyScope(), AR_PUNCT, AR_SLIPS, AR_WEAK_LEAD, auditCV(), bigOf(), cleanObject(), conjToPast() (+54 more)

### Community 13 - "CV Parsing & Extraction"
Cohesion: 0.06
Nodes (54): notWork(), analyseBullet(), AR_MASDAR_PAST, cleanPart(), CV_ACTION_AR, CV_ACTION_EN, CV_BULLET, CV_CERT_LIST (+46 more)

### Community 14 - "landing.test.ts"
Cohesion: 0.07
Nodes (52): clamp(), clampSlab(), POUR_DEFAULTS, SLAB_BARS, SLAB_COVER_MM, SLAB_DEFAULT, SLAB_RANGE, SLAB_SPACINGS (+44 more)

### Community 15 - "concrete.tsx"
Cohesion: 0.09
Nodes (54): concrete · حصر وصب الخرسانة (Concrete take-off & pour planner), Striking, curing and cube-test calendar, Cold-joint guard A_max = Q_eff·t_cover/layer, WhatsApp summary summary(doc, lang), TraceStep, CONC_ENGINE, CONC_KINDS, concCalendar() (+46 more)

### Community 16 - "permit.tsx"
Cohesion: 0.06
Nodes (62): Crew roster (kind crew, one per project), liftPlan · خطة الرفع المبسطة (Lift plan), Phase 3: Site management (siteDiary, toolboxTalk + crew, workPermit, full Today strip), hse-intl@1 (OSHA / HSE / EN thresholds, gas limits, power-line table), scaffoldTags · بطاقات السقالات والسلالم (Scaffold, ladder & harness tags), siteDiary · يومية الموقع (Daily site diary), HSE HSG250 (permit-to-work guidance), ISO 7010 (safety signs and pictograms) (+54 more)

### Community 17 - "PDF Page Layout"
Cohesion: 0.18
Nodes (42): Align, anchorX(), basisTable(), boxedText(), cellText(), checksTable(), colophon(), docLayout() (+34 more)

### Community 18 - "Push Notifications Schema"
Cohesion: 0.06
Nodes (26): notifications_inbox, public.notifications, public.admin_warn(), public.inflation_rates, comments_notify, inflation_notify, notifications_a_en, notifications_category (+18 more)

### Community 19 - "SalaryInsight.tsx"
Cohesion: 0.20
Nodes (17): SalaryInsightCard(), X, offList(), TIP_KINDS, ToolTipCard(), X, cached(), DAY (+9 more)

### Community 20 - "Content Schema (Posts, Jobs)"
Cohesion: 0.08
Nodes (44): ballots_tally, comments_author, comments_count, comments_parent, comments_post, company_reviews_author, company_reviews_company, job_contacts_count (+36 more)

### Community 21 - "Profiles & Moderation Schema"
Cohesion: 0.11
Nodes (16): audit_log_at, private.id_of_ref(), private.item_mod, private.my_ref(), private.report_targets, public.admin_accounts(), public.admin_set_staff(), public.audit_log (+8 more)

### Community 22 - "Project Rules (CLAUDE.md)"
Cohesion: 0.05
Nodes (47): CLAUDE.md — EngSpace project memory, admin_accounts — mod_ref list with moderation fields only, admin_delete_content() — permanent delete by admins, admin_directory — admins-only member directory keyed by pid, app.engspace:// deep-link scheme (open/<type>/<id>, auth-callback), Company scorecards (company_ratings, company_scorecard()), delete_my_post() — removes replies, reactions, authorship and the image, edit_my_post() — own post, counts only real text changes (+39 more)

### Community 23 - "package.json"
Cohesion: 0.05
Nodes (51): config, description, devDependencies, autoprefixer@^10.6.1, @babel/parser@^8.0.6, @babel/traverse@^8.0.6, @babel/types@^8.0.6, @capacitor/android@8.5.2 (+43 more)

### Community 24 - "doc/docx.ts"
Cohesion: 0.23
Nodes (26): basisBlock(), block(), checksTable(), dataTable(), documentXml(), frameOf(), headerCells(), isBold() (+18 more)

### Community 25 - "CV Rebuild & Translate"
Cohesion: 0.11
Nodes (42): NO_DICT, dimPhrase(), scopeOf(), trackL2(), CV_FLUFF_TEST, CV_MILITARY_RE, gradeOf(), HEAD (+34 more)

### Community 26 - "AI Proxy (ai-chat)"
Cohesion: 0.11
Nodes (24): db, AiRequest, Chunk, CORS, DEFAULT_MODEL, ERRORS, FALLBACK_MODELS, Feature (+16 more)

### Community 27 - "Prototype Migration Generator"
Cohesion: 0.05
Nodes (37): asm, checker, cycles, declMod, dedent(), dfs(), DROP, dropped (+29 more)

### Community 28 - "Verification Flow"
Cohesion: 0.11
Nodes (45): discForDivision(), discName(), divConflict(), divisionForDisc(), DIVISIONS, divOf(), AV, docSize() (+37 more)

### Community 29 - "host.tsx"
Cohesion: 0.08
Nodes (44): DocPreview (same display list and layout object as export), ExportBar (sticky .foot: معاينة · تصدير PDF · مشاركة), Project profile ToolProject (one profile for every title block), Remnant store «مخزن البواقي» (kind rebarStock, per project), DOCNO_PRESETS, docNoPatternProblem(), formatDocNo(), DocWbs (+36 more)

### Community 30 - "qaqc.tsx"
Cohesion: 0.06
Nodes (71): checklists · قوائم الفحص والاستلام (QA/QC checklists & inspections), jpegsOf(), CATEGORIES, categoryOf(), cleanTemplate(), Custom, customKey(), isUserTemplate() (+63 more)

### Community 31 - "Row Mapping & Hydrate"
Cohesion: 0.12
Nodes (34): addPost(), addReview(), latestShares(), loadAll(), postById(), postJob(), withMedia(), mediaUrl() (+26 more)

### Community 32 - "registry.ts"
Cohesion: 0.12
Nodes (27): Salary & offer tools (offer, net, compare, script, raise, path, contract, move, inflation), SITE_TOOLS, downloadLinks(), env, Landing(), Level(), PRINCIPLES, TOOL_ICONS (+19 more)

### Community 33 - "Level Book Tool"
Cohesion: 0.14
Nodes (31): Pure tool engines (src/domain/tools/*) + lazy tool screens, Two-peg collimation test «اختبار الوتدين», levelBook · دفتر الميزانية (Levelling field book + two-peg test), survey-eng@1 (allowance presets, two-peg limit), has(), LVL_ALLOW_PRESETS, LVL_ENGINE, lvlAdjust() (+23 more)

### Community 34 - "Trade Kit Calculator"
Cohesion: 0.10
Nodes (41): finishTakeoff · حصر التشطيبات (Room-based finishes take-off), masonry · حصر المباني (legacy tool merged into tradeKit), Material request «طلب خامات» (MR, kind materialRequest), Quantities & finishes pack (quantities), Phase 4: MEP and electrical quick checks (acInstall, drainRun, sprinklerCheck, cableCheck), eg-site@1 (trade kit: mixes, waste, hollow-block mortar, sheet size), steelTakeoff · حصر الحديد الإنشائي (Structural steel take-off), takeoffSheet · كشف الحصر (Measurement / take-off sheet) (+33 more)

### Community 35 - "AI CV Review & Redaction"
Cohesion: 0.14
Nodes (27): AiCv, AIX, allowedNumbers(), arr(), both(), draftOf(), factsOf(), forbiddenFinding() (+19 more)

### Community 36 - "README.md — EngSpace"
Cohesion: 0.09
Nodes (20): EngSpace — anonymous career and salary network for Egyptian engineers, Laptop + phone live preview (npm run live, port 8770), name, on, pull_request, push, workflow_dispatch, permissions (+12 more)

### Community 37 - "CV Hiring Panel"
Cohesion: 0.12
Nodes (28): discL2(), ETERM(), posL2(), FIGURE, gradeIntel, GradeTier, hiringPanel(), honestyLine (+20 more)

### Community 38 - "tool-docs.ts"
Cohesion: 0.06
Nodes (58): ResultCard (hero number, pictograms, «طريقة الحساب»), ToolDoc envelope (kind, v, lang, engine, frozen, profile, body, photos, log, audit), LOG_CAP, ProfileSnap, ToolDoc, ToolDocLogEntry, ToolDocStatus, ToolKind (+50 more)

### Community 40 - "CI Workflow Steps"
Cohesion: 0.08
Nodes (32): needs, runs-on, steps, runs-on, steps, runs-on, steps, needs (+24 more)

### Community 41 - "vitest"
Cohesion: 0.09
Nodes (11): vitest, S, auth, calls, base, pkg, names, names (+3 more)

### Community 42 - "Push Delivery (FCM/APNs)"
Cohesion: 0.08
Nodes (40): admin_message — team messages arrive as «فريق EngSpace», Support tickets (support_tickets / ticket_messages, private support bucket), PUSH.md — push notifications, Apple Push Notification service (APNs, iOS), Firebase Cloud Messaging (FCM, Android), Inflation month notice, private.kick_push() + engspace-push-sweep cron, Private message notices (+32 more)

### Community 43 - "Text Guard (Language Filter)"
Cohesion: 0.11
Nodes (31): AR_HATE, AR_HATE_ADDR, AR_INSULTS, AR_MILD, AR_NAME_EXCEPTIONS, AR_PREFIX, AR_PROFANITY, AR_PROFANITY_PHRASES (+23 more)

### Community 45 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, @capacitor/app@8.1.2, @capacitor/browser@8.0.5, @capacitor/core@8.5.2, @capacitor/filesystem@8.1.4, @capacitor/keyboard@8.0.6, @capacitor/preferences@8.0.1, @capgo/capacitor-updater@8.52.1 (+28 more)

### Community 46 - "render.ts"
Cohesion: 0.07
Nodes (36): Ctx, DrawOptions, drawPage(), fitRect(), imageKey(), DocFont, DrawPage, Ink (+28 more)

### Community 47 - "Release Builds Workflow"
Cohesion: 0.09
Nodes (30): runs-on, steps, GH_REPO, GH_TOKEN, GOOGLE_SERVICES_JSON, TAG, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_PUBLISHABLE_KEY (+22 more)

### Community 48 - "PanelViews.tsx"
Cohesion: 0.11
Nodes (31): CV report executive snapshot + collapsible action plan, bullet(), coreXml(), documentXml(), DOCX_MIME, draftDocx(), esc(), headingOf() (+23 more)

### Community 49 - "Media Upload Function"
Cohesion: 0.10
Nodes (36): Inspection photo removal (x-media-action: remove, media_removable), ascii(), check(), Chunk, concat(), CORS, handle(), json() (+28 more)

### Community 50 - "Test React Stubs"
Cohesion: 0.07
Nodes (10): jsx(), jsxDEV(), jsxs(), Component, createContext(), c, Fragment, lazies (+2 more)

### Community 51 - "tool-store.ts"
Cohesion: 0.07
Nodes (24): DOC_GUARD, isToolDoc(), isToolTomb(), jsonbBytes(), mergeDoc(), MergeOut, plainText(), SHARD_GUARD (+16 more)

### Community 52 - "palette.test.ts"
Cohesion: 0.11
Nodes (34): isPaletteKey(), openPalette(), paletteHint(), PaletteHost(), PalettePanel, GROUP_ICON, Icon, iconOf() (+26 more)

### Community 54 - "helpers.ts"
Cohesion: 0.16
Nodes (15): ROLES, TABS, ADMIN_PW, demoAs(), newMember(), noClipped(), noCrash(), noOverflow() (+7 more)

### Community 55 - "Seed Accounts Workflow"
Cohesion: 0.07
Nodes (26): default, description, options, required, type, PROJECT_REF, SEED_API_URL, SUPABASE_ACCESS_TOKEN (+18 more)

### Community 56 - "Salary Explorer Schema"
Cohesion: 0.17
Nodes (13): public.salary_bands(), public.salary_shares, salary_shares_author, salary_shares_cell, private.has_shared(), private.share_rate_limit(), public.my_salary_status(), public.salary_explorer() (+5 more)

### Community 57 - "npm Scripts"
Cohesion: 0.07
Nodes (28): scripts, build, cap:sync, check, db:admin, db:env, db:functions, db:reset (+20 more)

### Community 58 - "App.tsx"
Cohesion: 0.12
Nodes (22): react-dom, AdminGate, AdminView, App(), ErrorBoundary, installPressFeedback(), Landing, loadTheme() (+14 more)

### Community 59 - "AI.md — «المهندس الذكي» Smart Engineer (v0.29.0)"
Cohesion: 0.11
Nodes (25): AI.md — «المهندس الذكي» Smart Engineer (v0.29.0), private.ai_config (enabled, daily_limit, model, model_light), ai_quota() — remaining units for the quota chip, ai_rate() — 👍 / 👎 per feature, ai_refund() — unit back when the model fails before the first word, ai_take() — takes one unit (money:false for supervisors), ai_tokens() — token counts only, Daily AI allowance (25 per Cairo day per member) (+17 more)

### Community 60 - "ui/kit.tsx"
Cohesion: 0.07
Nodes (38): iso(), DRN_ENGINE, Body, build(), compute(), m3(), mm(), module (+30 more)

### Community 61 - "native/push.ts"
Cohesion: 0.11
Nodes (27): @capacitor/push-notifications@8.1.3, @capacitor/push-notifications, COMMUNITY, DEFAULT_PREFS, JOBS, NOTIF_CATEGORIES, notifCategory, notifPref() (+19 more)

### Community 62 - "harness.ts"
Cohesion: 0.09
Nodes (11): html, modules, sources, src, localStorage, store, names, names (+3 more)

### Community 63 - "native.ts"
Cohesion: 0.11
Nodes (20): @capacitor/haptics@8.0.2, @capacitor/share@8.0.3, @capacitor/splash-screen@8.0.2, @capacitor/status-bar@8.0.4, @capacitor/haptics, @capacitor/share, @capacitor/splash-screen, @capacitor/status-bar (+12 more)

### Community 64 - "ipc.tsx"
Cohesion: 0.08
Nodes (41): colIndex(), decode(), ReadSheet, readXlsx(), textOf(), applyMeasured(), BOQ_ENGINE, BoqField (+33 more)

### Community 65 - "Native Camera Flow"
Cohesion: 0.16
Nodes (20): @capacitor/camera@8.2.5, @capacitor/camera, PHOTO_NOTES, useCameraShot(), useImagePicker(), cameraAccess(), isCancel(), isDenied() (+12 more)

### Community 66 - "Image Compression"
Cohesion: 0.16
Nodes (17): canEncodeWebp(), compressCanvas(), Compressed, compressImage(), dataUrlToBlob(), decode(), Decoded, encode() (+9 more)

### Community 67 - "Media Privacy Schema"
Cohesion: 0.13
Nodes (15): private.photo_guard — profile photo must be the member's own avatar upload, media_uploads_open, media_uploads_owner, posts_z_media, private.kick_media(), private.media_uploads, private.photo_guard(), private.post_media_in() (+7 more)

### Community 68 - "Security Armor Schema"
Cohesion: 0.11
Nodes (22): public.member_state, comments_a_rate, company_reviews_a_rate, job_views_account, jobs_a_rate, member_state_a_keys, messages_a_rate, posts_a_rate (+14 more)

### Community 69 - "settle"
Cohesion: 0.19
Nodes (14): CRASH, DOMAIN, publish(), settle(), tab(), layer(), openFirstPost(), authorFlow() (+6 more)

### Community 70 - "Deploy DB Steps"
Cohesion: 0.09
Nodes (23): env, runs-on, steps, ADMIN_EMAIL, APNS_KEY_ID, APNS_KEY_P8, APNS_TEAM_ID, FCM_SERVICE_ACCOUNT (+15 more)

### Community 71 - "i18n.ts"
Cohesion: 0.12
Nodes (34): AR_CHARS, arResidue(), attrSkip(), DICT, elText(), fillPattern(), freeText(), I18N (+26 more)

### Community 72 - "OCR & Vendor Loading"
Cohesion: 0.10
Nodes (23): mammoth 1.8 → 1.13 upgrade (GHSA-rmjr-87wv-gf87), extractCV(), isBoldFont(), ChooserState, IMAGE_ERRORS, imageAccess(), imageRatio(), OPTIONS (+15 more)

### Community 73 - "i18n Build & Vitest Config"
Cohesion: 0.29
Nodes (12): buildDict(), [cmd = "build", ...args], contentKeys(), kid(), lines(), loadExtra(), loadKeys(), loadTr() (+4 more)

### Community 74 - "Migration Analyzer Script"
Cohesion: 0.10
Nodes (19): brandView, checker, declOf, fs, fwdEval, host, inFn(), out (+11 more)

### Community 75 - "Messaging Schema"
Cohesion: 0.16
Nodes (18): messages_thread, private.in_thread(), private.messages, private.threads, public.my_threads(), public.send_message(), public.set_thread_identity(), public.start_thread() (+10 more)

### Community 76 - "Brand Mark Rendering"
Cohesion: 0.10
Nodes (19): E+S brand mark (src/ui/brand-mark.json) and icon generation, data, markPolys(), markSvg(), pts(), C, { chromium }, font (+11 more)

### Community 77 - "Num"
Cohesion: 0.09
Nodes (61): CATS, TOOLS, authorOf(), cleanName(), displayName(), gx(), TRUST_FOOTNOTE, TRUST_POLICY (+53 more)

### Community 78 - "bbs.tsx"
Cohesion: 0.12
Nodes (24): DOCX_MIME, DocBlock, BBS_DIAMETERS, BBS_SHAPES, cutPieces(), shapeOf(), barPaths(), BarStrip() (+16 more)

### Community 79 - "i18n String Extractor"
Cohesion: 0.14
Nodes (14): byKind, hasProp(), inRegexCtx(), inType(), isBilingual(), isContent(), keys, OUT (+6 more)

### Community 80 - "PDF Writer"
Cohesion: 0.12
Nodes (17): encodeIndexed(), hexRgb(), LUTS, packIndexed(), paletteLut(), unpackIndexed(), fixedMeasurer, enc (+9 more)

### Community 81 - "Support Tickets Schema"
Cohesion: 0.17
Nodes (11): public.admin_directory(), public.admin_directory_set_staff(), public.admin_message(), public.open_ticket(), public.reply_ticket(), public.staff_reply_ticket(), public.staff_set_ticket_status(), public.staff_tickets() (+3 more)

### Community 82 - "Net Pay & Offers"
Cohesion: 0.29
Nodes (13): evaluateOffer(), MEDICAL_VALUE, offerNet(), offerPackage(), percentileOf(), round500(), annualTax(), BRACKET_LOSS (+5 more)

### Community 83 - "CV HR Assessment"
Cohesion: 0.15
Nodes (16): CV_SAMPLE_AR, CV_SAMPLE_EN, CV_SAMPLE_FRESH, CV_UNIS, candidateGender(), egyptian(), EMPLOYERS, hrAssessment (+8 more)

### Community 85 - "menu.tsx"
Cohesion: 0.15
Nodes (26): Adding a screen, Design review 2026-12 and the menu system (القائمة المنبثقة), How the review was done, Wave 1 — fixes that change no layout (commit «Design review wave 1»), Wave 2 — the menu system (`src/ui/menu.tsx`), Anchor, filterOptions(), ListProps (+18 more)

### Community 86 - "publish.mjs"
Cohesion: 0.10
Nodes (15): st, out, env, r, st, base, bytes, dist (+7 more)

### Community 87 - "Scorecards & Raises Schema"
Cohesion: 0.10
Nodes (16): authorship_account, private.authorship, public.is_mine(), public.delete_my_account(), authorship_drop_raises, company_ratings_company, private.drop_raise_reports(), private.raise_rate_limit() (+8 more)

### Community 88 - "Realtime Feed Schema"
Cohesion: 0.19
Nodes (13): comments_feed_new, comments_moderation, company_reviews_moderation, jobs_moderation, posts_moderation, private.feed_comment_new(), private.feed_moderation(), private.profile_ping() (+5 more)

### Community 89 - "ui-style.ts"
Cohesion: 0.17
Nodes (16): How it is built, OPTIONS, UiStylePicker(), BASE_COLOR, current, DEFAULT_STYLE, earlyMode(), listeners (+8 more)

### Community 90 - "env"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, env, if, runs-on, steps, BRANCH (+35 more)

### Community 91 - "Gradual Typing Scripts"
Cohesion: 0.12
Nodes (12): fs, path, ts, walk(), files, fs, path, edit() (+4 more)

### Community 92 - "templates.tsx"
Cohesion: 0.09
Nodes (48): REV_MAX_LEN, Envelope, ParsedTemplateFile, parseTemplateFile(), Sign, TEMPLATE_FILE_PROBLEM, TemplateFileProblem, newDocId() (+40 more)

### Community 93 - "ai-service.ts"
Cohesion: 0.15
Nodes (19): FormKind, X, useQuota(), AiAsk, AiError, AiFeature, AiResult, ask() (+11 more)

### Community 94 - "EngSpace Tools master blueprint (TOOLS-BLUEPRINT.md)"
Cohesion: 0.08
Nodes (32): EngSpace Tools master blueprint (TOOLS-BLUEPRINT.md), crewPlanner · تخطيط العمالة والمدة (Crew size & duration planner), cvreview · مراجعة السيرة الذاتية (CV review, the only HR tool), DocList (windowed list of saved documents), Salary & offers pack «الراتب والعروض» 💲 (money), Workforce quick tools pack (workforce), Phase 0 ✅: research briefs and groundwork (num-input, share-cancel, glyph preload), Phase 1: Foundation (registry/gate, Tools tab, store, projects, UI kit, document kit, QA/QC) (+24 more)

### Community 95 - "Smoke Render Tests"
Cohesion: 0.14
Nodes (8): crawl(), fakeEvent, handlerErrors, render(), seen, setups, signIn(), signInAs()

### Community 96 - "TypeScript Config"
Cohesion: 0.13
Nodes (14): compilerOptions, isolatedModules, jsx, lib, module, moduleResolution, noEmit, noImplicitAny (+6 more)

### Community 97 - "phone-server.mjs"
Cohesion: 0.11
Nodes (14): args, buildStamp(), COMPRESS, DIST, LAN, NO_STORE, PORT, resolveFile() (+6 more)

### Community 98 - "ipc-calc.ts"
Cohesion: 0.15
Nodes (16): computeIpc(), fin(), fmt(), IPC_ENGINE, IpcDeduction, IpcIssue, IpcItem, IpcLine (+8 more)

### Community 99 - "site-tools.tsx"
Cohesion: 0.23
Nodes (20): concreteMaterials(), convert, Element, elementVolume(), masonry(), MIX, REBAR_SIZES, rebarKgPerM() (+12 more)

### Community 100 - "Verification Schema"
Cohesion: 0.24
Nodes (7): public.decide_verification(), public.submit_verification(), public.verification_orphans(), public.verification_requests, public.withdraw_verification(), verification_one_pending, verification_queue

### Community 101 - "Company Scorecard UI"
Cohesion: 0.35
Nodes (10): Agg, demoScorecard(), FactorId, factorOf(), FACTORS, nearest(), SCORE_MIN, scorecardOf() (+2 more)

### Community 102 - "UI Crawler Tool"
Cohesion: 0.31
Nodes (10): act(), auditArabic(), crawlState(), elements(), handled(), reach(), report(), reset() (+2 more)

### Community 104 - "ai-tools.spec.ts"
Cohesion: 0.22
Nodes (3): CASES, FORMS, ANSWER

### Community 105 - "SECURITY.md — security and media rules"
Cohesion: 0.08
Nodes (20): Phase 3: admin console as its own web app behind MFA, Phase 4: store releases, Realtime private channels (member:<id>, feed, staff), Phase 1 follow-ups (strict TypeScript, pdf.js 4/5, lazy English dictionary, admin web app), Phase 2 follow-ups (realtime, push, media sweep, pagination, iOS CI, admin web app), SECURITY.md — security and media rules, Job views count once per member per job per day, media_register() upload quotas (+12 more)

### Community 106 - "AssistantScreen.tsx"
Cohesion: 0.17
Nodes (19): AssistantScreen(), ChatMsg, key(), load(), save(), STARTERS, toolsNamed(), turnsFor() (+11 more)

### Community 107 - "raises.ts"
Cohesion: 0.67
Nodes (5): addMonths(), cumulative(), monthsBetween(), realHistory(), Series

### Community 108 - "test-accounts.mjs"
Cohesion: 0.08
Nodes (19): Playwright e2e suite (iPhone 15 + Pixel 7 profiles, E2E_LIVE / E2E_WEBKIT), Seeded test accounts (@engspace.test, ten roles), chromiumUse, { defaultBrowserType: _a, ...iphoneNoEngine }, { defaultBrowserType: _b, ...pixel }, { defaultBrowserType: _c, ...desktop }, iphone, env (+11 more)

### Community 110 - "sheets.tsx"
Cohesion: 0.08
Nodes (64): BACKEND, isCloud(), areaOf, citiesOf(), CITY_COUNT, cityName(), cityOf(), DATASET (+56 more)

### Community 111 - "friendly"
Cohesion: 0.16
Nodes (17): currentPersona(), e164(), friendly(), markContacted(), myProfile(), saveProfile(), setAvatar(), setPassword() (+9 more)

### Community 112 - "AI Response Schemas"
Cohesion: 0.15
Nodes (10): FORM_KINDS, FormKind, PROMPT_VERSION, PROMPTS, A(), CV_DOC, CV_REVIEW_SCHEMA, FORM_SCHEMAS (+2 more)

### Community 113 - "Publish Workflow Inputs"
Cohesion: 0.20
Nodes (10): default, description, required, channel, push_body_en, workflow_dispatch, default, description (+2 more)

### Community 114 - "Admin Cloud Adapter"
Cohesion: 0.42
Nodes (9): admin, accountsOf(), auditOf(), DETAIL, loadAdmin(), modOf(), ms(), reportsOf() (+1 more)

### Community 115 - "Publish Workflow Env"
Cohesion: 0.22
Nodes (9): NOTES, P_BODY, P_BODY_EN, P_TITLE, P_TITLE_EN, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_SUPABASE_URL (+1 more)

### Community 116 - "xlsx.ts"
Cohesion: 0.07
Nodes (47): agrees(), BUILTIN_FMT, cellsOf(), cellXml(), clean(), colName(), COLOR, coreXml() (+39 more)

### Community 117 - "tools-wbs.test.ts"
Cohesion: 0.16
Nodes (17): 1. Tools by discipline, 2. Omnisearch (Ctrl/⌘K), 4. CV review (AI side), 5. Voice take-off, Tests, v0.40.0 — Omnisearch, disciplines, 1:1 exports, voice take-off, headerOf(), ToolHeader (+9 more)

### Community 118 - "office-workbooks.test.ts"
Cohesion: 0.22
Nodes (4): module, module, consistent(), fixed

### Community 119 - "Publish Workflow Steps"
Cohesion: 0.25
Nodes (8): steps, if, name, run, uses, with, cache, node-version

### Community 120 - "qto.tsx"
Cohesion: 0.15
Nodes (22): XCell, XFmt, XRow, blank(), blankLine(), Body, build(), compute() (+14 more)

### Community 121 - "Publish Job Config"
Cohesion: 0.29
Nodes (7): CHANNEL, PROJECT_REF, SUPABASE_ACCESS_TOKEN, jobs, publish, env, runs-on

### Community 122 - "Node TS Config"
Cohesion: 0.29
Nodes (6): ./tsconfig.json, compilerOptions, allowImportingTsExtensions, types, extends, include

### Community 123 - "public.profiles"
Cohesion: 0.13
Nodes (19): on_auth_user_created, private.author_snapshot(), private.can_act(), private.handle_new_user(), private.profile_guard(), private.touch_updated_at(), profiles_guard, profiles_touch (+11 more)

### Community 124 - "Checklists E2E"
Cohesion: 0.60
Nodes (4): build(), builder(), downloadPdf(), insp()

### Community 125 - "Publish Workflow Header"
Cohesion: 0.33
Nodes (5): concurrency, name, on, permissions, contents

### Community 126 - "doc-controls.test.ts"
Cohesion: 0.12
Nodes (31): applyDocControls(), cleanRev(), cleanSign(), cleanTitleExtras(), controlsForHash(), defaultSign(), DocControls, DOCNO_DEFAULT (+23 more)

### Community 127 - "Product scope review (§9.3)"
Cohesion: 0.09
Nodes (22): Calculation-basis block {k:'basis'} on every calculation PDF, Truck log «سجل الخلاطات» (pour-day ticket log), coolingLoad · حمل التبريد واختيار الوحدات (Cooling load & unit selection), cubeLog · سجل مكعبات الخرسانة (Concrete cube register), hotConcrete · حرارة الخرسانة صيفًا (Fresh-concrete temperature planner), irRegister · سجل طلبات الاستلام (IR / WIR / MIR register), meetingMinutes · محضر اجتماع (Meeting minutes), Owner actions (code texts and reviewers) (+14 more)

### Community 128 - "Broadcast Input"
Cohesion: 0.40
Nodes (5): default, description, required, type, broadcast

### Community 129 - "register.tsx"
Cohesion: 0.05
Nodes (66): addDays(), Check, num(), AIR, ceilStep(), DUCT_ENGINE, ductFriction(), DuctLimits (+58 more)

### Community 130 - "Document hash and fingerprint «بصمة المستند»"
Cohesion: 0.90
Nodes (3): canonical(), contentHash(), sha256Hex()

### Community 132 - "qto-calc.ts"
Cohesion: 0.12
Nodes (22): computeQto(), deductionsOf(), f3(), grossOf(), pos(), QTO_ENGINE, QtoDeduct, QtoItem (+14 more)

### Community 133 - "Notes Input"
Cohesion: 0.50
Nodes (4): notes, default, description, required

### Community 134 - "Push Body Input"
Cohesion: 0.50
Nodes (4): push_body, default, description, required

### Community 135 - "Push Title Input"
Cohesion: 0.50
Nodes (4): push_title, default, description, required

### Community 136 - "Push Title (EN) Input"
Cohesion: 0.50
Nodes (4): push_title_en, default, description, required

### Community 138 - "pgTAP Push Tests"
Cohesion: 0.50
Nodes (3): claimed, th, tk

### Community 171 - "Document kit src/doc (DocSpec → docLayout → backends)"
Cohesion: 0.08
Nodes (15): Colophon (technical data only: profiles, engines, SHA-256), Excel & CSV export (docXlsx / docCsv), Issuer title block «خرطوشة», Paged tables with «يُرحّل / ما قبله» carry-forward rows, ColophonData, DocBackend, DocCol, DocMeta (+7 more)

### Community 172 - "SceneDelegate"
Cohesion: 0.29
Nodes (3): Capacitor, SceneDelegate, UIKit

### Community 173 - "export-parity.test.ts"
Cohesion: 0.27
Nodes (11): 3. Word and Excel mirror the PDF, specDocx(), stylesXml(), fingerprint(), stripIsolates(), docxText(), expected(), norm() (+3 more)

### Community 174 - "deploy-db.yml"
Cohesion: 0.13
Nodes (14): default, description, required, concurrency, admin_email, name, on, push (+6 more)

### Community 175 - "mfa.ts"
Cohesion: 0.20
Nodes (16): assurance(), clean(), enroll(), Enrolment, Factor, factors(), fail(), gateState (+8 more)

### Community 176 - "toolbox.tsx"
Cohesion: 0.09
Nodes (31): rfiLog · سجل الاستفسارات والاعتمادات (RFI, submittal & transmittal register), TBT_ENGINE, str(), strs(), custodyFromAi(), module, Body, build() (+23 more)

### Community 177 - "TopBar.tsx"
Cohesion: 0.32
Nodes (6): Modules written by hand in Phase 1 (main, App, TopBar, ScreenLoading, vendor, ocr, i18n), TopBar(), Window, accentHex(), ACCENTS, THEMES

### Community 178 - "ipc · المستخلص الجاري 💲 (Interim payment certificate)"
Cohesion: 0.37
Nodes (12): delayPenalty · غرامات التأخير 💲 (Delay penalty), finalAccount · الحساب الختامي 💲 (Final account), ipc · المستخلص الجاري 💲 (Interim payment certificate), Contracts & payments pack «العقود والمستخلصات» 💲 (contracts), Phase 4b: money tools straight after the W1 gate (ipc, voRegister, subStatement), Phase 6: Office and money (ipc, voRegister, tool_docs, doc_receipts), priceAdjust · فروق الأسعار 💲 (Price adjustment), rateAnalysis · تحليل سعر البند 💲 (Unit-rate build-up) (+4 more)

### Community 179 - "strict-check.mjs"
Cohesion: 0.21
Nodes (9): base, BASELINE, explicitAny(), now, posix(), problems, ROOT, strictErrors() (+1 more)

### Community 180 - "MIGRATION.md — Phase 1 prototype migration"
Cohesion: 0.27
Nodes (9): MIGRATION.md — Phase 1 prototype migration, Dead logo controls removed after the brand board, i18n extract / build scripts ported to Node, pdf.js CVE-2024-4367 fix (getDocument with isEvalSupported: false), Phase 1: single-file prototype → bundled Vite + React + TypeScript, tar dependency override (patched version), v24 single-file prototype (27 script parts, one global scope), Source layout (src/app, features, ui, domain, lib, data, i18n, styles) (+1 more)

### Community 184 - "The website (Cloudflare Pages)"
Cohesion: 0.33
Nodes (5): Custom domain (engspace.org), One-time setup (owner), The public page, The website (Cloudflare Pages), What the workflow also does

### Community 188 - "native-camera-config.test.ts"
Cohesion: 0.67
Nodes (3): file(), plist(), manifest()

### Community 191 - "«ناعم» — the Soft UI style"
Cohesion: 0.33
Nodes (5): Colour, How it was verified (v0.41), Interaction, Performance, «ناعم» — the Soft UI style

### Community 192 - "live-update-ui.test.ts"
Cohesion: 0.50
Nodes (3): base, find(), flat()

### Community 194 - "Account deletion wipes the device store (toolStore.destroy)"
Cohesion: 0.40
Nodes (3): incident · الحوادث ومؤشرات السلامة (Incident report + TRIR/LTIFR), Egyptian PDPL 151/2020 (personal data protection), destroyToolStore()

### Community 197 - "The editable workstation (v0.39) — architectural report"
Cohesion: 0.40
Nodes (4): Decisions worth knowing, The editable workstation (v0.39) — architectural report, Verification, What changed, by layer

### Community 198 - "update-banner.test.ts"
Cohesion: 0.40
Nodes (4): apply, find(), flat(), ready

### Community 199 - "clean"
Cohesion: 0.67
Nodes (3): clean(), coreXml(), esc()

## Ambiguous Edges - Review These
- `fieldDensity · الكثافة الحقلية (Field density & compaction QC)` → `Phase 5: vector backend and wave-2 tools`  [AMBIGUOUS]
  docs/TOOLS-BLUEPRINT.md · relation: references
- `finishTakeoff · حصر التشطيبات (Room-based finishes take-off)` → `Phase 5: vector backend and wave-2 tools`  [AMBIGUOUS]
  docs/TOOLS-BLUEPRINT.md · relation: references
- `Technical office pack «المكتب الفني» (office)` → `Tools tab ToolsTab (Today strip, search, «الأخيرة», packs)`  [AMBIGUOUS]
  docs/TOOLS-BLUEPRINT.md · relation: references
- `Phase 2: Field core (tradeKit, concrete, bbs, levelBook, units)` → `Simple mode «وضع مبسّط» (one colloquial question per screen)`  [AMBIGUOUS]
  docs/TOOLS-BLUEPRINT.md · relation: references
- `takeoffSheet · كشف الحصر (Measurement / take-off sheet)` → `Phase 5: vector backend and wave-2 tools`  [AMBIGUOUS]
  docs/TOOLS-BLUEPRINT.md · relation: references
- `Phase 4b: money tools straight after the W1 gate (ipc, voRegister, subStatement)` → `Phase 6: Office and money (ipc, voRegister, tool_docs, doc_receipts)`  [AMBIGUOUS]
  docs/TOOLS-BLUEPRINT.md · relation: references

## Knowledge Gaps
- **10 isolated node(s):** `PackageDescription`, `RFC-6238`, `./tsconfig.json`, `{ s: S_POLY, bar: BAR_POLY, box: MARK_BOX, brand: BRAND }`, `Egyptian VAT Law 157/2025 (amending Law 67/2016)` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1262 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **51 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CLAUDE.md — EngSpace project memory` connect `Project Rules (CLAUDE.md)` to `AppView.tsx`, `updater.ts`, `AI Proxy (ai-chat)`, `registry.ts`, `Level Book Tool`, `AI CV Review & Redaction`, `README.md — EngSpace`, `CV Hiring Panel`, `Push Delivery (FCM/APNs)`, `deploy-db.yml`, `PanelViews.tsx`, `Media Upload Function`, `MIGRATION.md — Phase 1 prototype migration`, `AI.md — «المهندس الذكي» Smart Engineer (v0.29.0)`, `Zoom lock (v0.1.8: viewport meta, touch-action, gesture listeners, native views)`, `harness.ts`, `native.ts`, `Brand Mark Rendering`, `Num`, `CV HR Assessment`, `ai-service.ts`, `EngSpace Tools master blueprint (TOOLS-BLUEPRINT.md)`, `ai-tools.spec.ts`, `SECURITY.md — security and media rules`, `test-accounts.mjs`, `client.ts`, `Admin Cloud Adapter`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppView()` (e.g. with `2. Omnisearch (Ctrl/⌘K)` and `jobStats0()`) actually correct?**
  _`AppView()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PackageDescription`, `RFC-6238`, `./tsconfig.json` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `stack.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04174615643586578 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `stack.tsx`, `register.tsx`, `AppView.tsx`, `qto-calc.ts`, `updater.ts`, `voice-parse.ts`, `MEP & Cable Tools`, `Rebar BBS & Cutting`, `landing.test.ts`, `concrete.tsx`, `permit.tsx`, `package.json`, `AI Proxy (ai-chat)`, `host.tsx`, `qaqc.tsx`, `Row Mapping & Hydrate`, `registry.ts`, `Level Book Tool`, `Trade Kit Calculator`, `AI CV Review & Redaction`, `Push Delivery (FCM/APNs)`, `Document kit src/doc (DocSpec → docLayout → backends)`, `export-parity.test.ts`, `mfa.ts`, `toolbox.tsx`, `PanelViews.tsx`, `Media Upload Function`, `tool-store.ts`, `palette.test.ts`, `updater-flow.test.ts`, `v21.test.ts`, `native-camera-config.test.ts`, `ui/kit.tsx`, `native/push.ts`, `native.ts`, `live-update-ui.test.ts`, `Native Camera Flow`, `Image Compression`, `post-author.test.ts`, `ipc.tsx`, `harness.ts`, `update-banner.test.ts`, `i18n.ts`, `v22.test.ts`, `bbs.tsx`, `PDF Writer`, `Net Pay & Offers`, `CV HR Assessment`, `menu.tsx`, `ui-style.ts`, `Gradual Typing Scripts`, `templates.tsx`, `EngSpace Tools master blueprint (TOOLS-BLUEPRINT.md)`, `Smoke Render Tests`, `phone-server.mjs`, `ipc-calc.ts`, `site-tools.tsx`, `Company Scorecard UI`, `AssistantScreen.tsx`, `raises.ts`, `xlsx.ts`, `tools-wbs.test.ts`, `office-workbooks.test.ts`, `doc-controls.test.ts`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `fieldDensity · الكثافة الحقلية (Field density & compaction QC)` and `Phase 5: vector backend and wave-2 tools`?**
  _Edge tagged AMBIGUOUS (relation: references) - confidence is low._
- **What is the exact relationship between `finishTakeoff · حصر التشطيبات (Room-based finishes take-off)` and `Phase 5: vector backend and wave-2 tools`?**
  _Edge tagged AMBIGUOUS (relation: references) - confidence is low._