import { LegalPageView, legalMetadata } from "@/components/content/LegalPageView";

export const generateMetadata = () => legalMetadata("privacy-policy", "en");

export default function EnglishPrivacyPolicyPage() {
  return <LegalPageView pageKey="privacy-policy" locale="en" />;
}
