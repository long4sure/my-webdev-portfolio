import BranchGraph from "@/components/BranchGraph";
import { site } from "@/content/site";

export default function Process() {
  const { process, chapters } = site;

  return (
    <section id="process" className="chapter" data-chapter={chapters.process}>
      <div className="process-wrap">
        <div>
          <h2 data-commit="">{process.title}</h2>
          <p className="lede">{process.intro}</p>
          <p className="outro">{process.outro}</p>
        </div>
        <div>
          <BranchGraph />
          <ol className="steps">
            {process.steps.map((step, i) => (
              <li key={step.title} className={i === 0 ? "step is-on" : "step"}>
                <span className="step-num" aria-hidden="true">{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
