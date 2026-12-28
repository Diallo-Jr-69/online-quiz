import type { MetadataRoute } from "next";

const siteUrl = "https://online-quiz-test.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/enseignant",
          "/teacher",
          "/etudiant",
          "/étudiant",
          "/api/",
          "/auth/",
          "/e/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
