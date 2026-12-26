import Background from "@/components/Background";
import Boot from "@/components/Boot";
import CommandPalette from "@/components/CommandPalette";
import Extras from "@/components/Extras";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ScrollEffects from "@/components/ScrollEffects";
import About from "@/components/chapters/About";
import Contact from "@/components/chapters/Contact";
import Hero from "@/components/chapters/Hero";
import Process from "@/components/chapters/Process";
import Project from "@/components/chapters/Project";
import Toolbox from "@/components/chapters/Toolbox";
import Value from "@/components/chapters/Value";
import { PROJECT_IDS } from "@/lib/chapters";

export default function Home() {
  return (
    <>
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
