import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { PresenceHeartbeat } from "@/components/PresenceHeartbeat";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://online-quiz-junior69diallo-8025.vercel.app"),
  title: {
    default: "Online Quiz – Plateforme d’évaluation en ligne",
    template: "%s | Online Quiz",
  },
  description:
    "Créez, organisez et gérez des évaluations en ligne. Une plateforme pour les enseignants et les étudiants : examens chronométrés, QCM et suivi des résultats.",
  applicationName: "Online Quiz",
  referrer: "strict-origin-when-cross-origin",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Online Quiz",
    title: "Online Quiz – Plateforme d’évaluation en ligne",
    description:
      "Créez, organisez et gérez vos évaluations en ligne avec Online Quiz.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "Online Quiz – Plateforme d’évaluation en ligne",
    description:
      "Créez, organisez et gérez vos évaluations en ligne avec Online Quiz.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${inter.className} min-h-screen bg-slate-50 text-slate-900 antialiased`}>
        <Providers>{children}<PresenceHeartbeat /></Providers>
        <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Online Quiz. Tous droits réservés. Toute reproduction,
          distribution ou réutilisation non autorisée du contenu et du code est interdite.
        </footer>
      </body>
    </html>
  );
}
