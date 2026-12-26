// Contenu des pages de référencement. `npm run build` en tire le HTML, les données structurées,
// le sitemap et llms.txt. Modifier `updated` quand le texte d'une page change.
export const SITE = "https://dom-automation.vercel.app";

export const FAQ = [
  ["Qu'est-ce que DOM AUTOMATION ?", "DOM AUTOMATION est une agence de Lomé, au Togo, qui automatise les tâches de bureau répétitives des entreprises et crée des assistants IA pour WhatsApp, Messenger, Telegram et les sites web."],
  ["DOM AUTOMATION fait-elle de la domotique ?", "Non. DOM AUTOMATION automatise le travail numérique : messages, factures, relances, tableaux et rapports. L'agence n'installe ni portails automatiques, ni équipements pour la maison, ni machines industrielles."],
  ["Combien coûte une automatisation ?", "Le prix dépend du nombre d'outils à relier et de la complexité du travail. Le diagnostic de 30 minutes est gratuit et le devis arrive avant tout engagement. Certains outils, comme Make, Zapier ou un modèle d'IA, peuvent aussi avoir leur propre abonnement."],
  ["En combien de temps est-ce prêt ?", "Quelques jours pour un flux simple. Entre 2 et 4 semaines, en général, pour un projet qui relie plusieurs systèmes. Le délai exact est fixé après le diagnostic."],
  ["Faut-il changer d'outils ?", "Le plus souvent, non. Nous partons de ce que vous utilisez déjà, même si c'est WhatsApp et un tableur."],
  ["Quelles tâches peut-on automatiser en premier ?", "Commencez par une tâche fréquente, qui suit toujours les mêmes règles et part d'une information déjà numérique. La saisie de commandes, l'envoi de factures, les relances de paiement et le rapport hebdomadaire sont de bons points de départ."],
  ["Un assistant IA peut-il se tromper ?", "Oui. C'est pourquoi on limite ses réponses à vos informations, on le teste avec de vraies questions et on prévoit le passage à un humain pour les cas délicats."],
  ["Que se passe-t-il si un flux tombe en panne ?", "Une alerte signale l'erreur. Le suivi prévoit la correction, et votre équipe garde toujours la possibilité de faire la tâche à la main."],
  ["Travaillez-vous hors du Togo ?", "Oui, à distance, en Afrique de l'Ouest et ailleurs. L'agence est basée à Lomé."],
  ["Comment commencer ?", "Réservez un diagnostic gratuit de 30 minutes ou écrivez sur WhatsApp au +228 91 69 69 23. Vous repartez avec une liste de tâches à automatiser en priorité, même si vous vous arrêtez là."],
];

const cta = `<p class="actions"><a class="btn" href="/#contact">Demander un diagnostic gratuit</a><a class="link" href="https://wa.me/22891696923" target="_blank" rel="noopener">Écrire sur WhatsApp</a></p>`;
const list = (items) => `<ul class="plain">${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;
const steps = (items) => `<ol class="steps">${items.map(([a, b]) => `<li><strong>${a}</strong> ${b}</li>`).join("")}</ol>`;
const blocks = (items) => `<div class="blocks">${items.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div>`;

export const PAGES = [
  {
    slug: "automatisation-des-taches",
    nav: "Automatisation des tâches",
    short: "Automatisation",
    title: "Automatisation des tâches d'entreprise au Togo | DOM AUTOMATION",
    description: "Quelles tâches automatiser dans une entreprise au Togo, comment choisir la première et combien de temps vous récupérez. Exemples concrets et méthode.",
    service: "Automatisation des tâches",
    updated: "2026-12-26",
    h1: "Automatiser les tâches de votre entreprise au Togo",
    answer: "Automatiser une tâche, c'est laisser un logiciel la faire dès qu'un événement se produit. Une commande arrive, elle est enregistrée, la facture part et la relance est programmée, sans ressaisie.",
    sections: [
      { form: "loop", hero: true, html: cta },
      { form: "stations", h2: "Trois exemples d'automatisation", html: blocks([
        ["Commande reçue sur WhatsApp", "L'IA relève les articles et l'adresse, la commande entre dans le tableur, la facture est créée en PDF et le client reçoit sa confirmation."],
        ["Nouveau prospect", "Un formulaire est rempli sur le site, l'IA résume la demande, la fiche est créée dans le CRM, un commercial est prévenu et un rendez-vous est proposé."],
        ["Facture impayée", "L'échéance passe, le paiement est vérifié, une relance polie part au client et le suivi est mis à jour."],
      ]) },
      { form: "bubble", h2: "Quelle tâche automatiser en premier ?", html: `<p>Prenez une tâche qui remplit ces quatre conditions :</p>${list(["Elle revient chaque jour ou chaque semaine", "Elle suit toujours les mêmes règles", "Elle part d'une information déjà numérique", "Une erreur se voit et se corrige facilement"])}<p>Gardez à la main les décisions rares, sensibles ou qui demandent une négociation.</p>` },
      { form: "piles", h2: "Combien de temps pouvez-vous gagner ?", html: `<p>Le calcul tient en une ligne : personnes × heures répétitives par semaine × part automatisable × 48 semaines.</p><p>Exemple : 3 personnes qui passent chacune 8 heures par semaine sur ces tâches, avec 60 % d'automatisable, libèrent environ 58 heures par mois.</p><p class="actions"><a class="btn" href="/#simulateur">Calculer avec mes chiffres</a></p>` },
      { form: "stairs", h2: "Comment se passe un projet", html: steps([["Diagnostic", "Un échange gratuit de 30 minutes sur vos tâches et vos outils."], ["Plan", "Vous validez le flux, le délai et le prix."], ["Construction", "Les outils sont reliés et testés avec vos cas réels."], ["Mise en service", "Votre équipe est formée, à Lomé ou à distance."], ["Suivi", "Les erreurs sont surveillées et corrigées."]]) + cta },
    ],
  },
  {
    slug: "assistant-ia-whatsapp",
    nav: "Assistant IA WhatsApp",
    short: "Assistant WhatsApp",
    title: "Assistant IA WhatsApp pour entreprise au Togo | DOM AUTOMATION",
    description: "Ce qu'un assistant IA fait sur WhatsApp, ses limites, ce qu'il faut préparer et les étapes pour le lancer dans votre entreprise à Lomé ou en Afrique de l'Ouest.",
    service: "Assistant IA sur WhatsApp, Messenger, Telegram et site web",
    updated: "2026-12-26",
    h1: "Un assistant IA sur WhatsApp pour votre entreprise",
    answer: "Un assistant IA WhatsApp répond aux messages de vos clients à toute heure, à partir de vos produits, de vos horaires et de vos règles. Il prend les rendez-vous et passe la main à une personne quand la question est délicate.",
    sections: [
      { form: "dom", hero: true, html: cta },
      { form: "bubble", h2: "Ce que l'assistant peut faire", html: list(["Répondre aux questions courantes : prix, horaires, livraison, disponibilité", "Prendre une commande ou un rendez-vous", "Trier les demandes avant qu'elles arrivent à votre équipe", "Enregistrer chaque contact dans un tableur ou un CRM", "Transmettre la conversation à une personne"]) },
      { form: "chaos", h2: "Ce qu'il ne doit pas faire seul", html: `<p>Une IA peut se tromper. Gardez une personne pour les réclamations, les remises, les paiements contestés et toute question médicale, juridique ou financière.</p><p>L'assistant doit aussi dire qu'il est automatique et permettre de joindre quelqu'un.</p>` },
      { form: "question", h2: "Application Business ou API WhatsApp ?", html: blocks([
        ["L'application WhatsApp Business", "Elle convient pour commencer : profil, catalogue, messages d'accueil et réponses rapides. Une personne continue de répondre."],
        ["La plateforme WhatsApp Business (API)", "Elle permet de relier WhatsApp à un assistant IA et à vos outils. Hors d'une fenêtre de 24 heures après le dernier message du client, il faut un modèle de message validé par WhatsApp. L'envoi peut être facturé par Meta."],
      ]) + `<p>Le bon choix dépend du nombre de messages et des outils à relier. Il se décide pendant le diagnostic.</p>` },
      { form: "stairs", h2: "Ce qu'il faut préparer", html: steps([["Vos questions fréquentes", "Les 20 questions que vos clients posent le plus."], ["Vos informations à jour", "Produits, prix, horaires, zones de livraison."], ["Vos règles", "Ce que l'assistant peut promettre, et ce qu'il doit transmettre."], ["Une personne de relais", "Celle qui reprend la conversation quand il le faut."]]) + cta },
    ],
  },
  {
    slug: "connecter-ses-outils",
    nav: "Make, n8n ou Zapier",
    short: "Outils",
    title: "Make, n8n ou Zapier : relier ses outils | DOM AUTOMATION",
    description: "Make, n8n ou Zapier ? Différences, hébergement et cas d'usage pour relier CRM, tableur, facturation et WhatsApp sans ressaisie, avec une agence à Lomé.",
    service: "Connexion d'outils par API et webhooks",
    updated: "2026-12-26",
    h1: "Make, n8n ou Zapier : comment relier vos outils",
    answer: "Zapier convient aux flux simples à monter vite. Make convient aux flux visuels avec plusieurs branches. n8n convient quand vous voulez héberger l'outil vous-même ou ajouter du code.",
    sections: [
      { form: "network", hero: true, html: cta },
      { form: "stairs", h2: "Les trois outils côte à côte", html: `<div class="scroll" tabindex="0" role="region" aria-label="Comparaison de Zapier, Make et n8n"><table><thead><tr><th scope="col">Outil</th><th scope="col">Point fort</th><th scope="col">Hébergement</th><th scope="col">À choisir si</th></tr></thead><tbody><tr><th scope="row">Zapier</th><td>Prise en main rapide, très large catalogue d'applications</td><td>En ligne, chez Zapier</td><td>Vos flux ont peu d'étapes</td></tr><tr><th scope="row">Make</th><td>Schéma visuel, branches et filtres</td><td>En ligne, chez Make</td><td>Vos flux ont plusieurs chemins</td></tr><tr><th scope="row">n8n</th><td>Code possible, grand contrôle</td><td>En ligne ou sur votre serveur</td><td>Vous voulez garder les données chez vous</td></tr></tbody></table></div><p class="note">Les prix changent souvent : vérifiez-les sur le site de chaque éditeur.</p>` },
      { form: "stations", h2: "Quels logiciels peut-on relier ?", html: `<p>Tout logiciel qui propose une API ou un webhook. Une API permet à deux logiciels de s'échanger des données. Un webhook prévient un logiciel dès qu'un événement se produit dans un autre.</p>${list(["CRM : HubSpot", "Tableurs et bases : Google Sheets, Airtable, Notion", "Paiement : Stripe", "Équipe : Slack, Google Workspace", "Votre outil interne, s'il a une API"])}` },
      { form: "map", h2: "Avant de relier vos outils", html: list(["Choisissez l'outil qui fait référence pour chaque information", "Nettoyez les doublons avant de synchroniser", "Donnez à chaque connexion le minimum d'accès", "Prévoyez une alerte en cas d'erreur"]) + cta },
    ],
  },
  {
    slug: "questions-frequentes",
    nav: "Questions fréquentes",
    short: "Questions",
    title: "Automatisation et IA au Togo : vos questions | DOM AUTOMATION",
    description: "Prix, délais, outils, pannes, assistants IA : les réponses de DOM AUTOMATION, agence d'automatisation et d'intelligence artificielle à Lomé, au Togo.",
    updated: "2026-12-26",
    h1: "Vos questions sur l'automatisation et l'IA",
    answer: "DOM AUTOMATION est une agence de Lomé, au Togo. Elle automatise les tâches de bureau répétitives et crée des assistants IA. Le diagnostic de 30 minutes est gratuit.",
    sections: [
      { form: "question", hero: true, html: cta },
      { form: "network", h2: "L'agence, les prix et les délais", html: blocks(FAQ.slice(0, 5)) },
      { form: "bubble", h2: "Le travail au quotidien", html: blocks(FAQ.slice(5)) + cta },
    ],
  },
];
