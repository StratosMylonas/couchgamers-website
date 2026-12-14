import { PartnershipsView, partnershipsMetadata } from "@/components/pages/PartnershipsView";

export const generateMetadata = () => partnershipsMetadata("en");

export default function EnglishPartnershipsPage() {
  return <PartnershipsView locale="en" />;
}
