"use client";
// Événements marketing côté navigateur. Ne fait rien tant que le visiteur n'a pas accepté
// (si le consentement est requis) : les événements sont mis en file puis envoyés après accord.

type Params = { value?: number; currency?: string; eventId?: string; contentName?: string };
type Fn = (...args: unknown[]) => void;
type W = Window & { fbq?: Fn; ttq?: { track: Fn; page: Fn }; gtag?: Fn; __dcReady?: boolean; __dcQueue?: [string, Params][] };

export const CONSENT_KEY = "dc_consent";
export const consentRequired = (process.env.NEXT_PUBLIC_CONSENT_REQUIRED ?? "true") !== "false";

export function getConsent(): "granted" | "denied" | null {
  if (typeof window === "undefined") return null;
  if (!consentRequired) return "granted";
  const v = window.localStorage.getItem(CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : null;
}

const META: Record<string, string> = { ViewContent: "ViewContent", InitiateCheckout: "InitiateCheckout", Purchase: "Purchase" };
const TIKTOK: Record<string, string> = { ViewContent: "ViewContent", InitiateCheckout: "InitiateCheckout", Purchase: "CompletePayment" };
const GA: Record<string, string> = { ViewContent: "view_item", InitiateCheckout: "begin_checkout", Purchase: "purchase" };

function send(name: string, p: Params) {
  const w = window as W;
  const content = { content_ids: ["digital-cash-2027"], content_type: "product", content_name: p.contentName ?? "DIGITAL CASH 2027" };
  const money = p.value !== undefined ? { value: p.value, currency: p.currency } : {};
  w.fbq?.("track", META[name], { ...content, ...money }, p.eventId ? { eventID: p.eventId } : undefined);
  w.ttq?.track(TIKTOK[name], {
    contents: [{ content_id: "digital-cash-2027", content_type: "product", content_name: "DIGITAL CASH 2027" }],
    ...money,
    ...(p.eventId ? { event_id: p.eventId } : {}),
  });
  w.gtag?.("event", GA[name], {
    ...money,
    ...(p.eventId ? { transaction_id: p.eventId } : {}),
    items: [{ item_id: "digital-cash-2027", item_name: "DIGITAL CASH 2027", price: p.value, quantity: 1 }],
  });
}

export function track(name: "ViewContent" | "InitiateCheckout" | "Purchase", p: Params = {}) {
  if (typeof window === "undefined") return;
  const w = window as W;
  if (w.__dcReady) send(name, p);
  else (w.__dcQueue ??= []).push([name, p]);
}

export function flushQueue() {
  const w = window as W;
  w.__dcReady = true;
  for (const [n, p] of w.__dcQueue ?? []) send(n, p);
  w.__dcQueue = [];
}

// --- Paramètres UTM et identifiants de clic -----------------------------------
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "ttclid", "gclid"];

export function captureUtm() {
  const sp = new URLSearchParams(window.location.search);
  const found: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const v = sp.get(k);
    if (v) found[k] = v.slice(0, 200);
  }
  if (Object.keys(found).length) {
    found.captured_at = new Date().toISOString();
    window.localStorage.setItem("dc_utm", JSON.stringify(found));
  }
}

export function readAttribution() {
  let utm: Record<string, string> = {};
  try {
    utm = JSON.parse(window.localStorage.getItem("dc_utm") ?? "{}");
  } catch {}
  delete utm.captured_at;
  const cookie = (n: string) => document.cookie.split("; ").find((c) => c.startsWith(n + "="))?.split("=")[1] ?? null;
  const granted = getConsent() === "granted";
  const fbc = cookie("_fbc") ?? (utm.fbclid ? `fb.1.${Date.now()}.${utm.fbclid}` : null);
  return {
    utm,
    consent: granted ? "granted" : "denied",
    fbp: granted ? cookie("_fbp") : null,
    fbc: granted ? fbc : null,
    ttclid: granted ? (utm.ttclid ?? null) : null,
    url: window.location.href.split("?")[0],
  };
}
