"use client";

import Script from "next/script";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CONSENT_EVENT, CONSENT_KEY } from "@/lib/analytics";

type Consent = "granted" | "denied" | "unset";

const CHANGE_EVENT = "cg:consent-change";
/** Used when localStorage is unavailable, so the choice holds for this page view. */
let memoryConsent: Consent = "unset";

function readConsent(): Consent {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : memoryConsent;
  } catch {
    return memoryConsent;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/** Google Analytics 4, loaded only after explicit consent. */
export function Analytics({ measurementId }: { measurementId: string }) {
  // "pending" on the server and during hydration: render nothing until the stored choice is known.
  const consent = useSyncExternalStore<Consent | "pending">(subscribe, readConsent, () => "pending");
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(CONSENT_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_EVENT, reopen);
  }, []);

  const decide = (value: "granted" | "denied") => {
    const previous = consent;
    memoryConsent = value;
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* storage unavailable: memoryConsent keeps the choice for this page view */
    }
    setReopened(false);
    if (value === "denied" && previous === "granted") {
      // Remove GA cookies and reload so the script is no longer active.
      document.cookie.split(";").forEach((c) => {
        const name = c.split("=")[0]?.trim();
        if (name?.startsWith("_ga")) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
      });
      window.location.reload();
      return;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  const open = consent === "unset" || (reopened && consent !== "pending");

  return (
    <>
      {consent === "granted" ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}
      {open ? (
        <div
          role="region"
          aria-label="Ρυθμίσεις cookies"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-lg border border-line-strong bg-surface-2 p-5 shadow-pop sm:inset-x-6 sm:bottom-6"
        >
          <p className="font-display font-bold text-fg">Cookies & στατιστικά</p>
          <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
            Θέλεις να μας βοηθήσεις να καταλάβουμε τι διαβάζεται περισσότερο; Με τη συγκατάθεσή σου χρησιμοποιούμε το Google
            Analytics για ανώνυμα στατιστικά. Χωρίς αυτήν, δεν φορτώνεται κανένα tracking script.{" "}
            <Link href="/cookie-policy" className="font-semibold text-fg underline">
              Περισσότερα
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => decide("granted")}>
              Αποδοχή
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => decide("denied")}>
              Απόρριψη
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
