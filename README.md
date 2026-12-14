<p align="center">
  <img src="public/brand/logo-badge.png" width="120" alt="CouchGamers logo" />
</p>

<h1 align="center">couchgamers.gr</h1>

<p align="center">
  The website of <strong>CouchGamersGR</strong>, a Greek gaming creator duo: articles, reviews, videos, live streams and brand partnerships.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white" />
  <img alt="Sanity 6" src="https://img.shields.io/badge/Sanity-6-F03E2F?logo=sanity&logoColor=white" />
  <img alt="License: MIT (code)" src="https://img.shields.io/badge/license-MIT_(code)-green" />
</p>

<p align="center"><em>Status: in development, launching at couchgamers.gr.</em></p>

<p align="center">
  <img src="docs/screenshots/home-desktop.jpg" alt="CouchGamers home page on desktop" width="100%" />
</p>

---

## About

CouchGamersGR is Stratos and Karmelina, two Greek creators who play, talk and write about games across YouTube, Twitch, TikTok, Instagram and Facebook. This repository is their home on the web: a content site with an editorial review system, a live-stream hub and a partnerships page for brands.

I designed and built it end to end: information architecture, visual design, the content model, the review methodology and the code.

Three principles shaped it:

- **Honest by design.** The site never shows a fake LIVE badge, a fake "message sent", an invented score or stale audience numbers. When data isn't available, the UI says so.
- **Works with zero configuration.** Clone it, run `npm run dev`, and you get a complete site on bundled sample content. Every integration switches itself off cleanly when its credentials are missing.
- **Editors own the content.** Everything visible is editable in an embedded Sanity Studio, with schema rules that keep the content consistent.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/review-verdict.jpg" alt="Review verdict with the weighted score card" /></td>
    <td width="50%"><img src="docs/screenshots/methodology.jpg" alt="Public review methodology page" /><br /><br /><img src="docs/screenshots/live.jpg" alt="Live page in the 'status unknown' state" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Review verdict: weighted score, six-category breakdown, pros and cons</sub></td>
    <td align="center"><sub>Public scoring methodology · Twitch page when live status can't be confirmed</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/home-en.jpg" alt="English home page" /><br /><br /><img src="docs/screenshots/partnerships-en.jpg" alt="English partnerships page" /></td>
    <td>
      <img src="docs/screenshots/home-mobile.jpg" alt="Home page on mobile" width="49%" />
      <img src="docs/screenshots/article-mobile.jpg" alt="Article page on mobile" width="49%" />
    </td>
  </tr>
  <tr>
    <td align="center"><sub>English version for brands and agencies</sub></td>
    <td align="center"><sub>Mobile: home and article</sub></td>
  </tr>
</table>

## Highlights

### CouchGamers Review Framework
Every review is scored on six weighted categories (Gameplay 25%, Content 20%, Story, Visuals and Technical 15% each, Audio 10%). The final score is computed, never typed in: a weighted mean over the applicable categories, with N/A categories excluded and the remaining weights renormalised, rounded half up to the nearest 0.5.

- One module, [`lib/reviews/framework.ts`](lib/reviews/framework.ts), defines the categories, weights, formula, score classes and validation. The site, a live score panel inside Sanity Studio and the unit tests all import it, so they can't drift apart.
- A review can't be published until every category is scored. Older reviews keep their legacy score, clearly labelled, until they're re-scored.
- Review rating markup (JSON-LD) is emitted only for real, fully scored reviews.
- The methodology is public at `/reviews/methodology` and documented in [`docs/review-framework.md`](docs/review-framework.md).

### One data layer, two sources
Pages read everything through [`lib/content`](lib/content), which serves either Sanity or the bundled sample data behind the same interface. Pages never know which source they're using. Pages that exist only once (home, about, settings) fall back to defaults field by field, so a half-filled CMS still renders a complete page. Sample items are visibly labelled, `noindex` and kept out of the sitemap.

### Greek-first, with an English version
Greek is the default. The pages that matter to international partners also exist under `/en`.

- Two root layouts give each language a correct `<html lang>`. Each translated page is one view component with a `locale` prop, wrapped by thin Greek and English routes.
- English pages show the same content as the Greek ones. Interface text switches to English, and anything without a translation stays Greek instead of disappearing.
- `hreflang` alternates, a bilingual sitemap, `og:locale`, JSON-LD `inLanguage` and locale-aware formatting (`8,0` vs `8.0`, Greek vs English dates).

### Live status you can trust
The Twitch integration has three states: `live`, `offline` and `unknown`. When credentials are missing or the API fails, the site shows neutral copy and a link to the channel, never a LIVE badge. The player loads only on click, so opening the page makes no request to Twitch.

### A hardened contact form
The `/api/contact` endpoint checks, in order: same origin, body size, a per-IP rate limit, a honeypot field and fill-time spam checks, [zod](https://zod.dev) validation with localised messages, optional Cloudflare Turnstile, then delivery through Resend. With no email provider configured it returns `503`, so the form never reports a false success. It also works without JavaScript.

### Privacy, security and SEO
- **Privacy:** GA4 loads only after consent, and withdrawing consent removes its cookies. Plausible is supported as a cookieless alternative. YouTube embeds use `youtube-nocookie.com`, and all third-party embeds load on click.
- **Security:** a strict Content-Security-Policy, HSTS and other security headers. Secrets are read only in server code. The webhook and draft-mode endpoints verify signatures.
- **SEO:** per-page metadata, JSON-LD (`Organization`, `WebSite`, `Article`, `Review`/`VideoGame`, `VideoObject`, `ProfilePage`, `BreadcrumbList`), an image sitemap, RSS, an optional Google News sitemap, and `noindex` rules for thin or sample pages.

### Embedded CMS
Sanity Studio runs inside the app at `/studio`, with a custom menu structure, editor guidance in Greek, the live review score panel, draft previews through the Presentation tool and webhook-driven cache revalidation by tag.

### Quality checks
- Strict TypeScript and ESLint.
- 68 [Vitest](https://vitest.dev) unit tests covering scoring, i18n, SEO, contact validation, embeds and formatting.
- An HTTP smoke test of routes, status codes, meta tags, JSON-LD, headers and the contact API.
- A real-browser visual and accessibility check (Playwright) at mobile, tablet and desktop widths. It flags horizontal overflow, heading structure, missing alt text, unlabelled controls and console errors.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, React Server Components), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4, custom design tokens, `next/font` |
| CMS | Sanity 6 (embedded Studio, GROQ, Presentation / draft mode), next-sanity |
| Validation | zod |
| Integrations | Twitch Helix API, Resend, Cloudflare Turnstile, GA4 / Plausible (opt-in) |
| Testing | Vitest, Playwright (`playwright-core`), custom smoke test |
| Hosting | Vercel (any Node host running `next start` works) |

## Architecture

```mermaid
flowchart LR
  S[("Sanity")]
  subgraph app ["Next.js app"]
    P["Pages and route handlers"] --> C["lib/content"]
    C -->|project ID set| S
    C -->|no project| D["Bundled sample data"]
    P --> T["lib/twitch"]
    P --> E["lib/email"]
    RV["/api/revalidate"] -->|expire cache tags| P
  end
  T --> TW["Twitch Helix API"]
  E --> R["Resend"]
  ST["Sanity Studio at /studio"] --> S
  S -->|webhook| RV
```

```
app/
  (el)/                Greek root layout: the site and the embedded Studio
  (en)/en/             English root layout: translated pages under /en
  api/                 contact, Sanity webhook, draft mode
  sitemap.ts robots.ts feed.xml/ news-sitemap.xml/
components/
  pages/               one view per translated page, shared by both languages
  reviews/ content/ layout/ video/ live/ ...
lib/
  content/             data layer: Sanity or sample source behind one interface
  reviews/             Review Framework: categories, weights, scoring, validation
  i18n/                locales, paths, hreflang helpers, dictionaries
  seo/                 metadata and JSON-LD builders
  contact.ts email.ts twitch.ts rate-limit.ts ...
sanity/                schemas, Studio structure, custom inputs, GROQ queries
scripts/               seeding, asset pipeline, smoke test, visual check
tests/                 unit tests
docs/                  operations guide, review methodology, design notes
```

## Getting started

Requires **Node 22.12+**.

```bash
git clone https://github.com/StratosMylonas/couchgamers-website.git
cd couchgamers-website
npm install
npm run dev            # http://localhost:3000, runs on sample content
```

To connect real services, copy `.env.example` to `.env.local` and fill in what you need. Every variable is optional and documented there.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run check` | Typecheck, lint, unit tests and build |
| `npm test` | Unit tests |
| `npm run test:e2e` | HTTP smoke test against a running server |
| `npm run test:visual` | Responsive screenshots and accessibility checks in a real browser |
| `npm run seed` | Import the sample content into a Sanity dataset |
| `npm run reviews:audit` | List reviews that still need scoring |

## Documentation

- [Operations guide](docs/operations.md): environment variables, Sanity setup and publishing, integrations, SEO, security, testing and deployment
- [Review framework](docs/review-framework.md): scoring methodology and editorial principles
- [Video review template](docs/video-review-template.md): checklist for video reviews
- [Design audit](docs/design-audit.md): brand assets, palette and typography

## License

The **source code** is released under the [MIT License](LICENSE).

The **CouchGamers brand and content are not covered by it**: the name, logos, creator photos and illustrations, video thumbnails, the media kit, and the editorial text (articles, reviews, page copy). They remain © CouchGamersGR, all rights reserved. If you reuse the code, replace them with your own.

---

<p align="center">
  Built by <a href="https://github.com/StratosMylonas">Stratos Mylonas</a> · one half of CouchGamersGR
</p>
