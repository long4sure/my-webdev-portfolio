import Bug from "@/components/Bug";
import { site } from "@/content/site";

export default function Value() {
  const { value, chapters } = site;

  return (
    <section id="value" className="chapter" data-chapter={chapters.value}>
      <h2 data-commit="">{value.title}</h2>
      <p className="lede">{value.intro}</p>
      <div className="values">
        {value.items.map((item) => (
          <div key={item.title} className="value">
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        ))}
      </div>
      <Bug id="value" />
    </section>
  );
}
