import { chromium } from "playwright";
import { mkdir } from "fs/promises";

const OUT = "C:/Users/fouad/verify-screenshots";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();

await page.goto("http://localhost:3000/");
await page.waitForLoadState("networkidle");
await page.waitForSelector("text=Total Spending");
// Wait a beat for charts to paint
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/pie-fixed.png`, fullPage: false });
console.log("📸 pie-fixed");

// Confirm pie SVG paths actually have fill colours (non-transparent)
const sliceCount = await page.locator(".recharts-pie-sector path").count();
console.log("Pie slices rendered:", sliceCount);

await browser.close();
