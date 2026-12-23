// Lecture centralisée de la configuration serveur.
// Rien ici n'est envoyé au navigateur, sauf les variables NEXT_PUBLIC_*.
import "server-only";

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

export const config = {
  siteUrl: (env("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000").replace(/\/$/, ""),

  supabase: {
    url: env("NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: env("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    serviceRoleKey: env("SUPABASE_SERVICE_ROLE_KEY"),
    bucket: env("SUPABASE_EBOOK_BUCKET") ?? "ebooks",
  },

  /** "test" : aucun paiement réel, page de test clairement identifiée. "live" : vrais prestataires. */
  paymentMode: (env("PAYMENT_MODE") === "live" ? "live" : "test") as "test" | "live",
  /** Prestataire par défaut quand un marché indique "default". */
  defaultProvider: env("PAYMENT_PROVIDER") ?? "test",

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

export function isSupabaseConfigured(): boolean {
  return Boolean(config.supabase.url && config.supabase.serviceRoleKey);
}
