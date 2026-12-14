import { PartnershipsView, partnershipsMetadata } from "@/components/pages/PartnershipsView";

export const generateMetadata = () => partnershipsMetadata("el");

export default function PartnershipsPage() {
  return <PartnershipsView locale="el" />;
}
