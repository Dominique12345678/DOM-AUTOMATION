# DOM AUTOMATION

Site de l'agence : une page Vite sans framework, une scène Three.js et deux fonctions Vercel.

- `src/scene.js` : caméra, lumières, effets et enchaînement des décors 3D. Chaque entrée de `FORMS` est un décor, choisi par `data-form` sur une section de `index.html`.
- `src/actors.js` : les objets 3D (logo, engrenages, réseau de neurones, portails, réservoirs, hélice).
- `src/particles.js` : le nuage de particules et ses formes.
- `src/logo-shapes.json`, `src/logo-map.jpg` : contours et couleurs du logo d'origine, utilisés pour le modèle 3D.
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
