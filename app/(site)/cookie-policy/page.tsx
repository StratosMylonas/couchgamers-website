import { LegalPageView, legalMetadata } from "@/components/content/LegalPageView";

export const generateMetadata = () => legalMetadata("cookie-policy");

export default function CookiePolicyPage() {
  return <LegalPageView pageKey="cookie-policy" />;
}
