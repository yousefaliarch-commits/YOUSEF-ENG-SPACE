# Design review 2026-12 and the menu system (القائمة المنبثقة)

The owner asked for a review of every screen, button and word, and approved two things that came out of it: the fixes,
and «الفلتر زرار بيفتح قائمة» as the one way to choose in the app. The design lives on the canvas
(claude.ai artifact «EngSpace — هوية التصميم v2»: pages Menus, Review, Audit). This file records what was found, what
was built and the rules a new screen follows.

## How the review was done

- **Measured, then looked at.** 101 routes (every tab, pushed screen, tool, document, calculator sheet, the admin console,
  sign-in, the public page, supervisor / HR / owner views) captured in demo mode on Pixel 7 Arabic, Pixel 7 English and a
  1440 × 900 desktop. A DOM pass recorded every control (size, label), every visible text run (font size, weight,
  truncation), every chip row and native select. Then 85 screen entries were reviewed by eye with the measurements beside
  them; every P0 / P1 was checked against the data or the code before it was reported.
- **Result:** 504 findings (2 P0, 150 P1, 287 P2, 65 P3), 319 copy rewrites, 165 places that become menus — traced to
  11 root causes (type scale, translation by context, number direction, touch size, «صافي», hierarchy, one primary
  button, navigation, real bugs, copy tone, and the choice system itself).
- **Measured facts:** 29 distinct font sizes in the Arabic UI, 35 % of UI text under 12 px; 877 controls under 44 px on
  phones; 126 chip rows on 39 screens (36 of them hid options off-screen, the QTO work type and the concrete element type
  hid the *chosen* one); 21 native `<select>`s.

## Wave 1 — fixes that change no layout (commit «Design review wave 1»)

- Calculator links (`#app/tool/net`, `offer`, `units`…) open the calculator sheet through `openTool` (same gate), never
  the empty document list (`parseHash` → `sheetTool`).
- Sheet scrim: no live backdrop blur.
- Translator (`src/i18n/i18n.ts`): a short pattern (`p.w <= 8`) whose capture spans a list separator is only a fallback —
  the segment-by-segment reading wins when it leaves less Arabic («… · منذ يوم» → "… · A day ago"). Placeholders and labels
  of member-typed fields (`textarea`, `translate="no"`) are translated (`attrSkip`): their content never is.
- One Arabic word, its real meaning (`i18n/extra.tsv`): العرض = Width, المراجعات = Checks, الحجم = Volume, السابق =
  Previous, المنفّذ = Performer; Follow buttons use `say(app, L2("متابعة", "Follow"))`; «غرفة التفتيش» (manhole) and
  «سعر الوحدة» (unit rate) on screen; day plurals `{0|day|days}`; ordinal grades.
- Month names follow the interface language (`Intl.DateTimeFormat(uiLocale())`): member directory, tickets, raise tracker.
- New documents created in English get an English default title (`tr(mod.defaultTitle(body))`).
- «صافي» on every salary figure (reply average, company cards, admin chart, job-match notices).
- Notification text goes through `bidi()`; a figure or range never breaks at its dash (`white-space: nowrap`).
- Trade kit: lucide icons, no emoji. Money calculators and the composer: professional Arabic, no colloquial.
- Tests: `tests/design-review.test.ts`.

## Wave 2 — the menu system (`src/ui/menu.tsx`)

| Situation | Component | Example |
|---|---|---|
| 2–3 short options switched often | segmented (`Pick` / `Seg`, unchanged) | لك · الكل · المحفوظة |
| any filter on a list of results | `MenuButton` in a `FilterBar` | Jobs: التخصص · المسار · المسمى · المنطقة · الترتيب |
| 4+ options or long labels in a form / document | `MenuField` (`Pick` does it by itself) | رتبة الخرسانة، نوع العنصر، الصنعة، المشروع |
| more than 8 options | the list shows a search box (Arabic normalised) | المسارات، المحافظات، المدن |
| options on levels | grouped list (`group`) | المحافظة by region, المدينة by kind |
| many sections on one screen | `TitleMenu` (phones) | لوحة الإدارة (11 sections, grouped) |

- **Phones:** bottom sheet, 52 px rows, handle, title, close, `max-height: 78%`. **Desktop** (≥ 1024 px and a fine
  pointer): popover under the button, at least as wide, flips above when there is no room, 40 px rows.
- **Single choice** closes on the pick; tapping the chosen row clears a clearable filter; a clearable filter with a value
  shows «مسح» in the header. **Several** keep the list open with «مسح» and «عرض النتائج». «الكل» is never a row.
- **The button says the value:** nothing → the filter's name; one → «الاسم: القيمة» (or the value alone, `valueOnly`);
  several → the name and a count. `data-active="true"` when it holds a value.
- **Keyboard:** ↑ ↓ Home End move, Esc closes, focus returns to the button. The chosen row takes focus; on a desktop the
  search box comes next (a phone never raises its keyboard on open).
- **Accessibility:** `aria-haspopup="listbox"`, `aria-expanded`, `role="listbox"` / `option` with `aria-selected`,
  groups with `role="group"`, counts in `<bdi dir="ltr">`; marks are white on `solid` (≥ 4.5 : 1 in both modes).
- **Motion** (`app.css` `.menu-*`): sheet `translateY` on `--spring-snap`, popover scale .96 → 1 + opacity, 120–220 ms
  out; transform / opacity only; reduced motion → opacity. No blur. **Soft** (`html[data-style="soft"]`): a filter with a
  value presses in, a menu field is a well, the open list sits on the canvas colour.
- **Applied:** Jobs, Market salaries / companies, Community, Notifications, every `Pick` with more than three options in
  the tool documents, the trade kit's trade, the document project picker, the location picker (`GovPicker`), the admin
  console on phones.
- Tests: `tests/menu.test.ts` (button text, search, sections, toggling, keys), `e2e/menus.spec.ts`.

## Adding a screen

Use `MenuButton` for every filter (inside a `FilterBar`), `Pick` or `MenuField` for choices in a form, `TitleMenu` when a
screen has four or more sections. Never a sideways row of chips for more than three options, never a native `<select>`.
