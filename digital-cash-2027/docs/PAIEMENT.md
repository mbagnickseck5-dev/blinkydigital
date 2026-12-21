# Intégrer l'API de paiement

## Principe (déjà en place)

```
Client ─► /api/checkout ─► commande « pending » en base ─► session chez le prestataire ─► page de paiement du prestataire
                                                                                              │
Prestataire ─► POST /api/webhooks/<prestataire>  (signature vérifiée sur le corps brut)  ◄────┘
      └─► montant + devise comparés à la commande ─► passage atomique en « paid » (une seule fois)
          └─► lien de téléchargement par email ─► Purchase envoyé à Meta (Conversions API)
Client revient sur /merci ─► la page interroge le serveur ─► lien affiché + Purchase navigateur (même event_id)
```

Garanties :
- **Le retour du client sur /merci ne valide rien** : seule la confirmation signée du prestataire fait passer la commande en payée.
- **Anti-doublon** : chaque événement est enregistré (`payment_events`, clé unique prestataire + id d'événement) et le passage en « paid » est une seule requête conditionnelle. Un webhook reçu deux fois ne livre et ne compte qu'une fois.
- **Le navigateur n'envoie jamais de montant** : le prix est recalculé côté serveur (marché + code promo).
- Les clés API restent dans les variables d'environnement serveur.

## Choisir le prestataire par marché
`/admin/prix` → champ **Prestataire de paiement** de chaque marché (ou « Par défaut » = variable `PAYMENT_PROVIDER`).
Exemple : Sénégal → Wave, Maroc et Europe → Stripe.
Si un marché n'a pas de prestataire configuré qui accepte sa devise, le site affiche « paiement pas encore disponible » pour ce marché (et l'admin le signale).

## Wave (Sénégal, XOF) — prêt à l'emploi
1. Compte Wave Business → **Developer portal** → créez une **clé API** avec l'accès *Checkout API* → `WAVE_API_KEY`.
2. **Webhooks → Add** : URL `https://<votre-domaine>/api/webhooks/wave`, stratégie **Signing secret**, événements `checkout.session.completed` et `checkout.session.payment_failed`. Copiez le secret (`wave_sn_WHS_…`) → `WAVE_WEBHOOK_SECRET`.
3. `PAYMENT_PROVIDER=wave` (ou choisir Wave sur le marché Sénégal), puis `PAYMENT_MODE=live`, redéployez.
Doc : https://docs.wave.com/checkout · https://docs.wave.com/webhook

## Stripe (cartes : Europe EUR, Maroc MAD) — prêt à l'emploi
1. https://dashboard.stripe.com/apikeys → clé secrète → `STRIPE_SECRET_KEY`.
2. **Developers → Webhooks → Add endpoint** : `https://<votre-domaine>/api/webhooks/stripe`, événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`. Secret `whsec_…` → `STRIPE_WEBHOOK_SECRET`.
3. Choisissez Stripe sur les marchés Maroc/Europe dans `/admin/prix`.

## SasPay, PayDunya, CinetPay, PayTech… — gabarit `custom`
Le fichier `src/lib/payments/custom.ts` contient les deux fonctions à adapter, signalées par `À ADAPTER` :
1. **`createCheckout`** : appel API qui crée la session de paiement. Envoyez **toujours l'id de commande** comme référence (`reference: order.id`) et renvoyez `{ url, sessionId }`.
2. **`parseWebhook`** : vérifie la signature du webhook (nom de l'en-tête et calcul HMAC selon la doc du prestataire), puis renvoie `kind: "paid" | "failed" | "ignored"`, `orderId` (la référence), `amountMinor`, `currency`, `eventId`.

Variables : `CUSTOM_PAY_API_URL`, `CUSTOM_PAY_API_KEY`, `CUSTOM_PAY_WEBHOOK_SECRET`. URL de webhook : `https://<votre-domaine>/api/webhooks/custom`.
Si le prestataire n'envoie **pas** de signature, demandez-lui une autre méthode de vérification (IP fixes, appel « vérifier la transaction » sur son API avant de valider) : ne validez jamais une commande sur un webhook non vérifié.

Pour SasPay : son espace marchand a une rubrique **Développeur** et **Sessions de checkout** ; il faut sa documentation API (création de session + format/signature des webhooks) pour remplir le gabarit. Note : SasPay interdit l'affichage en iframe, le paiement s'ouvre donc dans la page (redirection), ce que fait déjà le site.

## Tester sans argent réel
- `PAYMENT_MODE=test` : le formulaire mène au **simulateur** `/paiement-test` (bandeau MODE TEST). Les boutons passent par la même vérification de signature et le même traitement que les vrais webhooks. Les commandes portent le badge TEST, sont exclues du chiffre d'affaires et ne déclenchent aucun Purchase.
- Ensuite, en `live`, faites un vrai achat avec un code promo à −90 % et vérifiez : statut payé dans l'admin, email reçu, téléchargement OK, événement Purchase dans le Gestionnaire d'événements Meta (utilisez `META_TEST_EVENT_CODE` pendant le test).

## Tracking
| Événement | Quand | Où |
|---|---|---|
| ViewContent | affichage de la landing | navigateur (Meta, TikTok, GA4 `view_item`) |
| InitiateCheckout | commande créée, avant la redirection | navigateur (`begin_checkout`) |
| Purchase | **uniquement** quand le serveur a confirmé le paiement réel (jamais en test) | serveur (Meta CAPI, event_id = id de commande) + navigateur sur /merci (même event_id → dédoublonné) ; TikTok `CompletePayment`, GA4 `purchase` |

Variables : `NEXT_PUBLIC_META_PIXEL_ID`, `META_CAPI_ACCESS_TOKEN` (Gestionnaire d'événements → Paramètres → Conversions API → Générer un jeton), `NEXT_PUBLIC_TIKTOK_PIXEL_ID`, `NEXT_PUBLIC_GA4_ID`.
Avec `NEXT_PUBLIC_CONSENT_REQUIRED=true` (par défaut), aucun pixel ne se charge et aucune donnée n'est envoyée à Meta avant que le visiteur clique « Accepter ».
Les paramètres UTM (`utm_source`, `utm_campaign`…), `fbclid` et `ttclid` sont mémorisés à l'arrivée et enregistrés sur chaque commande (visible dans l'admin et l'export CSV).
