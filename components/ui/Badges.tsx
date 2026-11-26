import { cn } from "@/lib/cn";
import type { LiveState } from "@/lib/twitch";

export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-xs border border-warning/50 bg-warning/10 px-1.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-warning",
        className,
      )}
      title="Περιεχόμενο δείγματος — θα αντικατασταθεί από πραγματικό περιεχόμενο"
    >
      Δείγμα
    </span>
  );
}

export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2", className)} aria-hidden>
      <span className="absolute inset-0 animate-pulse-live rounded-full bg-brand" />
      <span className="relative inline-flex size-2 rounded-full bg-brand" />
    </span>
  );
}

const LIVE_LABELS: Record<LiveState, string> = {
  live: "LIVE τώρα",
  offline: "Offline",
  unknown: "Κατάσταση άγνωστη",
};

/** Only renders a LIVE indication when Twitch confirmed it. */
export function LiveStatusBadge({ state, className }: { state: LiveState; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-xs px-2 py-1 text-xs font-bold uppercase tracking-wider",
        state === "live" ? "bg-brand text-white" : "bg-surface-3 text-fg-muted",
        className,
      )}
    >
      {state === "live" ? <span className="size-1.5 animate-pulse-live rounded-full bg-white" aria-hidden /> : null}
      {LIVE_LABELS[state]}
    </span>
  );
}

export function CategoryLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("kicker", className)}>{children}</span>;
}
