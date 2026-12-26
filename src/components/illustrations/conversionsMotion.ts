import { ease, findParts, segment, setOpacity, type CreateAnimation } from "./motion";

export const DESTINATIONS = [
  { name: "Google", y: 44 },
  { name: "TikTok", y: 108 },
  { name: "Meta", y: 172 },
  { name: "Bing", y: 236 },
];

/** Distance between sampled points along a path, in drawing units. */
const SAMPLE_STEP = 2;

/**
 * Samples a path once and returns a lookup for the point at `t` (0 to 1) along
 * it, so scrolling never has to query the path.
 */
function samplePath(path: SVGPathElement): (t: number) => { x: number; y: number } {
  const length = path.getTotalLength();
  const steps = Math.ceil(length / SAMPLE_STEP);
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const { x, y } = path.getPointAtLength((length * i) / steps);
    return { x, y };
  });
  return (t) => {
    const position = t * steps;
    const i = Math.min(steps - 1, Math.floor(position));
    const [a, b] = [points[i], points[i + 1]];
    return { x: a.x + (b.x - a.x) * (position - i), y: a.y + (b.y - a.y) * (position - i) };
  };
}

function moveTo(circle: SVGElement, { x, y }: { x: number; y: number }) {
  circle.setAttribute("cx", x.toFixed(2));
  circle.setAttribute("cy", y.toFixed(2));
}

/** A payment reaches four ad platforms; its duplicate is stopped. */
export const createConversions: CreateAnimation = (svg) => {
  const routes = findParts<SVGPathElement>(svg, "route").map(samplePath);
  const pulses = findParts(svg, "pulse");
  const destinations = findParts(svg, "dest");
  const counters = findParts(svg, "plus");
  const duplicateRoute = samplePath(findParts<SVGPathElement>(svg, "duproute")[0]);
  const [duplicate] = findParts(svg, "dup");
  const [note] = findParts(svg, "dupnote");

  return (p) => {
    routes.forEach((pointAt, i) => {
      const t = segment(p, 0.12 + i * 0.07, 0.5 + i * 0.07);
      moveTo(pulses[i], pointAt(ease(t)));
      setOpacity(pulses[i], t > 0 && t < 1 ? 1 : 0);
      destinations[i].classList.toggle("hit", t >= 1);
      setOpacity(counters[i], segment(p, 0.5 + i * 0.07, 0.58 + i * 0.07));
    });
    const t = segment(p, 0.62, 0.84);
    moveTo(duplicate, duplicateRoute(ease(t)));
    setOpacity(duplicate, t > 0 ? 1 : 0);
    setOpacity(note, segment(p, 0.84, 0.92));
  };
};
