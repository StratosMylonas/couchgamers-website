"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

interface Props {
  items: readonly { href: string; label: string }[];
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
}

export function isActive(pathname: string, href: string) {
  if (href === "/" || href === "/en") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ items, className, linkClassName, onNavigate }: Props) {
  const pathname = usePathname();
  return (
    <ul className={className}>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(linkClassName, active && "text-fg after:scale-x-100")}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
