"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { track } from "@/lib/track";

type Status = { direct?: boolean; downloadUrl?: string | null; status: "pending" | "paid" | "failed" | "cancelled" | "refunded"; test: boolean; value: number; currency: string; emailSent: boolean; email: string };

const EXP: Record<string, number> = { XOF: 0, XAF: 0 };

export function OrderStatus() {
  const sp = useSearchParams();
  // Sans paramètres (retour de Chariow), on reprend la dernière commande de ce navigateur.
  const [last] = useState<{ id?: string; key?: string }>(() => {
    if (typeof window === "undefined" || sp.get("commande")) return {};
    try {
      return JSON.parse(localStorage.getItem("dc_last_order") ?? "{}");
    } catch {
      return {};
    }
  });
  const id = sp.get("commande") ?? last.id ?? "";
  const key = sp.get("cle") ?? last.key ?? "";
  const cancelled = sp.get("annule") === "1";
  const [data, setData] = useState<Status | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [tries, setTries] = useState(0);

  // Si le prestataire renvoie ici à l'intérieur de la fenêtre de paiement, on affiche la page en plein écran.
  useEffect(() => {
    try {
      if (window.top && window.top !== window.self) window.top.location.href = window.location.href;
      // Retour dans la fenêtre de paiement : on prévient la page du site et on ferme la fenêtre.
      else if (window.opener && window.opener.location.origin === window.location.origin) {
        window.opener.location.href = window.location.href;
        window.close();
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!id || !key) return;
    let stop = false;
    let n = 0;
    const tick = async () => {
      const res = await fetch(`/api/commandes/${id}?cle=${encodeURIComponent(key)}`, { cache: "no-store" });
      if (stop) return;
      if (res.status === 404) return setNotFound(true);
      const j = (await res.json()) as Status;
      setData(j);
      n += 1;
      setTries(n);
      // Le webhook du prestataire peut arriver quelques secondes après le retour du client.
      if (j.status === "pending" && n < 60) setTimeout(tick, n < 10 ? 2000 : 5000);
    };
    tick();
    return () => {
      stop = true;
    };
  }, [id, key]);

  // Purchase navigateur : seulement quand le SERVEUR confirme le paiement, jamais en mode test,
  // et une seule fois par commande. eventId = id de commande (dédoublonnage avec la Conversions API).
  useEffect(() => {
    if (data?.status !== "paid" || data.test) return;
    const flag = `dc_purchase_${id}`;
    if (localStorage.getItem(flag)) return;
    localStorage.setItem(flag, "1");
    const value = data.value / 10 ** (EXP[data.currency] ?? 2);
    track("Purchase", { value, currency: data.currency, eventId: id });
  }, [data, id]);

  if (!id || !key || notFound) {
    return (
      <Card icon="x" tone="error" title="Commande introuvable">
        Ce lien ne correspond à aucune commande. Si vous avez payé, vérifiez l&apos;email reçu ou contactez-nous avec l&apos;adresse utilisée.
      </Card>
    );
  }
  if (!data) return <Card icon="shield" title="Vérification du paiement…">Un instant, nous interrogeons notre prestataire.</Card>;

  if (data.status === "paid") {
    return (
      <Card icon="check" tone="ok" title="Paiement confirmé, merci !">
        {data.test && <TestBadge />}
        <p>Votre ebook DIGITAL CASH 2027 est prêt.</p>
        {(!data.direct || data.downloadUrl) && (
        <a
          href={data.direct ? data.downloadUrl! : `/api/telecharger?commande=${id}&cle=${encodeURIComponent(key)}`}
          {...(data.direct ? { target: "_blank", rel: "noopener" } : {})}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet px-7 py-4 text-lg font-bold text-white shadow-xl shadow-violet/30 hover:bg-violet-400"
        >
          <Icon name="download" /> Télécharger mon ebook
        </a>
        )}
        <p className="mt-5 text-sm text-white/60">
          {data.direct
            ? `Votre accès à l'ebook a été envoyé${data.email ? ` à ${data.email}` : " par email"} (pensez à vérifier vos spams).`
            : data.emailSent
            ? `Un lien de téléchargement a aussi été envoyé à ${data.email} (pensez à vérifier vos spams).`
            : `Un email de confirmation va être envoyé à ${data.email}.`}
        </p>
      </Card>
    );
  }

  if (data.status === "pending" && !cancelled) {
    return (
      <Card icon="shield" title="Paiement en cours de vérification">
        {data.test && <TestBadge />}
        <p>Dès que notre prestataire confirme la transaction, votre lien apparaît ici et part par email.</p>
        <div className="mx-auto mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-mint" />
        </div>
        {tries >= 60 && (
          <p className="mt-6 text-sm text-white/60">
            La confirmation prend plus de temps que prévu. Vous recevrez l&apos;email dès qu&apos;elle arrive ; sinon, contactez-nous.
          </p>
        )}
      </Card>
    );
  }

  return (
    <Card icon="x" tone="error" title={cancelled ? "Paiement non finalisé" : "Le paiement n'a pas abouti"}>
      {data.test && <TestBadge />}
      <p>Aucun montant n&apos;a été confirmé pour cette commande. Vous pouvez réessayer.</p>
      <Link href="/#commander" className="mt-6 inline-flex rounded-2xl bg-violet px-7 py-4 font-bold text-white">
        Réessayer
      </Link>
    </Card>
  );
}

function TestBadge() {
  return (
    <p className="mb-4 inline-block rounded-full border border-amber-300/50 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-200">
      COMMANDE DE TEST — aucun paiement réel
    </p>
  );
}

function Card({ icon, title, children, tone }: { icon: string; title: string; children: React.ReactNode; tone?: "ok" | "error" }) {
  const color = tone === "ok" ? "bg-mint/15 text-mint" : tone === "error" ? "bg-red-500/15 text-red-300" : "bg-violet/20 text-violet-400";
  return (
    <div className="rounded-3xl border border-white/10 bg-navy-900 p-8 text-center">
      <span className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${color}`}>
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold sm:text-3xl">{title}</h1>
      <div className="mt-4 text-white/75">{children}</div>
    </div>
  );
}
