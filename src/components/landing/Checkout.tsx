"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { readAttribution, track } from "@/lib/track";
import { useMarket } from "./MarketContext";

const INCLUDED = [
  "Ebook PDF de 97 pages",
  "15 chapitres avec méthode, cas pratique et atelier",
  "100 prompts ChatGPT et Claude",
  "50 idées de business + 30 idées de produits digitaux",
  "Scripts de prospection et modèles de campagnes",
  "Planificateur, checklist de lancement et plan de 30 jours",
];

const COUNTRIES: [string, string][] = [
  ["SN", "Sénégal +221"], ["CI", "Côte d'Ivoire +225"], ["ML", "Mali +223"], ["BF", "Burkina Faso +226"],
  ["GN", "Guinée +224"], ["NE", "Niger +227"], ["TG", "Togo +228"], ["BJ", "Bénin +229"], ["CM", "Cameroun +237"],
  ["GA", "Gabon +241"], ["CG", "Congo +242"], ["CD", "RD Congo +243"], ["MR", "Mauritanie +222"],
  ["MA", "Maroc +212"], ["DZ", "Algérie +213"], ["TN", "Tunisie +216"],
  ["FR", "France +33"], ["BE", "Belgique +32"], ["CH", "Suisse +41"], ["LU", "Luxembourg +352"],
  ["ES", "Espagne +34"], ["IT", "Italie +39"], ["DE", "Allemagne +49"], ["GB", "Royaume-Uni +44"],
  ["CA", "Canada +1"], ["US", "États-Unis +1"],
];
const MARKET_COUNTRY: Record<string, string> = { SN: "SN", MA: "MA", EU: "FR" };

export function Checkout({
  storeReady,
  testMode,
  promos,
  product = "digital-cash",
  included = INCLUDED,
  closedHint,
}: {
  storeReady: boolean;
  testMode: boolean;
  promos: boolean;
  /** Produit commandé (le serveur choisit le produit Chariow correspondant). */
  product?: "digital-cash" | "ia-commercant";
  included?: string[];
  /** Lien proposé quand les commandes ne sont pas encore ouvertes (ex. WhatsApp). */
  closedHint?: { label: string; href: string };
}) {
  const { markets, market, setCode } = useMarket();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState<string | null>(null);
  const phoneCountry = country ?? MARKET_COUNTRY[market.code] ?? "SN";
  const [showPromo, setShowPromo] = useState(false);
  const [promo, setPromo] = useState("");
  const [promoInfo, setPromoInfo] = useState<{ amount: string; discount: string } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pay, setPay] = useState<{ url: string; id: string; key: string } | null>(null);
  const router = useRouter();
  const popup = useRef<Window | null>(null);

  /** Ouvre (ou rouvre) la page de paiement dans une petite fenêtre au-dessus du site. */
  function openPopup(url: string): Window | null {
    const w = 480;
    const h = 760;
    const left = Math.max(0, window.screenX + (window.outerWidth - w) / 2);
    const top = Math.max(0, window.screenY + (window.outerHeight - h) / 2);
    const win = window.open(url, "paiement-chariow", `popup=yes,width=${w},height=${h},left=${left},top=${top}`);
    popup.current = win;
    return win;
  }

  // Paiement affiché dans une fenêtre sur le site : on suit l'état de la commande côté serveur
  // (vérifié auprès du prestataire) et on passe à la page de confirmation dès qu'il est payé.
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPay(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      stop = true;
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [pay, router]);

  async function applyPromo() {
    setPromoError(null);
    setPromoInfo(null);
    if (!promo.trim()) return;
    const res = await fetch("/api/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ market: market.code, promo }),
    });
    const j = await res.json();
    if (!res.ok) setPromoError(j.error ?? "Code invalide.");
    else setPromoInfo(j);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // La fenêtre doit s'ouvrir pendant le clic, sinon le navigateur la bloque : on l'ouvre vide
    // puis on y charge la page de paiement dès qu'elle est créée.
    const win = openPopup("about:blank");
    const honeypot = (new FormData(e.currentTarget).get("website") as string) ?? "";
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ market: market.code, product, name, email, phone: { country: phoneCountry, number: phone }, promo: promoInfo ? promo : null, website: honeypot, ...readAttribution() }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Une erreur est survenue.");
      track("InitiateCheckout", { value: market.value, currency: market.currency, eventId: `ic-${j.orderId}` });
      localStorage.setItem("dc_last_order", JSON.stringify({ id: j.orderId, key: j.accessKey }));
      if (j.embed && win && !win.closed) {
        // Le client reste sur le site : le paiement se fait dans une fenêtre au-dessus de la page,
        // et la page suit l'état de la commande pour passer à la confirmation.
        win.location.href = j.checkoutUrl;
        setPay({ url: j.checkoutUrl, id: j.orderId, key: j.accessKey });
        setLoading(false);
      } else {
        try {
          win?.close();
        } catch {}
        // Petite attente pour laisser partir l'événement avant de quitter la page.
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

  const changeMarket = (c: string) => {
    setCode(c);
    setPromoInfo(null);
    setPromoError(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      {pay && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-navy-950/80 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Paiement sécurisé">
          <div className="flex w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white text-navy shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between gap-3 border-b border-navy/10 px-5 py-3">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Icon name="lock" className="h-4 w-4 text-violet" />
                Paiement sécurisé · {market.price}
              </p>
              <button type="button" onClick={() => setPay(null)} className="rounded-full px-3 py-1 text-sm font-semibold text-navy/60 hover:bg-navy/5" aria-label="Fermer">
                Fermer ✕
              </button>
            </div>
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-violet/10 text-violet">
                <Icon name="lock" className="h-7 w-7" />
              </span>
              <p className="mt-5 text-xl font-bold">Finalisez votre paiement dans la fenêtre Chariow</p>
              <p className="mt-2 text-sm text-navy/60">
                Mobile money ou carte. Dès que le paiement est validé, cette page passe automatiquement à la confirmation.
              </p>
              <div className="mx-auto mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-navy/10">
                <div className="h-full w-1/3 animate-pulse rounded-full bg-violet" />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!openPopup(pay.url)) window.location.assign(pay.url);
                }}
                className="mt-7 rounded-2xl bg-violet px-6 py-3 font-bold text-white shadow-lg shadow-violet/30 hover:bg-violet-600"
              >
                Rouvrir la fenêtre de paiement
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-navy-800/80 to-navy-900 p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-mint">Prix de lancement</p>
        <div className="mt-5" role="radiogroup" aria-label="Choisissez votre marché">
          <div className="grid gap-2 rounded-2xl bg-navy-950/70 p-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(1, markets.length)}, minmax(0, 1fr))` }}>
            {markets.map((m) => (
              <button
                key={m.code}
                type="button"
                role="radio"
                aria-checked={m.code === market.code}
                onClick={() => changeMarket(m.code)}
                className={`rounded-xl px-2 py-2.5 text-sm font-semibold transition ${
                  m.code === market.code ? "bg-violet text-white shadow-lg shadow-violet/30" : "text-white/70 hover:bg-white/5"
                }`}
              >
                <span className="mr-1" aria-hidden>{m.flag}</span>
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-7 flex items-end gap-3">
          <span className="font-display text-5xl font-bold tracking-tight sm:text-6xl" aria-live="polite">
            {promoInfo ? promoInfo.amount : market.price}
          </span>
          {(promoInfo || market.compareAt) && (
            <span className="mb-2 text-lg text-white/40 line-through">{promoInfo ? market.price : market.compareAt}</span>
          )}
        </div>
        <p className="mt-2 text-sm text-white/60">Paiement unique · accès immédiat après confirmation</p>
        <ul className="mt-7 space-y-3">
          {included.map((i) => (
            <li key={i} className="flex gap-3 text-[15px] text-white/85">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint/15 text-mint">
                <Icon name="check" className="h-3.5 w-3.5" />
              </span>
              {i}
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="rounded-3xl border border-violet/30 bg-white p-6 text-navy shadow-2xl shadow-violet/20 sm:p-8">
        {testMode && (
          <p className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
            Mode test activé : aucun paiement réel ne sera effectué.
          </p>
        )}
        <h3 className="text-2xl font-bold">Recevez votre guide</h3>
        <p className="mt-1 text-sm text-navy/60">Le lien de téléchargement est envoyé à cette adresse email.</p>

        <label className="mt-6 block text-sm font-semibold" htmlFor="name">Nom complet</label>
        <input
          id="name"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-base outline-none ring-violet/40 focus:border-violet focus:ring-4"
          placeholder="Ex. Awa Diop"
        />
        <label className="mt-4 block text-sm font-semibold" htmlFor="email">Adresse email</label>
        <input
          id="email"
          type="email"
          required
          maxLength={160}
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-navy/15 bg-white px-4 py-3 text-base outline-none ring-violet/40 focus:border-violet focus:ring-4"
          placeholder="vous@exemple.com"
        />
        <label className="mt-4 block text-sm font-semibold" htmlFor="phone">Téléphone (WhatsApp de préférence)</label>
        <div className="mt-1.5 flex gap-2">
          <select
            aria-label="Pays"
            value={phoneCountry}
            onChange={(e) => setCountry(e.target.value)}
            className="w-[42%] min-w-0 rounded-xl border border-navy/15 bg-white px-2 py-3 text-sm outline-none ring-violet/40 focus:border-violet focus:ring-4"
          >
            {COUNTRIES.map(([c, l]) => (
              <option key={c} value={c}>{l}</option>
            ))}
          </select>
          <input
            id="phone"
            type="tel"
            required
            minLength={6}
            maxLength={20}
            autoComplete="tel-national"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-navy/15 bg-white px-4 py-3 text-base outline-none ring-violet/40 focus:border-violet focus:ring-4"
            placeholder="77 123 45 67"
          />
        </div>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

        {!promos ? null : !showPromo ? (
          <button type="button" onClick={() => setShowPromo(true)} className="mt-4 text-sm font-semibold text-violet hover:underline">
            J&apos;ai un code promo
          </button>
        ) : (
          <div className="mt-4">
            <label className="block text-sm font-semibold" htmlFor="promo">Code promo</label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="promo"
                value={promo}
                onChange={(e) => {
                  setPromo(e.target.value.toUpperCase());
                  setPromoInfo(null);
                }}
                className="w-full rounded-xl border border-navy/15 px-4 py-3 uppercase outline-none ring-violet/40 focus:border-violet focus:ring-4"
                maxLength={32}
              />
              <button type="button" onClick={applyPromo} className="rounded-xl border border-navy/15 px-4 font-semibold hover:bg-navy/5">
                Appliquer
              </button>
            </div>
            {promoInfo && <p className="mt-1.5 text-sm font-medium text-emerald-700">Code appliqué : −{promoInfo.discount}</p>}
            {promoError && <p className="mt-1.5 text-sm text-red-600">{promoError}</p>}
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !storeReady}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-violet px-6 py-4 text-lg font-bold text-white shadow-xl shadow-violet/30 transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Redirection vers le paiement…" : `Obtenir mon guide — ${promoInfo ? promoInfo.amount : market.price}`}
          {!loading && <Icon name="arrow" />}
        </button>
        {!storeReady && (
          <p className="mt-3 text-center text-sm text-navy/60">
            Les commandes en ligne ouvrent très bientôt.
            {closedHint && (
              <>
                {" "}
                <a href={closedHint.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet underline">
                  {closedHint.label}
                </a>
              </>
            )}
          </p>
        )}

        <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-navy/60 sm:text-xs">
          <div className="flex flex-col items-center gap-1"><Icon name="lock" className="h-4 w-4 text-violet" />Paiement sécurisé</div>
          <div className="flex flex-col items-center gap-1"><Icon name="mail" className="h-4 w-4 text-violet" />Envoi par email</div>
          <div className="flex flex-col items-center gap-1"><Icon name="phone" className="h-4 w-4 text-violet" />Lisible sur mobile</div>
        </div>
        <p className="mt-5 text-center text-xs text-navy/50">
          En commandant, vous acceptez les <a href="/conditions-de-vente" className="underline">conditions de vente</a> et la{" "}
          <a href="/confidentialite" className="underline">politique de confidentialité</a>.
        </p>
      </form>
    </div>
  );
}
