import type { ContentPillar } from "@/types/content";
import { cn } from "@/lib/cn";

export function PillarGrid({ items, numbered, className }: { items: ContentPillar[]; numbered?: boolean; className?: string }) {
  if (!items.length) return null;
  return (
    <ul className={cn("grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((item, i) => (
        <li key={item.title} className="bg-bg p-6">
          {numbered ? <span className="font-display text-sm font-black tabular-nums text-brand-text">{String(i + 1).padStart(2, "0")}</span> : null}
          <h3 className={cn("text-lg font-extrabold", numbered && "mt-2")}>{item.title}</h3>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg-muted">{item.description}</p>
        </li>
      ))}
    </ul>
  );
}
