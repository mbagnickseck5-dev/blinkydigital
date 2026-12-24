"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONSENT_KEY, captureUtm, consentRequired, flushQueue, getConsent } from "@/lib/track";

const META_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const TIKTOK_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
const GA_ID = process.env.NEXT_PUBLIC_GA4_ID;
const anyPixel = Boolean(META_ID || TIKTOK_ID || GA_ID);

// Pays où le RGPD (ou une loi équivalente) impose l'accord avant les cookies de mesure :
// Union européenne, Espace économique européen, Suisse et Royaume-Uni.
const CONSENT_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU",
  "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "CH", "GB",
  "GP", "MQ", "GF", "RE", "YT", "MF", "PM", "BL", "NC", "PF", "WF",
]);

/** Pays du visiteur, ou null si inconnu (dans ce cas on demande l'accord, par prudence). */
async function visitorCountry(): Promise<string | null> {
  try {
    const res = await fetch("/api/geo", { cache: "no-store" });
    if (!res.ok) return null;
    const j = (await res.json()) as { country?: string | null };
    return j.country ?? null;
  } catch {
    return null;
  }
}

type Fn = ((...a: unknown[]) => void) & Record<string, unknown>;
type W = Window & Record<string, unknown>;

function addScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadPixels() {
  const w = window as unknown as W;
  if (w.__dcLoaded) return;
  w.__dcLoaded = true;

  if (META_ID) {
    // Snippet officiel Meta Pixel (fbevents.js), réécrit sans document.write.
    const fbq: Fn = function (...args: unknown[]) {
      const f = fbq as Fn;
      if (typeof f.callMethod === "function") (f.callMethod as (...a: unknown[]) => void)(...args);
      else (f.queue as unknown[]).push(args);
    } as Fn;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    w.fbq = fbq;
    w._fbq = fbq;
    addScript("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", META_ID);
    fbq("track", "PageView");
  }

  if (TIKTOK_ID) {
    // Snippet officiel TikTok Pixel (events.js), forme condensée.
    const methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
    const ttq = [] as unknown as Fn & unknown[];
    ttq.methods = methods;
    const stub = (t: Fn & unknown[], m: string) => {
      t[m] = (...args: unknown[]) => {
        t.push([m, ...args]);
      };
    };
    methods.forEach((m) => stub(ttq, m));
    ttq.load = (id: string) => {
      ttq._i = { [id]: [] };
      ttq._t = { [id]: Date.now() };
      ttq._o = { [id]: {} };
      addScript(`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${id}&lib=ttq`);
    };
    w.TiktokAnalyticsObject = "ttq";
    w.ttq = ttq;
    (ttq.load as (id: string) => void)(TIKTOK_ID);
    (ttq.page as () => void)();
  }

  if (GA_ID) {
    const dl = ((w.dataLayer as unknown[]) ??= []);
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      dl.push(arguments);
    };
    addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
    (w.gtag as Fn)("js", new Date());
    (w.gtag as Fn)("config", GA_ID, { anonymize_ip: true });
  }

  flushQueue();
}

export default function Tracking() {
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    captureUtm();
    const c = getConsent();
    if (c === "granted") loadPixels();
    else if (c === null && anyPixel && consentRequired) {
      // Hors Europe, pas de bandeau : la mesure démarre directement.
      let cancelled = false;
      visitorCountry().then((country) => {
        if (cancelled) return;
        if (country && !CONSENT_COUNTRIES.has(country)) {
          window.localStorage.setItem(CONSENT_KEY, "granted");
          loadPixels();
        } else setAsk(true);
      });
      return () => {
        cancelled = true;
      };
    }
  }, []);

  function decide(v: "granted" | "denied") {
    window.localStorage.setItem(CONSENT_KEY, v);
    setAsk(false);
    if (v === "granted") loadPixels();
  }

  if (!ask) return null;
  return (
    <div
      role="dialog"
      aria-label="Cookies et mesure d'audience"
      className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-xl rounded-2xl border border-white/10 bg-navy-900/95 p-4 text-sm text-white/80 shadow-2xl backdrop-blur md:bottom-6"
    >
      <p>
        Nous utilisons des cookies de mesure (Meta, TikTok, Google) pour savoir quelles publicités fonctionnent. Vous pouvez
        refuser sans que cela change votre accès au site.{" "}
        <Link href="/confidentialite" className="text-mint underline">
          En savoir plus
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => decide("granted")} className="rounded-lg bg-violet px-4 py-2 font-semibold text-white">
          Accepter
        </button>
        <button onClick={() => decide("denied")} className="rounded-lg border border-white/20 px-4 py-2 font-semibold text-white">
          Refuser
        </button>
      </div>
    </div>
  );
}
