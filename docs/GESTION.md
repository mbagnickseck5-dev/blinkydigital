# Gérer la boutique au quotidien

Adresse : `https://<votre-domaine>/admin` (connexion avec l'email déclaré dans `ADMIN_EMAILS`).

## Tableau de bord
- **Chiffre d'affaires encaissé** par devise (FCFA, DH, €) : uniquement les commandes payées réelles (les tests sont exclus).
- **Paiements** : réussis, en attente, échoués, tests. Cliquez sur un compteur pour voir la liste.
- **Avertissements** : mode test actif, PDF manquant, emails non configurés, marché sans prestataire.

## Commandes
- Recherche par email, nom ou numéro de commande ; filtres par statut et réel/test.
- **Livraison** : date d'envoi de l'email, erreur éventuelle, nombre de téléchargements.
- **Renvoyer le lien** : génère un nouveau lien (7 jours, 5 téléchargements) et l'envoie par email. L'ancien lien ne fonctionne plus. À utiliser quand un client dit ne pas avoir reçu son ebook (vérifiez d'abord l'orthographe de son email).
- **Exporter en CSV** : exporte la liste filtrée (s'ouvre dans Excel / Google Sheets, séparateur `;`).
- « En attente » = le client a été envoyé au paiement mais le prestataire n'a pas (encore) confirmé. C'est normal pour un client qui abandonne.

## Prix
`/admin/prix` : modifiez le prix d'un marché et enregistrez ; la page de vente est mise à jour immédiatement.
- Saisie en unités normales : `5000` (FCFA), `99` (DH), `9.90` (€).
- **Prix barré** : facultatif, à n'utiliser que pour un prix réellement pratiqué auparavant.
- **Ajouter un marché** (ex. Côte d'Ivoire, `CI`, `XOF`) : il apparaît dans le sélecteur.
- Décochez **Actif** pour masquer un marché.

## Codes promo
`/admin/promos` : pourcentage (1 à 90 %) ou montant fixe dans une devise, limité à certains marchés, nombre d'utilisations maximum, date d'expiration.
Une utilisation est comptée seulement quand la commande est **payée**. Désactivez un code pour l'arrêter immédiatement.

## Ebook (PDF)
`/admin/ebook` : déposez une nouvelle version du PDF. Elle est livrée tout de suite, y compris via les liens déjà envoyés.

## Passer du mode test au mode réel
1. Configurer le prestataire (docs/PAIEMENT.md).
2. Dans Netlify : `PAYMENT_MODE=live` → Trigger deploy.
3. Faire un achat réel avec un code promo, vérifier l'email et le téléchargement.

## Sécurité
- Ne partagez jamais la clé `SUPABASE_SERVICE_ROLE_KEY` ni les clés des prestataires. Si une clé a fuité (capture d'écran, message…), régénérez-la chez le fournisseur et mettez à jour Netlify.
- Le PDF n'a pas d'adresse publique ; chaque téléchargement est vérifié puis servi par un lien valable 2 minutes.
