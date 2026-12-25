import { Fragment } from "react";
import { BRANDS } from "./reskinMotion";

/** Drawn in its finished state, the last brand; reskinMotion.ts animates it. */
export default function Reskin() {
  const last = BRANDS.length - 1;
  const { name, primary, accent, soft } = BRANDS[last];

  return (
    <>
      <rect x="8" y="8" width="384" height="232" rx="10" fill="#FAFAF7" stroke="#D5D8D2" strokeWidth="1.5" />
      <path data-c="primary" fill={primary} d="M8,40 V18 a10,10 0 0 1 10,-10 H382 a10,10 0 0 1 10,10 V40 Z" />
      <text data-k="logo" className="il-logo" x="24" y="29">{name}</text>
      <rect x="290" y="22" width="24" height="5" rx="2.5" fill="#fff" opacity=".75" />
      <rect x="322" y="22" width="24" height="5" rx="2.5" fill="#fff" opacity=".75" />
      <rect x="354" y="22" width="24" height="5" rx="2.5" fill="#fff" opacity=".75" />
      <rect data-c="primary" fill={primary} x="24" y="56" width="220" height="104" rx="8" />
      <rect x="40" y="76" width="150" height="12" rx="3" fill="#fff" />
      <rect x="40" y="96" width="110" height="12" rx="3" fill="#fff" opacity=".85" />
      <rect x="40" y="120" width="170" height="6" rx="3" fill="#fff" opacity=".6" />
      <rect x="40" y="132" width="130" height="6" rx="3" fill="#fff" opacity=".6" />
      <rect data-c="accent" fill={accent} x="24" y="174" width="96" height="26" rx="13" />
      <text className="il-btn" x="72" y="191" textAnchor="middle">Get a quote</text>
      <rect data-c="soft" fill={soft} x="260" y="56" width="116" height="68" rx="8" />
      <rect data-c="primary" fill={primary} x="272" y="70" width="24" height="24" rx="6" />
      <rect x="272" y="104" width="80" height="6" rx="3" fill="#9AA0A8" />
      <rect data-c="soft" fill={soft} x="260" y="136" width="116" height="64" rx="8" />
      <rect data-c="primary" fill={primary} x="272" y="150" width="24" height="24" rx="6" />
      <rect x="272" y="184" width="70" height="6" rx="3" fill="#9AA0A8" />
      <rect x="24" y="216" width="352" height="6" rx="3" fill="#E2E4DF" />
      {BRANDS.map((brand, i) => {
        const x = 60 + i * 130;
        return (
          <Fragment key={brand.name}>
            <circle
              data-k="ring"
              cx={x}
              cy="270"
              r="13"
              fill="none"
              strokeWidth="2"
              style={{ stroke: "var(--ink)", opacity: i === last ? 1 : 0 }}
            />
            <circle cx={x} cy="270" r="9" fill={brand.primary} />
            <text className="il-text" x={x + 20} y="274">{brand.name}</text>
          </Fragment>
        );
      })}
    </>
  );
}
