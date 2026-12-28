import type { MetadataRoute } from "next";

const siteUrl = "https://online-quiz-junior69diallo-8025.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
