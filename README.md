# DOM AUTOMATION

Site de l'agence : une page Vite sans framework, une scène Three.js et deux fonctions Vercel.

- `src/scene.js` : les 105 blocs 3D. Chaque entrée de `FORMS` est une formation, choisie par `data-form` sur une section de `index.html`.
- `src/main.js` : défilement, exemples, simulateur, formulaire, DomBot.
- `api/chat.js` : DomBot (Gemini, avec réponses de secours dans `api/_lib/answers.js`).
- `api/submit-audit.js` : envoi du formulaire par Gmail.

```bash
npm install
npm run dev     # site seul ; `vercel dev` pour inclure les fonctions
npm test
npm run build
```

Variables d'environnement : voir `.env.example`. Après une modification dans Vercel, redéployer.
