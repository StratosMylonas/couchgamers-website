"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function EnglishSiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-site flex flex-col items-center py-20 text-center sm:py-28">
      <p className="kicker">Something went wrong</p>
      <h1 className="mt-3 text-balance text-4xl font-black tracking-tight">Oops — something crashed</h1>
      <p className="mt-4 max-w-lg text-lg text-fg-muted">Please try again. If the problem continues, let us know.</p>
      {error.digest ? <p className="mt-2 font-mono text-xs text-fg-subtle">Code: {error.digest}</p> : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/en" className="btn btn-secondary">
          Home
        </Link>
      </div>
    </div>
  );
}
