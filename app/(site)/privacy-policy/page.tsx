import { LegalPageView, legalMetadata } from "@/components/content/LegalPageView";

export const generateMetadata = () => legalMetadata("privacy-policy");

export default function PrivacyPolicyPage() {
  return <LegalPageView pageKey="privacy-policy" />;
}
