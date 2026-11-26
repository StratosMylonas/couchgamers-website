import type { Platform, RichText } from "@/types/content";
import { TIME_ZONE } from "@/lib/site";

const dateFmt = new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE });
const shortDateFmt = new Intl.DateTimeFormat("el-GR", { day: "numeric", month: "short", year: "numeric", timeZone: TIME_ZONE });
const dateTimeFmt = new Intl.DateTimeFormat("el-GR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});
const timeFmt = new Intl.DateTimeFormat("el-GR", { hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE });

function valid(value?: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value?: string): string {
  const d = valid(value);
  return d ? dateFmt.format(d) : "";
}

export function formatShortDate(value?: string): string {
  const d = valid(value);
  return d ? shortDateFmt.format(d) : "";
}

export function formatDateTime(value?: string): string {
  const d = valid(value);
  return d ? dateTimeFmt.format(d) : "";
}

export function formatTime(value?: string): string {
  const d = valid(value);
  return d ? timeFmt.format(d) : "";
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

export function readingTimeLabel(minutes: number): string {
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

export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1).replace(".", ",");
}

export function scoreLabel(score: number): string {
  if (score >= 9.5) return "Αριστούργημα";
  if (score >= 8.5) return "Εξαιρετικό";
  if (score >= 7.5) return "Πολύ καλό";
  if (score >= 6.5) return "Καλό";
  if (score >= 5) return "Μέτριο";
  if (score >= 3) return "Κακό";
  return "Αποτυχία";
}

export function formatBytes(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}
