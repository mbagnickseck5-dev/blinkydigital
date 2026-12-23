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
Exemple : tous les marchés → Chariow (par défaut), ou Europe → Stripe.
Si un marché n'a pas de prestataire configuré qui accepte sa devise, le site affiche « paiement pas encore disponible » pour ce marché (et l'admin le signale).

## Chariow — prestataire retenu, prêt à l'emploi

**Démarrage rapide (sans base de données)** : avec seulement `CHARIOW_API_KEY` dans Netlify, le site vend déjà.
Le paiement Chariow s'ouvre dans une fenêtre sur le site, la vente est vérifiée sur l'API Chariow, puis la page `/merci`
affiche la confirmation (et le lien de téléchargement Chariow s'il est fourni). Chariow envoie le PDF par email et garde
l'historique des ventes dans son tableau de bord. Les codes promo du site, l'admin et le lien de téléchargement du site
demandent Supabase (étapes ci-dessous) ; ils s'activent dès que Supabase est configuré.

Le site utilise l'API officielle Chariow (`https://api.chariow.com/v1`, doc : https://chariow.dev).

1. Sur Chariow, créez le produit **DIGITAL CASH 2027** (ebook, 5 000 FCFA, PDF joint) et publiez-le. Son identifiant est `prd_4xhavape` (déjà réglé par défaut ; `CHARIOW_PRODUCT_ID` permet de le changer).
2. **Clé API** avec les droits `checkout.write` et `sales.read` → `CHARIOW_API_KEY` (secret, uniquement dans Netlify).
3. **Automatisation → Pulses → Ajouter un Pulse** : URL `https://blinky.digital/api/webhooks/chariow`, événements `successful.sale`, `failed.sale`, `abandoned.sale`, produit DIGITAL CASH 2027. Copiez le secret de signature (`whsec_…`) → `CHARIOW_PULSE_SECRET`.
4. `PAYMENT_PROVIDER=chariow`, `PAYMENT_MODE=live`, puis redéploiement.

Fonctionnement :
- À la commande, le serveur appelle `POST /checkout` avec le produit, le nom, l'email, le téléphone (exigé par Chariow), la devise du marché et l'id de commande dans `custom_metadata.order_id`. La page de paiement Chariow s'ouvre **dans une fenêtre sur le site** (`embed_origins` = l'origine de `NEXT_PUBLIC_SITE_URL`, qui doit être en https) : le client ne quitte pas blinky.digital. Dès que le serveur confirme le paiement, il passe sur `/merci`. Un lien permet d'ouvrir le paiement dans un nouvel onglet si la fenêtre ne s'affiche pas.
- **Confirmation** : le Pulse est refusé si sa signature (`x-chariow-signature`, HMAC-SHA256 du corps brut) est fausse. Ensuite le serveur relit la vente (`GET /sales/{id}`) et ne livre que si elle est `completed` (ou `settled`) pour le bon produit. La page `/merci` fait la même vérification si le Pulse tarde.
- **Prix** : c'est le prix du produit Chariow qui est encaissé. Gardez-le identique au prix affiché dans `/admin/prix`. Pour des prix différents par marché (99 DH, 9,90 €), créez des variantes de prix sur Chariow et indiquez-les dans `CHARIOW_PRICE_VARIANTS` (`SN:pv_…,MA:pv_…,EU:pv_…`). Le montant réellement payé, lu sur Chariow, est celui enregistré dans la commande et les statistiques.
- **Codes promo** : le code saisi est transmis à Chariow. Créez le même code dans `/admin/promos` **et** sur Chariow.
- Si l'email a déjà acheté le produit, Chariow refuse la commande et le client voit un message l'invitant à retrouver son email de confirmation.
- Chariow envoie aussi son propre email d'accès au produit ; le site envoie en plus son lien sécurisé.

## SasPay — alternative, prête à l'emploi
Le site utilise l'API officielle SasPay (`https://api.saspay.me/api/v1`, doc : https://docs.saspay.me).

1. Tableau de bord SasPay → **Développeur → Clés API** : créez une clé. Commencez par une clé **sandbox** `sk_test_…` (le site bascule alors tout seul sur `https://sandbox-api.saspay.me`), puis une clé **live** `sk_live_…` pour vendre.
   → `SASPAY_SECRET_KEY` dans Netlify (jamais ailleurs, jamais dans un message).
2. **Développeur → Webhooks → Ajouter** : URL `https://<votre-domaine>/api/webhooks/saspay`, événements `transaction.success`, `transaction.failed`, `transaction.cancelled`. Copiez le *signing secret* (affiché une seule fois) → `SASPAY_WEBHOOK_SECRET`.
3. `PAYMENT_PROVIDER=saspay`, `PAYMENT_MODE=live`, puis **Trigger deploy**.

Fonctionnement :
- À la commande, le serveur crée une **session de checkout** SasPay (`POST /checkout-sessions/`) avec le montant, la devise du marché, le nom et l'email du client, l'id de commande dans `metadata.order_id` et une clé d'idempotence ; le client est redirigé vers `checkout_url` (mobile money, carte…). SasPay le renvoie ensuite sur `/merci`.
- **Confirmation** : à chaque webhook, le serveur relit la session via l'API SasPay authentifiée (`GET /checkout-sessions/{id}/`) et ne valide que si le statut est `PAID` avec le bon montant, la bonne devise et la bonne commande. Le contenu du webhook n'est jamais cru sur parole : un faux webhook ne peut rien valider.
- Si le webhook tarde, la page `/merci` fait la même vérification auprès de SasPay toutes les quelques secondes. Le client obtient donc son ebook même si le webhook arrive en retard.
- Les devises acceptées (XOF, MAD, EUR…) dépendent de votre compte SasPay : vérifiez dans le tableau de bord que le Maroc (DH) et l'Europe (€) sont bien ouverts, sinon réglez ces marchés sur un autre prestataire ou en XOF.

## Wave (Sénégal, XOF) — prêt à l'emploi
1. Compte Wave Business → **Developer portal** → créez une **clé API** avec l'accès *Checkout API* → `WAVE_API_KEY`.
2. **Webhooks → Add** : URL `https://<votre-domaine>/api/webhooks/wave`, stratégie **Signing secret**, événements `checkout.session.completed` et `checkout.session.payment_failed`. Copiez le secret (`wave_sn_WHS_…`) → `WAVE_WEBHOOK_SECRET`.
3. `PAYMENT_PROVIDER=wave` (ou choisir Wave sur le marché Sénégal), puis `PAYMENT_MODE=live`, redéployez.
Doc : https://docs.wave.com/checkout · https://docs.wave.com/webhook

## Stripe (cartes : Europe EUR, Maroc MAD) — prêt à l'emploi
1. https://dashboard.stripe.com/apikeys → clé secrète → `STRIPE_SECRET_KEY`.
2. **Developers → Webhooks → Add endpoint** : `https://<votre-domaine>/api/webhooks/stripe`, événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`. Secret `whsec_…` → `STRIPE_WEBHOOK_SECRET`.
3. Choisissez Stripe sur les marchés Maroc/Europe dans `/admin/prix`.

## PayDunya, CinetPay, PayTech… — gabarit `custom`
Le fichier `src/lib/payments/custom.ts` contient les deux fonctions à adapter, signalées par `À ADAPTER` :
1. **`createCheckout`** : appel API qui crée la session de paiement. Envoyez **toujours l'id de commande** comme référence (`reference: order.id`) et renvoyez `{ url, sessionId }`.
2. **`parseWebhook`** : vérifie la signature du webhook (nom de l'en-tête et calcul HMAC selon la doc du prestataire), puis renvoie `kind: "paid" | "failed" | "ignored"`, `orderId` (la référence), `amountMinor`, `currency`, `eventId`.

Variables : `CUSTOM_PAY_API_URL`, `CUSTOM_PAY_API_KEY`, `CUSTOM_PAY_WEBHOOK_SECRET`. URL de webhook : `https://<votre-domaine>/api/webhooks/custom`.
Si le prestataire n'envoie **pas** de signature, demandez-lui une autre méthode de vérification (IP fixes, appel « vérifier la transaction » sur son API avant de valider) : ne validez jamais une commande sur un webhook non vérifié.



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
