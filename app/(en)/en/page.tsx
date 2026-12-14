import { HomeView, homeMetadata } from "@/components/pages/HomeView";

export const generateMetadata = () => homeMetadata("en");

export default function EnglishHomePage() {
  return <HomeView locale="en" />;
}
