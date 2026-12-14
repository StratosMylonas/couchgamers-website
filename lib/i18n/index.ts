import type { Locale } from "./config";
import { el, type Dictionary } from "./dictionaries/el";
import { en } from "./dictionaries/en";

export * from "./config";
export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = { el, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
