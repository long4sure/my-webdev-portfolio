import type { ComponentType } from "react";
import type { IllustrationType, Project } from "@/content/site";
import Conversions from "./illustrations/Conversions";
import Dashboard from "./illustrations/Dashboard";
import Reporting from "./illustrations/Reporting";
import Reskin from "./illustrations/Reskin";

const ILLUSTRATIONS: Record<IllustrationType, { viewBox: string; Drawing: ComponentType }> = {
  dashboard: { viewBox: "0 0 400 300", Drawing: Dashboard },
  reskin: { viewBox: "0 0 400 300", Drawing: Reskin },
  conversions: { viewBox: "0 0 400 300", Drawing: Conversions },
  reporting: { viewBox: "0 0 400 250", Drawing: Reporting },
};

/** Figure with its caption. Screen readers get the caption as the image's name, not the small text inside. */
export default function Illustration({ type, caption }: Project["illustration"]) {
  const { viewBox, Drawing } = ILLUSTRATIONS[type];

  return (
    <figure className="illo" data-illo={type}>
      <svg viewBox={viewBox} role="img" aria-label={caption}>
        <g aria-hidden="true">
          <Drawing />
        </g>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
