import type { Metadata, Viewport } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "L'IA du commerçant — 100 instructions pour vendre avec l'IA | Blinky Academy",
    template: "%s | Blinky Academy",
  },
  description:
    "100 instructions prêtes à copier pour créer vos photos produits, vos textes de pub, vos vidéos et vos réponses WhatsApp avec l'IA. Guide PDF pour les commerçants en ligne d'Afrique francophone.",
  keywords: ["IA pour commerçants", "ChatGPT boutique en ligne", "photos produits IA", "vendre sur WhatsApp", "e-commerce Sénégal", "prompts IA", "Blinky Academy"],
  applicationName: "Blinky Academy",
  authors: [{ name: "Blinky Academy" }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Blinky Academy",
    title: "L'IA du commerçant — 100 instructions prêtes à copier",
    description: "Photos produits, pubs, vidéos et réponses WhatsApp avec l'IA, pour les commerçants en ligne.",
    images: [{ url: "/ia-commercant/og.jpg", width: 1200, height: 630, alt: "L'IA du commerçant — Blinky Academy" }],
  },
  twitter: { card: "summary_large_image", images: ["/ia-commercant/og.jpg"] },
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
