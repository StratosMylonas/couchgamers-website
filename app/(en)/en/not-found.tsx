import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LOGOS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function EnglishNotFound() {
  return (
    <div className="container-site flex flex-col items-center py-20 text-center sm:py-28">
      <Image src={LOGOS.badge.src} alt="" width={120} height={120} className="opacity-90" />
      <p className="kicker mt-8">Error 404</p>
      <h1 className="mt-3 text-balance text-4xl font-black tracking-tight sm:text-5xl">Game over — page not found</h1>
      <p className="mt-4 max-w-lg text-lg text-fg-muted">
        Maybe it moved, or maybe it never existed. Press continue on one of the options below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/en" className="btn btn-primary">
          Home
        </Link>
        <Link href="/articles" className="btn btn-secondary">
          Articles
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
