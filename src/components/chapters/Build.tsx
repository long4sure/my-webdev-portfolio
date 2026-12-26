import type { CSSProperties } from "react";
import Compare from "@/components/Compare";
import { site } from "@/content/site";

/** How this site was made. */
export default function Build() {
  const { build, chapters } = site;
  const columns = { "--timeline-cols": build.steps.length } as CSSProperties;

  return (
    <section id="build" className="chapter" data-chapter={chapters.build}>
      <h2 data-commit="">{build.title}</h2>
      <p className="lede">{build.intro}</p>
      <Compare />
      <ol className="timeline" style={columns}>
        {build.steps.map(({ title, text }) => (
          <li key={title}>
            <h3 className="what">{title}</h3>
            <p className="where">{text}</p>
          </li>
        ))}
      </ol>
      <ul className="results">
        {build.results.map(({ value, label }) => (
          <li key={label}>
            <span className="result-number">{value}</span> <span className="stat-label">{label}</span>
          </li>
        ))}
      </ul>
      <div className="actions">
        {build.links.map(({ label, href }) => (
          <a key={label} className="btn" href={href} target="_blank" rel="noopener">{label}</a>
        ))}
      </div>
    </section>
  );
}
