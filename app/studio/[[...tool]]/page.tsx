import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main style={{ maxWidth: 640, margin: "10vh auto", padding: 24, fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Το Sanity Studio δεν έχει ρυθμιστεί ακόμα</h1>
        <p>
          Ορίστε τη μεταβλητή <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> (και προαιρετικά <code>NEXT_PUBLIC_SANITY_DATASET</code>) στο{" "}
          <code>.env.local</code> ή στις ρυθμίσεις του Vercel και κάντε ξανά deploy. Οδηγίες στο README, ενότητα «Sanity».
        </p>
        <p>Μέχρι τότε το site εμφανίζει περιεχόμενο δείγματος.</p>
      </main>
    );
  }
  return <NextStudio config={config} />;
}
