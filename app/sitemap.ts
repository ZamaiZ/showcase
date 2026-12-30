import type { MetadataRoute } from "next"

import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { "pt-BR": siteUrl.toString(), en: new URL("/en", siteUrl).toString() }
  return Object.values(languages).map((url) => ({
    url,
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }))
}
