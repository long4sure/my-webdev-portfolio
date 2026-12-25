import { site } from "@/content/site";

export default function Contact() {
  const { contact, chapters } = site;

  return (
    <section id="contact" className="chapter contact" data-chapter={chapters.contact}>
      <h2 data-commit="">{contact.title}</h2>
      <p className="lede">{contact.text}</p>
      <div className="actions">
        {contact.links.map((link) => (
          <a
            key={link.label}
            className={link.primary ? "btn primary" : "btn"}
            href={link.href}
            {...(link.external && { target: "_blank", rel: "noopener" })}
          >
            {link.label}
          </a>
        ))}
      </div>
      <p className="contact-details">
        {contact.details.map((detail) => (
          <a key={detail.href} href={detail.href}>{detail.text}</a>
        ))}
      </p>
    </section>
  );
}
