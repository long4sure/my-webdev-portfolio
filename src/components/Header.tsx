import { site } from "@/content/site";
import { ALL_CHAPTERS } from "@/lib/chapters";
import Logo from "./Logo";
import MenuButton from "./MenuButton";
import ThemeButton from "./ThemeButton";

export default function Header() {
  const { labels } = site;

  return (
    <>
      <a className="skip" href="#about">{labels.skip}</a>
      <header className="site-header">
        <div className="bar">
          <a className="brand" href="#intro" aria-label={labels.logoAria}>
            <Logo />
            <span className="brand-name">{labels.fullName}</span>
          </a>
          <MenuButton />
          <ThemeButton />
          <a className="header-cta" href="#contact">{labels.headerCta}</a>
          <div className="progress-track">
            <div className="progress" aria-hidden="true" />
            <nav aria-label={labels.chapterDotsAria}>
              <ol className="commits">
                {ALL_CHAPTERS.map(({ id, name }, i) => (
                  // Evenly spaced until the script knows where the chapters are.
                  <li key={id} style={{ left: `${(i / (ALL_CHAPTERS.length - 1)) * 100}%` }}>
                    <a href={`#${id}`}>
                      <span className="commit-name">{name}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
