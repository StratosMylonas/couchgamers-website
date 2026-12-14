import { HomeView, homeMetadata } from "@/components/pages/HomeView";

export const generateMetadata = () => homeMetadata("el");

export default function HomePage() {
  return <HomeView locale="el" />;
}
