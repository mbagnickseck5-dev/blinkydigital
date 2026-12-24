import { NextResponse, type NextRequest } from "next/server";

// Pays du visiteur, lu dans l'en-tête de géolocalisation ajouté par Netlify.
// Sert à n'afficher le bandeau cookies qu'aux visiteurs européens (RGPD).
export const dynamic = "force-dynamic";

function countryFrom(req: NextRequest): string | null {
  const raw = req.headers.get("x-nf-geo");
  if (raw) {
    try {
      const json = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as { country?: { code?: string } };
      if (json.country?.code) return json.country.code.toUpperCase();
    } catch {
      /* en-tête illisible : on essaie le suivant */
    }
  }
  const c = req.headers.get("x-country") ?? req.headers.get("x-vercel-ip-country");
  return c ? c.toUpperCase() : null;
}

export function GET(req: NextRequest) {
  return NextResponse.json({ country: countryFrom(req) }, { headers: { "Cache-Control": "private, no-store" } });
}
