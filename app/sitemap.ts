import type { MetadataRoute } from "next";
import { PROJECTS, SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/work", "/about", "/book", ...PROJECTS.map((p) => `/work/${p.id}`)].map((path) => ({ url: SITE + path }));
}
