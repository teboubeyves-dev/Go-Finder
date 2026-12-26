# Go Finder

Plateforme web qui référence les meilleurs lieux (restaurants, hôtels, détente, loisirs) et les événements à venir à **N'Djamena**. Les utilisateurs inscrits peuvent proposer un événement ; il n'est publié qu'après validation par un administrateur.

Projet du cours « Outils de développement web » (L2-S4-DAWM, ENASTIC, 2025-2026).

## Fonctionnalités

- Catalogue de lieux par catégorie, avec recherche par mot-clé, filtre par quartier et pagination.
- Liste et détail des événements approuvés et à venir.
- Inscription, connexion et déconnexion (JWT), routes protégées selon le rôle.
- Soumission d'événement avec modération : EN_ATTENTE, APPROUVE ou REFUSE (avec motif).
- Avis et notes sur les lieux, note moyenne recalculée automatiquement.
- Newsletter (email seul) et formulaire de contact.
- Tableau de bord administrateur : modération, gestion des lieux, messages, compteurs.

## Stack technique

| Couche | Technologie |
|---|---|
| Front-end | React 18, Vite, React Router, axios |
| Back-end | Node.js 20, Express 4 |
| ORM | Prisma 6 |
| Base de données | PostgreSQL 16 |
| Authentification | JWT, bcryptjs |
| Validation | Zod (API), validateurs maison (formulaires React) |
| Images | Cloudinary (envoi direct depuis le navigateur, signé par l'API) |
| Conteneurs | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Monitoring | Sentry (front et API), Morgan (journal des requêtes) |
| Déploiement | Vercel ou Netlify (front), Railway ou Render (API et base) |

## Architecture

```
Navigateur (React) --axios--> API Express --Prisma--> PostgreSQL
```

Dans l'API, une requête traverse : route, middlewares (authentification, validation), contrôleur, service, Prisma.

## Prérequis

- Node.js 20 ou plus récent
- Git
- Docker Desktop (ou Docker Engine et le plugin Compose)

## Installation et lancement

### Mode développement (recommandé)

La base tourne dans Docker, l'API et le site tournent avec npm.

1. Cloner le dépôt puis, à la racine, créer le fichier de configuration :

   ```
   cp .env.example .env
   ```

2. Dans `.env`, choisir un mot de passe PostgreSQL. Dans `server/.env` (copie de `server/.env.example`), mettre **le même mot de passe** dans `DATABASE_URL`, et définir `JWT_SECRET`, `ADMIN_EMAIL` et `ADMIN_PASSWORD`.
3. Démarrer la base :

   ```
   docker compose up -d db
   ```

4. Préparer et lancer l'API (dossier `server`) :

   ```
   npm install
   npm run prisma:migrate -- --name init
   npm run prisma:seed
   npm run dev
   ```

5. Lancer le site (dossier `client`, dans un autre terminal) :

   ```
   cp .env.example .env
   npm install
   npm run dev
   ```

6. Ouvrir `http://localhost:5173`. L'API répond sur `http://localhost:4000/api/v1`.

### Mode Docker complet

À la racine, après avoir créé le fichier `.env` :

```
docker compose up --build
docker compose exec backend node prisma/seed.js
```

Le site est disponible sur `http://localhost:5173`, l'API sur `http://localhost:4000/api/v1`. Les migrations sont appliquées automatiquement au démarrage de l'API.

## Variables d'environnement

Les fichiers `.env` ne sont **jamais** versionnés. Seuls les modèles `.env.example` le sont.

### Racine (`.env`, utilisé par Docker Compose)

| Variable | Rôle |
|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Identifiants et nom de la base |
| `JWT_SECRET` | Secret de signature des jetons |
| `CLIENT_URL` | Adresse du site autorisée par CORS |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Compte administrateur créé par le seed |
| `SENTRY_DSN` | Clé Sentry de l'API (facultatif) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Identifiants Cloudinary (facultatifs : sans eux, l'envoi d'images est désactivé) |

### API (`server/.env`)

| Variable | Rôle |
|---|---|
| `PORT` | Port d'écoute (4000 par défaut) |
| `NODE_ENV` | `development` ou `production` |
| `DATABASE_URL` | Adresse de connexion PostgreSQL |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Secret et durée de validité des jetons |
| `CLIENT_URL` | Adresse(s) du site autorisée(s) par CORS, séparées par des virgules |
| `SENTRY_DSN` | Clé Sentry (vide = désactivé) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Compte créé par le seed |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Identifiants Cloudinary |
| `CLOUDINARY_FOLDER` | Dossier de rangement des images (`go-finder` par défaut) |

### Site (`client/.env`)

| Variable | Rôle |
|---|---|
| `VITE_API_URL` | Adresse de l'API, finissant par `/api/v1` |
| `VITE_SENTRY_DSN` | Clé Sentry du site (vide = désactivé) |

Les variables `VITE_` sont intégrées au site au moment de la compilation : il faut reconstruire le site pour les modifier.

## Données de test

Le seed (`npm run prisma:seed`) crée les catégories, le compte administrateur défini par `ADMIN_EMAIL` et `ADMIN_PASSWORD`, ainsi qu'un lieu et un événement d'exemple à remplacer.

## Scripts utiles

| Dossier | Commande | Effet |
|---|---|---|
| `server` | `npm run dev` | API avec redémarrage automatique |
| `server` | `npm test` | Tests de l'API |
| `server` | `npm run lint` | Contrôle du code |
| `server` | `npm run prisma:migrate -- --name nom` | Crée et applique une migration |
| `server` | `npm run prisma:studio` | Interface de consultation de la base |
| `client` | `npm run dev` | Site en développement |
| `client` | `npm run build` | Compilation pour la production |
| `client` | `npm test` | Tests du site |

## API (résumé)

Préfixe : `/api/v1`. Format JSON.

| Méthode | Route | Accès |
|---|---|---|
| POST | `/auth/inscription`, `/auth/connexion` | Public |
| GET | `/auth/moi` | Connecté |
| GET | `/lieux`, `/lieux/:id`, `/categories` | Public |
| POST, PUT, DELETE | `/lieux`, `/categories` | Admin |
| POST | `/lieux/:id/avis` | Connecté |
| GET | `/evenements`, `/evenements/:id` | Public |
| POST | `/evenements` | Connecté |
| GET | `/evenements/mes-soumissions` | Connecté |
| POST | `/newsletter`, `/newsletter/desabonnement`, `/contact` | Public |
| POST | `/uploads/signature` | Connecté |
| GET, PATCH | `/admin/...` (stats, événements, lieux, messages, abonnés) | Admin |

## Structure du dépôt

```
go-finder/
├── client/            Site React (components, pages, services, context, hooks, router)
├── server/            API Express (routes, controllers, services, middlewares, prisma)
├── docker-compose.yml Base, API et site
└── .github/workflows/ Intégration continue
```

## Tests et CI/CD

À chaque push sur `main` et à chaque Pull Request, GitHub Actions exécute : installation, lint, tests et build pour l'API et le site, ainsi que la construction des images Docker. Après un push sur `main`, une tâche de déploiement peut appeler les adresses de déclenchement de l'hébergeur si elles sont enregistrées dans les secrets GitHub `API_DEPLOY_HOOK` et `CLIENT_DEPLOY_HOOK`.

## Images (Cloudinary)

Les affiches et photos sont stockées sur Cloudinary, car le disque des hébergeurs gratuits est effacé à chaque redéploiement.

1. Créer un compte gratuit sur cloudinary.com.
2. Copier le nom du cloud, la clé API et le secret API (tableau de bord, section des identifiants) dans les variables `CLOUDINARY_*` de l'API.
3. Redémarrer l'API.

Fonctionnement : le site demande à l'API (`POST /uploads/signature`, utilisateur connecté) une signature, puis envoie l'image directement à Cloudinary. Le secret reste sur le serveur. Formats acceptés : JPG, PNG, WebP, 5 Mo maximum. Les images affichées sont allégées automatiquement.

## Monitoring (Sentry)

1. Créer deux projets sur sentry.io : un de type React, un de type Node.js (Express).
2. Copier la clé DSN de chaque projet.
3. Renseigner `SENTRY_DSN` côté API et `VITE_SENTRY_DSN` côté site (dans les `.env` en local, dans les variables de l'hébergeur en production).
4. Redémarrer l'API et reconstruire le site.

Sans clé, Sentry reste désactivé et l'application fonctionne normalement.

## Déploiement

1. **Base de données** : créer un service PostgreSQL sur Railway ou Render et noter son adresse de connexion.
2. **API** : créer un service depuis le dépôt GitHub, avec `server` comme dossier racine et le `Dockerfile` du dossier. Le conteneur applique les migrations puis démarre l'API. Variables : `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL`, `SENTRY_DSN`.
3. **Compte administrateur** : exécuter une fois `node prisma/seed.js` avec `ADMIN_EMAIL` et `ADMIN_PASSWORD` définis, soit depuis la console de l'hébergeur, soit depuis un poste local avec la `DATABASE_URL` de production.
4. **Site** : créer un projet sur Vercel ou Netlify depuis le dépôt, avec `client` comme dossier racine, la commande `npm run build` et le dossier de sortie `dist`. Variables : `VITE_API_URL` (adresse HTTPS de l'API suivie de `/api/v1`) et `VITE_SENTRY_DSN`. Les fichiers `client/vercel.json` et `client/public/_redirects` assurent le bon fonctionnement des adresses de React Router.
5. **CORS** : mettre l'adresse du site (sans `/` final) dans `CLIENT_URL` de l'API, puis redéployer l'API.
6. Tester le parcours complet en HTTPS.

Les offres gratuites des hébergeurs peuvent mettre l'API en veille : la première requête est alors lente.

## Sécurité

- Mots de passe hachés (bcrypt), jetons JWT à durée limitée.
- Rôles vérifiés côté serveur sur chaque route sensible.
- Validation de toutes les entrées, requêtes SQL paramétrées par Prisma.
- Helmet, CORS restreint, limitation du nombre de requêtes sur l'authentification et les formulaires publics.
- Secrets uniquement dans les variables d'environnement.

## Liens publics

- Site : à compléter après déploiement
- API : à compléter après déploiement

## Auteurs

Yves et son associé (à compléter).
