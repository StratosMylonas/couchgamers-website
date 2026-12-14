import { commissioner, literata } from "@/lib/fonts";
import { rootMetadata, rootViewport } from "@/lib/seo/root";
import "@/styles/globals.css";

export const metadata = rootMetadata("el");
export const viewport = rootViewport;

export default function GreekRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el" className={`${commissioner.variable} ${literata.variable}`} suppressHydrationWarning>
      <body className="bg-bg text-fg antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
