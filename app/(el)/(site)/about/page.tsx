import { AboutView, aboutMetadata } from "@/components/pages/AboutView";

export const generateMetadata = () => aboutMetadata("el");

export default function AboutPage() {
  return <AboutView locale="el" />;
}
