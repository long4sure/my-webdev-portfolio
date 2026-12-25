import { ease, findParts, lerp, place, segment, setOpacity, translate, type CreateAnimation } from "./motion";

const EXPORTED_ROWS = 80000;

/** Where each flying cell lands in the spreadsheet. */
const landing = (i: number) => ({ x: 314, y: 236 + (i % 2) * 20 });

export const landedCell = (i: number) => translate(landing(i).x, landing(i).y);

export function exportLabel(rows: number): string {
  if (!rows) return "";
  return `${rows.toLocaleString("en-US")}${rows >= EXPORTED_ROWS ? "+" : ""} rows exported`;
}

export const finishedLabel = exportLabel(EXPORTED_ROWS);

/** The dashboard slides together, then its rows fly into an exported spreadsheet. */
export const createDashboard: CreateAnimation = (svg) => {
  const [sidebar] = findParts(svg, "side");
  const [head] = findParts(svg, "head");
  const [sheet] = findParts(svg, "sheet");
  const [count] = findParts(svg, "count");
  const kpis = findParts(svg, "kpi");
  const rows = findParts(svg, "row");
  const cells = findParts(svg, "fly");

  return (p) => {
    const side = ease(segment(p, 0, 0.2));
    place(sidebar, -70 * (1 - side), 0, side);
    kpis.forEach((kpi, i) => {
      const t = ease(segment(p, 0.1 + i * 0.07, 0.3 + i * 0.07));
      place(kpi, 0, -14 * (1 - t), t);
    });
    setOpacity(head, segment(p, 0.28, 0.38));
    rows.forEach((row, i) => {
      const t = ease(segment(p, 0.32 + i * 0.05, 0.44 + i * 0.05));
      place(row, -12 * (1 - t), 0, t);
    });
    const open = ease(segment(p, 0.62, 0.76));
    place(sheet, 0, 18 * (1 - open), open);
    cells.forEach((cell, i) => {
      const t = segment(p, 0.7 + i * 0.05, 0.86 + i * 0.05);
      const e = ease(t);
      const end = landing(i);
      place(cell, lerp(150, end.x, e), lerp(130 + i * 19, end.y, e), t > 0 && t < 1 ? 1 : 0);
    });
    count.textContent = exportLabel(Math.round(EXPORTED_ROWS * ease(segment(p, 0.7, 0.98))));
  };
};
