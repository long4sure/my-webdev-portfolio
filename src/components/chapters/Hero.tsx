import { Fragment } from "react";
import { site } from "@/content/site";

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
  const { hero, labels } = site;

  return (
    <section id="intro" className="chapter hero" data-chapter="">
      <h1 data-commit="" aria-label={hero.lines.join(" ")}>
        {hero.lines.map((line) => (
          <span key={line} className="ln" aria-hidden="true">
            <span className="ln-in">
              <Letters line={line} />
            </span>
          </span>
        ))}
      </h1>
      <div className="hero-foot">
        <p className="hero-intro">{hero.intro}</p>
        <div className="photo" role="img" aria-label={labels.photoAria}>{hero.photo}</div>
      </div>
      <p className="cue">
        <span className="cue-line" aria-hidden="true" />
        {hero.cue}
      </p>
    </section>
  );
}
