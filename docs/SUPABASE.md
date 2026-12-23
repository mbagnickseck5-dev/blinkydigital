# Configurer Supabase (≈ 10 minutes)

## 1. Créer le projet
1. Allez sur https://supabase.com → **New project**. Région conseillée : `eu-west` (Paris/Irlande), proche du Sénégal, du Maroc et de l'Europe.
2. Notez le mot de passe de la base (il ne sert pas à l'application, mais gardez-le).

## 2. Créer les tables et le stockage
1. Menu **SQL Editor** → **New query**.
2. Copiez tout le fichier `supabase/migrations/0001_digital_cash.sql` → **Run**.
3. Vérifiez dans **Table Editor** : `markets` (3 lignes : Sénégal 5 000 FCFA, Maroc 99 DH, Europe 9,90 €), `orders`, `promo_codes`, `payment_events`, `settings`.
4. Vérifiez dans **Storage** : un bucket `ebooks` marqué **Private**.

Le script peut être relancé sans risque. Toutes les tables ont la sécurité RLS activée **sans aucune règle publique** : le navigateur ne peut rien lire ; seul le serveur, avec la clé `service_role`, accède aux données.

## 3. Récupérer les clés
**Project Settings → API** :

| Supabase | Variable |
|---|---|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| `anon` `public` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` `secret` | `SUPABASE_SERVICE_ROLE_KEY` (**secret, jamais dans le code ni côté navigateur**) |

## 4. Créer le compte administrateur
1. **Authentication → Users → Add user → Create new user** : votre email + un mot de passe fort. Cochez *Auto Confirm User*.
2. **Authentication → Sign In / Providers** : désactivez **Allow new users to sign up** (personne ne doit pouvoir créer de compte).
3. Dans Netlify, mettez votre email dans `ADMIN_EMAILS` (plusieurs emails séparés par des virgules).

Seuls les comptes Supabase **et** présents dans `ADMIN_EMAILS` accèdent à `/admin`.
Recommandé : **Authentication → Multi-Factor** pour activer la double authentification.

## 5. Déposer le PDF
Une fois le site en ligne : `/admin/ebook` → choisir `DIGITAL_CASH_2027_Blinky_Academy.pdf` → **Envoyer le PDF**.
Le fichier va directement dans le bucket privé ; il n'a jamais d'adresse publique.
