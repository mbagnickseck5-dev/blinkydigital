"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useMarket } from "@/components/landing/MarketContext";
import { readAttribution, track } from "@/lib/track";

const COUNTRIES: [string, string][] = [
  ["SN", "🇸🇳 +221"], ["CI", "🇨🇮 +225"], ["ML", "🇲🇱 +223"], ["BF", "🇧🇫 +226"], ["GN", "🇬🇳 +224"], ["NE", "🇳🇪 +227"],
  ["TG", "🇹🇬 +228"], ["BJ", "🇧🇯 +229"], ["CM", "🇨🇲 +237"], ["GA", "🇬🇦 +241"], ["CG", "🇨🇬 +242"], ["CD", "🇨🇩 +243"],
  ["MR", "🇲🇷 +222"], ["MA", "🇲🇦 +212"], ["DZ", "🇩🇿 +213"], ["TN", "🇹🇳 +216"], ["FR", "🇫🇷 +33"], ["BE", "🇧🇪 +32"],
  ["CH", "🇨🇭 +41"], ["LU", "🇱🇺 +352"], ["ES", "🇪🇸 +34"], ["IT", "🇮🇹 +39"], ["DE", "🇩🇪 +49"], ["GB", "🇬🇧 +44"],
  ["CA", "🇨🇦 +1"], ["US", "🇺🇸 +1"],
];
const MARKET_COUNTRY: Record<string, string> = { SN: "SN", EU: "FR" };

/** Produits vendus par ce formulaire (même route /api/checkout, produit Chariow différent). */
export type OrderProduct = "ia-commercant" | "cuisine-business-2027" | "ecommerce-africa-2027";

type OrderCtx = { open: () => void };
const Ctx = createContext<OrderCtx | null>(null);

export function useOrder() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useOrder hors OrderProvider");
  return c;
}

/**
 * Commande en un clic : chaque bouton « Je veux le guide » ouvre directement le formulaire
 * (feuille en bas de l'écran sur mobile, fenêtre au centre sur ordinateur).
 */
export function OrderProvider({
  children,
  ready,
  productName,
  closedHint,
  product = "ia-commercant",
}: {
  children: React.ReactNode;
  ready: boolean;
  productName: string;
  closedHint?: { label: string; href: string };
  product?: OrderProduct;
}) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);

  // Les anciens liens « #commander » (en-tête, liens partagés) ouvrent aussi le formulaire.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'adresse n'est lisible que dans le navigateur
    if (window.location.hash === "#commander") setOpen(true);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href$="#commander"]');
      if (a) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {isOpen && <OrderSheet onClose={() => setOpen(false)} ready={ready} productName={productName} closedHint={closedHint} product={product} />}
    </Ctx.Provider>
  );
}

export function OrderButton({ className = "", children, size = "lg" }: { className?: string; children?: React.ReactNode; size?: "md" | "lg" }) {
  const { open } = useOrder();
  const { market } = useMarket();
  return (
    <button
      type="button"
      onClick={open}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-flame font-extrabold text-white shadow-[0_10px_30px_-8px_rgba(255,91,20,0.7)] transition hover:-translate-y-0.5 hover:bg-flame-600 active:translate-y-0 ${
        size === "lg" ? "px-7 py-4 text-[17px]" : "px-5 py-2.5 text-sm"
      } ${className}`}
    >
      <span aria-hidden className="cta-shine absolute inset-0" />
      <span className="relative">{children ?? <>Je veux le guide · {market.price}</>}</span>
      <Icon name="arrow" className="relative h-5 w-5 transition group-hover:translate-x-1" />
    </button>
  );
}

function OrderSheet({
  onClose,
  ready,
  productName,
  closedHint,
  product,
}: {
  onClose: () => void;
  ready: boolean;
  productName: string;
  closedHint?: { label: string; href: string };
  product: OrderProduct;
}) {
  const content = { contentId: product, contentName: productName };
  const { markets, market, setCode } = useMarket();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState<string | null>(null);
  const phoneCountry = country ?? MARKET_COUNTRY[market.code] ?? "SN";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pay, setPay] = useState<{ url: string; id: string; key: string } | null>(null);
  const popup = useRef<Window | null>(null);
  const first = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => first.current?.focus({ preventScroll: true }), 250);
    track("AddToCart", { ...content, value: market.value, currency: market.currency });
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois à l'ouverture
  }, []);

  // Paiement dans une fenêtre au-dessus du site : on suit la commande et on passe à la confirmation dès qu'elle est payée.
  useEffect(() => {
    if (!pay) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/commandes/${pay.id}?cle=${encodeURIComponent(pay.key)}`, { cache: "no-store" });
        const j = res.ok ? await res.json() : null;
        if (!stop && j?.status === "paid") {
          try {
            popup.current?.close();
          } catch {}
          router.push(`/merci?commande=${pay.id}&cle=${encodeURIComponent(pay.key)}`);
          return;
        }
      } catch {}
      if (!stop) setTimeout(tick, 4000);
    };
    const t = setTimeout(tick, 4000);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [pay, router]);

  function openPopup(url: string): Window | null {
    const w = 480;
    const h = 760;
    const left = Math.max(0, window.screenX + (window.outerWidth - w) / 2);
    const top = Math.max(0, window.screenY + (window.outerHeight - h) / 2);
    const win = window.open(url, "paiement-chariow", `popup=yes,width=${w},height=${h},left=${left},top=${top}`);
    popup.current = win;
    return win;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // La fenêtre doit s'ouvrir pendant le clic, sinon le navigateur la bloque.
    const win = openPopup("about:blank");
    const honeypot = (new FormData(e.currentTarget).get("website") as string) ?? "";
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          market: market.code,
          product,
          name,
          email,
          phone: { country: phoneCountry, number: phone },
          promo: null,
          website: honeypot,
          ...readAttribution(),
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Une erreur est survenue.");
      track("InitiateCheckout", { ...content, value: market.value, currency: market.currency, eventId: `ic-${j.orderId}` });
      localStorage.setItem("dc_last_order", JSON.stringify({ id: j.orderId, key: j.accessKey }));
      if (j.embed && win && !win.closed) {
        win.location.href = j.checkoutUrl;
        setPay({ url: j.checkoutUrl, id: j.orderId, key: j.accessKey });
        setLoading(false);
      } else {
        try {
          win?.close();
        } catch {}
        setTimeout(() => window.location.assign(j.checkoutUrl), 250);
      }
    } catch (err) {
      try {
        win?.close();
      } catch {}
      setError((err as Error).message);
      setLoading(false);
    }
  }

  const input =
    "w-full min-w-0 rounded-2xl border border-ink/12 bg-white px-4 py-3.5 text-base text-ink outline-none transition placeholder:text-ink/35 focus:border-flame focus:ring-4 focus:ring-flame/15";

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Commander ${productName}`}>
      <button type="button" aria-label="Fermer" onClick={onClose} className="sheet-fade absolute inset-0 cursor-default bg-ink/60" />
      <div className="sheet-up relative max-h-[94dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-[28px] bg-cream text-ink shadow-2xl sm:rounded-[28px]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-ink/8 bg-cream px-5 py-3.5">
          <div className="mx-auto h-1 w-10 rounded-full bg-ink/15 sm:hidden" aria-hidden />
          <button type="button" onClick={onClose} className="absolute right-3 top-2.5 grid h-9 w-9 place-items-center rounded-full text-ink/55 hover:bg-ink/5" aria-label="Fermer">
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>

        {pay ? (
          <div className="px-6 pb-10 pt-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-flame/10 text-flame">
              <Icon name="lock" className="h-7 w-7" />
            </span>
            <p className="mt-5 text-xl font-extrabold">Finalisez le paiement dans la fenêtre sécurisée</p>
            <p className="mt-2 text-sm text-ink/60">Mobile money ou carte. Dès que c&apos;est payé, cette page passe toute seule à la confirmation.</p>
            <div className="mx-auto mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-flame" />
            </div>
            <button
              type="button"
              onClick={() => {
                if (!openPopup(pay.url)) window.location.assign(pay.url);
              }}
              className="mt-7 rounded-full bg-ink px-6 py-3 font-bold text-white hover:bg-ink/85"
            >
              Rouvrir la fenêtre de paiement
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="px-5 pb-6 pt-4 sm:px-7 sm:pb-7">
            <div className="flex items-center gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-flame">Dernière étape</p>
                <h2 className="mt-0.5 text-xl font-extrabold leading-tight">{productName}</h2>
              </div>
              <div className="ml-auto text-right">
                <p className="whitespace-nowrap text-2xl font-extrabold leading-none">{market.price}</p>
                {market.compareAt && <p className="mt-1 text-xs font-semibold text-ink/50">puis {market.compareAt} après le 31 janvier</p>}
              </div>
            </div>

            {markets.length > 1 && (
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-ink/5 p-1" role="radiogroup" aria-label="Votre zone">
                {markets.map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    role="radio"
                    aria-checked={m.code === market.code}
                    onClick={() => setCode(m.code)}
                    className={`rounded-full py-2 text-sm font-bold transition ${m.code === market.code ? "bg-white text-ink shadow" : "text-ink/55"}`}
                  >
                    {m.flag} {m.label}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-3">
              <input ref={first} required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="Prénom et nom" aria-label="Prénom et nom" />
              <input type="email" required maxLength={160} autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="Email (pour recevoir le guide)" aria-label="Email" />
              <div className="flex gap-2">
                <select aria-label="Indicatif" value={phoneCountry} onChange={(e) => setCountry(e.target.value)} className={`${input} w-[36%] px-2`}>
                  {COUNTRIES.map(([c, l]) => (
                    <option key={c} value={c}>{l}</option>
                  ))}
                </select>
                <input type="tel" required minLength={6} maxLength={20} autoComplete="tel-national" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={input} placeholder="Numéro WhatsApp" aria-label="Numéro WhatsApp" />
              </div>
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

            {error && (
              <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !ready}
              className="group relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-flame px-6 py-4 text-lg font-extrabold text-white shadow-[0_10px_30px_-8px_rgba(255,91,20,0.7)] transition hover:bg-flame-600 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {!loading && <span aria-hidden className="cta-shine absolute inset-0" />}
              <Icon name="lock" className="relative h-5 w-5" />
              <span className="relative">{loading ? "Ouverture du paiement…" : `Payer ${market.price}`}</span>
            </button>
            {!ready && (
              <p className="mt-3 text-center text-sm text-ink/60">
                Le paiement en ligne ouvre très bientôt.
                {closedHint && (
                  <>
                    {" "}
                    <a href={closedHint.href} target="_blank" rel="noopener noreferrer" className="font-bold text-flame underline">
                      {closedHint.label}
                    </a>
                  </>
                )}
              </p>
            )}
            <p className="mt-4 text-center text-xs font-semibold text-ink/55">
              🔒 Paiement sécurisé · Mobile money ou carte · PDF par email
            </p>
            <p className="mt-4 text-center text-[11px] leading-relaxed text-ink/45">
              En commandant, vous acceptez les <a href="/conditions-de-vente" className="underline">conditions de vente</a> et la{" "}
              <a href="/confidentialite" className="underline">politique de confidentialité</a>.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

/** Barre d'achat fixe en bas sur mobile, après le premier écran. */
export function StickyOrderBar({ label }: { label: string }) {
  const { market } = useMarket();
  const { open } = useOrder();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("hero-cta");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.25)] transition-transform will-change-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-ink/55">{label}</p>
          <p className="whitespace-nowrap text-lg font-extrabold leading-tight text-ink">{market.price}</p>
          {market.compareAt && <p className="whitespace-nowrap text-[11px] text-ink/50">puis {market.compareAt} le 1er février</p>}
        </div>
        <button type="button" onClick={open} className="shrink-0 rounded-full bg-flame px-6 py-3 font-extrabold text-white shadow-[0_8px_24px_-8px_rgba(255,91,20,0.8)]">
          Je veux le guide
        </button>
      </div>
    </div>
  );
}

/** Prix futur du marché choisi par le visiteur (« puis 7 500 FCFA »), pour annoncer la fin du prix de lancement. */
export function NextPrice() {
  const { market } = useMarket();
  return market.compareAt ? <>{market.compareAt}</> : null;
}
