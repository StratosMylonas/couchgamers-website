import type { SearchParams } from "@/lib/params";
import { ContactView, contactMetadata } from "@/components/pages/ContactView";

export const metadata = contactMetadata("el");

export default function ContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <ContactView locale="el" searchParams={searchParams} />;
}
