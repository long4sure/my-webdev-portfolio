import { ROWS, settledRow } from "./reportingMotion";

const CLIENT_COLOURS = ["il-accent", "il-tag", "il-muted"];

/** Drawn in its finished state; reportingMotion.ts animates it. */
export default function Reporting() {
  return (
    <>
      <rect data-k="table" className="il-frame" x="128" y="20" width="144" height="208" rx="8" style={{ opacity: 0 }} />
      {["Client A", "Client B", "Client C"].map((name, i) => {
        const x = 8 + i * 130;
        return (
          <g key={name} data-k="panel">
            <rect className="il-panel" x={x} y="60" width="124" height="108" rx="8" />
            <text className="il-strong" x={x + 12} y="84">{name}</text>
            <g transform={`translate(${x + 100},72)`}>
              <rect className="il-ink" x="0" y="5" width="12" height="9" rx="2" />
              <path d="M2.5,5 V3 a3.5,3.5 0 0 1 7,0 V5" fill="none" strokeWidth="1.6" style={{ stroke: "var(--ink)" }} />
            </g>
          </g>
        );
      })}
      {ROWS.map((row, i) => (
        <g key={i} data-k="row" transform={settledRow(row)}>
          <rect className={CLIENT_COLOURS[row.client]} x="0" y="0" width="8" height="12" rx="2" />
          <rect className="il-muted" x="14" y="3" width="80" height="6" rx="3" opacity=".45" />
        </g>
      ))}
    </>
  );
}
