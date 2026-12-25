import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jerome, frontend and fullstack developer",
  description:
    "Jerome builds dashboards, websites and integrations from an empty repo to production.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
