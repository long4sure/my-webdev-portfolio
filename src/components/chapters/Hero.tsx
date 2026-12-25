import { Fragment } from "react";
import Portrait from "@/components/Portrait";
import { site } from "@/content/site";
import { formatStat } from "@/lib/formatStat";

/** Splits a line into word and letter spans, which the hover effect needs. */
function Letters({ line }: { line: string }) {
  return line.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="wd">
        {[...word].map((letter, j) => (
          <span key={j} className="ch">{letter}</span>
        ))}
      </span>
    </Fragment>
  ));
}

export default function Hero() {
  const { hero } = site;

  return (
    <section id="intro" className="chapter hero" data-chapter="">
      <div className="hero-grid">
        <h1 data-commit="" aria-label={hero.lines.join(" ")}>
          {hero.lines.map((line) => (
            <span key={line} className="ln" aria-hidden="true">
              <span className="ln-in">
                <Letters line={line} />
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-intro">{hero.intro}</p>
        <ul className="stats">
          {hero.stats.map(({ value, suffix, label }) => (
            <li key={label}>
              <span className="stat-number" data-value={value} data-suffix={suffix}>
                {formatStat(value, suffix)}
              </span>{" "}
              <span className="stat-label">{label}</span>
            </li>
          ))}
        </ul>
        <Portrait />
      </div>
      <p className="cue">
        <span className="cue-line" aria-hidden="true" />
        {hero.cue}
      </p>
    </section>
  );
}
