import { LegalPageView, legalMetadata } from "@/components/content/LegalPageView";

export const generateMetadata = () => legalMetadata("terms", "en");

export default function EnglishTermsPage() {
  return <LegalPageView pageKey="terms" locale="en" />;
}
