# Operations guide

Everything needed to configure, run and maintain couchgamers.gr: environment variables, the Sanity CMS, integrations, SEO, security, testing and deployment. For an overview of the project, see the [README](../README.md).

## Contents

1. [Environment variables](#environment-variables)
2. [Sanity CMS](#sanity-cms)
3. [English version](#english-version)
4. [Twitch integration](#twitch-integration)
5. [Contact form and email](#contact-form-and-email)
6. [Analytics and consent](#analytics-and-consent)
7. [SEO](#seo)
8. [Security](#security)
9. [Testing](#testing)
10. [Deploying to Vercel](#deploying-to-vercel)
11. [Google Search Console](#google-search-console)
12. [Removing the sample content](#removing-the-sample-content)
13. [Known limitations](#known-limitations)

---

## Environment variables

Every variable is documented in [`.env.example`](../.env.example). Summary:

| Variable | Scope | Needed for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URLs, sitemap, RSS, JSON-LD |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | public | Loading content from Sanity |
| `NEXT_PUBLIC_SANITY_API_VERSION` | public | Optional API version pin |
| `SANITY_API_READ_TOKEN` | **server** | Draft mode / live preview |
| `SANITY_API_WRITE_TOKEN` | **local only** | `npm run seed`; never set it on Vercel |
| `SANITY_REVALIDATE_SECRET` | **server** | Webhook-driven cache refresh |
| `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | **server** | Live status and VOD list |
| `NEXT_PUBLIC_TWITCH_PARENTS` | public | Extra hostnames for the Twitch player |
| `EMAIL_PROVIDER`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | **server** | Contact form delivery |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | public / **server** | Optional CAPTCHA |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | public | GA4 (after consent) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_PLAUSIBLE_SRC` | public | Plausible (cookieless) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | public | Search Console verification tag |
| `ENABLE_NEWS_SITEMAP` | server | Serves `/news-sitemap.xml` when `true` |

Server-only variables are read only in server code (`lib/email.ts` and `lib/twitch.ts` import `server-only`). Nothing without the `NEXT_PUBLIC_` prefix reaches the browser.

---

## Sanity CMS

### 1. Create the project

1. Sign in at [sanity.io/manage](https://www.sanity.io/manage) and create a project with a `production` dataset (public read is fine; drafts are never public).
2. Put the project ID in `NEXT_PUBLIC_SANITY_PROJECT_ID`.
3. Under **API → CORS origins**, add `http://localhost:3000` and `https://couchgamers.gr` (plus `https://www.couchgamers.gr` if used), each **with credentials allowed**. The Studio needs this to log in.

### 2. Log in to the Studio

Open `/studio` (for example `https://couchgamers.gr/studio`) and sign in with the Google/GitHub/email account that was invited to the Sanity project (**Manage → Members**). Give Stratos and Karmelina the *Editor* role. The Studio is `noindex` and excluded from `robots.txt`.

### 3. Content model

| Studio menu item | Contents |
| --- | --- |
| Άρθρα | All articles, featured articles, and *Δείγματα (για διαγραφή)*, a list of the sample articles |
| Reviews | All reviews, *Χρειάζονται βαθμολόγηση* (not fully scored), *Video review plans*, *Δείγματα* |
| Συντάκτες / Κατηγορίες / Tags | Authors (Stratos, Karmelina), article categories, tags |
| Videos | YouTube / Twitch / TikTok / Instagram videos |
| Πρόγραμμα streams | Livestream schedule: upcoming, past, all |
| Αρχική σελίδα, Σελίδα «Η ομάδα», Σελίδα συνεργασιών | Page texts (singletons) |
| Στατιστικά συνεργασιών, Media kit | Audience numbers with source/date, downloadable PDF |
| Νομικές σελίδες | Privacy policy, cookie policy, terms |
| Social links, Ρυθμίσεις site | Social profiles, site name/description, SEO defaults |

Rules the schemas enforce:

- **Reviews** follow the [Review Framework](#review-framework). The final score is calculated from the six category scores and can't be entered by hand. A review can't be published until every category is scored (or marked N/A where allowed). Review rating markup (JSON-LD) is emitted only for real, scored reviews.
- **Partnership stats** show the value, the source and the "updated at" date together. The site ships with none, so the stats blocks on Home and Partnerships stay hidden until real figures are entered. Leave them empty rather than entering old numbers.
- **Rates** are hidden unless *showRates* is switched on in the Partnerships page.
- **Legal pages** show a "pending legal review" notice while *requiresLegalReview* is on. Have a lawyer review them, then switch it off.
- Every content document has an **isSample** toggle ("Περιεχόμενο δείγματος"). Sample items carry a visible label, are `noindex` and stay out of the sitemap.

### Review Framework

A written review is one rich-text body (with inline photos, galleries and videos), followed automatically by a score card: verdict, total score, a compact six-category breakdown (one small "?" lists all weights on hover/tap), pros/cons and value for money. Written and video reviews share the same scores. The full methodology and editorial principles are in [`docs/review-framework.md`](./review-framework.md), the video checklist is in [`docs/video-review-template.md`](./video-review-template.md), and the public version is at `/reviews/methodology`.

- **One source of truth:** `lib/reviews/framework.ts` holds the categories, weights, formula, score classes and validation. The site, the Studio live score panel and the tests all import it.
- **Formula:** Σ(score × weight) ÷ Σ(weights of applicable categories), rounded half up to the nearest 0.5 (like the category scores) and shown as e.g. `8,0`. N/A categories are excluded and the remaining weights are normalised. Gameplay and Technical Performance can never be N/A.
- **Value for Money** is a separate indicator in the verdict and never affects the score.
- **Pre-framework reviews:** the old `score` field is kept read-only. Until all six categories are filled in, the site shows it labeled "Βαθμολογία πριν το CouchGamers Review Framework", with no breakdown. Reviews with no score at all show "Σε αξιολόγηση" and emit no rating markup. Slugs and URLs are unchanged.
- **Finding reviews to re-score:** open **Reviews → Χρειάζονται βαθμολόγηση** in the Studio, or run `npm run reviews:audit`.
- **Video review plans** link to a review and show its scores read-only, so the video can't contradict the written review. They're internal notes, but a *published* plan can be read through the API if the dataset is public. Keep plans as drafts or make the dataset private.

### 4. Publishing

**Writing an article:** create at least one author (**Συντάκτες**) and one category (**Κατηγορίες**) first, then open **Άρθρα → +**.

1. **Περιεχόμενο** (content): title (up to 120 characters), slug (press *Generate* for a Latin-character URL), summary (40–300 characters, used on cards and in search results), main image with alt text, and the body with inline photos, galleries and videos.
2. **Ταξινόμηση & δημοσίευση** (classification and publishing): authors and category (required), optional tags, publish date, *Προβεβλημένο* to make it the lead article. Keep **Language** on Greek unless the article is written in English.
3. **SEO** (optional): empty fields fall back to the title and summary.

Reviews work the same way, but can't be published until all six score categories are filled in.

Edit a document and press **Publish**. The site refreshes in two ways:

- **With the webhook** (recommended): changes appear within seconds.
- **Without it**: pages regenerate on their own within 60 seconds (`revalidate = 60`).

### 5. Webhook for instant updates

In **sanity.io/manage → API → Webhooks → Create webhook**:

| Field | Value |
| --- | --- |
| URL | `https://couchgamers.gr/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | *(empty)* |
| Projection | `{_type, "slug": slug.current}` |
| HTTP method | POST |
| Secret | same value as `SANITY_REVALIDATE_SECRET` |

The endpoint verifies the signature and expires the `sanity`, `<type>` and `<type>:<slug>` cache tags. It answers `501` when no secret is configured and `401` for a bad signature.

### 6. Draft mode and live preview

1. Create a **Viewer** token (**API → Tokens**) and set it as `SANITY_API_READ_TOKEN` (server only).
2. In the Studio, open the **Presentation** tool. It enables draft mode through `/api/draft-mode/enable` (secret-validated by `next-sanity`) and shows unpublished changes with click-to-edit overlays.
3. A banner on the site shows that preview is on, with a link to `/api/draft-mode/disable`.

Without a read token, `/api/draft-mode/enable` answers `501` and the site only ever shows published content.

### 7. Import the sample content (optional)

```bash
# .env.local must contain NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN (an Editor token)
npm run seed -- --dry   # prints what would be written
npm run seed            # uploads images + media kit and writes 44 documents
```

The script uses deterministic IDs, so running it again overwrites the same documents instead of creating duplicates. **Caution:** it also overwrites singletons such as Home or About if they were already edited, so run it only on a fresh dataset. Imported articles, reviews and videos are flagged `isSample: true`. No audience numbers are imported: create **Στατιστικά συνεργασιών** yourself with current figures, their source and the date.

---

## English version

Greek is the default language and keeps its URLs. A selected set of pages also exists in English under `/en`:

| Greek | English |
| --- | --- |
| `/` | `/en` |
| `/about`, `/partnerships`, `/contact` | `/en/about`, `/en/partnerships`, `/en/contact` |
| `/reviews/methodology` | `/en/reviews/methodology` |
| `/privacy-policy`, `/cookie-policy`, `/terms` | `/en/...` (drafts, flagged for legal review) |

It's the same site in both languages: the English pages have the same sections, navigation and content as the Greek ones. Only the interface text (navigation, buttons, labels, dates) and anything with an English translation switch to English; everything else, such as Greek articles, reviews and videos, stays Greek. The articles, reviews, videos and live pages, author pages, categories and tags have no English version, so links to them open the Greek page. There is no automatic redirect based on the browser language: visitors switch with the **ΕΛ / EN** control in the header (and mobile menu) and footer. On a page without a translation, the switch leads to the other language's home page.

**How it's built**

- `lib/i18n/config.ts`: locales, `localePath()`, the list of translated paths and the hreflang helpers. Safe to import in client components.
- `lib/i18n/dictionaries/{el,en}.ts`: shared UI text (navigation, footer, cookie banner, share buttons, score labels). Page-specific text lives in a `COPY` object next to each page view in `components/pages/`.
- Each translated page is one view component with a `locale` prop; the Greek and English routes are thin wrappers around it.
- Dates and numbers follow the locale: `8,0` and `5 Μαρτίου 2026` in Greek, `8.0` and `5 March 2026` in English.
- SEO: every translated page has `hreflang` alternates (`el`, `en`, `x-default` → Greek), the sitemap lists both versions, and English pages use `og:locale` `en_GB` and `inLanguage: en-GB` in JSON-LD.

**Editing English text in Sanity**

- **Site settings, Home page, About page, Partnerships page:** each has an **English version** field group. Leave a field empty and the English page uses the built-in English default text for it.
- Text without an English version (the about page's story and milestones, past campaigns, stat labels without an English label) is shown in Greek on the English pages.
- **Audience figures:** once the audience data is managed in Sanity, untranslated figures come from the Greek fields, never from the older built-in English defaults.
- **Authors:** each author has optional English name, role and short bio fields; without them the Greek ones are shown.
- **Articles, reviews, legal pages:** articles and reviews are written in Greek by default. If you write one in English, set its **Language** field to *English*: it gets an `/en/articles/[slug]` or `/en/reviews/[slug]` URL and `en` language markup, and appears in the same lists, home page sections, feed and sitemap as everything else. Opening one under the wrong prefix redirects to the right URL. Slugs must be unique across both languages.
- English legal pages use the bundled drafts until you publish a legal page with Language = English. Have them reviewed before relying on them.

---

## Twitch integration

1. Register an application at [dev.twitch.tv/console](https://dev.twitch.tv/console/apps) (OAuth redirect `http://localhost`, category *Website Integration*).
2. Set `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET` (server only).

The server uses the client-credentials flow to read `/helix/streams` and `/helix/videos` for `couchgamersgr`. The live status is cached for 60 seconds and VODs for 15 minutes. There are three states:

| State | What the site shows |
| --- | --- |
| `live` | LIVE badge in the header, stream title/game, player |
| `offline` | "Offline" status, schedule, latest VODs |
| `unknown` (no credentials or API error) | Neutral copy and a link to the channel; **never** a LIVE badge |

The player loads only after a click (no third-party request on page load). Twitch requires every hostname that embeds the player as a `parent` parameter. The current hostname is added automatically, and `NEXT_PUBLIC_TWITCH_PARENTS` can list extra ones.

The schedule on `/live` comes from Sanity *livestream* documents that have a date. None are created by default, so no fake schedule appears.

---

## Contact form and email

`/contact` posts to `/api/contact`. On the server, the request goes through these checks in order:

1. **Same-origin check** (403) and a 20 KB body limit (413)
2. **Rate limit:** 5 submissions per 10 minutes per IP (429 with `Retry-After`)
3. **Spam heuristics:** hidden honeypot field, and a fill time of at least 3 seconds and at most 24 hours (400)
4. **Validation:** zod schema with Greek error messages (422)
5. **Cloudflare Turnstile**, if configured (400)
6. **Delivery through Resend:** `reply_to` is the sender's address, so replies go straight to them (200, or 502 on provider failure)

When no email provider is configured, the API returns **503** and never reports a false success. In production, the contact page then shows the business email instead of the form; in development the form is shown with a warning. The form also works without JavaScript (POST + redirect).

### Resend setup

1. Create an account at [resend.com](https://resend.com) and add/verify the domain `couchgamers.gr` (DNS records for SPF/DKIM).
2. Create an API key with *Sending access* and set `RESEND_API_KEY`.
3. Set `CONTACT_FROM_EMAIL` to an address on the verified domain, e.g. `CouchGamersGR <contact@couchgamers.gr>`, and `CONTACT_TO_EMAIL` to the inbox (`couchgamersgr@gmail.com`).

To test real delivery, run the smoke test with `SMOKE_SEND_EMAIL=1` against a configured server.

### Turnstile setup (optional)

Create a widget in the Cloudflare dashboard (**Turnstile → Add site**, hostnames `couchgamers.gr` and `localhost`), then set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Both must be set for Turnstile to activate.

---

## Analytics and consent

- **GA4** (`NEXT_PUBLIC_GA_MEASUREMENT_ID`): nothing is loaded until the visitor clicks *Αποδοχή* in the cookie banner. The choice is stored in `localStorage`. The footer button "Ρυθμίσεις cookies" reopens the banner; withdrawing consent deletes the `_ga*` cookies and reloads the page. IP anonymization is on.
- **Plausible** (`NEXT_PUBLIC_PLAUSIBLE_DOMAIN`): cookieless and without personal data, so it loads without a banner. If you prefer to ask for consent for it too, remove it from `components/layout/SiteShell.tsx` or leave the variable empty.
- With neither configured, no analytics script, cookie or banner exists at all.

Update the cookie policy in the Studio to match the analytics you actually enable.

---

## SEO

- Per-page `title`, `description`, canonical URL, Open Graph and Twitter cards; editable per document through the SEO fields in Sanity.
- **JSON-LD:**
  - every page: `Organization` and `WebSite`
  - articles: `Article` and `BreadcrumbList`
  - reviews: `Review` with `VideoGame`, only for real scored reviews
  - videos: `VideoObject`
  - authors: `ProfilePage`
- **`/sitemap.xml`:** pages, articles, real reviews, categories with content, tags with 3+ articles and authors, with images.
- **`/robots.txt`:** blocks everything on preview deployments and outside production; in production it blocks only `/studio` and `/api/`.
- **`/feed.xml`:** RSS 2.0 with the latest 30 articles.
- **`/news-sitemap.xml`:** off by default (`ENABLE_NEWS_SITEMAP=true` turns it on). Only enable it once timely news is published regularly.
- Filtered/search listings, thin tag pages, sample items and 404s are `noindex`.
- Default OG image: `public/og-default.jpg` (1200×630). Social preview images can be overridden per document.

---

## Security

- **Security headers** on every response (`next.config.ts`):
  - a strict Content-Security-Policy that allow-lists only the services in use
  - HSTS
  - `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`
  - `frame-ancestors 'self'`
- The Studio route gets its own headers (`noindex`) because Sanity needs a looser policy.
- **Secrets:** all secrets are server-only. The write token is used only by the local seed script. The webhook and draft mode endpoints verify signatures/secrets.
- **Embeds:** YouTube uses `youtube-nocookie.com`, and every third-party embed is click-to-load.
- **Untrusted input:** contact form input is validated and HTML-escaped in the email. JSON-LD output escapes `<`.
- **Redirects:** the draft-mode disable redirect accepts only relative paths.

---

## Testing

```bash
npm run typecheck
npm run lint
npm test                 # unit tests: review scoring/N/A/validation, review mapping, slugify/format, embeds, contact, JSON-LD
npm run build
npm start                # in another terminal, then:
npm run test:e2e         # routes, status codes, meta tags, JSON-LD, sitemap, headers, contact API
npm run test:visual      # mobile 390 / tablet 820 / desktop 1440 screenshots + a11y checks
```

- **Smoke test** (`scripts/smoke-test.mjs`): set `BASE_URL` to test another host.
- **Visual check** (`scripts/visual-check.mjs`):
  - uses `playwright-core` with the installed Edge; set `BROWSER_PATH` for Chrome or another location
  - flags horizontal overflow, missing/duplicate `h1`, images without `alt`, unlabeled controls and inputs, duplicate IDs, a missing `lang`, and console errors
  - writes screenshots to `screenshots/` (git-ignored)
  - `ROUTES=/,/live` limits the routes checked

These checks are not a substitute for a manual pass with a screen reader and a Lighthouse run on the deployed site.

---

## Deploying to Vercel

1. Push the repository and import it in Vercel. The framework (Next.js) is detected automatically; leave the default build settings.
2. Under **Settings → Environment Variables**, add the variables for **Production** (and Preview if wanted). Do **not** add `SANITY_API_WRITE_TOKEN`.
3. Add the domain under **Settings → Domains**:
   - `couchgamers.gr` as primary, with `www.couchgamers.gr` redirecting to it (or the reverse; keep `NEXT_PUBLIC_SITE_URL` in sync).
   - At the registrar: an `A` record for the apex (`76.76.21.21`) and a `CNAME` `www → cname.vercel-dns.com`, or switch nameservers to Vercel.
4. Add the production domain to the Sanity CORS origins, the Turnstile widget hostnames and the Resend domain.
5. Create the Sanity webhook (above) pointing to the production URL.
6. After the first deploy, run the smoke test against the live site: `BASE_URL=https://couchgamers.gr npm run test:e2e`.

Preview deployments are automatically `Disallow: /` in robots.txt, so they are never indexed.

---

## Google Search Console

1. In [Search Console](https://search.google.com/search-console), add a **Domain property** for `couchgamers.gr` and verify it with the DNS TXT record (recommended). Alternatively, add a URL-prefix property and put the HTML-tag token in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
2. Under **Sitemaps**, submit `https://couchgamers.gr/sitemap.xml`.
3. Use **URL inspection** on the home page and one article to confirm they are indexable and the structured data is detected. The [Rich Results Test](https://search.google.com/test/rich-results) can also check a review page.

---

## Removing the sample content

Sample content exists so the layout can be reviewed before real content is written. Everything sample-related is labeled on the page ("Δείγμα" / "Ενδεικτική"), `noindex` and excluded from the sitemap.

- **Without Sanity:** the samples live in `lib/content/sample-data.ts`. Connecting a Sanity project replaces them automatically for all lists (articles, reviews, videos).
- **After `npm run seed`:** in the Studio, open **Άρθρα → Δείγματα (για διαγραφή)** and delete each sample article. Then do the same for the review and the videos marked "Περιεχόμενο δείγματος", or replace their content and switch the toggle off.
  - The sample review has illustrative category scores (labeled "Ενδεικτική"). Never publish it as a real review.
- **Singletons** (Home, About, Partnerships, Settings): edit the texts in the Studio.
- **Legal pages:** replace the template text, have it reviewed, then switch *requiresLegalReview* off.
- **Partnership stats:** enter current numbers with their source and date, or leave them empty (the section is then hidden).

---

## Known limitations

- **404 pages rendered by `notFound()`** inside the site routes (unknown article, author or URL) return the correct `404` status with `noindex`. However, the initial server HTML is Next.js's minimal error shell; the branded 404 page is then rendered in the browser. Visitors see the full page, but crawlers and no-JS clients get an almost empty document. This happens in the current Next.js 16 release and should be rechecked after upgrades.
- **Rate limit is per server instance** (in memory). On Vercel each function instance has its own counter, so the limit is approximate. For a strict global limit, replace `lib/rate-limit.ts` with a shared store (e.g. Upstash Redis). Turnstile is the stronger protection.
- **`npm audit`** reports moderate/high findings in the dependency chain of the Sanity CLI (`@vercel/frameworks → js-yaml`). They affect build/CLI tooling, not the deployed site. The only suggested fix is a major downgrade of `sanity`, so it is left as is until upstream updates.
- **Not verified against live services during development:** a real Sanity project (Studio login, webhook, draft mode, seed write), Twitch API credentials, Resend delivery, Turnstile, GA4 and Plausible. Their code paths and graceful fallbacks were tested; the live connections must be tested once credentials exist.
- The upcoming-stream schedule appears only when livestream documents with dates are entered in the Studio.
