import { site } from "@/content/site";

export default function Footer() {
  const { footer, logoCredits } = site.labels;

  return (
    <footer>
      {footer}
      <p className="credits">
        {logoCredits.map(({ text, license, href }) => (
          <span key={text}>
            {text}{" "}
            <a href={href} target="_blank" rel="noopener license">{license}</a>.{" "}
          </span>
        ))}
      </p>
    </footer>
  );
}
