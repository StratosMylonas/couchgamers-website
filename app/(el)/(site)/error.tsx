"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-site flex flex-col items-center py-20 text-center sm:py-28">
      <p className="kicker">Κάτι πήγε στραβά</p>
      <h1 className="mt-3 text-balance text-4xl font-black tracking-tight">Ουπς — κάτι κράσαρε</h1>
      <p className="mt-4 max-w-lg text-lg text-fg-muted">Δοκίμασε ξανά. Αν το πρόβλημα συνεχίζεται, ενημέρωσέ μας.</p>
      {error.digest ? <p className="mt-2 font-mono text-xs text-fg-subtle">Κωδικός: {error.digest}</p> : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Δοκίμασε ξανά
        </button>
        <Link href="/" className="btn btn-secondary">
          Αρχική
        </Link>
      </div>
    </div>
  );
}
