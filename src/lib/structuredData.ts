import { site } from "@/content/site";

/**
 * Tells search engines what the site is called and that the page is about a
 * person, as JSON-LD. Every fact is also on the page. No phone number or email.
 */
export function structuredDataJson(): string {
  const { contact, meta, person } = site;
  const personId = `${meta.url}/#person`;
  const websiteId = `${meta.url}/#website`;

  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    url: `${meta.url}/`,
    name: person.name,
    inLanguage: "en",
    about: { "@id": personId },
    publisher: { "@id": personId },
  };
  const page = {
    "@type": "ProfilePage",
    "@id": `${meta.url}/#page`,
    isPartOf: { "@id": websiteId },
    url: `${meta.url}/`,
    name: meta.title,
    description: meta.description,
    inLanguage: "en",
    mainEntity: {
      "@type": "Person",
      "@id": personId,
      name: person.name,
      givenName: person.givenName,
      familyName: person.familyName,
      description: person.description,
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
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [website, page] }).replace(/</g, "\\u003c");
}
