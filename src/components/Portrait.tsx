import { site } from "@/content/site";

const WIDTHS = [320, 480, 640, 960];
const source = (width: number) => `/images/jerome-misa-${width}.webp`;

/** Framed portrait with floating badges. */
export default function Portrait() {
  const { alt, badges } = site.hero.photo;

  return (
    <div className="portrait">
      <picture>
        <source
          type="image/webp"
          srcSet={WIDTHS.map((width) => `${source(width)} ${width}w`).join(", ")}
          sizes="(max-width: 599px) 232px, 296px"
        />
        <img src={source(640)} alt={alt} width="960" height="1281" fetchPriority="high" />
      </picture>
      <ul className="badges" aria-hidden="true">
        {badges.map((badge) => (
          <li key={badge}>{badge}</li>
        ))}
      </ul>
    </div>
  );
}
