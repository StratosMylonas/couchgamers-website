import { MethodologyView, methodologyMetadata } from "@/components/pages/MethodologyView";

export const metadata = methodologyMetadata("en");

export default function EnglishMethodologyPage() {
  return <MethodologyView locale="en" />;
}
