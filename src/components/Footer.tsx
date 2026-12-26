import FooterExtras from "@/components/FooterExtras";
import LocalTime from "@/components/LocalTime";
import { site } from "@/content/site";
import { MAIN_CHAPTERS } from "@/lib/chapters";

/** The name on a 1000 wide grid. textLength makes it fill the width in any font. */
function Name({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 1000 190">
      <text x="5" y="183" textLength="990" lengthAdjust="spacingAndGlyphs">{site.labels.fullName}</text>
    </svg>
  );
}

export default function Footer() {
  const { contact, labels } = site;
  // Rendered once, at build time.
  const year = String(new Date().getFullYear());

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <nav aria-labelledby="footer-chapters">
          <p id="footer-chapters" className="footer-title">{labels.footerChapters}</p>
          <ul>
            {MAIN_CHAPTERS.map(({ id, name }) => (
              <li key={id}><a href={`#${id}`}>{name}</a></li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-links">
          <p id="footer-links" className="footer-title">{labels.footerLinks}</p>
          <ul>
            {contact.links.map(({ label, href, external }) => (
              <li key={label}>
                <a href={href} {...(external && { target: "_blank", rel: "noopener" })}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="footer-end">
          <p className="footer-place">
            {labels.footerPlace}
            <LocalTime label={labels.footerTime} />
          </p>
          <a className="btn" href="#intro">
            {labels.backToTop} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
      <div className="footer-name" aria-hidden="true">
        <Name className="name-outline" />
        <div className="name-fill">
          <Name className="name-solid" />
        </div>
      </div>
      <div className="footer-bottom">
        <p className="copyright">{labels.footer.replace("{year}", year)}</p>
        <FooterExtras />
      </div>
    </footer>
  );
}
