import { LegalPageView, legalMetadata } from "@/components/content/LegalPageView";

export const generateMetadata = () => legalMetadata("terms");

export default function TermsPage() {
  return <LegalPageView pageKey="terms" />;
}
