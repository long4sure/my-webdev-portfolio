import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // The time of the build, which is also when the site is deployed.
  return [{ url: `${site.meta.url}/`, lastModified: new Date() }];
}
