import Background from "@/components/Background";
import Boot from "@/components/Boot";
import CommandPalette from "@/components/CommandPalette";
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
          {/* index points into site.projects */}
          <Project id="payments" index={0} />
          <Project id="insurance" index={1} />
          <Project id="conversions" index={2} />
          <Project id="reporting" index={3} />
          <Process />
          <Toolbox />
          <Contact />
        </div>
      </main>
      <Footer />
      <ScrollEffects />
    </>
  );
}
