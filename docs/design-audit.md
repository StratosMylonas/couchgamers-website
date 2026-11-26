# Design audit

This audit covers the source material in the repository and how it is used on the site. The design tokens live in `styles/globals.css` (Tailwind 4 `@theme`), and the fonts in `lib/fonts.ts`.

## Source material

| Folder | Contents | Used for |
| --- | --- | --- |
| `brand/logos/` | `primary-logo.png` (illustrated duo + "COUCH Gamers" lettering), `text-only-logo.png`, `icon-logo.png` | Optimized copies in `public/brand/`; favicon/app icons |
| `social-assets/` | 18 real thumbnails from YouTube, Twitch, TikTok and Instagram | `public/images/social/` (sample video cards, sample article images). The creator portraits in `public/images/creators/` (About page, author boxes) are cropped from two Instagram thumbnails, because `creator-assets/` was supplied empty. Replace them with proper portraits when available. |
| `documents/` | `couchgamers_media_kit_final.pdf`, `brand-notes.txt` (empty) | `public/media-kit/couchgamers-media-kit.pdf` (Partnerships download) |
| `references/` (local only, git-ignored) | Screenshots of editorial gaming/culture sites (homepages, articles, reviews, general style) | Layout and typography direction only; nothing copied. Not committed because the screenshots belong to those sites. |

`npm run assets` regenerates the `public/` copies (resized, compressed) from these folders.

## Logo usage

- **Primary logo** (`logo-duo.png`): the illustrated portrait of Karmelina and Stratos. This is the brand's strongest asset, so it is the visual anchor of the home hero and the About page. It is never cropped or recolored, and it always sits on the dark background it was drawn for.
- **Wordmark** (`logo-wordmark.png`): header and footer. It stays legible at 32–40 px height.
- **Badge** (`logo-badge.png`): favicon, PWA icons, Apple touch icon, and the `Organization.logo` in JSON-LD.
- The default social preview `public/og-default.jpg` (1200×630) combines the primary logo with the dark background.

## Palette

The palette comes from the logo itself: near-black hoodies, the red "Gamers" script, the chrome "COUCH" lettering and Karmelina's pink headphones. The site is **dark only**, by brief.

| Token | Hex | Role |
| --- | --- | --- |
| `bg` | `#0b0809` | Page background (warm near-black) |
| `surface-1/2/3` | `#131012` / `#1b1719` / `#262124` | Cards, panels, raised elements |
| `line` / `line-strong` | `#2d2629` / `#43393e` | Borders, dividers |
| `fg` | `#f4f1f2` | Body text |
| `fg-muted` / `fg-subtle` | `#b8b0b4` / `#8f878b` | Secondary text, metadata |
| `brand` / `brand-strong` | `#e3101c` / `#c70814` | Logo red: buttons, LIVE, accents |
| `brand-text` | `#ff5560` | Red used *as text* (links, kickers) |
| `chrome` | `#c9c9ce` | Lettering silver, used for subtle highlights |
| `pink` | `#f94dc8` | Small Karmelina accent only, never for text blocks |
| `success` / `warning` / `danger` | `#4fd69c` / `#f5b544` / `#ff5560` | Form and status states |

### Contrast (WCAG 2.1)

| Pair | Ratio | Result |
| --- | --- | --- |
| `fg` on `bg` | 17.8 : 1 | AAA |
| `fg-muted` on `bg` | 9.4 : 1 | AAA |
| `fg-subtle` on `bg` / `surface-2` | 5.7 / 5.1 : 1 | AA |
| `brand-text` on `bg` / `surface-2` | 6.4 / 5.7 : 1 | AA |
| white on `brand` (buttons) | 4.8 : 1 | AA |
| white on `brand-strong` (hover) | 6.1 : 1 | AA |
| `brand` on `bg` | 4.1 : 1 | Large text / non-text only |

Pure `brand` red is therefore never used for body-size text on the dark background; `brand-text` exists for that purpose.

## Typography

Both families come from Google Fonts through `next/font`. They are self-hosted at build time, so no request goes to Google, and both use `display: swap`. Both include full Greek coverage, which most display gaming fonts lack. Greek coverage was the deciding requirement.

- **Commissioner** (variable): UI, navigation, headings and display. It has a geometric character with strong Greek glyphs, and its heavy weights echo the bold "COUCH" lettering.
- **Literata** (variable, optical sizing, with italics): long-form reading in articles and reviews. It is a screen-first serif that is comfortable for long Greek text.

Headings are tight (Commissioner 700–800). Article body text uses Literata at 18 px, or 19 px on larger screens, in a reading column of at most 44 rem.

## Reference notes

The references point to a **dark editorial magazine**, not a neon "gamer" template:

- **Homepages** (e.g. a Polygon-style dark homepage): a large lead story with a side "Latest" list, then a grid of three cards below it, with a strong accent color on metadata. → Home has a featured lead article plus latest articles, followed by sections for reviews, videos and live.
- **General style / articles** (e.g. Little White Lies): an article hero with the kicker, title, date and author beside the image, generous whitespace, and a calm reading column. → The article and review headers and the reading width follow this.
- **Reviews:** a prominent score, a verdict box, and pros and cons. → `ScoreBadge`, plus verdict and pros/cons blocks. A sample score is labeled "Ενδεικτική" and gets no rating markup.

What was deliberately **not** taken from the references: their logos, colors, illustrations or copy; auto-playing video; dense ad slots; and infinite scroll.

## Per-page asset use

| Page | Assets |
| --- | --- |
| Home | Primary logo (hero, unless a hero image is set in the CMS), social thumbnails for sample videos/articles |
| About | Primary logo, both creator portraits |
| Articles / authors | Creator portraits in the author box and on author pages |
| Articles / Reviews | CMS images; sample items use social thumbnails |
| Videos | Real thumbnails per platform (landscape YouTube/Twitch, portrait TikTok/Instagram) |
| Live | Twitch thumbnails/VODs from the API when configured, otherwise the past-stream thumbnails |
| Partnerships | Media kit PDF; optional hero and collaboration images from the CMS |
| Contact, legal | Wordmark only (header/footer) |
| Icons / OG | Badge logo, `og-default.jpg` |
