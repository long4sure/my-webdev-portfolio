import { ease, findParts, lerp, segment, setOpacity, type CreateAnimation } from "./motion";

export const BRANDS = [
  { name: "Brand A", primary: "#3A47C9", accent: "#F2B840", soft: "#DDE1FA" },
  { name: "Brand B", primary: "#0F7C6E", accent: "#F25C54", soft: "#D2EEE9" },
  { name: "Brand C", primary: "#8A3FA0", accent: "#22A699", soft: "#EEDDF3" },
];

const TOKENS = ["primary", "accent", "soft"] as const;

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function mixHex(from: string, to: string, t: number): string {
  const end = hexToRgb(to);
  const mixed = hexToRgb(from).map((value, i) => Math.round(lerp(value, end[i], t)));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** Position between brands, from 0 (Brand A) to 2 (Brand C), with a pause on each. */
function brandPosition(p: number): number {
  if (p < 0.3) return 0;
  if (p < 0.45) return ease(segment(p, 0.3, 0.45));
  if (p < 0.62) return 1;
  if (p < 0.77) return 1 + ease(segment(p, 0.62, 0.77));
  return 2;
}

/** One layout changes through three brands by swapping its colour tokens. */
export const createReskin: CreateAnimation = (svg) => {
  const [logo] = findParts(svg, "logo");
  const rings = findParts(svg, "ring");
  const coloured = TOKENS.map((token) => ({
    token,
    elements: [...svg.querySelectorAll<SVGElement>(`[data-c="${token}"]`)],
  }));

  return (p) => {
    const position = brandPosition(p);
    const from = Math.floor(position);
    const to = Math.min(2, from + 1);
    for (const { token, elements } of coloured) {
      const colour = mixHex(BRANDS[from][token], BRANDS[to][token], position - from);
      for (const element of elements) element.setAttribute("fill", colour);
    }
    const current = Math.round(position);
    logo.textContent = BRANDS[current].name;
    rings.forEach((ring, i) => setOpacity(ring, i === current ? 1 : 0));
  };
};
