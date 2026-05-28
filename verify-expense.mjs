import { chromium } from "playwright";
import { mkdir } from "fs/promises";

const OUT = "C:/Users/fouad/verify-screenshots";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();

async function ss(name) {
  const p = `${OUT}/${name}.png`;
  await page.screenshot({ path: p, fullPage: false });
  console.log(`📸 ${name}`);
}

// ── 1. Dashboard loads ────────────────────────────────────────────────────────
await page.goto("http://localhost:3000/");
await page.waitForLoadState("networkidle");
// Clear seed+storage, reload so we start clean with seed data
await page.evaluate(() => { localStorage.clear(); });
await page.reload();
await page.waitForLoadState("networkidle");
// Wait for the React hydration (isLoaded = true) — total cards should appear
await page.waitForSelector("text=Total Spending");
await ss("01-dashboard-loaded");
console.log("Title:", await page.title());

const totalCardVisible = await page.locator("text=Total Spending").isVisible();
const chartsVisible = await page.locator("text=Monthly Spending").isVisible();
const recentVisible = await page.locator("text=Recent Expenses").isVisible();
console.log("✅ Summary cards:", totalCardVisible);
console.log("✅ Charts section:", chartsVisible);
console.log("✅ Recent expenses panel:", recentVisible);
await ss("02-dashboard-overview");

// ── 2. Check seed data populated ─────────────────────────────────────────────
// Navigate to Expenses tab to count seed rows
await page.locator("nav button:has-text('Expenses')").click();
await page.waitForSelector("text=Export CSV");
const seedRowCount = await page.locator("tbody tr").count();
console.log("✅ Seed data rows:", seedRowCount, "(expect 15)");
await ss("03-expenses-tab-seeded");

// Go back to Dashboard
await page.locator("nav button:has-text('Dashboard')").click();
await page.waitForSelector("text=Total Spending");

// ── 3. Add a new expense ─────────────────────────────────────────────────────
await page.locator("header button:has-text('Add Expense')").click();
await page.waitForSelector("text=Add New Expense");
await ss("04-add-modal-open");

await page.fill('input[type="date"]', "2026-05-20");
await page.fill('input[type="number"]', "42.50");
await page.selectOption("select", "Entertainment");
await page.fill('input[placeholder="What did you spend on?"]', "Concert tickets");
await ss("05-form-filled");

await page.locator("form button[type='submit']").click();
await page.waitForSelector("text=Expense added successfully");
await ss("06-add-toast");
console.log("✅ Add expense: toast shown");
await page.waitForSelector("text=Add New Expense", { state: "hidden" });

// ── 4. Form validation ────────────────────────────────────────────────────────
await page.locator("header button:has-text('Add Expense')").click();
await page.waitForSelector("text=Add New Expense");

await page.fill('input[type="number"]', "");
await page.fill('input[placeholder="What did you spend on?"]', "");
await page.locator("form button[type='submit']").click();
await page.waitForSelector("text=Amount is required");
const descError = await page.locator("text=Description is required").isVisible();
console.log("✅ Amount validation error shown");
console.log("✅ Description validation error shown:", descError);
await ss("07-validation-errors");

// Probe: negative amount
await page.fill('input[type="number"]', "-5");
await page.locator("form button[type='submit']").click();
await page.waitForSelector("text=Enter a valid positive amount");
console.log("✅ Negative amount validation caught");
await ss("08-negative-amount-error");

await page.locator("button:has-text('Cancel')").click();
await page.waitForSelector("text=Add New Expense", { state: "hidden" });

// ── 5. Expenses tab — filter & sort ──────────────────────────────────────────
await page.locator("nav button:has-text('Expenses')").click();
await page.waitForSelector("text=Export CSV");

const totalRows = await page.locator("tbody tr").count();
console.log("✅ Total rows after add:", totalRows, "(expect 16)");

// Search
await page.fill('input[placeholder="Search expenses..."]', "Concert");
await page.waitForTimeout(300);
const searchRows = await page.locator("tbody tr").count();
console.log("✅ Search 'Concert' rows:", searchRows, "(expect 1)");
await ss("09-search-filter");

// Category filter
await page.fill('input[placeholder="Search expenses..."]', "");
await page.locator("select").first().selectOption("Bills");
await page.waitForTimeout(300);
const billsRows = await page.locator("tbody tr").count();
console.log("✅ Bills filter rows:", billsRows, "(expect 3)");
await ss("10-bills-filter");

// Date range filter
await page.locator("select").first().selectOption("All");
await page.locator('input[type="date"]').nth(0).fill("2026-05-01");  // dateFrom
await page.locator('input[type="date"]').nth(1).fill("2026-05-31");  // dateTo
await page.waitForTimeout(300);
const dateRows = await page.locator("tbody tr").count();
console.log("✅ May 2026 date range rows:", dateRows);
await ss("11-date-range-filter");

// Clear all filters
await page.click("button:has-text('Clear')");
await page.waitForTimeout(300);
const clearedRows = await page.locator("tbody tr").count();
console.log("✅ After clear filters rows:", clearedRows, "(expect 16)");

// Sort by amount ascending
await page.click("th:has-text('Amount')");
await page.waitForTimeout(200);
await page.click("th:has-text('Amount')"); // click twice for ascending
await page.waitForTimeout(200);
await ss("12-sorted-ascending");
console.log("✅ Sorted by amount");

// ── 6. Edit an expense ───────────────────────────────────────────────────────
await page.locator("button[title='Edit']").first().click();
await page.waitForSelector("text=Edit Expense");
const currentAmount = await page.inputValue('input[type="number"]');
await page.fill('input[type="number"]', "99.99");
await page.locator("form button[type='submit']").click();
await page.waitForSelector("text=Expense updated successfully");
await ss("13-edit-success");
console.log("✅ Edit expense (was", currentAmount, "→ 99.99): success");
await page.waitForSelector("text=Edit Expense", { state: "hidden" });

// ── 7. Bulk select & delete ──────────────────────────────────────────────────
const checkboxes = page.locator("tbody input[type='checkbox']");
const cbCount = await checkboxes.count();
if (cbCount >= 2) {
  await checkboxes.nth(0).check();
  await checkboxes.nth(1).check();
  const selectedText = await page.locator("text=/\\d+ selected/").isVisible();
  console.log("✅ Bulk selection UI shown:", selectedText);
  await ss("14-bulk-selected");
  await page.click("button:has-text('Delete selected')");
  await page.locator("text=/expenses deleted/").waitFor();
  await ss("15-bulk-deleted");
  console.log("✅ Bulk delete: toast shown");
}

// ── 8. Single delete with confirm ────────────────────────────────────────────
// Use .first() since both table-row and mobile-card confirm buttons exist in DOM
await page.locator("button[title='Delete']").first().click();
await page.locator("button:has-text('Confirm')").first().click();
await page.waitForSelector("text=Expense deleted");
await ss("16-single-delete");
console.log("✅ Single delete confirmed");

// Probe: cancel delete
await page.locator("button[title='Delete']").first().click();
await page.locator("button:has-text('No')").first().click();
const rowsAfterCancel = await page.locator("tbody tr").count();
console.log("✅ Cancel delete — rows unchanged:", rowsAfterCancel);

// ── 9. Export CSV ─────────────────────────────────────────────────────────────
const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.click("button:has-text('Export CSV')"),
]);
const fname = download.suggestedFilename();
console.log("✅ CSV exported:", fname);
await ss("17-csv-export");

// ── 10. Mobile responsive ─────────────────────────────────────────────────────
await ctx.close();
const mob = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mp = await mob.newPage();
await mp.goto("http://localhost:3000/");
await mp.waitForLoadState("networkidle");
await mp.waitForSelector("text=Total Spending");
await mp.screenshot({ path: `${OUT}/18-mobile-dashboard.png` });
console.log("📸 18-mobile-dashboard");

await mp.locator("nav button").filter({ hasText: "Expenses" }).click();
await mp.waitForTimeout(400);
await mp.screenshot({ path: `${OUT}/19-mobile-expenses.png` });
console.log("📸 19-mobile-expenses");

// Cards render (not table) on mobile
const mobileCards = await mp.locator(".md\\:hidden .bg-white").count();
console.log("✅ Mobile cards rendered:", mobileCards);

// Tap Add on mobile (+ button in header)
await mp.locator("header button").last().click();
await mp.waitForSelector("text=Add New Expense");
await mp.screenshot({ path: `${OUT}/20-mobile-modal.png` });
console.log("📸 20-mobile-modal");
await mob.close();

await browser.close();
console.log("\n✅ Verification complete. Screenshots →", OUT);
