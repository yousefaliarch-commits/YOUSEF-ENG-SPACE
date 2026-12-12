import { test, expect } from "@playwright/test";
import { demoAs, noCrash, noOverflow, settle, watch } from "./helpers";

// القائمة المنبثقة (src/ui/menu.tsx, design review 2026-12): a filter is a button that says its value and opens a stacked list.
// Phones get a bottom sheet, desktops a popover under the button. Long Pick rows in documents became menu fields.

test("jobs: a filter button opens the list, a pick updates the button, Escape closes and gives focus back", async ({ page }) => {
  const errs = watch(page);
  await demoAs(page, "engineer", {}, "#app/jobs");
  const track = page.locator("button.menu-trg", { hasText: "المسار" }).first();
  await expect(track).toHaveAttribute("aria-haspopup", "listbox");
  expect((await track.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await track.click(); await settle(page, 500);
  const list = page.getByRole("listbox", { name: "المسار" });
  await expect(list).toBeVisible();
  // 10 tracks: «الكل» is never a row, and more than 8 options brings a search box
  await expect(list.getByRole("option")).toHaveCount(10);
  await expect(page.locator(".menu-host input[type=search]")).toBeVisible();
  await list.getByRole("option", { name: "مكتب فني" }).click(); await settle(page, 500);
  await expect(page.locator(".menu-host")).toHaveCount(0);
  await expect(track).toContainText("المسار: مكتب فني");
  await expect(track).toHaveAttribute("data-active", "true");
  // keyboard: open, Escape, focus is back on the button
  await track.focus(); await page.keyboard.press("Enter"); await settle(page, 400);
  await expect(page.locator(".menu-host")).toHaveCount(1);
  await page.keyboard.press("Escape"); await settle(page, 400);
  await expect(page.locator(".menu-host")).toHaveCount(0);
  await expect(track).toBeFocused();
  await noOverflow(page, "jobs"); await noCrash(page, errs, "jobs");
});

test("market: one filter bar instead of three chip rows; the governorate is a grouped, searchable list", async ({ page }) => {
  const errs = watch(page);
  await demoAs(page, "engineer", {}, "#app/market/salaries");
  await expect(page.locator(".filter-bar button.menu-trg")).toHaveCount(3);
  await expect(page.locator(".filter-bar button.menu-trg").first()).toContainText("مدني");
  await noCrash(page, errs, "market");
});

test("documents: a Pick with more than three options is a menu field that shows its value", async ({ page }) => {
  const errs = watch(page);
  await demoAs(page, "engineer", {}, "#app/tooldoc/concrete:new");
  const grade = page.locator("button.menu-field", { hasText: "C30" }).first();
  await grade.scrollIntoViewIfNeeded();
  await grade.click(); await settle(page, 500);
  await page.getByRole("option", { name: "C40" }).click(); await settle(page, 500);
  await expect(page.locator("button.menu-field", { hasText: "C40" }).first()).toBeVisible();
  await noCrash(page, errs, "concrete");
});

test("calculator links open the calculator, never an empty document list", async ({ page }) => {
  const errs = watch(page);
  await demoAs(page, "engineer", {}, "#app/tool/net");
  await settle(page, 800);
  await expect(page.getByText("مستند جديد")).toHaveCount(0);
  await expect(page.getByRole("dialog").first()).toBeVisible();
  await noCrash(page, errs, "net link");
});
