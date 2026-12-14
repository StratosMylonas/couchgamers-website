import { MethodologyView, methodologyMetadata } from "@/components/pages/MethodologyView";

export const metadata = methodologyMetadata("el");

export default function MethodologyPage() {
  return <MethodologyView locale="el" />;
}
