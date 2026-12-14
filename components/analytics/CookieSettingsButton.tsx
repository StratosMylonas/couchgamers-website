"use client";

import { CONSENT_EVENT } from "@/lib/analytics";

export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_EVENT))} className="text-left underline-offset-4 hover:text-fg hover:underline">
      {label}
    </button>
  );
}
