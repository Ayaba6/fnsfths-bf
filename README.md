# FNSFTHS-BF — Site vitrine et plateforme de gestion

Site public de la Fédération Nationale Sans Frontière des Tradipraticiens et Herboristes de Santé
du Burkina Faso, et application de gestion pour le bureau national, les réseaux régionaux
et les associations locales.

## Ce que contient le projet

**Site public**
- Accueil, à propos, contact (messages enregistrés en base, protection anti-robots)
- Annuaire officiel : uniquement les membres **certifiés**, sans données sensibles
- Vérification d'une carte de membre (numéro ou scan du QR code)
- Boutique de produits labellisés (commande sans paiement en ligne, prix recalculés côté serveur)

**Application** (`/login`)
| Rôle | Peut |
|---|---|
| `admin_federation` | tout : certifier, suspendre, créer réseaux et associations, cartes, attestations, lettres, tarifs, valider les produits, gérer commandes et messages |
| `reseau` | voir les dossiers de sa région, créer ses associations, rejeter un dossier, encaisser, proposer des produits |
| `association` | créer et transmettre ses dossiers, encaisser les cotisations, proposer des produits |

Le circuit d'un dossier : `en_attente` → (association) `transmis_federation` → (fédération) `certifie` / `rejete` / `suspendu`.

## Mise en production — à faire une fois, dans cet ordre

1. **Appliquer la migration** : Supabase → SQL Editor → coller et exécuter
   `supabase/migrations/20261218120000_securite_cotisations_boutique.sql`.
   Elle active la sécurité par ligne (RLS) sur toutes les tables, crée l'annuaire public,
   la vérification de carte, les tables cotisations / boutique / messages, et rend privés
   les dossiers de pièces d'identité.
2. **Vérifier qu'un compte administrateur existe** dans `user_roles` :
   ```sql
   select u.email, r.role from auth.users u left join public.user_roles r on r.user_id = u.id;
   -- si besoin :
   insert into public.user_roles (user_id, role) values ('<uuid du compte>', 'admin_federation');
   ```
3. **Déployer la fonction serveur** et supprimer l'ancienne, qui était ouverte à tous :
   ```
   npx supabase functions deploy gestion-comptes
   npx supabase functions delete create-reseau-user
   ```
4. **Fermer les inscriptions publiques** : Authentication → Sign In / Providers →
   désactiver « Allow new users to sign up ». Les comptes sont créés uniquement par la fédération.
5. **Renseigner l'URL du site** : Authentication → URL Configuration → *Site URL* et
   *Redirect URLs* (pour le lien « mot de passe oublié » qui ouvre `/parametres`).
6. Facultatif : définir le secret `ALLOWED_ORIGIN` de la fonction (domaine du site) pour restreindre le CORS.

## Développement

```
npm install
cp .env.example .env   # puis renseigner l'URL et la clé anon du projet Supabase
npm run dev
npm run build
npm run lint
```

La politique de sécurité du contenu (CSP) est ajoutée automatiquement au build de production
(`vite.config.js`). Si l'hébergeur permet des en-têtes HTTP, ajouter aussi
`X-Frame-Options: DENY` et `Strict-Transport-Security`.

## À personnaliser

- Coordonnées de la fédération : `src/lib/constants.js` (`FEDERATION`)
- Tarifs des cotisations et services : dans l'application, *Cotisations & services → Tarifs*
  (les montants par défaut de la migration sont indicatifs)
