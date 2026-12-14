/**
 * Responsive + basic accessibility check with a locally installed Chromium-based
 * browser (Edge or Chrome) via playwright-core. No browser download required.
 *
 *   BASE_URL=http://localhost:3000 node scripts/visual-check.mjs
 *
 * For every route and viewport it: saves a full-page screenshot to screenshots/,
 * detects horizontal overflow, and flags common a11y problems (missing alt text,
 * unlabeled controls, nameless links/buttons, duplicate ids, h1 count).
 */
import { chromium } from "playwright-core";
import { existsSync, mkdirSync } from "node:fs";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const ROUTES = (process.env.ROUTES ?? "/,/articles,/articles/apo-ta-steam-machines-sto-steam-deck,/reviews,/reviews/still-wakes-the-deep-review,/reviews/methodology,/videos,/live,/about,/partnerships,/contact,/privacy-policy,/authors/stratos,/does-not-exist,/en,/en/about,/en/partnerships,/en/contact,/en/reviews/methodology,/en/privacy-policy,/en/does-not-exist")
  .split(",")
  .filter(Boolean);
const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844, isMobile: true },
  { name: "tablet", width: 820, height: 1180, isMobile: true },
  { name: "desktop", width: 1440, height: 900, isMobile: false },
];

const BROWSERS = [
  process.env.BROWSER_PATH,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const executablePath = BROWSERS.find((p) => existsSync(p));
if (!executablePath) {
  console.error("No Chromium-based browser found. Set BROWSER_PATH.");
  process.exit(1);
}

mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
let problems = 0;

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (msg) => msg.type() === "error" && consoleErrors.push(msg.text()));
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  for (const route of ROUTES) {
    consoleErrors.length = 0;
    const res = await page.goto(BASE_URL + route, { waitUntil: "networkidle", timeout: 120_000 });
    const expectedLang = route === "/en" || route.startsWith("/en/") ? "en" : "el";
    const report = await page.evaluate((expectedLang) => {
      const issues = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > window.innerWidth + 1) {
        const offenders = [...document.querySelectorAll("body *")]
          .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 3).join(".")}`);
        issues.push(`horizontal overflow ${doc.scrollWidth}px > ${window.innerWidth}px: ${offenders.join(", ")}`);
      }
      const h1s = document.querySelectorAll("h1").length;
      if (h1s !== 1) issues.push(`expected 1 <h1>, found ${h1s}`);
      document.querySelectorAll("img:not([alt])").forEach((img) => issues.push(`img without alt: ${img.getAttribute("src")?.slice(0, 80)}`));
      const name = (el) =>
        (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || "").trim() ||
        [...el.querySelectorAll("img[alt]")].map((i) => i.alt).join("").trim();
      document.querySelectorAll("a[href], button").forEach((el) => {
        if (el.closest("[aria-hidden=true]")) return;
        if (!name(el)) issues.push(`${el.tagName.toLowerCase()} without accessible name: ${el.outerHTML.slice(0, 100)}`);
      });
      document.querySelectorAll("input:not([type=hidden]), select, textarea").forEach((el) => {
        if (el.closest("[aria-hidden=true]")) return;
        const labelled = el.labels?.length || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby");
        if (!labelled) issues.push(`form control without label: ${el.outerHTML.slice(0, 100)}`);
      });
      const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
      const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      if (dupes.length) issues.push(`duplicate ids: ${dupes.join(", ")}`);
      if (document.documentElement.lang !== expectedLang) issues.push(`html lang is "${document.documentElement.lang}"`);
      return issues;
    }, expectedLang);

    const relevantErrors = consoleErrors.filter((e) => !/404 \(Not Found\)/.test(e) || !route.endsWith("/does-not-exist"));
    const file = `screenshots/${vp.name}${route === "/" ? "-home" : route.replaceAll("/", "-")}.png`;
    // Lazy images only load near the viewport, so scroll through the page before the full-page capture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
      const pending = [...document.images].filter((img) => !img.complete);
      await Promise.all(
        pending.map(
          (img) =>
            new Promise((resolve) => {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
            }),
        ),
      );
    });
    await page.screenshot({ path: file, fullPage: true });
    const status = res?.status() ?? 0;
    const flagged = [...report, ...relevantErrors.map((e) => `console: ${e.slice(0, 160)}`)];
    problems += flagged.length;
    console.log(`${flagged.length ? "✗" : "✓"} [${vp.name}] ${status} ${route}`);
    flagged.forEach((issue) => console.log(`    - ${issue}`));
  }
  await context.close();
}

await browser.close();
console.log(problems ? `\n${problems} issue(s) found.` : "\nNo issues found.");
process.exit(problems ? 1 : 0);
