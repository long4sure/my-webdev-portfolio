import { Fragment } from "react";
import { DESTINATIONS } from "./conversionsMotion";

/** Drawn in its finished state; conversionsMotion.ts animates it. */
export default function Conversions() {
  return (
    <>
      <rect className="il-frame" x="10" y="112" width="116" height="64" rx="10" />
      <circle className="il-accent" cx="30" cy="144" r="8" />
      <path d="M26,144 l3,3 l5,-6" fill="none" strokeWidth="2" style={{ stroke: "var(--bg)" }} />
      <text className="il-strong" x="46" y="140">Payment</text>
      <text className="il-text" x="46" y="156">received</text>
      {DESTINATIONS.map(({ name, y }) => (
        <Fragment key={name}>
          <path data-k="route" className="il-dash" d={`M126,144 C200,144 214,${y} 284,${y}`} />
          <circle data-k="dest" className="il-dest hit" cx="300" cy={y} r="15" />
          <text className="il-strong" x="322" y={y + 4}>{name}</text>
          <text
            data-k="plus"
            className="il-strong"
            x="300"
            y={y - 21}
            textAnchor="middle"
            style={{ fill: "var(--branch)", opacity: 1 }}
          >
            +1
          </text>
        </Fragment>
      ))}
      <path data-k="duproute" className="il-dash" d="M68,176 C68,236 120,270 196,270" />
      <rect className="il-ink" x="198" y="256" width="5" height="28" rx="2" />
      <text data-k="dupnote" className="il-text" x="212" y="274">Duplicate stopped</text>
      {DESTINATIONS.map(({ name, y }) => (
        <circle key={name} data-k="pulse" className="il-accent" r="5" cx="284" cy={y} style={{ opacity: 0 }} />
      ))}
      <circle data-k="dup" className="il-tag" r="5" cx="196" cy="270" />
    </>
  );
}
