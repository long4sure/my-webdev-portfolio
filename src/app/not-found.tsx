import type { Metadata } from "next";
import Background from "@/components/Background";
import BugDrawing from "@/components/BugDrawing";
import { site } from "@/content/site";

const { notFound } = site;

// Next.js adds the noindex tag to this page by itself.
export const metadata: Metadata = { title: notFound.metaTitle };

export default function NotFound() {
  return (
    <>
      <Background />
      <main className="lost">
        <div className="lost-bug" aria-hidden="true">
          <BugDrawing />
        </div>
        <h1>{notFound.title}</h1>
        <p>{notFound.text}</p>
        {/* A full page load, so the home page starts from its own HTML and scripts */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="btn primary" href="/">{notFound.link}</a>
      </main>
    </>
  );
}
