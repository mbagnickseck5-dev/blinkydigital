# Mettre en ligne sur blinky.digital (Netlify)

La boutique remplace la page d'accueil de **blinky.digital**, déjà hébergée sur Netlify
(projet `superb-faloodeh-8c2f85`, branche `main` de ce dépôt). L'ancienne page de la
formation e-commerce reste accessible sur **/formation**.

## 1. Réglages de build (une seule fois)
Le fichier `netlify.toml` fixe déjà : commande `npm run build`, dossier `.next`, Node 22.
Netlify reconnaît Next.js et active tout seul son adaptateur (fonctions serveur, images, proxy).
Dans **Project configuration → Build & deploy → Build settings**, vérifiez que *Base directory* est vide
et que rien ne remplace la commande du `netlify.toml`.

## 2. Variables d'environnement
**Project configuration → Environment variables → Add a variable** : copiez celles de `.env.example`.
Minimum pour un site fonctionnel en mode test :

```
NEXT_PUBLIC_SITE_URL=https://blinky.digital
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...        (cochez « Contains secret values »)
ADMIN_EMAILS=vous@exemple.com
PAYMENT_MODE=test
PAYMENT_PROVIDER=chariow
RESEND_API_KEY=...                   (secret)
EMAIL_FROM=Blinky Academy <ebook@blinky.digital>
NEXT_PUBLIC_CONTACT_EMAIL=...
```

Les variables `NEXT_PUBLIC_*` sont intégrées au moment du build : après toute modification,
relancez un déploiement (**Deploys → Trigger deploy → Deploy site**).

## 3. Mise en production
- Chaque pull request crée un aperçu : `https://deploy-preview-<n>--superb-faloodeh-8c2f85.netlify.app`.
- Après le merge sur `main`, publiez : **Deploys → Trigger deploy → Deploy site**
  (sur ce projet, le merge ne republie pas la production tout seul).

## 4. Emails (Resend)
1. https://resend.com → **Domains → Add domain** → `blinky.digital` → ajoutez les enregistrements DNS
   (SPF, DKIM) dans **Netlify → Domains → blinky.digital → DNS records** si le DNS est chez Netlify.
2. **API Keys → Create** → `RESEND_API_KEY`.

## 5. Vérification avant lancement
- [ ] `/admin` : connexion OK, aucun avertissement sauf « mode test ».
- [ ] PDF déposé dans `/admin/ebook`.
- [ ] Commande test complète : formulaire → simulateur → page merci → téléchargement → email reçu.
- [ ] Pages légales complétées (les zones jaunes « À compléter »).
- [ ] SasPay configuré (docs/PAIEMENT.md), puis `PAYMENT_MODE=live`, redéploiement, et un **achat réel à petit prix** (code promo) pour valider la chaîne complète.
