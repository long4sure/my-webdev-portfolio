import type { Metadata } from "next";
import Background from "@/components/Background";
import Boot from "@/components/Boot";
import CommandPalette from "@/components/CommandPalette";
import Extras from "@/components/Extras";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ScrollEffects from "@/components/ScrollEffects";
import About from "@/components/chapters/About";
import Build from "@/components/chapters/Build";
import Contact from "@/components/chapters/Contact";
import Hero from "@/components/chapters/Hero";
import Process from "@/components/chapters/Process";
import Project from "@/components/chapters/Project";
import Toolbox from "@/components/chapters/Toolbox";
import Value from "@/components/chapters/Value";
import { site } from "@/content/site";
import { PROJECT_IDS } from "@/lib/chapters";
import { structuredDataJson } from "@/lib/structuredData";

const { title, description, preview } = site.meta;
const image = { url: preview.src, width: 1200, height: 630, alt: preview.alt, type: "image/jpeg" };

// Here and not in the layout, so the 404 page does not claim to be the home page.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.person.name, title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson() }} />
      <Boot />
      <Background />
      <Header />
      <CommandPalette />
      <main className="story">
        <div className="story-inner">
          <div className="trunk" aria-hidden="true">
            <div className="trunk-fill" />
          </div>
          <svg className="rail" aria-hidden="true" />
          <div className="rail-tip" aria-hidden="true" />

          <Hero />
          <About />
          <Value />
          {PROJECT_IDS.map((id, i) => (
            <Project key={id} id={id} index={i} />
          ))}
          <Process />
          <Build />
          <Toolbox />
          <Contact />
        </div>
      </main>
      <Footer />
      <Extras />
      <ScrollEffects />
    </>
  );
}
