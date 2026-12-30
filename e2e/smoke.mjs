// End-to-end smoke test: sign up, book an hourly slot, pay (sandbox), sign, cancel + refund.
// Usage: BASE_URL=http://localhost:3000 CHROME_PATH=/usr/bin/google-chrome node e2e/smoke.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const executablePath = process.env.CHROME_PATH ?? undefined;
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : { channel: "chrome" }) });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const step = (m) => console.log(`✓ ${m}`);
const fail = async (e) => { console.error("✗", e.message); await page.screenshot({ path: "e2e-failure.png", fullPage: true }).catch(() => {}); await browser.close(); process.exit(1); };

try {
  await page.goto(`${BASE}/signup`);
  await page.fill("#name", "E2E Renter");
  await page.fill("#email", `e2e+${Date.now()}@example.com`);
  await page.fill("#password", "Sup3rSecret!");
  await Promise.all([page.waitForURL("**/dashboard"), page.click("button:has-text('Create account')")]);
  step("signed up");

  await page.goto(`${BASE}/spaces`);
  await page.selectOption("select[aria-label='State']", "Uttar Pradesh");
  await page.locator("input[role=combobox]").pressSequentially("n");
  await page.waitForSelector("[role=option]:has-text('Sector')");
  await page.locator("[role=option]:has-text('Noida')").first().click();
  await page.waitForURL("**/spaces?**city=Noida**");
  step("state first, then city and sector suggestions");

  await page.goto(`${BASE}/spaces?category=MEETING_ROOM&unit=HOUR`);
  await page.locator("article a").first().click();
  await page.waitForSelector("#book");
  step("opened a listing");

  await page.waitForFunction(() => document.querySelectorAll("#book button[aria-label$=': open']").length > 0, null, { timeout: 20000 });
  await page.locator("#book button[aria-label$=': open']").last().click();
  await page.waitForSelector("#book button:not([disabled]):has-text('AM'), #book button:not([disabled]):has-text('PM')");
  await page.locator("#book button:not([disabled]):has-text('AM'), #book button:not([disabled]):has-text('PM')").first().click();
  const summary = await page.locator("#book dl").innerText();
  if (!summary.includes("₹") || !summary.includes("GST")) throw new Error(`Price summary missing ₹/GST: ${summary}`);
  step("price summary shows ₹ and GST");

  await page.click("#book button:has-text('Reserve')");
  await page.waitForURL("**/checkout/**");
  await page.click("button:has-text('Pay')");
  await page.waitForURL("**/bookings/**?paid=1");
  step("paid in sandbox, booking confirmed");

  await page.fill("#sig", "E2E Renter");
  await page.click("button:has-text('Sign agreement')");
  await page.waitForSelector("li:has-text('Renter:') strong");
  step("agreement signed");

  await page.goto(page.url().replace(/\?.*/, "").replace("/bookings/", "/invoices/"));
  await page.waitForSelector("text=Tax Invoice");
  step("GST invoice renders");

  await page.goBack();
  await page.goto(page.url().replace("/invoices/", "/bookings/"));
  page.once("dialog", (d) => d.accept());
  await page.click("button:has-text('Cancel booking')");
  await page.waitForSelector("text=refunded in full");
  step("cancelled with full refund");
} catch (e) {
  await fail(e);
}
await browser.close();
console.log("E2E passed");
