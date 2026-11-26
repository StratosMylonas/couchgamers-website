import type { StructureResolver } from "sanity/structure";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { ClipboardIcon } from "@sanity/icons/Clipboard";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { NEEDS_SCORING_FILTER } from "@/lib/reviews/framework";
import { ChartUpwardIcon } from "@sanity/icons/ChartUpward";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentPdfIcon } from "@sanity/icons/DocumentPdf";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { FolderIcon } from "@sanity/icons/Folder";
import { HomeIcon } from "@sanity/icons/Home";
import { LinkIcon } from "@sanity/icons/Link";
import { LockIcon } from "@sanity/icons/Lock";
import { PlayIcon } from "@sanity/icons/Play";
import { StarIcon } from "@sanity/icons/Star";
import { TagIcon } from "@sanity/icons/Tag";
import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string, icon: React.ComponentType) =>
  S.listItem().title(title).id(type).icon(icon).child(S.document().schemaType(type).documentId(type).title(title));

export const structure: StructureResolver = (S) =>
  S.list()
    .title("CouchGamersGR")
    .items([
      S.listItem()
        .title("Άρθρα")
        .icon(DocumentTextIcon)
        .child(
          S.list()
            .title("Άρθρα")
            .items([
              S.listItem()
                .title("Όλα τα άρθρα")
                .icon(DocumentTextIcon)
                .child(S.documentTypeList("article").title("Όλα τα άρθρα").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
              S.listItem()
                .title("Προβεβλημένα")
                .icon(StarIcon)
                .child(S.documentList().title("Προβεβλημένα").filter('_type == "article" && featured == true')),
              S.listItem()
                .title("Δείγματα (για διαγραφή)")
                .child(S.documentList().title("Δείγματα").filter('_type == "article" && isSample == true')),
            ]),
        ),
      S.listItem()
        .title("Reviews")
        .icon(StarIcon)
        .child(
          S.list()
            .title("Reviews")
            .items([
              S.listItem()
                .title("Όλα τα reviews")
                .icon(StarIcon)
                .child(S.documentTypeList("review").title("Όλα τα reviews").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
              S.listItem()
                .title("Χρειάζονται βαθμολόγηση")
                .icon(WarningOutlineIcon)
                .child(S.documentList().title("Χρειάζονται βαθμολόγηση").filter(NEEDS_SCORING_FILTER)),
              S.listItem()
                .title("Video review plans")
                .icon(ClipboardIcon)
                .child(S.documentTypeList("videoReviewPlan").title("Video review plans")),
              S.listItem()
                .title("Δείγματα (για διαγραφή)")
                .child(S.documentList().title("Δείγματα").filter('_type == "review" && isSample == true')),
            ]),
        ),
      S.divider(),
      S.documentTypeListItem("author").title("Συντάκτες").icon(UserIcon),
      S.documentTypeListItem("category").title("Κατηγορίες").icon(FolderIcon),
      S.documentTypeListItem("tag").title("Tags").icon(TagIcon),
      S.divider(),
      S.listItem()
        .title("Videos")
        .icon(PlayIcon)
        .child(S.documentTypeList("video").title("Videos").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
      S.listItem()
        .title("Πρόγραμμα streams")
        .icon(CalendarIcon)
        .child(
          S.list()
            .title("Livestreams")
            .items([
              S.listItem()
                .title("Επερχόμενα")
                .icon(CalendarIcon)
                .child(
                  S.documentList()
                    .title("Επερχόμενα")
                    .filter('_type == "livestream" && scheduledAt >= now()')
                    .defaultOrdering([{ field: "scheduledAt", direction: "asc" }]),
                ),
              S.listItem()
                .title("Προηγούμενα")
                .child(
                  S.documentList()
                    .title("Προηγούμενα")
                    .filter('_type == "livestream" && scheduledAt < now()')
                    .defaultOrdering([{ field: "scheduledAt", direction: "desc" }]),
                ),
              S.listItem().title("Όλα").child(S.documentTypeList("livestream").title("Όλα τα livestreams")),
            ]),
        ),
      S.divider(),
      singleton(S, "homePage", "Αρχική σελίδα", HomeIcon),
      singleton(S, "aboutPage", "Σελίδα «Η ομάδα»", UsersIcon),
      singleton(S, "partnershipsPage", "Σελίδα συνεργασιών", UsersIcon),
      singleton(S, "partnershipStats", "Στατιστικά συνεργασιών", ChartUpwardIcon),
      singleton(S, "mediaKit", "Media kit", DocumentPdfIcon),
      S.documentTypeListItem("legalPage").title("Νομικές σελίδες").icon(LockIcon),
      S.divider(),
      singleton(S, "socialSettings", "Social links", LinkIcon),
      singleton(S, "siteSettings", "Ρυθμίσεις site", CogIcon),
    ]);
