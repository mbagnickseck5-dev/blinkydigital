import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Les pubs Meta du guide « L'IA du commerçant » lancées avant le catalogue pointent vers l'accueil.
 * Tant qu'elles tournent, un visiteur qui arrive sur l'accueil depuis une pub (fbclid ou utm_source)
 * est envoyé sur la page du guide. Mettre AD_HOME_REDIRECT="" dans Netlify pour couper ce renvoi
 * une fois le lien des pubs changé vers /ia-commercant.
 */
const AD_HOME_REDIRECT = process.env.AD_HOME_REDIRECT ?? "/ia-commercant";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === "/") {
    if (AD_HOME_REDIRECT && (searchParams.has("fbclid") || searchParams.has("utm_source"))) {
      const url = request.nextUrl.clone();
      url.pathname = AD_HOME_REDIRECT;
      return NextResponse.redirect(url, 307);
    }
    return NextResponse.next();
  }
  return refreshAdminSession(request);
}

/** Rafraîchit la session Supabase de l'administration (cookies) à chaque requête /admin. */
async function refreshAdminSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = { matcher: ["/", "/admin/:path*"] };
