# DIGITAL CASH 2027 — boutique Blinky Academy

Landing page de vente + paiement + livraison sécurisée + administration pour l'ebook **DIGITAL CASH 2027**
(97 pages, 15 chapitres, 100 prompts IA, plan d'action 30 jours).

**Stack :** Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage privé) · Resend (emails) · Netlify (blinky.digital).

## Ce que fait l'application

| Fonction | Où |
|---|---|
| Landing page (hero + mockup 3D, programme réel des 15 chapitres, 8 pages d'aperçu agrandissables, bonus, sélecteur de marché, FAQ, bouton d'achat fixe sur mobile) | `src/app/(site)/page.tsx` |
| Commande : marché → nom + email → page de paiement du prestataire | `src/components/landing/Checkout.tsx`, `src/app/api/checkout` |
| Paiement Chariow (checkout API + Pulses signés, vente revérifiée auprès de l'API), SasPay, Wave, Stripe, gabarit pour les autres ; anti-doublon | `src/app/api/webhooks/[provider]`, `src/lib/fulfilment.ts` |
| Livraison : email avec lien personnel (7 jours, 5 téléchargements), PDF dans un bucket privé, URL signée 2 min | `src/lib/email.ts`, `src/app/api/telecharger` |
| Mode test clairement identifié (aucun paiement réel, commandes marquées TEST, exclues du CA et des conversions) | `src/app/(site)/paiement-test`, `PAYMENT_MODE=test` |
| Admin : CA par devise, paiements réussis/échoués/en attente, commandes, renvoi de lien, export CSV, prix, codes promo, remplacement du PDF | `src/app/admin` |
| Tracking : Meta Pixel + Conversions API, TikTok Pixel, GA4, UTM, bandeau de consentement. `Purchase` uniquement après confirmation serveur | `src/lib/track.ts`, `src/lib/capi.ts` |
| Pages légales à compléter (CGV, remboursement, confidentialité, mentions) | `src/app/(site)/(legal)` |

## Démarrer en local

```bash
npm install
cp .env.example .env.local   # puis remplir
npm run dev                  # http://localhost:3000
npm test                     # tests unitaires (prix, promos, signatures webhooks, CSV)
```

Sans Supabase, la landing s'affiche avec les prix par défaut et le bouton de commande est désactivé.

## Guides

- [docs/SUPABASE.md](docs/SUPABASE.md) — créer la base, le stockage privé et le compte admin
- [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md) — mettre en ligne sur blinky.digital (Netlify), variables d'environnement
- [docs/PAIEMENT.md](docs/PAIEMENT.md) — brancher Chariow, SasPay, Wave, Stripe ou un autre prestataire
- [docs/GESTION.md](docs/GESTION.md) — utiliser l'administration au quotidien
