export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2025-10-01";
export const studioUrl = "/studio";

/** Sanity project IDs are lowercase alphanumerics; anything else means "not configured". */
export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId);
