# DOM AUTOMATION 🚀
> Agence d'Automatisation et d'Intelligence Artificielle basée à Lomé, Togo.

Ce projet est l'application web complète et officielle de **DOM AUTOMATION**. Il s'agit d'une plateforme moderne, hautement interactive, optimisée pour le SEO et le responsive design, intégrant un chatbot intelligent piloté par l'IA Gemini et un système d'envoi d'audits automatisés par e-mail (SMTP Gmail).

---

## 🎨 Fonctionnalités Clés

*   **🤖 Assistant Virtuel IA (DomBot)** : Un chatbot conversationnel intelligent propulsé par l'API officielle de Google Gemini (`gemini-3.5-flash`) via le SDK `@google/genai`. Il répond 24h/24 aux questions sur nos services, nos tarifs, et guide les clients vers l'audit opérationnel ou la prise de rendez-vous.
*   **📊 Estimateur de ROI Interactif** : Un outil dynamique permettant aux entreprises de simuler en temps réel le nombre d'heures économisées et les gains financiers annuels grâce à l'automatisation de leurs processus.
*   **📋 Formulaire d'Audit Automatisé** : Un formulaire d'audit complet permettant aux prospects de soumettre leurs besoins. Les détails de l'audit sont immédiatement envoyés à l'administrateur par e-mail avec un design transactionnel élégant via **Nodemailer (SMTP Gmail)**.
*   **⚡ Design & Expérience Utilisateur Premium** : 
    *   Thème sombre immersif (*Cosmic Slate*) avec des animations fluides gérées par `motion/react`.
    *   Typographie soignée utilisant **Inter** (sans-serif) et **JetBrains Mono** pour les indicateurs techniques.
    *   Adaptabilité responsive absolue, du smartphone aux écrans ultra-larges.
*   **🛠️ Architecture Full-Stack Robuste** : Un backend Node.js avec **Express** couplé à un frontend **React (Vite)**, assurant la sécurité totale des clés API et identifiants SMTP qui restent strictement côté serveur.

---

## ⚙️ Variables d'Environnement

Le projet utilise un fichier `.env` pour stocker les informations sensibles en toute sécurité. Créez un fichier `.env` à la racine de votre projet sur la base de l'exemple suivant :

```env
# Clé API Google Gemini pour faire fonctionner DomBot (Côté Serveur)
GEMINI_API_KEY=votre_cle_api_gemini

# Identifiants SMTP pour l'envoi automatique d'e-mails d'audits (Nodemailer)
GMAIL_USER=votre_adresse_gmail@gmail.com
GMAIL_APP_PASSWORD=votre_mot_de_passe_d_application_sans_espaces

# Adresse de destination qui recevra les audits de prospects
ADMIN_EMAIL=domautomation7@gmail.com
```

> 💡 **Conseil crucial pour le mot de passe d'application Gmail** :
> N'utilisez pas votre mot de passe Gmail habituel. Vous devez générer un **Mot de passe d'application** dans les paramètres de sécurité de votre compte Google (avec la validation en deux étapes activée). **N'ajoutez pas de guillemets/quotes (`"` ou `'`)** autour des valeurs dans votre fichier `.env`.

---

## 🚀 Installation et Lancement Local

### Préréquis
*   **Node.js** (version 18 ou supérieure recommandée)
*   **npm** ou **bun**

### 1. Installation des dépendances
```bash
npm install
```

### 2. Lancement en mode développement
Cette commande lance simultanément le serveur Express et l'intégration à chaud Vite sur le port `3000` :
```bash
npm run dev
```
Accédez ensuite à l'application via `http://localhost:3000`.

### 3. Build pour la production
Compile le frontend React de façon statique dans `/dist` et bundle le serveur Express en un fichier optimisé `dist/server.cjs` via `esbuild` :
```bash
npm run build
```

### 4. Démarrer en production
```bash
npm run start
```

---

## ☁️ Guide de Déploiement en Production sur Vercel

Comme ce projet est **Full-Stack** (il possède un frontend React **ET** un backend Express sur `server.ts` pour gérer l'API Gemini et Nodemailer), voici comment le configurer et déployer correctement :

### 1. Où ajouter la clé API Gemini sur Vercel ?

Pour que votre chatbot fonctionne en production sur Vercel, vous devez ajouter vos variables d'environnement dans le tableau de bord de Vercel :

1.  Connectez-vous à votre compte **Vercel** et accédez au tableau de bord de votre projet (**DOM-AUTOMATION**).
2.  Allez dans l'onglet **Settings** (Paramètres) en haut de la page.
3.  Dans le menu de gauche, cliquez sur **Environment Variables**.
4.  Ajoutez vos clés une par une en renseignant les champs **Key** (Nom) et **Value** (Valeur) :
    *   **Key** : `GEMINI_API_KEY`  
        **Value** : *(Votre clé API Gemini secrète générée sur Google AI Studio)*
    *   **Key** : `GMAIL_USER`  
        **Value** : *(Votre adresse e-mail Gmail d'expédition, ex: domautomation7@gmail.com)*
    *   **Key** : `GMAIL_APP_PASSWORD`  
        **Value** : *(Le code à 16 caractères généré par Google sans espaces ni guillemets)*
    *   **Key** : `ADMIN_EMAIL`  
        **Value** : *(L'adresse e-mail qui doit recevoir les demandes d'audit)*
5.  Cliquez sur le bouton **Save** (Enregistrer).
6.  **Important** : Après avoir ajouté ou modifié des variables d'environnement, vous devez **déployer à nouveau (Redeploy)** votre projet sur Vercel pour que les changements soient actifs.

---

### ⚠️ Note Importante concernant Vercel et Express

Vercel est optimisé par défaut pour les sites statiques (SPAs) et les architectures Serverless. Pour faire fonctionner un serveur Express classique sur Vercel, vous devez ajouter un fichier de configuration `vercel.json` à la racine de votre projet.

#### Solution 1 : Déployer sur Vercel en mode Serverless
Créez un fichier `vercel.json` à la racine du projet avec le contenu suivant pour rediriger les requêtes API vers votre serveur Express :

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.ts",
      "use": "@vercel/node"
    },
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.ts"
    },
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ]
}
```

#### Solution 2 : Héberger sur un service Node.js dédié (Recommandé)
Pour les applications full-stack avec un serveur Express actif en continu, nous recommandons d'utiliser un hébergeur cloud spécialisé dans le conteneur ou les serveurs Node.js comme **Render.com**, **Railway.app** ou **Clever Cloud**.
Sur ces plateformes :
1.  Connectez votre dépôt GitHub.
2.  Définissez la commande de build sur : `npm run build`
3.  Définissez la commande de démarrage (Start Command) sur : `npm run start`
4.  Renseignez vos variables d'environnement (`GEMINI_API_KEY`, etc.) dans les paramètres de l'hébergeur, et l'application fonctionnera instantanément à 100% avec son backend d'API et SMTP !

---

## 👥 Équipe DOM AUTOMATION
Pour toute question ou assistance technique supplémentaire, contactez-nous :
*   **📧 Email** : domautomation7@gmail.com
*   **📞 WhatsApp** : +228 91 69 69 23
*   **🌐 Site Web** : Lomé, Togo
