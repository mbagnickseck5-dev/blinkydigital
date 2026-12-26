import type { MetadataRoute } from "next";
import { visibleProducts } from "@/lib/products";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...visibleProducts().map((p) => ({ url: `${base}${p.href}`, changeFrequency: "weekly" as const, priority: 0.9 })),
    { url: `${base}/conditions-de-vente`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/remboursement`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/confidentialite`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
