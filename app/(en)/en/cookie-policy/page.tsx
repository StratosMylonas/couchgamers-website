import { LegalPageView, legalMetadata } from "@/components/content/LegalPageView";

export const generateMetadata = () => legalMetadata("cookie-policy", "en");

export default function EnglishCookiePolicyPage() {
  return <LegalPageView pageKey="cookie-policy" locale="en" />;
}
