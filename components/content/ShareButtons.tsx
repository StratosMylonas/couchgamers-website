"use client";

import { useState, useSyncExternalStore } from "react";
import { CheckIcon, FacebookIcon, LinkIcon, MailIcon, ShareIcon, XIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

function WhatsAppIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden className={props.className}>
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.5 3.5 0 0 0-1.1 2.6 6 6 0 0 0 1.3 3.2 13.8 13.8 0 0 0 5.3 4.7c2 .8 2.7.9 3.7.8a3.1 3.1 0 0 0 2-1.5 2.5 2.5 0 0 0 .2-1.5c-.1-.1-.3-.2-.6-.4ZM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.9 9.9 0 1 1 12 21.8Zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.8L.1 24l6.3-1.7a11.8 11.8 0 0 0 5.6 1.4A11.8 11.8 0 0 0 20.4 3.6Z" />
    </svg>
  );
}

interface Props {
  url: string;
  title: string;
  className?: string;
  showLabel?: boolean;
  t: ShareStrings;
}

export interface ShareStrings {
  label: string;
  /** "{network}" is replaced with the network name. */
  on: string;
  copy: string;
  copyPrompt: string;
  copied: string;
}



const noopSubscribe = () => () => {};

export function ShareButtons({ url, title, className, showLabel = true, t }: Props) {
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => "share" in navigator,
    () => false,
  );
  const enc = encodeURIComponent;
  const links = [
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, Icon: FacebookIcon },
    { label: "X", href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}`, Icon: XIcon },
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, Icon: WhatsAppIcon },
    { label: "Email", href: `mailto:?subject=${enc(title)}&body=${enc(url)}`, Icon: MailIcon },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.copyPrompt, url);
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* dismissed */
    }
  };

  const btn = "inline-flex size-10 items-center justify-center rounded-sm border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-fg";

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {showLabel ? <span className="mr-1 text-xs font-bold uppercase tracking-widest text-fg-subtle">{t.label}</span> : null}
      {links.map(({ label, href, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={btn} aria-label={t.on.replace("{network}", label)}>
          <Icon className="size-4" />
        </a>
      ))}
      <button type="button" onClick={copy} className={btn} aria-label={t.copy}>
        {copied ? <CheckIcon className="size-4 text-success" /> : <LinkIcon className="size-4" />}
      </button>
      {canShare ? (
        <button type="button" onClick={nativeShare} className={cn(btn, "sm:hidden")} aria-label={t.label}>
          <ShareIcon className="size-4" />
        </button>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? t.copied : ""}
      </span>
    </div>
  );
}
