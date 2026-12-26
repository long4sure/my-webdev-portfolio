import { site } from "@/content/site";

const WIDTHS = [280, 420, 640];

/** Graduation photos as a row of prints. */
export default function AboutPhotos() {
  return (
    <ul className="prints">
      {site.about.photos.map(({ file, alt }) => {
        const source = (width: number) => `/images/${file}-${width}.webp`;
        return (
          <li key={file} className="print">
            <div className="print-frame">
              <picture>
                <source
                  type="image/webp"
                  srcSet={WIDTHS.map((width) => `${source(width)} ${width}w`).join(", ")}
                  sizes="(max-width: 700px) 38vw, 248px"
                />
                <img src={source(420)} alt={alt} width="640" height="853" loading="lazy" decoding="async" />
              </picture>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
