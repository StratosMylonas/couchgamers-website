import type { SocialLink } from "@/types/content";
import { SOCIAL_ICONS, SOCIAL_LABELS } from "@/components/icons";
import { cn } from "@/lib/cn";

interface Props {
  links: SocialLink[];
  variant?: "icons" | "list" | "buttons";
  className?: string;
  /** Screen-reader hint for links that open a new tab. */
  newTabLabel?: string;
}

export function SocialLinks({ links, variant = "icons", className, newTabLabel = "(ανοίγει σε νέα καρτέλα)" }: Props) {
  if (variant === "buttons") {
    return (
      <ul className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
        {links.map((link) => {
          const Icon = SOCIAL_ICONS[link.platform];
          return (
            <li key={link.platform + link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer me"
                className="group flex min-h-14 items-center gap-3 rounded-md border border-line bg-surface-1 px-4 py-3 transition-colors hover:border-line-strong hover:bg-surface-2"
              >
                <Icon className="size-5 shrink-0 text-fg-muted transition-colors group-hover:text-fg" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-fg">{SOCIAL_LABELS[link.platform]}</span>
                  {link.handle ? <span className="block truncate text-xs text-fg-subtle">{link.handle}</span> : null}
                </span>
                <span className="sr-only"> {newTabLabel}</span>
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <ul className={cn("flex flex-wrap items-center", variant === "icons" ? "gap-1" : "flex-col items-start gap-2", className)}>
      {links.map((link) => {
        const Icon = SOCIAL_ICONS[link.platform];
        const label = SOCIAL_LABELS[link.platform];
        return (
          <li key={link.platform + link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer me"
              className={cn(
                "inline-flex items-center gap-2.5 text-fg-muted transition-colors hover:text-fg",
                variant === "icons" && "size-10 justify-center rounded-sm hover:bg-surface-2",
              )}
              aria-label={variant === "icons" ? `${label} ${newTabLabel}` : undefined}
            >
              <Icon className="size-[18px]" />
              {variant === "list" ? <span className="text-sm">{label}</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
