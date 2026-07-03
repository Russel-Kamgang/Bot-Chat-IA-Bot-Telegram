# Bot Chat IA et Bot Telegram

Ce projet est un assistant conversationnel construit avec Node.js.

Pour le moment, il peut être utilisé de deux façons :

1. depuis Telegram ;
2. depuis une API HTTP qui sera plus tard utilisée par l'application frontend.

Les deux interfaces utilisent le même modèle IA :

```text
meta-llama/llama-3.3-70b-instruct:free
```

Ce modèle est proposé gratuitement par OpenRouter, avec des limites de requêtes et une disponibilité qui peuvent varier.

## 1. Comment fonctionne le projet ?

Voici le trajet d'un message envoyé depuis Telegram :

```text
Utilisateur Telegram
        ↓
telegram.service.js
        ↓
ai.service.js
        ↓
OpenRouter
        ↓
Modèle Llama 3.3
        ↓
Réponse envoyée à Telegram
```

Pour le futur frontend, le trajet sera :

```text
Application frontend
        ↓
POST /api/chat
        ↓
chat.routes.js
        ↓
chat.controller.js
        ↓
ai.service.js
        ↓
OpenRouter et Llama 3.3
```

OpenRouter est le service qui permet à notre serveur de communiquer avec le modèle Llama. La clé OpenRouter doit rester uniquement dans le backend. Elle ne devra jamais être placée dans le frontend.

## 2. Technologies utilisées

- Node.js : exécute le serveur JavaScript ;
- Express : crée l'API HTTP ;
- OpenRouter : donne accès au modèle IA ;
- Llama 3.3 70B : génère les réponses ;
- grammY : connecte le projet à Telegram ;
- dotenv : charge les secrets présents dans `.env` ;
- nodemon : redémarre automatiquement le serveur pendant le développement.

Le paquet nommé `openai` est utilisé comme client technique, car l'API OpenRouter est compatible avec le format OpenAI. Cela ne signifie pas que le projet utilise un modèle OpenAI : le modèle réellement appelé est bien Llama 3.3 sur OpenRouter.

## 3. Installation du projet

Il faut avoir Node.js et npm installés.

Dans un terminal ouvert à la racine du projet, exécuter :

```bash
npm install
```

Cette commande installe les dépendances inscrites dans `package.json`.

## 4. Créer la clé OpenRouter

1. Créer un compte sur [OpenRouter](https://openrouter.ai/).
2. Ouvrir la page des clés : [OpenRouter Keys](https://openrouter.ai/settings/keys).
3. Créer une nouvelle clé.
4. Copier cette clé dans le fichier `.env`.

Exemple :

```env
OPENROUTER_API_KEY=sk-or-v1-votre-vraie-cle
```

Ne jamais publier cette clé sur GitHub et ne jamais l'envoyer à une autre personne.

## 5. Créer le bot Telegram

1. Ouvrir Telegram.
2. Rechercher le compte officiel [@BotFather](https://t.me/BotFather).
3. Envoyer la commande `/newbot`.
4. Choisir le nom du bot.
5. Choisir un nom d'utilisateur qui se termine par `bot`.
6. BotFather fournit ensuite un token.
7. Copier ce token dans `.env`.

Exemple :

```env
TELEGRAM_BOT_TOKEN=123456789:AA-votre-vrai-token
```

Ce token est également secret.

## 6. Configurer le fichier `.env`

Le fichier `.env` doit être placé à la racine, à côté de `server.js`.

Sa structure complète est :

```env
SERVER_PORT=3000

OPENROUTER_API_KEY=sk-or-v1-votre-vraie-cle
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free

APP_URL=http://localhost:3000
APP_NAME=Bot Chat IA

TELEGRAM_BOT_TOKEN=123456789:AA-votre-vrai-token
```

Le fichier `.env.example` montre aussi les variables attendues, mais il ne doit contenir aucune vraie clé.

## 7. Démarrer le projet

Pour travailler en développement :

```bash
npm start
```

`nodemon` démarre le serveur et le redémarre automatiquement après une modification du code.

Pour démarrer sans nodemon :

```bash
npm run start:prod
```

Si tout fonctionne, le terminal affiche approximativement :

```text
Server is running on http://localhost:3000
Telegram bot @nom_du_bot is running.
```

Il faut laisser ce terminal ouvert. Si le serveur est arrêté, le bot Telegram ne peut plus répondre.

## 8. Tester le bot Telegram

1. Ouvrir le bot créé dans Telegram.
2. Appuyer sur « Démarrer » ou envoyer `/start`.
3. Envoyer un message normal, par exemple :

```text
Explique-moi simplement ce qu'est Node.js.
```

Commandes disponibles :

- `/start` : affiche le message de bienvenue ;
- `/reset` : efface la mémoire temporaire de la conversation.

Le bot affiche l'action « écrit… » pendant qu'il attend la réponse de l'IA.

## 9. Tester l'API HTTP

### Vérifier que le serveur fonctionne

Ouvrir dans un navigateur :

```text
http://localhost:3000/api/health
```

Réponse attendue :

```json
{
  "status": "ok"
}
```

### Envoyer un message avec Postman ou Insomnia

Utiliser :

```text
Méthode : POST
URL : http://localhost:3000/api/chat
Content-Type : application/json
```

Corps JSON :

```json
{
  "message": "Bonjour, qui es-tu ?"
}
```

Exemple de réponse :

```json
{
  "id": "generation-123",
  "message": "Bonjour ! Je suis un assistant conversationnel..."
}
```

### Envoyer un historique à l'API

L'API ne mémorise pas encore automatiquement les conversations du frontend. Le frontend devra renvoyer les anciens messages dans `history` :

```json
{
  "message": "Comment est-ce que je m'appelle ?",
  "history": [
    {
      "role": "user",
      "content": "Je m'appelle Russel."
    },
    {
      "role": "assistant",
      "content": "Enchanté Russel !"
    }
  ]
}
```

Les deux rôles acceptés sont :

- `user` pour un message envoyé par l'utilisateur ;
- `assistant` pour une ancienne réponse de l'IA.

## 10. Rôle de chaque fichier

### `server.js`

C'est le point de départ du projet. Il charge `.env`, démarre Express, démarre Telegram et arrête proprement les deux services lorsque le programme est fermé.

### `src/app.js`

Ce fichier configure Express. Il active la lecture du JSON et déclare les routes :

- `GET /api/health` ;
- `POST /api/chat`.

Il transforme également les erreurs en réponses JSON.

### `src/routes/chat.routes.js`

Ce fichier relie l'adresse `POST /api/chat` à la fonction qui doit traiter la requête.

### `src/controllers/chat.controller.js`

Le contrôleur reçoit `message` et `history`. Il vérifie que les données sont valides, appelle le service IA et renvoie le résultat au client.

### `src/services/ai.service.js`

C'est le moteur commun du projet. Il :

1. lit la clé OpenRouter ;
2. prépare les messages ;
3. conserve au maximum les 20 derniers éléments de l'historique reçu ;
4. appelle le modèle Llama ;
5. retourne le texte généré.

Telegram et la future application web utilisent tous les deux ce même service.

### `src/services/telegram.service.js`

Ce fichier connecte le serveur à Telegram. Il reçoit les messages, appelle `ai.service.js`, conserve temporairement l'historique et renvoie les réponses.

#### Fonction `startTelegramBot()` expliquée

Cette fonction démarre le bot et définit tout ce qu'il doit faire sur Telegram.

Elle est appelée depuis `server.js` après le démarrage du serveur Express :

```js
startTelegramBot();
```

Son fonctionnement se déroule dans cet ordre :

1. Elle récupère le token Telegram dans `.env` :

   ```js
   const token = process.env.TELEGRAM_BOT_TOKEN;
   ```

   Ce token permet à Telegram d'identifier le bot.

2. Elle vérifie que le token existe :

   ```js
   if (!token) {
     console.warn('Telegram désactivé...');
     return;
   }
   ```

   Sans token, la fonction s'arrête avec `return`. Le serveur Express continue néanmoins de fonctionner.

3. Elle crée le bot avec grammY :

   ```js
   bot = new Bot(token);
   ```

4. Elle configure la commande `/start` :

   ```js
   bot.command('start', async (context) => {
     await context.reply('Bonjour ! ...');
   });
   ```

   `context` contient les informations du message, de l'utilisateur et de la conversation Telegram. `context.reply()` répond dans le même chat.

5. Elle configure la commande `/reset` :

   ```js
   histories.delete(getConversationId(context));
   ```

   Cette ligne supprime de la mémoire l'historique de cet utilisateur.

6. Elle écoute les messages texte :

   ```js
   bot.on('message:text', async (context) => {
     // traitement du message
   });
   ```

   Lorsqu'un utilisateur écrit, le bot récupère son historique et son nouveau message :

   ```js
   const history = histories.get(conversationId) || [];
   const message = context.message.text;
   ```

7. Elle affiche l'indicateur « écrit… » dans Telegram :

   ```js
   await context.replyWithChatAction('typing');
   ```

8. Elle transmet le message et l'historique au service IA :

   ```js
   const result = await generateAssistantResponse({ message, history });
   ```

   `startTelegramBot()` ne contacte donc pas directement OpenRouter. C'est `ai.service.js` qui s'en charge.

9. Elle ajoute le nouveau message et la réponse dans l'historique :

   ```js
   const updatedHistory = [
     ...history,
     { role: 'user', content: message },
     { role: 'assistant', content: result.message },
   ].slice(-20);
   ```

   `.slice(-20)` conserve uniquement les 20 derniers messages afin de ne pas envoyer un historique infiniment long à l'IA.

10. Elle enregistre cet historique et répond sur Telegram :

    ```js
    histories.set(conversationId, updatedHistory);
    await replyInChunks(context, result.message);
    ```

    `replyInChunks()` découpe les réponses trop longues, car Telegram impose une taille maximale à chaque message.

11. Elle configure la gestion des erreurs :

    ```js
    bot.catch(async (error) => {
      // journaliser l'erreur et prévenir l'utilisateur
    });
    ```

12. Enfin, elle démarre l'écoute de Telegram :

    ```js
    bot.start();
    ```

    Le bot utilise ici le *long polling* : il reste connecté et demande régulièrement à Telegram s'il existe de nouveaux messages.

Résumé :

```text
startTelegramBot()
  → vérifie le token
  → crée le bot
  → enregistre /start et /reset
  → écoute les messages
  → appelle le service IA
  → mémorise et envoie la réponse
  → gère les erreurs
  → démarre l'écoute Telegram
```

### `package.json`

Il décrit le projet, ses dépendances et les commandes `npm start` et `npm run start:prod`.

### `.env`

Il contient les clés secrètes et la configuration locale. Il est ignoré par Git grâce à `.gitignore`.

## 11. Limite actuelle importante

L'historique Telegram est enregistré dans la mémoire vive du serveur avec une `Map` JavaScript. Il disparaît donc à chaque redémarrage.

La prochaine grande étape sera d'ajouter une base de données afin d'enregistrer durablement :

- les utilisateurs ;
- les conversations ;
- les messages ;
- les informations Telegram ;
- plus tard, les comptes de l'application frontend.

## 12. Problèmes fréquents

### `OPENROUTER_API_KEY est absente`

La clé OpenRouter n'existe pas dans `.env`, ou le serveur n'a pas été redémarré après son ajout.

### `Telegram désactivé`

La variable `TELEGRAM_BOT_TOKEN` manque dans `.env`. Ajouter le token puis redémarrer le serveur.

### Le bot ne répond pas

Vérifier que :

1. `npm start` est toujours actif ;
2. le token Telegram est correct ;
3. la clé OpenRouter est correcte ;
4. la connexion Internet fonctionne ;
5. le modèle gratuit n'a pas temporairement atteint ses limites.

### `401 Unauthorized`

Une clé ou un token est incorrect, révoqué ou mal copié.

### `429 Too Many Requests`

La limite du service gratuit a été atteinte. Attendre avant de recommencer.

### Le bot oublie la conversation

C'est actuellement normal après un redémarrage. La base de données corrigera cette limitation.

## 13. Sécurité

- Ne jamais envoyer le contenu du fichier `.env`.
- Ne jamais placer une clé API dans le frontend.
- Ne jamais publier les tokens dans GitHub.
- Révoquer immédiatement une clé si elle a été exposée.
- Utiliser `.env.example` uniquement comme modèle sans vraies valeurs.
