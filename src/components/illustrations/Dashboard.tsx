import { finishedLabel, landedCell } from "./dashboardMotion";

/** Drawn in its finished state; dashboardMotion.ts animates it. */
export default function Dashboard() {
  return (
    <>
      <rect className="il-frame" x="8" y="8" width="384" height="240" rx="10" />
      <path className="il-bar" d="M8,28 V18 a10,10 0 0 1 10,-10 H382 a10,10 0 0 1 10,10 V28 Z" />
      <circle className="il-dot" cx="22" cy="18" r="3" />
      <circle className="il-dot" cx="32" cy="18" r="3" />
      <circle className="il-dot" cx="42" cy="18" r="3" />
      <g data-k="side">
        <rect className="il-soft" x="9" y="28" width="72" height="219" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect
            key={i}
            className={i === 0 ? "il-accent" : "il-muted"}
            x="20"
            y={46 + i * 20}
            width={i === 0 ? 46 : 40}
            height="7"
            rx="3.5"
            opacity={i === 0 ? 1 : 0.45}
          />
        ))}
      </g>
      {[94, 192, 290].map((x, i) => (
        <g key={x} data-k="kpi">
          <rect className="il-frame" x={x} y="40" width="88" height="50" rx="6" />
          <rect className="il-muted" x={x + 10} y="52" width="32" height="5" rx="2.5" opacity=".55" />
          <rect className="il-ink" x={x + 10} y="64" width={40 + i * 9} height="13" rx="3" />
        </g>
      ))}
      <rect data-k="head" className="il-bar" x="94" y="102" width="284" height="12" rx="3" />
      {Array.from({ length: 6 }, (_, i) => {
        const y = 124 + i * 19;
        return (
          <g key={i} data-k="row">
            <rect className="il-muted" x="104" y={y} width="58" height="6" rx="3" opacity=".5" />
            <rect className="il-muted" x="176" y={y} width="48" height="6" rx="3" opacity=".35" />
            <rect className="il-muted" x="236" y={y} width="36" height="6" rx="3" opacity=".35" />
            <rect className={i % 3 === 1 ? "il-tag" : "il-accent"} x="300" y={y - 2} width="44" height="10" rx="5" opacity=".85" />
          </g>
        );
      })}
      <g data-k="sheet">
        <rect className="il-frame" x="262" y="196" width="128" height="94" rx="8" style={{ stroke: "var(--branch)" }} />
        <path className="il-line" d="M262,226 H390 M262,246 H390 M262,266 H390 M302,226 V290 M346,226 V290" />
        <text className="il-strong" x="274" y="215">export.xlsx</text>
      </g>
      <text data-k="count" className="il-strong" x="250" y="285" textAnchor="end">{finishedLabel}</text>
      {Array.from({ length: 4 }, (_, i) => (
        <rect
          key={i}
          data-k="fly"
          className="il-accent"
          x="0"
          y="0"
          width="22"
          height="5"
          rx="2.5"
          transform={landedCell(i)}
          // The last cell stays visible in the spreadsheet; the others disappear on landing.
          style={{ opacity: i === 3 ? 1 : 0 }}
        />
      ))}
    </>
  );
}
