import { LOGOS, logoId } from "@/components/ToolLogo";

export const dynamic = "force-static";

/** Every tool logo in one picture file. It is written once, during the build. */
export function GET() {
  const logos = Object.entries(LOGOS).map(([name, { d, back, second }]) =>
    [
      `<g id="${logoId(name)}">`,
      back ? `<path d="M1 1h22v22H1z" fill="${back}"/>` : "",
      `<path d="${d}"/>`,
      second ? `<path d="${second.d}" fill="${second.fill}"/>` : "",
      "</g>",
    ].join(""),
  );
  const file = `<svg xmlns="http://www.w3.org/2000/svg">${logos.join("")}</svg>`;
  return new Response(file, { headers: { "Content-Type": "image/svg+xml" } });
}
