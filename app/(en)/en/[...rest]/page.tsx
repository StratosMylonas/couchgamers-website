import { notFound } from "next/navigation";

/** Unknown English URLs render the English 404 inside the site layout. */
export default function EnglishCatchAll() {
  notFound();
}
