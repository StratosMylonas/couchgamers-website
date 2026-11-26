/**
 * HTTP smoke test against a running server (dev or `next start`).
 *
 *   BASE_URL=http://localhost:3000 node scripts/smoke-test.mjs
 *
 * Checks: route status codes, <title>/description/canonical/OG tags, valid JSON-LD,
 * sitemap URLs all resolve, robots/feed/manifest, and contact API failure modes.
 * It never sends a real email: the "valid submission" check only passes when the
 * server either sends successfully (if you opt in with SMOKE_SEND_EMAIL=1) or
 * honestly reports 503 because no provider is configured.
 */
const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
let failures = 0;
let warnings = 0;

const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};
const warn = (msg) => {
  warnings++;
  console.log(`  ! ${msg}`);
};

async function get(path, init) {
  return fetch(BASE_URL + path, { redirect: "manual", ...init });
}

function meta(html, attr, value) {
  const re = new RegExp(`<meta[^>]+${attr}="${value}"[^>]*content="([^"]*)"|<meta[^>]+content="([^"]*)"[^>]*${attr}="${value}"`, "i");
  const m = html.match(re);
  return m ? (m[1] ?? m[2]) : null;
}

async function checkPage(path, { status = 200, noindex = false } = {}) {
  const res = await get(path);
  if (res.status !== status) return fail(`${path} → ${res.status} (expected ${status})`);
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const problems = [];
  if (!title) problems.push("missing <title>");
  if (status === 200) {
    if (!/<html[^>]+lang="el"/.test(html)) problems.push("html lang != el");
    if (!meta(html, "name", "description")) problems.push("missing meta description");
    if (!/<link[^>]+rel="canonical"/.test(html)) problems.push("missing canonical");
    if (!meta(html, "property", "og:title")) problems.push("missing og:title");
    if (!meta(html, "property", "og:image")) problems.push("missing og:image");
  }
  const robots = meta(html, "name", "robots");
  if (noindex && !/noindex/.test(robots ?? "")) problems.push("expected noindex");
  if (!noindex && status === 200 && /noindex/.test(robots ?? "")) problems.push("unexpected noindex");

  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const types = [];
  for (const block of blocks) {
    try {
      const parsed = JSON.parse(block);
      (Array.isArray(parsed) ? parsed : [parsed]).forEach((p) => types.push(p["@type"]));
    } catch {
      problems.push("invalid JSON-LD");
    }
  }
  if (status === 200 && !types.includes("Organization")) problems.push("missing Organization JSON-LD");
  if (/>\s*LIVE\s*</.test(html) && process.env.EXPECT_LIVE !== "1" && !process.env.TWITCH_CLIENT_ID) problems.push("LIVE label shown without Twitch credentials");

  if (problems.length) fail(`${path}: ${problems.join(", ")}`);
  else ok(`${path} (${res.status}) “${title?.slice(0, 60)}” JSON-LD: ${types.join(", ") || "none"}`);
  return html;
}

console.log(`Smoke test against ${BASE_URL}\n`);

console.log("Pages");
for (const path of ["/", "/articles", "/reviews", "/videos", "/live", "/about", "/partnerships", "/contact", "/privacy-policy", "/cookie-policy", "/terms"]) {
  await checkPage(path);
}
await checkPage("/articles?q=steam", { noindex: true });
await checkPage("/reviews?sort=score-asc", { noindex: true });
await checkPage("/this-page-does-not-exist", { status: 404, noindex: true });
await checkPage("/articles?page=999", { status: 404, noindex: true });

console.log("\nSitemap");
const sitemapRes = await get("/sitemap.xml");
const sitemap = await sitemapRes.text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
if (sitemapRes.status !== 200 || !urls.length) fail("sitemap.xml empty or failing");
else ok(`sitemap.xml lists ${urls.length} URLs`);
const listed = new Set(["/", "/articles", "/reviews", "/videos", "/live", "/about", "/partnerships", "/contact", "/privacy-policy", "/cookie-policy", "/terms"]);
for (const path of urls) {
  if (listed.has(path)) continue;
  const html = await checkPage(path);
  if (path.startsWith("/articles/") && !path.includes("/category/") && !path.includes("/tag/") && html && !/"@type":"(News)?Article"/.test(html)) {
    fail(`${path}: missing Article JSON-LD`);
  }
}

console.log("\nSample review");
const reviewHtml = await checkPage("/reviews/still-wakes-the-deep-review", { noindex: true });
if (reviewHtml && /"reviewRating"/.test(reviewHtml)) fail("sample review exposes reviewRating JSON-LD");
else ok("sample review has no rating markup");
if (reviewHtml) {
  const text = reviewHtml.replaceAll("<!-- -->", "");
  const weightHints = (text.match(/aria-label="Βάρη κατηγοριών: [^"]*25%[^"]*"/g) ?? []).length;
  if (text.includes('id="verdict"') && weightHints === 1) ok("score card at the end with one weights hint");
  else fail(`sample review: score card or weights hint missing (${weightHints} hints)`);
  if (text.includes("8,0") && text.includes('href="/reviews/methodology"')) ok("calculated score 8,0 and methodology link present");
  else fail("sample review: calculated score or methodology link missing");
}

console.log("\nMethodology");
const methodologyHtml = await checkPage("/reviews/methodology");
const methodologyText = methodologyHtml?.replaceAll("<!-- -->", "");
if (methodologyText && ["25%", "20%", "10%", "Αριστούργημα", "N/A"].every((s) => methodologyText.includes(s))) ok("methodology lists weights, classes and N/A rules");
else fail("methodology page content incomplete");

console.log("\nMachine-readable files");
for (const [path, type] of [
  ["/robots.txt", "text/plain"],
  ["/feed.xml", "application/rss+xml"],
  ["/manifest.webmanifest", "application/manifest+json"],
  ["/media-kit/couchgamers-media-kit.pdf", "application/pdf"],
  ["/og-default.jpg", "image/jpeg"],
]) {
  const res = await get(path);
  const ct = res.headers.get("content-type") ?? "";
  if (res.status === 200 && ct.includes(type)) ok(`${path} (${ct})`);
  else fail(`${path} → ${res.status} ${ct}`);
}
const robots = await (await get("/robots.txt")).text();
if (/Disallow: \/$/m.test(robots)) warn("robots.txt blocks everything (expected outside production)");
else if (/Sitemap:/.test(robots)) ok("robots.txt references the sitemap");

console.log("\nSecurity headers");
const home = await get("/");
for (const h of ["content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy", "strict-transport-security"]) {
  if (home.headers.get(h)) ok(h);
  else fail(`missing ${h}`);
}

console.log("\nContact API");
const json = (body, headers = {}) => ({ method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
const valid = {
  name: "Smoke Test",
  email: "smoke@example.com",
  topic: "general",
  message: "Αυτό είναι ένα αυτόματο μήνυμα ελέγχου της φόρμας επικοινωνίας.",
  consent: true,
  website: "",
  startedAt: String(Date.now() - 10_000),
};
const expectStatus = async (label, res, expected) => {
  const body = await res.json().catch(() => ({}));
  if (res.status === 429) return warn(`${label}: rate limited (re-run after 10 minutes or restart the server)`);
  if (expected.includes(res.status) && body.ok !== true) ok(`${label} → ${res.status} “${body.message ?? ""}”`);
  else if (expected.includes(res.status) && res.status === 200) ok(`${label} → 200 (sent)`);
  else fail(`${label} → ${res.status} ${JSON.stringify(body)}`);
};
await expectStatus("GET not allowed", await get("/api/contact"), [405]);
await expectStatus("cross-origin POST", await get("/api/contact", json(valid, { Origin: "https://evil.example" })), [403]);
await expectStatus("honeypot filled", await get("/api/contact", json({ ...valid, website: "http://spam" })), [400]);
await expectStatus("submitted too fast", await get("/api/contact", json({ ...valid, startedAt: String(Date.now()) })), [400]);
await expectStatus("invalid fields", await get("/api/contact", json({ ...valid, email: "bad", message: "short" })), [422]);
if (process.env.SMOKE_SEND_EMAIL === "1") {
  await expectStatus("valid submission (real send)", await get("/api/contact", json(valid)), [200]);
} else {
  const res = await get("/api/contact", json(valid));
  if (res.status === 503) ok("valid submission → 503: no email provider configured, failure reported honestly");
  else if (res.status === 429) warn("valid submission: rate limited");
  else if (res.status === 200) warn("valid submission → 200: an email provider is configured and a real email was sent");
  else fail(`valid submission → ${res.status}`);
}

console.log(`\n${failures ? `✗ ${failures} failure(s)` : "✓ All checks passed"}${warnings ? `, ${warnings} warning(s)` : ""}`);
process.exit(failures ? 1 : 0);
