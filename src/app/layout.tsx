import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import { site } from "@/content/site";
import { beforePaintScript } from "@/lib/beforePaint";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz", "wdth"],
  variable: "--font-bricolage",
});

const text = Source_Serif_4({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-source-serif",
});

// Only one line near the end of the page is italic, so this file loads when it is needed.
const italic = Source_Serif_4({
  subsets: ["latin"],
  weight: "variable",
  style: "italic",
  axes: ["opsz"],
  variable: "--font-source-serif-italic",
  preload: false,
});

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
    <html lang="en" className={`${display.variable} ${text.variable} ${italic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaintScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
