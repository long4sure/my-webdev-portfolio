import Bug from "@/components/Bug";
import Illustration from "@/components/Illustration";
import { site } from "@/content/site";

interface Props {
  id: string;
  /** Position in site.projects. */
  index: number;
}

export default function Project({ id, index }: Props) {
  const { labels } = site;
  const project = site.projects[index];

  return (
    <section id={id} className="chapter project" data-project={index} data-chapter={project.name}>
      {id === "conversions" && <Bug id="conversions" />}
      <div className="meta">
        <span className="tag" data-commit="">{project.tag}</span>
        <span>{`${labels.projectFor} ${project.clientName || project.context}`}</span>
      </div>
      <h2>{project.title}</h2>
      <div className="project-grid">
        <div className="body">
          {project.body.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <ul className="highlights">
            {project.highlights.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
        <aside>
          <Illustration {...project.illustration} />
          <p className="diff-head">{labels.projectStack}</p>
          <ul className="diff">
            {project.stack.map((text) => (
              <li key={text}>
                <span aria-hidden="true">+</span>
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
