import { describe, expect, it } from "vitest";
import { MIN_FILL_MS, looksLikeSpam, normalizeContactPayload, validateContact } from "@/lib/contact";
import { createRateLimiter } from "@/lib/rate-limit";

const valid = {
  name: "Μαρία",
  email: "maria@example.com",
  topic: "partnership",
  company: "",
  message: "Γεια σας! Θα θέλαμε να συζητήσουμε μια συνεργασία για ένα launch.",
  consent: true,
};

describe("contact validation", () => {
  it("accepts a valid submission", () => {
    expect(validateContact(valid).success).toBe(true);
  });

  it("returns Greek field errors", () => {
    const result = validateContact({ ...valid, name: "M", email: "nope", message: "short", consent: false });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.fieldErrors).sort()).toEqual(["consent", "email", "message", "name"]);
      expect(result.fieldErrors.email).toMatch(/email/i);
    }
  });

  it("rejects unknown topics and oversize messages", () => {
    expect(validateContact({ ...valid, topic: "hack" }).success).toBe(false);
    expect(validateContact({ ...valid, message: "α".repeat(5001) }).success).toBe(false);
  });

  it("normalises form posts (checkbox 'on')", () => {
    const { data, honeypot } = normalizeContactPayload({ ...valid, consent: "on", website: "" });
    expect(data.consent).toBe(true);
    expect(honeypot).toBe("");
  });
});

describe("spam heuristics", () => {
  const now = 1_000_000_000_000;
  it("flags filled honeypots", () => {
    expect(looksLikeSpam("http://spam", now - 10_000, now)).toBe(true);
  });
  it("flags submissions that are too fast or missing a timestamp", () => {
    expect(looksLikeSpam("", now - (MIN_FILL_MS - 1), now)).toBe(true);
    expect(looksLikeSpam("", 0, now)).toBe(true);
  });
  it("allows normal human timing", () => {
    expect(looksLikeSpam("", now - 30_000, now)).toBe(false);
  });
});

describe("rate limiter", () => {
  it("blocks after the limit and resets after the window", () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(check("ip", 0).allowed).toBe(true);
    expect(check("ip", 10).allowed).toBe(true);
    const blocked = check("ip", 20);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBe(1);
    expect(check("other", 20).allowed).toBe(true);
    expect(check("ip", 1001).allowed).toBe(true);
  });
});
