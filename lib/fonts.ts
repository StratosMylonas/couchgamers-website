import { Commissioner, Literata } from "next/font/google";

/** UI + display. Variable font with full Greek coverage (verified subsets: greek, latin). */
export const commissioner = Commissioner({
  subsets: ["latin", "greek"],
  variable: "--font-commissioner",
  display: "swap",
});

/** Long-form reading (articles, reviews). Greek + Greek Extended, optical sizing. */
export const literata = Literata({
  subsets: ["latin", "greek"],
  variable: "--font-literata",
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});
