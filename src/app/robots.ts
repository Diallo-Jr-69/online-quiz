import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/admin", "/enseignant", "/teacher", "/etudiant", "/étudiant", "/api", "/auth"],
      },
    ],
  };
}
