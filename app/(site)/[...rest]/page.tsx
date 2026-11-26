import { notFound } from "next/navigation";

/** Unknown URLs render the 404 inside the site layout (header, footer). */
export default function CatchAll() {
  notFound();
}
