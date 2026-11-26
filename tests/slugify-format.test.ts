import { describe, expect, it } from "vitest";
import { searchKey, slugify, stripDiacritics } from "@/lib/slugify";
import { formatScore, readingTime, readingTimeFromWords, scoreLabel } from "@/lib/format";
import { pt } from "@/lib/content/pt";

describe("slugify", () => {
  it("transliterates Greek to Latin URL slugs", () => {
    expect(slugify("Η ιστορία του gaming")).toBe("i-istoria-tou-gaming");
    expect(slugify("Ψυχαγωγία & Pop Culture")).toBe("psychagogia-and-pop-culture");
  });

  it("handles accents, punctuation and length limits", () => {
    expect(slugify("  Τι;;  Νέα!! ")).toBe("ti-nea");
    expect(slugify("α".repeat(200), 20).length).toBeLessThanOrEqual(20);
  });

  it("builds accent-insensitive search keys", () => {
    expect(stripDiacritics("Ιστορία")).toBe("Ιστορια");
    expect(searchKey("ΙΣΤΟΡΊΑ")).toBe(searchKey("ιστορια"));
  });
});

describe("format", () => {
  it("formats half-point scores with a Greek decimal comma", () => {
    expect(formatScore(8.5)).toBe("8,5");
    expect(formatScore(9)).toBe("9");
  });

  it("maps scores to verbal labels", () => {
    expect(scoreLabel(9.5)).toBeTruthy();
    expect(scoreLabel(2)).not.toBe(scoreLabel(9.5));
  });

  it("computes reading time with a 1 minute floor", () => {
    expect(readingTimeFromWords(0)).toBe(1);
    expect(readingTimeFromWords(1000)).toBe(5);
    const blocks = pt(["λέξη ".repeat(400)]);
    expect(readingTime(blocks)).toBe(2);
  });
});
