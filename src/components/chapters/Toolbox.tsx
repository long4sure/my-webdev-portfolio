import { Fragment } from "react";
import Bug from "@/components/Bug";
import ToolLogo from "@/components/ToolLogo";
import { site } from "@/content/site";

/** The tools three times over, so the row is long enough to scroll sideways. */
function MarqueeItems({ items }: { items: string[] }) {
  return [...items, ...items, ...items].map((item, i) => (
    <Fragment key={i}>
      <span>{item}</span>
      <i className="sep" />
    </Fragment>
  ));
}

export default function Toolbox() {
  const { toolbox, chapters } = site;
  const all = toolbox.groups.flatMap((group) => group.items);

  return (
    <section id="toolbox" className="chapter" data-chapter={chapters.toolbox}>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-row outline" data-dir="-1">
          <MarqueeItems items={all} />
        </div>
        <div className="marquee-row solid" data-dir="1">
          <MarqueeItems items={all.toReversed()} />
        </div>
      </div>
      <h2 data-commit="">{toolbox.title}</h2>
      <p className="lede">{toolbox.intro}</p>
      <div className="tool-groups">
        {toolbox.groups.map((group) => (
          <div key={group.name} className="tool-group">
            <h3>{group.name}</h3>
            <ul className="chips">
              {group.items.map((item) => (
                <li key={item} className={group.ai?.includes(item) ? "chip ai" : "chip"}>
                  <ToolLogo name={item} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Bug id="toolbox" />
    </section>
  );
}
