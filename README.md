<div align="center">

# Bot Chat IA · Telegram, API et React

**Assistant conversationnel propulsé par Llama 3.3, utilisable depuis Telegram, une API REST ou une interface web**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Telegram](https://img.shields.io/badge/Telegram_Bot-26A5E4?style=for-the-badge&logo=telegram&logoColor=white)
![OpenRouter](https://img.shields.io/badge/OpenRouter-Llama_3.3-6E56CF?style=for-the-badge)

</div>

## En bref

- **Trois points d'accès, un seul cerveau** : bot Telegram, API HTTP et application React partagent le même service IA
- **Authentification JWT** avec mots de passe hachés (bcrypt)
- **Historique des conversations** persisté dans MySQL, par utilisateur
- **Rendu Markdown** des réponses dans l'interface web
- **Architecture en couches** : routes → middleware → contrôleurs → services

Modèle utilisé : `meta-llama/llama-3.3-70b-instruct:free` via OpenRouter (gratuit, avec des limites de débit et une disponibilité variables).

---

## Table des matières

1. [Architecture du projet](#1-architecture-du-projet)
2. [Technologies utilisées](#2-technologies-utilisées)
3. [Installation](#3-installation)
4. [Configuration du fichier `.env`](#4-configuration-du-fichier-env)
5. [Base de données MySQL](#5-base-de-données-mysql)
6. [Démarrer le projet](#6-démarrer-le-projet)
7. [API Endpoints](#7-api-endpoints)
8. [Frontend React](#8-frontend-react)
9. [Rôle de chaque fichier](#9-rôle-de-chaque-fichier)
10. [Problèmes fréquents](#10-problèmes-fréquents)
11. [Sécurité](#11-sécurité)

---

## 1. Architecture du projet

### Flux complet (Frontend React → API → IA)

```text
Utilisateur (React)
    ↓
POST /api/auth/login → JWT
    ↓
POST /api/chat { message, conversationId }
    ↓
chat.controller.js → vérifie JWT → userId
    ↓
ai.service.js → OpenRouter → Llama 3.3
    ↓
Réponse sauvegardée dans MySQL → renvoyée au frontend
```

### Flux Telegram

```text
Utilisateur Telegram
    ↓
telegram.service.js
    ↓
ai.service.js
    ↓
OpenRouter → Llama 3.3
    ↓
Réponse envoyée à Telegram
```

### Flux API HTTP (sans frontend React)

```text
Client HTTP (Postman, etc.)
    ↓
POST /api/chat { message }
    ↓
chat.controller.js → auth middleware → ai.service.js
    ↓
OpenRouter → Llama 3.3
```

---

## 2. Technologies utilisées

### Backend

| Technologie | Version | Rôle |
|---|---|---|
| **Node.js** | — | Exécute le serveur JavaScript côté serveur |
| **Express** | ^5.2.1 | Crée l'API HTTP, gère les routes et le middleware |
| **mysql2** | ^3.x | Driver MySQL pour se connecter à la base de données |
| **bcryptjs** | ^2.4.x | Hash les mots de passe (algorithme bcrypt) |
| **jsonwebtoken** | ^9.x | Crée et vérifie les tokens JWT pour l'authentification |
| **cors** | ^2.x | Autorise les requêtes cross-origin depuis le frontend React |
| **dotenv** | ^17.4.2 | Charge les variables d'environnement depuis `.env` |
| **nodemon** | ^3.1.14 | Redémarre automatiquement le serveur en développement |
| **openai** | ^6.45.0 | Client technique compatible avec l'API OpenRouter (format OpenAI) |
| **grammy** | ^1.44.0 | Connecte le projet à l'API Telegram (long polling) |

> Le paquet `openai` est utilisé comme client technique car l'API OpenRouter est compatible avec le format OpenAI. Le modèle réellement appelé est Llama 3.3 sur OpenRouter.

### Frontend

| Technologie | Version | Rôle |
|---|---|---|
| **React** | ^19.2.7 | Bibliothèque UI pour construire l'interface utilisateur |
| **React DOM** | ^19.2.7 | Renderer React pour le navigateur |
| **React Router DOM** | ^7.18.1 | Gestion du routing côté client (pages, navigation) |
| **Axios** | ^1.18.1 | Client HTTP pour communiquer avec l'API backend |
| **Vite** | ^8.1.1 | Outil de build et serveur de développement rapide |
| **Tailwind CSS** | ^3.4.19 | Framework CSS utility-first pour le styling |
| **clsx** | — | Utilitaire pour composer des noms de classes conditionnellement |
| **tailwind-merge** | — | Fusionne intelligemment les classes Tailwind en conflit |
| **class-variance-authority** | — | Crée des variantes de composants UI réutilisables |
| **lucide-react** | — | Bibliothèque d'icônes React |
| **react-markdown** | ^9.x | Rendu du markdown dans les messages de l'assistant (listes, gras, code, etc.) |

---

## 3. Installation

### Prérequis

- Node.js et npm installés
- MySQL installé et accessible sur `localhost:3306`

### Backend

```bash
# À la racine du projet
npm install
```

### Frontend

```bash
# Dans le dossier client/
cd client
npm install
```

---

## 4. Configuration du fichier `.env`

Le fichier `.env` doit être placé à la racine, à côté de `server.js`.

```env
SERVER_PORT=3000

OPENROUTER_API_KEY=sk-or-v1-votre-vraie-cle
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free

APP_URL=http://localhost:3000
APP_NAME=Bot Chat IA

TELEGRAM_BOT_TOKEN=123456789:AA-votre-vrai-token

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=bot_chat_ia

JWT_SECRET=change_this_secret_in_production
CLIENT_URL=http://localhost:5173
```

| Variable | Rôle |
|---|---|
| `SERVER_PORT` | Port du serveur Express |
| `OPENROUTER_API_KEY` | Clé API OpenRouter pour accéder à Llama 3.3 |
| `OPENROUTER_MODEL` | Modèle IA utilisé |
| `TELEGRAM_BOT_TOKEN` | Token du bot Telegram (obtenu via BotFather) |
| `DB_HOST` | Hôte MySQL |
| `DB_PORT` | Port MySQL |
| `DB_USER` | Utilisateur MySQL |
| `DB_PASSWORD` | Mot de passe MySQL |
| `DB_NAME` | Nom de la base de données |
| `JWT_SECRET` | Secret pour signer les tokens JWT |
| `CLIENT_URL` | URL du frontend (pour CORS) |

### Créer la clé OpenRouter

1. Créer un compte sur [OpenRouter](https://openrouter.ai/).
2. Ouvrir la page des clés : [OpenRouter Keys](https://openrouter.ai/settings/keys).
3. Créer une nouvelle clé et la copier dans `.env`.

### Créer le bot Telegram

1. Ouvrir Telegram, rechercher [@BotFather](https://t.me/BotFather).
2. Envoyer `/newbot`, choisir un nom et un nom d'utilisateur se terminant par `bot`.
3. Copier le token fourni dans `.env`.

---

## 5. Base de données MySQL

La base de données `bot_chat_ia` et ses tables sont créées **automatiquement** au démarrage du serveur. Aucune action manuelle n'est nécessaire.

### Schéma

#### Table `users`

| Colonne | Type | Description |
|---|---|---|
| `id` | INT, PK, AUTO_INCREMENT | Identifiant unique |
| `username` | VARCHAR(50), UNIQUE | Nom d'utilisateur |
| `email` | VARCHAR(100), UNIQUE | Adresse email |
| `password` | VARCHAR(255) | Mot de passe hashé (bcrypt) |
| `created_at` | TIMESTAMP | Date de création |

#### Table `conversations`

| Colonne | Type | Description |
|---|---|---|
| `id` | INT, PK, AUTO_INCREMENT | Identifiant unique |
| `user_id` | INT, FK → users.id | Utilisateur propriétaire |
| `title` | VARCHAR(255) | Titre de la conversation |
| `created_at` | TIMESTAMP | Date de création |
| `updated_at` | TIMESTAMP | Dernière mise à jour |

#### Table `messages`

| Colonne | Type | Description |
|---|---|---|
| `id` | INT, PK, AUTO_INCREMENT | Identifiant unique |
| `conversation_id` | INT, FK → conversations.id | Conversation parente |
| `role` | ENUM('user', 'assistant') | Auteur du message |
| `content` | TEXT | Contenu du message |
| `created_at` | TIMESTAMP | Date de création |

### Relations

```text
users 1 ──── N conversations 1 ──── N messages
```

Un utilisateur peut avoir plusieurs conversations. Chaque conversation contient plusieurs messages.

---

## 6. Démarrer le projet

### Backend

```bash
# Développement (avec nodemon)
npm start

# Production
npm run start:prod
```

Le terminal affiche :

```text
Base de données initialisée avec succès.
MySQL connecté avec succès.
Server is running on http://localhost:3000
Telegram bot @nom_du_bot is running.
```

### Frontend

```bash
cd client
npm run dev
```

Le frontend est disponible sur `http://localhost:5173`. Les requêtes `/api/*` sont automatiquement proxifiées vers le backend sur le port 3000.

---

## 7. API Endpoints

### Authentification

| Méthode | URL | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Non | Créer un compte |
| `POST` | `/api/auth/login` | Non | Se connecter |
| `GET` | `/api/auth/me` | Oui | Profil de l'utilisateur connecté |

#### `POST /api/auth/register`

```json
// Request
{ "username": "russel", "email": "russel@test.com", "password": "123456" }

// Response (201)
{ "token": "eyJhbG...", "user": { "id": 1, "username": "russel", "email": "russel@test.com" } }
```

#### `POST /api/auth/login`

```json
// Request
{ "email": "russel@test.com", "password": "123456" }

// Response (200)
{ "token": "eyJhbG...", "user": { "id": 1, "username": "russel", "email": "russel@test.com" } }
```

#### `GET /api/auth/me`

Headers : `Authorization: Bearer <token>`

```json
// Response (200)
{ "user": { "id": 1, "username": "russel", "email": "russel@test.com", "created_at": "2025-01-01T00:00:00.000Z" } }
```

### Conversations

| Méthode | URL | Auth | Description |
|---|---|---|---|
| `GET` | `/api/conversations` | Oui | Liste des conversations |
| `POST` | `/api/conversations` | Oui | Créer une conversation |
| `DELETE` | `/api/conversations/:id` | Oui | Supprimer une conversation |
| `GET` | `/api/conversations/:id/messages` | Oui | Messages d'une conversation |

### Chat

| Méthode | URL | Auth | Description |
|---|---|---|---|
| `POST` | `/api/chat` | Oui | Envoyer un message et recevoir une réponse IA |

```json
// Request
{ "message": "Bonjour, qui es-tu ?", "conversationId": 1 }
// conversationId optionnel : si absent, une nouvelle conversation est créée

// Response (200)
{ "id": "gen-123", "message": "Bonjour ! Je suis un assistant...", "conversationId": 1 }
```

### Santé

| Méthode | URL | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Non | Vérifier que le serveur fonctionne |

---

## 8. Frontend React

### Structure

```text
client/src/
├── main.jsx                     Point d'entrée React
├── App.jsx                      Configuration des routes
├── index.css                    Variables CSS + Tailwind
├── lib/
│   └── utils.js                 Fonction cn() pour les classes
├── contexts/
│   └── AuthContext.jsx          State global d'authentification
├── services/
│   └── api.js                   Instance Axios avec interceptor JWT
├── components/
│   └── ProtectedRoute.jsx       Route protégée (redirige si non connecté)
└── pages/
    ├── LoginPage.jsx            Page de connexion
    ├── RegisterPage.jsx         Page d'inscription
    └── ChatPage.jsx             Page principale de chat
```

### Routes

| Route | Page | Accès |
|---|---|---|
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/` | ChatPage | Protégé (authentification requise) |
| `*` | Redirige vers `/` | — |

### Flow d'authentification

```text
Inscription → bcrypt hash → INSERT user → JWT → redirect vers /
Connexion   → SELECT user → bcrypt compare → JWT → redirect vers /
Requête API → Header Authorization: Bearer <token> → middleware JWT → req.user
Token invalide → suppression du localStorage → redirect vers /login
```

### AuthContext

Le contexte `AuthContext` fournit :

- `user` : objet utilisateur connecté (ou `null`)
- `loading` : état de chargement initial
- `login(email, password)` : fonction de connexion
- `register(username, email, password)` : fonction d'inscription
- `logout()` : fonction de déconnexion

### Service API (`api.js`)

- Instance Axios avec `baseURL` configurée sur `/api`
- Interceptor de requête : ajoute automatiquement le header `Authorization: Bearer <token>`
- Interceptor de réponse : redirige vers `/login` en cas de `401`

---

## 9. Rôle de chaque fichier

### Backend

| Fichier | Rôle |
|---|---|
| `server.js` | Point d'entrée. Charge `.env`, initialise la BD, démarre Express et Telegram |
| `src/app.js` | Configure Express : CORS, JSON, routes, gestion des erreurs |
| `src/config/db.js` | Pool de connexions MySQL (`mysql2/promise`) |
| `src/config/init-db.js` | Crée la base de données et les 3 tables si absentes |
| `src/middleware/auth.js` | Middleware JWT : vérifie le token, injecte `req.user` |
| `src/routes/auth.routes.js` | Routes d'authentification : register, login, me |
| `src/controllers/auth.controller.js` | Logique d'inscription, connexion, profil |
| `src/routes/chat.routes.js` | Route du chat : POST /api/chat (protégée) |
| `src/controllers/chat.controller.js` | Gère les messages : crée conversation, appelle IA, sauvegarde en MySQL |
| `src/routes/conversation.routes.js` | Routes des conversations : CRUD + messages |
| `src/controllers/conversation.controller.js` | Logique de listing, création, suppression de conversations et messages |
| `src/services/ai.service.js` | Moteur IA commun : OpenRouter client, appelle Llama 3.3 |
| `src/services/telegram.service.js` | Connecte le serveur à Telegram via grammY |

### Frontend

| Fichier | Rôle |
|---|---|
| `client/src/main.jsx` | Point d'entrée React, rend `<App />` |
| `client/src/App.jsx` | Configure React Router avec les 3 routes |
| `client/src/index.css` | Variables CSS pour les couleurs Tailwind |
| `client/src/lib/utils.js` | Utilitaire `cn()` pour composer des classes Tailwind |
| `client/src/contexts/AuthContext.jsx` | State global d'auth : user, login, register, logout |
| `client/src/services/api.js` | Instance Axios avec interceptor JWT automatique |
| `client/src/components/ProtectedRoute.jsx` | Protège les routes privées, redirige vers `/login` |
| `client/src/pages/Login.jsx` | Formulaire de connexion |
| `client/src/pages/Register.jsx` | Formulaire d'inscription |
| `client/src/pages/Chat.jsx` | Interface de chat avec sidebar, messages, input |
| `client/vite.config.js` | Configuration Vite avec proxy `/api` → backend |

---

## 10. Problèmes fréquents

### `OPENROUTER_API_KEY est absente`

La clé OpenRouter n'existe pas dans `.env`, ou le serveur n'a pas été redémarré après son ajout.

### `Telegram désactivé`

La variable `TELEGRAM_BOT_TOKEN` manque dans `.env`. Ajouter le token puis redémarrer le serveur.

### Erreur de connexion MySQL

Vérifier que :
1. MySQL est démarré sur `localhost:3306`
2. Les identifiants `DB_USER` et `DB_PASSWORD` dans `.env` sont corrects
3. L'utilisateur MySQL a les droits de création de base de données

### Le bot ne répond pas

Vérifier que :
1. `npm start` est toujours actif
2. le token Telegram est correct
3. la clé OpenRouter est correcte
4. la connexion Internet fonctionne
5. le modèle gratuit n'a pas temporairement atteint ses limites

### `401 Unauthorized`

Le token JWT est invalide ou expiré. Se reconnecter pour obtenir un nouveau token.

### `429 Too Many Requests`

La limite du service gratuit OpenRouter a été atteinte. Attendre avant de recommencer.

### Le frontend ne charge pas

Vérifier que :
1. `npm run dev` est actif dans le dossier `client/`
2. Le port 5173 est accessible
3. Le proxy Vite est correctement configuré vers `localhost:3000`

---

## 11. Sécurité

- Ne jamais envoyer le contenu du fichier `.env`.
- Ne jamais placer une clé API dans le frontend.
- Ne jamais publier les tokens dans GitHub.
- Révoquer immédiatement une clé si elle a été exposée.
- Utiliser `.env.example` uniquement comme modèle sans vraies valeurs.
- Changer `JWT_SECRET` en production (utiliser une chaîne aléatoire longue et complexe).
- Les mots de passe sont stockés hashés avec bcrypt (jamais en clair).
- Le token JWT expire après 7 jours.
