import { Fragment, type CSSProperties } from "react";
import AboutPhotos from "@/components/AboutPhotos";
import Bug from "@/components/Bug";
import MonthsText from "@/components/MonthsText";
import { site } from "@/content/site";
import { monthsSince } from "@/lib/months";

export default function About() {
  const { about, chapters } = site;
  const buildMonths = monthsSince(about.since);
  const columns = { "--timeline-cols": about.timeline.length } as CSSProperties;

  return (
    <section id="about" className="chapter" data-chapter={chapters.about}>
      <h2 data-commit="">{about.title}</h2>
      <p className="about-statement">
        {about.statement.split(" ").map((word, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="w">{word}</span>
          </Fragment>
        ))}
      </p>
      <AboutPhotos />
      <ol className="timeline" style={columns}>
        {about.timeline.map((item) => (
          <li key={item.what}>
            <div className="when">{item.when}</div>
            <div className="what">
              {item.what.includes("{months}") ? (
                <MonthsText text={item.what} since={about.since} buildMonths={buildMonths} />
              ) : (
                item.what
              )}
            </div>
            <div className="where">{item.where}</div>
          </li>
        ))}
      </ol>
      <Bug id="about" />
    </section>
  );
}
