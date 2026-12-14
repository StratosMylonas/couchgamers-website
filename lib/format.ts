import type { Platform, RichText } from "@/types/content";
import { TIME_ZONE } from "@/lib/site";
import { scoreClass } from "@/lib/reviews/framework";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";

const FORMAT_OPTIONS = {
  date: { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE },
  shortDate: { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE },
  dateTime: { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE },
  time: { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

type FormatKind = keyof typeof FORMAT_OPTIONS;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(kind: FormatKind, locale: Locale): Intl.DateTimeFormat {
  const key = `${kind}:${locale}`;
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(LOCALE_META[locale].intl, FORMAT_OPTIONS[kind]);
    formatters.set(key, fmt);
  }
  return fmt;
}

function valid(value?: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function format(kind: FormatKind, value: string | undefined, locale: Locale): string {
  const d = valid(value);
  return d ? formatter(kind, locale).format(d) : "";
}

export function formatDate(value?: string, locale: Locale = "el"): string {
  return format("date", value, locale);
}

export function formatShortDate(value?: string, locale: Locale = "el"): string {
  return format("shortDate", value, locale);
}

export function formatDateTime(value?: string, locale: Locale = "el"): string {
  return format("dateTime", value, locale);
}

export function formatTime(value?: string, locale: Locale = "el"): string {
  return format("time", value, locale);
}

/** Greek readers average roughly 200 words/minute for long-form text. */
export function readingTimeFromWords(words: number): number {
  return Math.max(1, Math.round(words / 200));
}

export function plainText(blocks: RichText | undefined): string {
  if (!blocks) return "";
  return blocks
    .map((block) => {
      if (block._type !== "block" || !Array.isArray(block.children)) return "";
      return block.children.map((child) => ("text" in child && typeof child.text === "string" ? child.text : "")).join("");
    })
    .join("\n\n");
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingTime(blocks: RichText | undefined): number {
  return readingTimeFromWords(countWords(plainText(blocks)));
}

export function readingTimeLabel(minutes: number, locale: Locale = "el"): string {
  if (locale === "en") return `${minutes} min read`;
  return `${minutes} λεπτ${minutes === 1 ? "ό" : "ά"} ανάγνωσης`;
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  pc: "PC",
  ps5: "PlayStation 5",
  ps4: "PlayStation 4",
  "xbox-series": "Xbox Series X|S",
  "xbox-one": "Xbox One",
  switch: "Nintendo Switch",
  "switch-2": "Nintendo Switch 2",
  "steam-deck": "Steam Deck",
  mobile: "Mobile",
  vr: "VR",
};

export const PLATFORM_SHORT: Record<Platform, string> = {
  pc: "PC",
  ps5: "PS5",
  ps4: "PS4",
  "xbox-series": "XSX|S",
  "xbox-one": "XB1",
  switch: "Switch",
  "switch-2": "Switch 2",
  "steam-deck": "Deck",
  mobile: "Mobile",
  vr: "VR",
};

/** Decimal separator per locale: "7,5" in Greek, "7.5" in English. */
export function decimal(text: string, locale: Locale = "el"): string {
  return locale === "el" ? text.replace(".", ",") : text;
}

export function formatScore(score: number, locale: Locale = "el"): string {
  return Number.isInteger(score) ? String(score) : decimal(score.toFixed(1), locale);
}

export function scoreLabel(score: number, locale: Locale = "el"): string {
  const c = scoreClass(score);
  return locale === "en" ? c.english : c.label;
}

export function formatBytes(bytes?: number, locale: Locale = "el"): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${decimal((bytes / 1024 / 1024).toFixed(1), locale)} MB`;
}
