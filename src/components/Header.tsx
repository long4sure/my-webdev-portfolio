import { site } from "@/content/site";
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
          </a>
          <MenuButton />
          <ThemeButton />
          <a className="header-cta" href="#contact">{labels.headerCta}</a>
        </div>
        <div className="progress" aria-hidden="true" />
      </header>
    </>
  );
}
