// Contrôle le site compilé : lancer `npm run build` avant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PAGES, SITE, FAQ } from "../content/pages.js";

const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), "utf8");
const built = existsSync(new URL("../dist/llms.txt", import.meta.url));
const all = [["index.html", `${SITE}/`], ...PAGES.map((p) => [`${p.slug}/index.html`, `${SITE}/${p.slug}/`])];

test("titre, description, h1, adresse canonique et données structurées", { skip: !built }, () => {
  const seen = new Set();
  for (const [file, url] of all) {
    const html = read(file);
    const title = html.match(/<title>(.*?)<\/title>/)[1], desc = html.match(/name="description" content="(.*?)"/)[1];
    assert.ok(title.length <= 66, `${file} : titre de ${title.length}`);
    assert.ok(desc.length >= 110 && desc.length <= 165, `${file} : description de ${desc.length}`);
    assert.ok(!seen.has(title) && !seen.has(desc), `${file} : doublon`);
    seen.add(title).add(desc);
    assert.equal(html.match(/<h1/g).length, 1);
    assert.ok(html.includes(`rel="canonical" href="${url}"`), file);
    const graph = JSON.parse(html.match(/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
    const ids = new Set(graph.map((n) => n["@id"]));
    assert.ok(ids.has(`${SITE}/#agence`));
    assert.ok(read("sitemap.xml").includes(`<loc>${url}</loc>`));
  }
});

test("aucun lien interne cassé, et chaque réponse structurée est visible", { skip: !built }, () => {
  for (const [file] of all) {
    for (const [, href] of read(file).matchAll(/(?:href|src)="(\/[^"#]*)(?:#[^"]*)?"/g))
      assert.ok(existsSync(new URL(`../dist${href.endsWith("/") ? `${href}index.html` : href}`, import.meta.url)), `${file} -> ${href}`);
  }
  const faq = read("questions-frequentes/index.html").split("</head>")[1];
  for (const [q, a] of FAQ) assert.ok(faq.includes(q) && faq.includes(a), q);
});
