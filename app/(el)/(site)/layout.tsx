import { SiteShell } from "@/components/layout/SiteShell";

/** The header's LIVE indicator must not go stale for long, so static pages regenerate at most every minute. */
export const revalidate = 60;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell locale="el">{children}</SiteShell>;
}
