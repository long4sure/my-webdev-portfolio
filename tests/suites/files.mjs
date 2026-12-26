/** The built files: search and link preview tags, links, icons and photos. No browser needed. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { site } from "../../src/content/site.ts";

const NEEDED = [
  "index.html", "404.html", "CNAME", "robots.txt", "sitemap.xml",
  "favicon.ico", "icon.svg", "apple-icon.png",
];

const decode = (text) => text.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

/** Content of <meta name="..."> or <meta property="...">, or null. */
function meta(html, name) {
  const tag = html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`));
  return tag && decode(tag[1]);
}

/** Every file in a folder, as paths with forward slashes, spelled as they are on disk. */
function listFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"));
}

/** Names of the metadata blocks in a WebP or JPEG file. */
function photoMetadata(file) {
  const bytes = readFileSync(file);
  const found = [];
  if (file.endsWith(".webp")) {
    for (let at = 12; at + 8 <= bytes.length; ) {
      const name = bytes.toString("latin1", at, at + 4);
      const size = bytes.readUInt32LE(at + 4);
      if (name === "EXIF" || name === "XMP ") found.push(name.trim());
      at += 8 + size + (size % 2);
    }
  } else {
    // JPEG: marker blocks until the image data starts. APP1 holds EXIF and XMP, APP13 holds IPTC.
    for (let at = 2; bytes[at] === 0xff && bytes[at + 1] !== 0xda; at += 2 + bytes.readUInt16BE(at + 2)) {
      if (bytes[at + 1] === 0xe1) found.push("EXIF or XMP");
      if (bytes[at + 1] === 0xed) found.push("IPTC");
    }
  }
  return found;
}

function checkHomeTags(check, home) {
  const { url, title, description, preview } = site.meta;
  const image = url + preview.src;
  check("title", decode(home.match(/<title>([^<]*)/)[1]), title);
  check("canonical address", home.match(/<link rel="canonical" href="([^"]*)"/)?.[1], url);
  check("home page may be indexed", meta(home, "robots"), null);
  const expected = {
    description,
    "og:type": "website",
    "og:url": url,
    "og:site_name": site.person.name,
    "og:title": title,
    "og:description": description,
    "og:image": image,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": preview.alt,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
    "twitter:image:alt": preview.alt,
  };
  for (const [name, value] of Object.entries(expected)) check(name, meta(home, name), value);
  check("one h1", home.match(/<h1/g).length, 1);
}

function checkStructuredData(check, home) {
  const blocks = [...home.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  check("one block of structured data", blocks.length, 1);
  const graph = JSON.parse(blocks[0][1])["@graph"];
  const { person } = site;
  const [website, page] = ["WebSite", "ProfilePage"].map((type) => graph.find((item) => item["@type"] === type));
  check("structured data types", [graph.length, page?.mainEntity["@type"]], [2, "Person"]);
  check("name and address of the website", [website.name, website.url], [person.name, `${site.meta.url}/`]);
  check("website, page and person belong together",
    [website.about["@id"], website.publisher["@id"], page.isPartOf["@id"]],
    [page.mainEntity["@id"], page.mainEntity["@id"], website["@id"]]);
  check("first name, last name and description",
    [page.mainEntity.givenName, page.mainEntity.familyName, page.mainEntity.description],
    [person.givenName, person.familyName, person.description]);
  check("first and last name make the full name", `${person.givenName} ${person.familyName}`, person.name);

  // Search engines want every fact in here to be on the page too.
  const visible = decode(home.slice(home.indexOf("<main")).replace(/<script.*?<\/script>/gs, " ").replace(/<[^>]+>/g, "")).toLowerCase();
  const facts = [person.name, person.employer, person.school, person.city, "Philippines", "June 2026", "BS Information Technology", "frontend and fullstack developer"];
  check("every fact is also on the page", facts.filter((fact) => !visible.includes(fact.toLowerCase())), []);
  const { name, url, jobTitle, worksFor, alumniOf, address, sameAs } = page.mainEntity;
  check(
    "facts about the person",
    [name, url, jobTitle, worksFor.name, alumniOf.name, address.addressLocality, address.addressCountry],
    [person.name, `${site.meta.url}/`, person.jobTitle, person.employer, person.school, person.city, person.country],
  );
  check("own profiles", sameAs.length, person.profiles.length);
  check("no phone or email in it", /mailto|tel:|@gmail|\+63|"(email|telephone)"/.test(blocks[0][1]), false);
}

function checkLinks(check, home, notFound, out) {
  const links = new Set([...home.matchAll(/<a [^>]*href="([^"]*)"/g)].map((match) => decode(match[1])));
  const ids = new Set([...home.matchAll(/ id="([^"]*)"/g)].map((match) => match[1]));
  const wrong = [...links].filter((link) => {
    if (link.startsWith("#")) return !ids.has(link.slice(1));
    if (link.startsWith("mailto:")) return !/^mailto:[^@\s]+@[^@\s]+\.\w+$/.test(link);
    if (link.startsWith("tel:")) return !/^tel:\+\d{10,14}$/.test(link);
    return !URL.canParse(link) || new URL(link).protocol !== "https:";
  });
  check("every link on the page is right", wrong, []);

  const outside = [...home.matchAll(/<a [^>]*href="https:[^>]*>/g)].map((match) => match[0]);
  check(
    "outside links open a new tab safely",
    outside.filter((tag) => !tag.includes('target="_blank"') || !/rel="[^"]*noopener/.test(tag)),
    [],
  );

  const addresses = [...(home + notFound).matchAll(/(?:src|href)="(\/[^"#?]*)/g)].map((match) => match[1]);
  const inSets = [...home.matchAll(/srcSet="([^"]*)"/gi)].flatMap((match) =>
    match[1].split(",").map((source) => source.trim().split(" ")[0]),
  );
  const files = new Set(listFiles(out));
  const missing = [...new Set([...addresses, ...inSets])].filter((a) => a !== "/" && !files.has(a.slice(1)));
  check("every file the pages use exists", missing, []);
  return [...links].filter((link) => link.startsWith("https:"));
}

async function checkOutsideLinks(check, links) {
  for (const link of links) {
    let status;
    try {
      status = (await fetch(link, { signal: AbortSignal.timeout(20_000) })).status;
    } catch (error) {
      status = error.message;
    }
    // LinkedIn answers 999 to anything that is not a real browser.
    if (status === 999) console.log(`      Check this one by hand: ${link}`);
    else check(`outside link ${link}`, status, 200);
  }
}

/** Windows ignores upper and lower case in file names. The build on GitHub runs on Linux, which does not. */
function checkImportCase(check, root) {
  const files = new Set(listFiles(path.join(root, "src")));
  const wrong = [];
  for (const file of files) {
    if (!/\.tsx?$/.test(file)) continue;
    const code = readFileSync(path.join(root, "src", file), "utf8");
    for (const [, target] of code.matchAll(/(?:from |import |import\()"((?:@\/|\.)[^"]*)"/g)) {
      const base = target.startsWith("@/") ? target.slice(2) : path.posix.join(path.posix.dirname(file), target);
      if (!["", ".ts", ".tsx"].some((ending) => files.has(base + ending))) wrong.push(`${file} imports ${target}`);
    }
  }
  check("imports match the file names exactly", wrong, []);
}

/** Only reads files. */
export const browser = false;

/** Links between the guides, and from them to the code. */
function checkGuides(check, root) {
  const guides = ["README.md", "AGENTS.md", "CHANGELOG.md", ...listFiles(path.join(root, "docs")).filter((file) => file.endsWith(".md")).map((file) => `docs/${file}`)];
  const wrong = [];
  for (const guide of guides) {
    const text = readFileSync(path.join(root, guide), "utf8");
    for (const [, target] of text.matchAll(/\]\(([^)#]+)[^)]*\)/g)) {
      if (/^https?:/.test(target)) continue;
      const place = path.join(path.dirname(guide), target);
      // Compared with the names on disk, because GitHub cares about upper and lower case.
      const there = path.dirname(path.join(root, place));
      if (!existsSync(there) || !readdirSync(there).includes(path.basename(place))) wrong.push(`${guide} links to ${target}`);
    }
  }
  check("links in the guides work", wrong, []);
}

export async function run({ check, root, out, online }) {
  const read = (file) => readFileSync(path.join(out, file), "utf8");
  const { url, preview } = site.meta;
  const needed = [...NEEDED, preview.src.slice(1)];
  check("needed files", needed.filter((file) => !existsSync(path.join(out, file))), []);
  check("link preview is under 300 KB", statSync(path.join(out, preview.src)).size, (size) => size < 300_000);

  const verification = readdirSync(path.join(root, "public")).filter((file) => /^google\w+\.html$/.test(file));
  check("Google verification file is there", verification.length, 1);
  for (const file of verification) {
    check(`${file} is unchanged`, read(file), readFileSync(path.join(root, "public", file), "utf8"));
    check(`${file} names itself`, read(file).trim(), `google-site-verification: ${file}`);
  }

  check("CNAME matches the live address", `https://${read("CNAME").trim()}`, url);
  check("robots.txt allows everything and names the sitemap", read("robots.txt"), (text) =>
    /Allow: \/\s/.test(text) && !/Disallow/.test(text) && text.includes(`Sitemap: ${url}/sitemap.xml`));
  check("sitemap has the home page only", read("sitemap.xml").match(/<loc>.*?<\/loc>/g), [`<loc>${url}/</loc>`]);

  const home = read("index.html");
  const notFound = read("404.html");
  checkHomeTags(check, home);
  checkStructuredData(check, home);
  check("404 page is not indexed", meta(notFound, "robots"), "noindex");
  check("404 page does not claim to be the home page", /rel="canonical"|og:url/.test(notFound), false);
  check("404 page links home", /<a [^>]*href="\/"/.test(notFound));
  check("no local addresses", /localhost|127\.0\.0\.1/.test(home + notFound), false);

  const links = checkLinks(check, home, notFound, out);
  if (online) await checkOutsideLinks(check, links);

  const photos = listFiles(path.join(root, "public/images")).filter((file) => /\.(webp|jpe?g)$/.test(file));
  const withMetadata = photos.filter((file) => photoMetadata(path.join(root, "public/images", file)).length);
  check("no photo carries metadata", withMetadata, []);
  checkImportCase(check, root);
  checkGuides(check, root);
}
