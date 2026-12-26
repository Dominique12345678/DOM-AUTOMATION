// Après la compilation : écrit les pages de content/pages.js, les données structurées, le sitemap et llms.txt.
import { SITE, PAGES, FAQ } from "../content/pages.js";

const AGENCY = { "@id": `${SITE}/#agence` };
const HOME_UPDATED = "2026-12-26";
const json = (graph) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c")}</script>`;
const url = (p) => `${SITE}/${p.slug}/`;
const services = PAGES.filter((p) => p.service);

const agency = {
  "@type": "ProfessionalService", ...AGENCY,
  name: "DOM AUTOMATION", url: `${SITE}/`, logo: `${SITE}/icon.png`, image: `${SITE}/og-image.jpg`,
  description: "Agence de Lomé, au Togo, qui automatise les tâches de bureau répétitives des entreprises et crée des assistants IA.",
  disambiguatingDescription: "Automatisation du travail numérique et intelligence artificielle, sans domotique ni automatisme industriel.",
  telephone: "+22891696923", email: "domautomation7@gmail.com",
  address: { "@type": "PostalAddress", addressLocality: "Lomé", addressCountry: "TG" },
  areaServed: [{ "@type": "Country", name: "Togo" }, { "@type": "Place", name: "Afrique de l'Ouest" }],
  knowsAbout: ["Automatisation des tâches", "Assistants IA", "WhatsApp Business", "Make", "n8n", "Zapier", "Intégration d'API"],
  contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: "+22891696923", email: "domautomation7@gmail.com", availableLanguage: "fr" },
  hasOfferCatalog: { "@type": "OfferCatalog", name: "Services", itemListElement: services.map((p) => ({ "@type": "Offer", itemOffered: { "@id": `${url(p)}#service` } })) },
};
const service = (p) => ({ "@type": "Service", "@id": `${url(p)}#service`, name: p.service, description: p.answer, url: url(p), provider: AGENCY, areaServed: { "@type": "Country", name: "Togo" } });
const website = { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "DOM AUTOMATION", inLanguage: "fr", publisher: AGENCY };
const homeGraph = [agency, website, ...services.map(service)];

const footerLinks = `<p>${PAGES.map((p) => `<a href="/${p.slug}/">${p.nav}</a>`).join("<br />")}</p>`;

const pageGraph = (p) => [
  { "@type": p.service ? "WebPage" : "FAQPage", "@id": `${url(p)}#page`, url: url(p), name: p.h1, description: p.description, inLanguage: "fr", dateModified: p.updated, isPartOf: { "@id": website["@id"] }, about: p.service ? { "@id": `${url(p)}#service` } : AGENCY,
    ...(p.service ? {} : { mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) },
  { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: p.nav, item: url(p) }] },
  ...(p.service ? [service(p)] : []), agency, website,
];

// Formations placées à gauche de l'écran : le texte passe à droite.
const RIGHT = ["bubble", "map", "piles", "question"];

// Espace insécable avant « : » et « ? » dans les titres.
const glue = (t) => t.replace(/ ([:?])/g, "\u00a0$1");

function render(p, home, assets) {
  const icons = home.match(/<link rel="icon"[\s\S]*?apple-touch-icon"[^>]*>/)[0];
  const footer = home.match(/<footer>[\s\S]*?<\/footer>/)[0];
  const date = new Date(p.updated).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const sections = p.sections.map((s) => `
      <section class="sec${s.hero ? " hero" : ""}${RIGHT.includes(s.form) ? " right" : ""}" data-form="${s.form}"><div class="body">${s.hero
    ? `<p class="crumb"><a href="/">Accueil</a> / ${p.nav}</p><h1>${glue(p.h1)}</h1><p class="answer">${p.answer}</p>${s.html}<p class="note">Mis à jour le <time datetime="${p.updated}">${date}</time> par DOM AUTOMATION, Lomé</p>`
    : `<h2>${glue(s.h2)}</h2>${s.html}`}</div></section>`).join("");
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${p.title}</title>
    <meta name="description" content="${p.description}" />
    <link rel="canonical" href="${url(p)}" />
    <meta name="theme-color" content="#020b24" />
    ${icons}
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="DOM AUTOMATION" />
    <meta property="og:title" content="${p.h1}" />
    <meta property="og:description" content="${p.description}" />
    <meta property="og:image" content="${SITE}/og-image.jpg" />
    <meta property="og:url" content="${url(p)}" />
    <meta name="twitter:card" content="summary_large_image" />
    ${json(pageGraph(p))}
    ${assets}
  </head>
  <body>
    <a class="skip" href="#contenu">Aller au contenu</a>
    <canvas id="scene" aria-hidden="true"></canvas>
    <header class="top">
      <a class="brand" href="/" aria-label="DOM AUTOMATION, accueil"><img src="/logo-small.webp" alt="" width="170" height="140" /><span>DOM AUTOMATION</span></a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Navigation principale">
        ${PAGES.map((q) => `<a href="/${q.slug}/"${q === p ? ' aria-current="page"' : ""}>${q.short}</a>`).join("\n        ")}
        <a class="btn small" href="/#contact">Diagnostic gratuit</a>
      </nav>
    </header>
    <main id="contenu">${sections}
    </main>
    ${footer}
  </body>
</html>
`;
}

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[[`${SITE}/`, HOME_UPDATED], ...PAGES.map((p) => [url(p), p.updated])].map(([l, d]) => `  <url><loc>${l}</loc><lastmod>${d}</lastmod></url>`).join("\n")}
</urlset>
`;

const llms = () => `# DOM AUTOMATION

> ${agency.description} ${FAQ[1][1]}

- Ville : Lomé, Togo. Interventions à distance en Afrique de l'Ouest et ailleurs.
- Offre d'entrée : diagnostic gratuit de 30 minutes, puis devis.
- Délais habituels : quelques jours pour un flux simple, 2 à 4 semaines pour plusieurs systèmes.
- Outils : Make, n8n, Zapier, Google Workspace, API et webhooks.
- WhatsApp et téléphone : +228 91 69 69 23
- E-mail : domautomation7@gmail.com
- Rendez-vous : https://calendly.com/domautomation7/new-meeting

## Pages

- [Accueil](${SITE}/) : services, simulateur de temps gagné et contact
${PAGES.map((p) => `- [${p.nav}](${url(p)}) : ${p.description}`).join("\n")}

## Questions fréquentes

${FAQ.map(([q, a]) => `### ${q}\n\n${a}`).join("\n\n")}
`;

export function pages() {
  return {
    name: "pages-de-contenu",
    transformIndexHtml: { order: "pre", handler: (html) => html.replace("<!-- jsonld -->", () => json(homeGraph)).replace("<!-- pages -->", () => footerLinks) },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const home = bundle["index.html"].source;
        const entry = Object.values(bundle).find((f) => f.type === "chunk" && f.isEntry && f.name === "page");
        const css = Object.keys(bundle).filter((f) => f.endsWith(".css"));
        const assets = [...css.map((f) => `<link rel="stylesheet" href="/${f}" />`), `<script type="module" src="/${entry.fileName}"></script>`].join("\n    ");
        const emit = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
        for (const p of PAGES) emit(`${p.slug}/index.html`, render(p, home, assets));
        emit("sitemap.xml", sitemap());
        emit("llms.txt", llms());
      },
    },
  };
}
