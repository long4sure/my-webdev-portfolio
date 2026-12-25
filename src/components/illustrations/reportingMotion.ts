import { ease, findParts, lerp, place, segment, setOpacity, translate, type CreateAnimation } from "./motion";

/** Which client (0 to 2) each row of the shared table belongs to. */
const ROW_CLIENTS = [0, 1, 2, 0, 2, 1, 1, 0, 2];

/** Each row with its final place in its client's own panel. */
export const ROWS = ROW_CLIENTS.map((client, i) => {
  const position = ROW_CLIENTS.slice(0, i).filter((other) => other === client).length;
  return { client, x: 20 + client * 130, y: 98 + position * 21 };
});

export const settledRow = ({ x, y }: (typeof ROWS)[number]) => translate(x, y);

/** One shared table splits into a separate, locked panel per client. */
export const createReporting: CreateAnimation = (svg) => {
  const [table] = findParts(svg, "table");
  const rows = findParts(svg, "row");
  const panels = findParts(svg, "panel");

  return (p) => {
    rows.forEach((row, i) => {
      const t = ease(segment(p, 0.2 + i * 0.03, 0.58 + i * 0.03));
      place(row, lerp(150, ROWS[i].x, t), lerp(34 + i * 21, ROWS[i].y, t));
    });
    setOpacity(table, 1 - segment(p, 0.4, 0.62));
    const shown = segment(p, 0.55, 0.78);
    for (const panel of panels) setOpacity(panel, shown);
  };
};
