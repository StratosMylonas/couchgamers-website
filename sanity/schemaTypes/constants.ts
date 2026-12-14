import { defineField } from "sanity";

export const PLATFORM_OPTIONS = [
  { title: "PC", value: "pc" },
  { title: "PlayStation 5", value: "ps5" },
  { title: "PlayStation 4", value: "ps4" },
  { title: "Xbox Series X|S", value: "xbox-series" },
  { title: "Xbox One", value: "xbox-one" },
  { title: "Nintendo Switch", value: "switch" },
  { title: "Nintendo Switch 2", value: "switch-2" },
  { title: "Steam Deck", value: "steam-deck" },
  { title: "Mobile", value: "mobile" },
  { title: "VR", value: "vr" },
];

export const VIDEO_PLATFORM_OPTIONS = [
  { title: "YouTube", value: "youtube" },
  { title: "Instagram Reels", value: "instagram" },
  { title: "TikTok", value: "tiktok" },
  { title: "Twitch VOD / Clip", value: "twitch" },
];

export const SOCIAL_PLATFORM_OPTIONS = [
  { title: "Instagram", value: "instagram" },
  { title: "TikTok", value: "tiktok" },
  { title: "YouTube", value: "youtube" },
  { title: "Twitch", value: "twitch" },
  { title: "Facebook", value: "facebook" },
  { title: "Discord", value: "discord" },
  { title: "X (Twitter)", value: "x" },
  { title: "Email", value: "email" },
];

export const VIDEO_CATEGORY_OPTIONS = [
  { title: "Gaming", value: "Gaming" },
  { title: "Χιούμορ", value: "Χιούμορ" },
  { title: "Απόψεις", value: "Απόψεις" },
  { title: "Τεχνολογία & Hardware", value: "Τεχνολογία & Hardware" },
  { title: "Ιστορία του gaming", value: "Ιστορία του gaming" },
  { title: "Livestream highlights", value: "Livestream highlights" },
  { title: "Vlog", value: "Vlog" },
];

export const SAMPLE_FIELD_DESCRIPTION =
  "Ενεργό = περιεχόμενο δείγματος για την ανάπτυξη. Εμφανίζεται με σήμανση «Δείγμα» και δεν παράγει structured data βαθμολογίας. Διαγράψτε το όταν προστεθεί πραγματικό περιεχόμενο.";

export const LANGUAGE_OPTIONS = [
  { title: "Ελληνικά", value: "el" },
  { title: "English", value: "en" },
];

/** Language of a document. Greek content appears at the root URLs, English content under /en. */
export const languageField = (group?: string) =>
  defineField({
    name: "language",
    title: "Γλώσσα",
    type: "string",
    group,
    options: { list: LANGUAGE_OPTIONS, layout: "radio", direction: "horizontal" },
    initialValue: "el",
    description: "Η γλώσσα στην οποία είναι γραμμένο. Τα αγγλικά παίρνουν διεύθυνση /en/… και εμφανίζονται στις ίδιες λίστες με τα ελληνικά.",
    validation: (rule) => rule.required(),
  });
