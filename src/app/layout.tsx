import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { PresenceHeartbeat } from "@/components/PresenceHeartbeat";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://online-quiz-test.vercel.app"),
  title: { default: "Online Quiz — The Future of Digital Assessment", template: "%s | Online Quiz" },
  description: "Préparez, organisez, conduisez et analysez vos évaluations dans un espace numérique cohérent.",
  applicationName: "Online Quiz",
  referrer: "strict-origin-when-cross-origin",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", locale: "fr_FR", siteName: "Online Quiz", title: "Online Quiz — The Future of Digital Assessment", description: "Une expérience d’évaluation structurée, de la préparation aux résultats.", url: "/" },
  twitter: { card: "summary", title: "Online Quiz — The Future of Digital Assessment", description: "Une expérience d’évaluation structurée, de la préparation aux résultats." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body className={`${inter.className} min-h-screen antialiased`}><Providers>{children}<PresenceHeartbeat /></Providers></body></html>;
}
