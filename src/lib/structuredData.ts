import { site } from "@/content/site";

/** Tells search engines that the page is about a person, as JSON-LD. No phone number or email. */
export function profilePageJson(): string {
  const { contact, meta, person } = site;
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${meta.url}/#page`,
    url: `${meta.url}/`,
    name: meta.title,
    description: meta.description,
    inLanguage: "en",
    mainEntity: {
      "@type": "Person",
      "@id": `${meta.url}/#person`,
      name: person.name,
      url: `${meta.url}/`,
      image: `${meta.url}${person.image}`,
      jobTitle: person.jobTitle,
      worksFor: { "@type": "Organization", name: person.employer },
      alumniOf: { "@type": "CollegeOrUniversity", name: person.school },
      address: {
        "@type": "PostalAddress",
        addressLocality: person.city,
        addressCountry: person.country,
      },
      sameAs: contact.links.filter(({ label }) => person.profiles.includes(label)).map(({ href }) => href),
    },
  };
  // Keeps any "<" in the text from closing the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
