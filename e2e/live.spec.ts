import { test, expect } from "@playwright/test";
import { signIn, tab, watch, noCrash, noOverflow, noClipped, settle } from "./helpers";

// The real backend (local Supabase seeded with `npm run db:seed`, or hosted via E2E_BASE + E2E_PASSWORD): each test account signs in
// and walks what its role may see. Skipped unless E2E_LIVE=1, so the demo suite runs anywhere.
test.skip(process.env.E2E_LIVE !== "1", "set E2E_LIVE=1 with a seeded backend");

const MEMBERS: [string, string[]][] = [
  ["civil", ["home", "community", "jobs", "market", "tools", "inbox"]], ["architect", ["home", "community", "jobs", "market", "tools", "inbox"]],
  ["mep", ["home", "community", "jobs", "market", "tools", "inbox"]], ["electrical", ["home", "community", "jobs", "market", "tools", "inbox"]],
  ["survey", ["home", "community", "jobs", "market", "tools", "inbox"]], ["supervisor", ["community", "tools", "inbox"]],
  ["hr", ["home", "community", "jobs", "market", "tools", "inbox"]], ["owner", ["home", "community", "jobs", "market", "tools", "inbox"]],
];

for (const [key, tabs] of MEMBERS) {
  test(`${key}: signs in and every tab renders`, async ({ page }) => {
    const errs = watch(page); await signIn(page, key);
    for (const t of tabs) { await tab(page, t); await noCrash(page, errs, `${key}/${t}`); await noOverflow(page, `${key}/${t}`); }
    expect(await page.getByRole("button", { name: "لوحة الإدارة" }).count(), "members never see the console").toBe(0);
  });
}

test("supervisor: site tools only", async ({ page }) => {
  await signIn(page, "supervisor"); await tab(page, "tools"); const t = await page.locator("body").innerText();
  expect(t).toContain("حصر وصب الخرسانة"); expect(t).not.toContain("تقييم عرض عمل");
});

for (const key of ["moderator", "admin"]) {
  test(`${key}: console opens, every section fits the phone`, async ({ page }) => {
    const errs = watch(page); await page.setViewportSize({ width: 320, height: 700 }); /* small phones and enlarged system text: long lines (e-mails, role · city · date) only overflow here */ await signIn(page, key, true);
    await page.getByRole("button", { name: "لوحة الإدارة" }).first().click(); await settle(page, 1500);
    for (const s of ["نظرة عامة", "البلاغات", "المحتوى", "طلبات التوثيق", "دليل الأعضاء", "تذاكر الدعم", "سجل التدقيق", "التحليلات", "الإعدادات"]) {
      // on a phone the sections are a title menu (design review 2026-12)
      await page.locator("button.menu-title").first().click(); await settle(page, 500);
      const o = page.getByRole("option", { name: new RegExp(s) }).first();
      if (!(await o.count())) { await page.keyboard.press("Escape"); await settle(page, 300); continue; }
      await o.click(); await settle(page, 800); await noCrash(page, errs, `${key}/${s}`); await noOverflow(page, `${key}/${s}`); await noClipped(page, `${key}/${s}`);
    }
  });
}

test("a post published live appears once without a reload", async ({ page }) => {
  const errs = watch(page); await signIn(page, "civil"); await tab(page, "community");
  await page.getByText("اسأل، أو اعرض رقمك").first().click(); await settle(page, 600);
  const body = `اختبار نشر ${Date.now()} لـ 3 طوابق و 12 م`; const d = page.getByRole("dialog");
  await d.locator("textarea").first().fill(body); await d.getByRole("button", { name: /^نشر/ }).last().click(); await settle(page, 3000);
  await expect(page.getByText(body).locator("visible=true")).toHaveCount(1); await noCrash(page, errs, "post");
});

test("settings footer: the live app says it is connected to the cloud", async ({ page }) => {
  await signIn(page, "civil"); await page.getByRole("button", { name: "الإعدادات" }).first().click(); await settle(page, 1200);
  const f = page.locator("[data-env]"); await expect(f).toHaveAttribute("data-env", "cloud"); await expect(f).toContainText("متصل بمنصة EngSpace السحابية");
});
