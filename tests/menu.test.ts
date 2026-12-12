// القائمة المنبثقة (src/ui/menu.tsx): what the button says, search, sections, toggling and keyboard order — the pure parts.
import { test, expect } from "vitest";
import { SEARCH_FROM, filterOptions, nextIndex, sections, selectedIds, toggled, triggerText, type MenuOption } from "../src/ui/menu";

const TRACKS: MenuOption[] = [
  { id: "site", label: "موقع / تنفيذ" },
  { id: "tech", label: "مكتب فني" },
  { id: "qs", label: "عقود وحصر (QS)" },
  { id: "bim", label: "BIM ونمذجة" },
];

test("the button says the filter's name, then «الاسم: القيمة», then the name again for several values", () => {
  expect(triggerText("المسار", TRACKS, null)).toBe("المسار");
  expect(triggerText("المسار", TRACKS, "tech")).toBe("المسار: مكتب فني");
  expect(triggerText("المسار", TRACKS, ["tech"])).toBe("المسار: مكتب فني");
  expect(triggerText("المسار", TRACKS, ["tech", "bim"])).toBe("المسار");
  expect(triggerText("المسار", TRACKS, "tech", true)).toBe("مكتب فني");
  expect(triggerText("المسار", TRACKS, "unknown")).toBe("المسار");
});

test("search is Arabic-normalised and every word must match", () => {
  const places: MenuOption[] = [
    { id: "a", label: "الإسكندرية", group: "الساحل" },
    { id: "b", label: "القاهرة الجديدة (التجمع)", group: "القاهرة الكبرى" },
    { id: "c", label: "مدينة نصر", group: "القاهرة الكبرى" },
  ];
  expect(filterOptions(places, "اسكندريه").map((o) => o.id)).toEqual(["a"]);
  expect(filterOptions(places, "القاهره التجمع").map((o) => o.id)).toEqual(["b"]);
  expect(filterOptions(places, "القاهرة الكبرى").map((o) => o.id)).toEqual(["b", "c"]);
  expect(filterOptions(places, "  ").length).toBe(3);
  expect(SEARCH_FROM).toBe(8);
});

test("consecutive options of one group share one heading", () => {
  const s = sections([{ id: "1", label: "خرسانة نظافة", group: "الأساسات" }, { id: "2", label: "لبشة", group: "الأساسات" }, { id: "3", label: "عمود", group: "الهيكل" }, { id: "4", label: "أخرى" }]);
  expect(s.map((x) => [x.group, x.items.length])).toEqual([["الأساسات", 2], ["الهيكل", 1], [null, 1]]);
});

test("toggling: single replaces (or clears a clearable filter), several add and remove", () => {
  expect(toggled<string>(null, "tech", false, true)).toBe("tech");
  expect(toggled<string>("tech", "tech", false, true)).toBe(null);
  expect(toggled<string>("tech", "tech", false, false)).toBe("tech");
  expect(toggled<string>("tech", "bim", false, true)).toBe("bim");
  expect(toggled<string>(["tech"], "bim", true, true)).toEqual(["tech", "bim"]);
  expect(toggled<string>(["tech", "bim"], "tech", true, true)).toEqual(["bim"]);
  expect(selectedIds<string>(null)).toEqual([]);
});

test("arrow keys wrap, Home / End jump", () => {
  expect(nextIndex("ArrowDown", -1, 4)).toBe(0);
  expect(nextIndex("ArrowDown", 3, 4)).toBe(0);
  expect(nextIndex("ArrowUp", 0, 4)).toBe(3);
  expect(nextIndex("Home", 2, 4)).toBe(0);
  expect(nextIndex("End", 0, 4)).toBe(3);
  expect(nextIndex("ArrowDown", 0, 0)).toBe(-1);
});
