import type { MetadataRoute } from "next";

const siteUrl = "https://online-quiz-test.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPaths = ["", "/a-propos", "/confidentialite", "/conditions", "/contact"];
  return publicPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
