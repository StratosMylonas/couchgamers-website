import { accessibleImage } from "./objects/accessibleImage";
import { blockContent } from "./objects/blockContent";
import { ctaLink, pillar, seo, socialLink } from "./objects/misc";
import { article } from "./documents/article";
import { review } from "./documents/review";
import { videoReviewPlan } from "./documents/videoReviewPlan";
import { author, category, tag } from "./documents/taxonomy";
import { livestream, video } from "./documents/media";
import { legalPage } from "./documents/legalPage";
import {
  aboutPage,
  homePage,
  mediaKit,
  partnershipStats,
  partnershipsPage,
  siteSettings,
  socialSettings,
} from "./singletons";

export const schemaTypes = [
  accessibleImage,
  blockContent,
  seo,
  socialLink,
  ctaLink,
  pillar,
  article,
  review,
  videoReviewPlan,
  author,
  category,
  tag,
  video,
  livestream,
  legalPage,
  siteSettings,
  socialSettings,
  homePage,
  aboutPage,
  partnershipsPage,
  partnershipStats,
  mediaKit,
];

export { SINGLETON_TYPES } from "./singletons";
