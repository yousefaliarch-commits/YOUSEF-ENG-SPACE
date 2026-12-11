// Design review 2026-12 (docs/DESIGN-REVIEW.md), wave 1: fixes that change no layout.
// · a short pattern never swallows a list joined by separators («… · دوام كامل · منذ يوم» → "… · A day ago", not "Since days")
// · one Arabic word keeps the meaning it has where it is shown (العرض = Width, المراجعات = Checks, الحجم = Volume)
// · day plurals follow the number, ordinal grades read once («الدرجة الأولى» → "Grade 1", never "Grade Grade 1")
// · month names follow the interface language (no Arabic months in the English UI)
// · a calculator link (#app/tool/net) opens the calculator sheet, never an empty document list
import { test, expect } from "vitest";
import { I18N, trCore } from "../src/i18n/i18n";
import { monthLabel } from "../src/features/market/raise-tracker";
import { toolById } from "../src/tools/registry";

const en = (s: string) => {
  I18N.lang = "en";
  return trCore(s);
};

test("a short pattern does not swallow a list joined by separators", () => {
  expect(en("العاصمة الإدارية الجديدة · القاهرة · موقع · دوام كامل · منذ يوم")).toBe("New Administrative Capital · Cairo · Site · Full-time · A day ago");
  expect(en("منذ يوم")).toBe("A day ago");
});

test("day plurals follow the number", () => {
  expect(en("1 يوم")).toBe("1 day");
  expect(en("4 يوم")).toBe("4 days");
});

test("ordinal grades read once", () => {
  expect(en("الدرجة الأولى")).toBe("Grade 1");
  expect(en("الدرجة الثالثة")).toBe("Grade 3");
});

test("one word, the meaning it has where it is shown", () => {
  expect(en("العرض")).toBe("Width");
  expect(en("المراجعات")).toBe("Checks");
  expect(en("الحجم")).toBe("Volume");
  expect(en("غرفة التفتيش")).toBe("Manhole");
  expect(en("سعر الوحدة")).toBe("Unit rate");
  expect(en("مستخلص جاري")).toBe("Interim certificate");
});

test("every salary figure says net", () => {
  expect(en("ج.م صافي")).toBe("EGP net");
  expect(en("توزيع الرواتب المرجعية (صافي)")).toBe("Reference salary distribution (net)");
});

test("month names follow the interface language", () => {
  I18N.lang = "en";
  expect(monthLabel("2025-09")).toBe("September 2025");
  I18N.lang = "ar";
  expect(monthLabel("2025-09")).toContain("2025");
  expect(monthLabel("2025-09")).not.toContain("September");
  expect(monthLabel("")).toBe("—");
});

test("calculators open as sheets (their links must not open a document list)", () => {
  for (const id of ["net", "offer", "units", "compare", "script", "raise", "path", "contract", "move", "inflation"]) {
    expect(toolById(id)?.surface).toBe("sheet");
  }
});
