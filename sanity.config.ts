"use client";

/**
 * Sanity Studio configuration, mounted at /studio (app/studio/[[...tool]]/page.tsx).
 */
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool, defineDocuments, defineLocations } from "sanity/presentation";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./sanity/env";
import { schemaTypes, SINGLETON_TYPES } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

const singletons = new Set<string>(SINGLETON_TYPES);
const singletonActions = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "couchgamers",
  title: "CouchGamersGR",
  basePath: "/studio",
  projectId: isSanityConfigured ? projectId : "unconfigured",
  dataset,
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !singletons.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      singletons.has(context.schemaType) ? input.filter(({ action }) => action && singletonActions.has(action)) : input,
    newDocumentOptions: (prev) => prev.filter((item) => !singletons.has(item.templateId)),
  },
  plugins: [
    structureTool({ structure }),
    presentationTool({
      title: "Προεπισκόπηση",
      previewUrl: { previewMode: { enable: "/api/draft-mode/enable", disable: "/api/draft-mode/disable" } },
      resolve: {
        mainDocuments: defineDocuments([
          { route: "/articles/:slug", filter: `_type == "article" && slug.current == $slug` },
          { route: "/reviews/:slug", filter: `_type == "review" && slug.current == $slug` },
        ]),
        locations: {
          article: defineLocations({
            select: { title: "title", slug: "slug.current" },
            resolve: (doc) => ({
              locations: [
                { title: doc?.title || "Άρθρο", href: `/articles/${doc?.slug}` },
                { title: "Άρθρα", href: "/articles" },
              ],
            }),
          }),
          review: defineLocations({
            select: { title: "headline", slug: "slug.current" },
            resolve: (doc) => ({
              locations: [
                { title: doc?.title || "Review", href: `/reviews/${doc?.slug}` },
                { title: "Reviews", href: "/reviews" },
              ],
            }),
          }),
          homePage: defineLocations({ message: "Αρχική σελίδα", locations: [{ title: "Αρχική", href: "/" }] }),
          aboutPage: defineLocations({ locations: [{ title: "Η ομάδα", href: "/about" }] }),
          partnershipsPage: defineLocations({ locations: [{ title: "Συνεργασίες", href: "/partnerships" }] }),
          partnershipStats: defineLocations({ locations: [{ title: "Συνεργασίες", href: "/partnerships" }] }),
          livestream: defineLocations({ locations: [{ title: "Live", href: "/live" }] }),
          video: defineLocations({ locations: [{ title: "Videos", href: "/videos" }] }),
        },
      },
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
