"use client";

import { useEffect } from "react";
import { setupPointerEffects } from "@/lib/pointerEffects";
import { setupBackground } from "@/lib/scroll/background";
import { setupBranchLine } from "@/lib/scroll/branchLine";
import { setupChapterStatus } from "@/lib/scroll/chapterStatus";
import { setupCompare } from "@/lib/scroll/compare";
import { startScrollEngine } from "@/lib/scroll/engine";
import { setupFooterName } from "@/lib/scroll/footerName";
import { setupHeroStats } from "@/lib/scroll/heroStats";
import { setupIllustrations } from "@/lib/scroll/illustrations";
import { setupMarquee } from "@/lib/scroll/marquee";
import { setupPhotos } from "@/lib/scroll/photos";
import { setupPinnedProcess } from "@/lib/scroll/pinnedProcess";
import { setupStarfield } from "@/lib/scroll/starfield";
import { setupTextReveal } from "@/lib/scroll/textReveal";
import { setupTopBar } from "@/lib/scroll/topBar";

/** Starts the scroll and mouse effects on the page's static markup. Renders nothing. */
export default function ScrollEffects() {
  useEffect(() => {
    const cleanups = [
      // First, because the pin changes the layout the others measure.
      setupPinnedProcess(),
      setupMarquee(),
      setupBranchLine(),
      setupChapterStatus(),
      setupTopBar(),
      setupBackground(),
      setupStarfield(),
      setupHeroStats(),
      setupTextReveal(),
      setupPhotos(),
      setupIllustrations(),
      setupCompare(),
      setupFooterName(),
      startScrollEngine(),
      setupPointerEffects(),
    ];
    return () => cleanups.reverse().forEach((cleanup) => cleanup());
  }, []);

  return null;
}
