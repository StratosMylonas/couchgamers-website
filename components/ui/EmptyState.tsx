import Link from "next/link";

interface Props {
  title: string;
  description?: string;
  action?: { href: string; label: string; external?: boolean };
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="rounded-md border border-dashed border-line-strong px-6 py-12 text-center">
      <p className="font-display text-lg font-bold text-fg">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-md text-fg-muted">{description}</p> : null}
      {action ? (
        action.external ? (
          <a href={action.href} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-6">
            {action.label}
          </a>
        ) : (
          <Link href={action.href} className="btn btn-secondary mt-6">
            {action.label}
          </Link>
        )
      ) : null}
    </div>
  );
}
