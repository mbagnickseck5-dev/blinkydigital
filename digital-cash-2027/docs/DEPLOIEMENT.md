# Mettre en ligne sur Vercel

## 1. Importer le projet
1. https://vercel.com/new → **Import Git Repository** → `mbagnickseck5-dev/blinkydigital`.
2. **Root Directory** : `digital-cash-2027` (important : le reste du dépôt est le site blinky.digital sur Netlify).
3. Framework : Next.js (détecté). Build : `npm run build`. Rien d'autre à changer.

## 2. Variables d'environnement
Copiez les variables de `.env.example` dans **Settings → Environment Variables** (Production et Preview).
Minimum pour un site fonctionnel en mode test :

```
NEXT_PUBLIC_SITE_URL=https://<votre-domaine>
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_EMAILS=vous@exemple.com
PAYMENT_MODE=test
RESEND_API_KEY=...
EMAIL_FROM=Blinky Academy <ebook@blinky.digital>
NEXT_PUBLIC_CONTACT_EMAIL=...
```

Après toute modification de variable : **Deployments → … → Redeploy**.

## 3. Domaine
**Settings → Domains** : par exemple `digitalcash.blinky.digital` (ajoutez l'enregistrement CNAME indiqué par Vercel chez votre registrar / Netlify DNS).
Mettez ensuite à jour `NEXT_PUBLIC_SITE_URL` avec ce domaine et redéployez.

## 4. Emails (Resend)
1. https://resend.com → **Domains → Add domain** → `blinky.digital` → ajoutez les enregistrements DNS (SPF, DKIM).
2. **API Keys → Create** → `RESEND_API_KEY`.
3. `EMAIL_FROM` doit utiliser ce domaine vérifié (ex. `ebook@blinky.digital`).

## 5. Vérification avant lancement
- [ ] `/admin` : connexion OK, aucun avertissement rouge sauf « mode test ».
- [ ] PDF déposé dans `/admin/ebook`.
- [ ] Commande test complète : formulaire → simulateur → page merci → téléchargement → email reçu.
- [ ] Pages légales complétées (les zones jaunes « À compléter »).
- [ ] Prestataire réel configuré (docs/PAIEMENT.md), puis `PAYMENT_MODE=live`, redéploiement, et un **achat réel à petit prix** (code promo) pour valider la chaîne complète.
