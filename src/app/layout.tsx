import type { Metadata, Viewport } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DIGITAL CASH 2027 — Le guide pour générer des revenus sur Internet | Blinky Academy",
    template: "%s | DIGITAL CASH 2027",
  },
  description:
    "Ebook PDF de 97 pages : 15 chapitres, 100 prompts IA, 80 idées de business et produits digitaux, et un plan d'action sur 30 jours. Pour l'Afrique francophone et la diaspora.",
  keywords: ["gagner de l'argent sur internet", "business en ligne Afrique", "e-commerce Sénégal", "produits digitaux", "prompts IA", "freelancing", "Blinky Academy"],
  applicationName: "DIGITAL CASH 2027",
  authors: [{ name: "Blinky Academy" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Blinky Academy",
    title: "DIGITAL CASH 2027 — Transformez Internet en opportunité",
    description: "Le guide pratique pour apprendre à générer des revenus sur Internet en 2027, même en partant de zéro.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "DIGITAL CASH 2027 — Blinky Academy" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#111C38",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
