import type { SearchParams } from "@/lib/params";
import { ContactView, contactMetadata } from "@/components/pages/ContactView";

export const metadata = contactMetadata("en");

export default function EnglishContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <ContactView locale="en" searchParams={searchParams} />;
}
