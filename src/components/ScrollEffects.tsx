"use client";

import { useEffect } from "react";
import { setupBackground } from "@/lib/scroll/background";
import { setupBranchLine } from "@/lib/scroll/branchLine";
import { setupChapterStatus } from "@/lib/scroll/chapterStatus";
import { startScrollEngine } from "@/lib/scroll/engine";
import { setupHeroStats } from "@/lib/scroll/heroStats";
import { setupIllustrations } from "@/lib/scroll/illustrations";
import { setupMarquee } from "@/lib/scroll/marquee";
import { setupStarfield } from "@/lib/scroll/starfield";
import { setupTextReveal } from "@/lib/scroll/textReveal";

/** Starts the scroll effects on the page's static markup. Renders nothing. */
export default function ScrollEffects() {
  useEffect(() => {
    const cleanups = [
      setupMarquee(),
      setupBranchLine(),
      setupChapterStatus(),
      setupBackground(),
      setupStarfield(),
      setupHeroStats(),
      setupTextReveal(),
      setupIllustrations(),
      startScrollEngine(),
    ];
    return () => cleanups.reverse().forEach((cleanup) => cleanup());
  }, []);

  return null;
}
