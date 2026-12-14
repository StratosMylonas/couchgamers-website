import type { Metadata } from "next";
import Link from "next/link";
import { commissioner, literata } from "@/lib/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "404 — CouchGamersGR",
  robots: { index: false, follow: true },
};

/** Fallback for URLs outside both site layouts; most 404s render inside the Greek or English layout instead. */
export default function GlobalNotFound() {
  return (
    <html lang="el" className={`${commissioner.variable} ${literata.variable}`} suppressHydrationWarning>
      <body className="bg-bg text-fg antialiased" suppressHydrationWarning>
        <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center">
          <p className="kicker">404</p>
          <h1 className="text-3xl font-black">Η σελίδα δεν βρέθηκε</h1>
          <p lang="en" className="text-fg-muted">
            Page not found
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary">
              Αρχική
            </Link>
            <Link href="/en" lang="en" className="btn btn-secondary">
              English
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
