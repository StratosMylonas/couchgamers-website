import { AboutView, aboutMetadata } from "@/components/pages/AboutView";

export const generateMetadata = () => aboutMetadata("en");

export default function EnglishAboutPage() {
  return <AboutView locale="en" />;
}
