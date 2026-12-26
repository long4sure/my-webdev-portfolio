"use client";

import { useEffect } from "react";
import { setupPointerEffects } from "@/lib/pointerEffects";
import { setupBackground } from "@/lib/scroll/background";
import { setupBranchLine } from "@/lib/scroll/branchLine";
import { setupChapterStatus } from "@/lib/scroll/chapterStatus";
import { startScrollEngine } from "@/lib/scroll/engine";
import { setupHeroStats } from "@/lib/scroll/heroStats";
import { setupIllustrations } from "@/lib/scroll/illustrations";
import { setupMarquee } from "@/lib/scroll/marquee";
import { setupPhotos } from "@/lib/scroll/photos";
import { setupPinnedProcess } from "@/lib/scroll/pinnedProcess";
import { setupStarfield } from "@/lib/scroll/starfield";
import { setupTextReveal } from "@/lib/scroll/textReveal";

/** Starts the scroll and mouse effects on the page's static markup. Renders nothing. */
export default function ScrollEffects() {
  useEffect(() => {
    const cleanups = [
      // First, because the pin changes the layout the others measure.
      setupPinnedProcess(),
      setupMarquee(),
      setupBranchLine(),
      setupChapterStatus(),
      setupBackground(),
      setupStarfield(),
      setupHeroStats(),
      setupTextReveal(),
      setupPhotos(),
      setupIllustrations(),
      startScrollEngine(),
      setupPointerEffects(),
    ];
    return () => cleanups.reverse().forEach((cleanup) => cleanup());
  }, []);

  return null;
}
