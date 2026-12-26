// Lecture centralisée de la configuration serveur.
// Rien ici n'est envoyé au navigateur, sauf les variables NEXT_PUBLIC_*.
import "server-only";

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

export const config = {
  siteUrl: (env("NEXT_PUBLIC_SITE_URL") ?? env("URL") ?? "http://localhost:3000").replace(/\/$/, ""),

  supabase: {
    url: env("NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: env("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    serviceRoleKey: env("SUPABASE_SERVICE_ROLE_KEY"),
    bucket: env("SUPABASE_EBOOK_BUCKET") ?? "ebooks",
  },

  /** "test" : aucun paiement réel, page de test clairement identifiée. "live" : vrais prestataires. */
  /** "live" par défaut ; "test" uniquement si PAYMENT_MODE=test est défini explicitement. */
  paymentMode: (env("PAYMENT_MODE") === "test" ? "test" : "live") as "test" | "live",
  /** Prestataire par défaut quand un marché indique "default". */
  defaultProvider: env("PAYMENT_PROVIDER") ?? "chariow",

  chariow: {
    apiKey: env("CHARIOW_API_KEY"),
    /** Secret de signature du Pulse (whsec_...). */
    pulseSecret: env("CHARIOW_PULSE_SECRET"),
    /** Identifiant public (ou slug) du produit sur Chariow. */
    productId: env("CHARIOW_PRODUCT_ID") ?? "prd_4xhavape",
    /** Produit Chariow du guide « L'IA du commerçant » (les ventes restent fermées tant qu'il manque). */
    productIdIA: env("CHARIOW_PRODUCT_ID_IA") ?? "prd_eo2qor8c",
    productIdCuisine: env("CHARIOW_PRODUCT_ID_CUISINE") ?? "prd_v00oc735",
    /** Produit Chariow « E-COMMERCE AFRICA 2027 » (offre Standard). Ventes fermées tant qu'il manque. */
    productIdEca: env("CHARIOW_PRODUCT_ID_ECA") ?? "prd_i61euj3e",
    /** Facultatif : variantes de prix par marché, ex. "SN:pv_x,MA:pv_y,EU:pv_z". */
    priceVariants: Object.fromEntries(
      (env("CHARIOW_PRICE_VARIANTS") ?? "")
        .split(",")
        .map((p) => p.split(":").map((x) => x.trim()))
        .filter((p) => p.length === 2 && p[0] && p[1]),
    ) as Record<string, string>,
    baseUrl: env("CHARIOW_BASE_URL") ?? "https://api.chariow.com/v1",
  },
  saspay: {
    secretKey: env("SASPAY_SECRET_KEY"),
    webhookSecret: env("SASPAY_WEBHOOK_SECRET"),
    baseUrl: env("SASPAY_BASE_URL"),
  },
  wave: {
    apiKey: env("WAVE_API_KEY"),
    webhookSecret: env("WAVE_WEBHOOK_SECRET"),
  },
  stripe: {
    secretKey: env("STRIPE_SECRET_KEY"),
    webhookSecret: env("STRIPE_WEBHOOK_SECRET"),
  },
  custom: {
    // Gabarit pour un prestataire supplémentaire (SasPay, PayDunya, CinetPay…)
    apiKey: env("CUSTOM_PAY_API_KEY"),
    apiUrl: env("CUSTOM_PAY_API_URL"),
    webhookSecret: env("CUSTOM_PAY_WEBHOOK_SECRET"),
  },

  /** Secret pour signer les événements du mode test. */
  testSecret: env("TEST_PAYMENT_SECRET") ?? env("SUPABASE_SERVICE_ROLE_KEY") ?? "dev-only-test-secret",

  email: {
    resendApiKey: env("RESEND_API_KEY"),
    from: env("EMAIL_FROM") ?? "Blinky Academy <onboarding@resend.dev>",
    replyTo: env("EMAIL_REPLY_TO"),
  },

  download: {
    maxDownloads: Number(env("DOWNLOAD_MAX") ?? 5),
    validDays: Number(env("DOWNLOAD_VALID_DAYS") ?? 7),
    signedUrlSeconds: 120,
  },

  meta: {
    pixelId: env("NEXT_PUBLIC_META_PIXEL_ID"),
    capiToken: env("META_CAPI_ACCESS_TOKEN"),
    testEventCode: env("META_TEST_EVENT_CODE"),
    apiVersion: env("META_API_VERSION") ?? "v23.0",
  },

  adminEmails: (env("ADMIN_EMAILS") ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
};

/**
 * Vente directe Chariow : sans base Supabase, le site crée le paiement Chariow et vérifie la
 * vente sur l'API Chariow ; Chariow livre le PDF et garde l'historique des ventes.
 */
export function isDirectChariow(): boolean {
  return !isSupabaseConfigured() && config.paymentMode === "live" && Boolean(config.chariow.apiKey && config.chariow.productId);
}

/** Le guide « L'IA du commerçant » est vendu en vente directe Chariow uniquement. */
export function isIaReady(): boolean {
  return isDirectChariow() && Boolean(config.chariow.productIdIA);
}

/** « E-COMMERCE AFRICA 2027 » : vente directe Chariow, ouverte dès que CHARIOW_PRODUCT_ID_ECA est réglé. */
export function isEcaReady(): boolean {
  return isDirectChariow() && Boolean(config.chariow.productIdEca);
}

/** Identifiants des produits Chariow vendus sur le site. */
export function chariowProductIds(): string[] {
  return [config.chariow.productId, config.chariow.productIdIA, config.chariow.productIdCuisine, config.chariow.productIdEca].filter((x): x is string => Boolean(x));
}

export function isSupabaseConfigured(): boolean {
  return Boolean(config.supabase.url && config.supabase.serviceRoleKey);
}
