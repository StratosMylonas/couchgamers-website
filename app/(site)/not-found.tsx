import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LOGOS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Η σελίδα δεν βρέθηκε",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container-site flex flex-col items-center py-20 text-center sm:py-28">
      <Image src={LOGOS.badge.src} alt="" width={120} height={120} className="opacity-90" />
      <p className="kicker mt-8">Σφάλμα 404</p>
      <h1 className="mt-3 text-balance text-4xl font-black tracking-tight sm:text-5xl">Game over — η σελίδα δεν βρέθηκε</h1>
      <p className="mt-4 max-w-lg text-lg text-fg-muted">
        Ίσως άλλαξε διεύθυνση ή δεν υπήρξε ποτέ. Πάτα continue από κάποιο από τα παρακάτω.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Αρχική
        </Link>
        <Link href="/articles" className="btn btn-secondary">
          Άρθρα
        </Link>
        <Link href="/reviews" className="btn btn-secondary">
          Reviews
        </Link>
        <Link href="/videos" className="btn btn-secondary">
          Videos
        </Link>
      </div>
    </div>
  );
}
