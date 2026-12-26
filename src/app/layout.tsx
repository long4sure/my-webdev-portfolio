import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import { beforePaintScript } from "@/lib/beforePaint";
import { display, displayAccents, italic, text } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.meta.url),
  title: site.meta.title,
  description: site.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below changes <html> before React starts, hence suppressHydrationWarning.
    <html lang="en" className={`${display.variable} ${displayAccents.variable} ${text.variable} ${italic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaintScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
