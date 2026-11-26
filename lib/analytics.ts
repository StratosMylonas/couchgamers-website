export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
export const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim() || "";
export const PLAUSIBLE_SRC = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC?.trim() || "https://plausible.io/js/script.js";

/** GA4 sets cookies, so it is only active when configured AND the visitor consents. */
export const isAnalyticsConfigured = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID);
export const CONSENT_KEY = "cg-analytics-consent";
export const CONSENT_EVENT = "cg:open-consent";
