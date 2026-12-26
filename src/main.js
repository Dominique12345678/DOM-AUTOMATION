const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const WHATSAPP = "https://wa.me/22891696923";

/* Scène 3D : chargée après le texte. Sans WebGL, le site reste lisible et utilisable. */
let scene = null;
let params = { step: -1, freed: 60 };
import("./scene.js")
  .then((mod) => {
    Object.assign(mod.params, params);
    params = mod.params;
    scene = mod.createScene($("#scene"), { reduced });
    apply();
  })
  .catch((e) => {
    console.warn("3D indisponible :", e.message);
    document.body.classList.add("flat"); // le logo en image remplace la scène
  });

/* La section au centre de l'écran choisit les couleurs et la formation des blocs. */
const sections = $$("[data-form]");
let current = sections[0];
function apply() {
  scene?.set(current.dataset.form);
}
function onScroll() {
  document.body.classList.toggle("at-top", scrollY < innerHeight * 0.5);
  const line = innerHeight * (innerWidth < 860 ? 0.45 : 0.5);
  const next = sections.findLast((s) => s.getBoundingClientRect().top <= line) || sections[0];
  if (next !== current) {
    current = next;
    apply();
  }
  const box = current.getBoundingClientRect();
  scene?.progress(Math.max(-0.5, Math.min(0.5, (line - box.top) / box.height - 0.5)));
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* Menu mobile */
const burger = $(".burger"), menu = $("#menu");
const toggleMenu = (open) => {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.textContent = open ? "Fermer" : "Menu";
};
burger.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => e.target.closest("a") && toggleMenu(false));
addEventListener("keydown", (e) => e.key === "Escape" && toggleMenu(false));

/* Exemples de flux */
const FLOWS = {
  "Commande WhatsApp": ["Le client commande sur WhatsApp", "L'IA relève les articles et l'adresse", "La commande entre dans le tableur", "La facture est créée en PDF", "Le client reçoit sa confirmation"],
  "Nouveau prospect": ["Un formulaire est rempli sur le site", "L'IA résume la demande", "La fiche est créée dans le CRM", "Un commercial est prévenu", "Un rendez-vous est proposé"],
  "Facture impayée": ["L'échéance est dépassée", "Le paiement est vérifié", "Une relance polie est rédigée", "Le message part au client", "Le suivi est mis à jour"],
};
const tabs = $(".tabs"), flow = $(".flow"), play = $("#play");
let run = 0;
function paint(step) {
  params.step = step;
  $$("li", flow).forEach((li, i) => {
    li.className = i < step ? "done" : i === step ? "on" : "";
  });
}
function choose(name) {
  run++;
  $$("button", tabs).forEach((b) => b.setAttribute("aria-pressed", b.textContent === name));
  flow.replaceChildren(...FLOWS[name].map((t) => Object.assign(document.createElement("li"), { textContent: t })));
  play.disabled = false;
  play.textContent = "Lancer le flux";
  paint(-1);
}
for (const name of Object.keys(FLOWS)) {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: name });
  b.addEventListener("click", () => choose(name));
  tabs.append(b);
}
choose(Object.keys(FLOWS)[0]);
play.addEventListener("click", async () => {
  const id = ++run;
  play.disabled = true;
  play.textContent = "En cours";
  for (let i = 0; i <= 5; i++) {
    paint(i);
    if (i < 5) await new Promise((r) => setTimeout(r, 1100));
    if (id !== run) return;
  }
  play.disabled = false;
  play.textContent = "Relancer";
});

/* Simulateur */
const roi = $("#roi");
const fmt = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
let estimate = "";
function compute() {
  const v = Object.fromEntries([...new FormData(roi)].map(([k, x]) => [k, Number(x)]));
  const yearly = v.people * v.hours * (v.share / 100) * 48;
  const text = { people: fmt.format(v.people), hours: `${v.hours} h`, cost: `${fmt.format(v.cost)} FCFA`, share: `${v.share} %` };
  for (const input of roi.elements) if (input.name) {
    $("output", input.parentElement).textContent = text[input.name];
    input.setAttribute("aria-valuetext", text[input.name]);
  }
  $("#r-hours").textContent = `${fmt.format(yearly / 12)} heures`;
  $("#r-money").textContent = `${fmt.format(yearly * v.cost)} FCFA`;
  params.freed = v.share;
  estimate = `Mon estimation : ${v.people} personne(s), ${v.hours} h répétitives par semaine chacune, ${text.cost} de l'heure, ${text.share} automatisable. Résultat : ${fmt.format(yearly / 12)} heures par mois, ${fmt.format(yearly * v.cost)} FCFA par an.`;
}
roi.addEventListener("input", compute);
roi.addEventListener("submit", (e) => e.preventDefault());
compute();

/* Formulaire */
const audit = $("#audit"), status = $(".status", audit);
$("#send-roi").addEventListener("click", () => {
  const field = audit.elements.additionalDetails;
  const own = field.value.replace(/Mon estimation :[^\n]*\n*/g, "").trim();
  field.value = own ? `${estimate}\n\n${own}` : `${estimate}\n`;
});
audit.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
audit.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = [...audit.elements].filter((f) => f.willValidate && !f.checkValidity());
  if (bad.length) {
    bad.forEach((f) => f.setAttribute("aria-invalid", "true"));
    status.textContent = "Indiquez votre nom et une adresse e-mail valide.";
    bad[0].focus();
    return;
  }
  const data = Object.fromEntries(new FormData(audit));
  const button = $("button", audit);
  button.disabled = true;
  button.textContent = "Envoi en cours";
  status.textContent = "";
  try {
    const r = await fetch("/api/submit-audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Votre demande n'est pas partie.");
    audit.reset();
    status.textContent = "Demande envoyée. Nous vous répondons par e-mail ou par téléphone.";
  } catch (err) {
    const known = /Trop de|pas partie|Indiquez/.test(err.message);
    const link = Object.assign(document.createElement("a"), {
      href: `${WHATSAPP}?text=${encodeURIComponent(`Bonjour DOM AUTOMATION, je suis ${data.company} (${data.email}). ${data.additionalDetails}`)}`,
      target: "_blank", rel: "noopener", textContent: "Envoyer le même message sur WhatsApp",
    });
    status.replaceChildren(`${known ? err.message : "Votre demande n'est pas partie."} `, link);
  } finally {
    button.disabled = false;
    button.textContent = "Envoyer ma demande";
  }
});

/* DomBot */
const chat = $("#chat"), log = $(".log", chat), input = $("#chat-input"), opener = $(".chat-open");
const history = [];
const say = (text, me) => {
  const p = Object.assign(document.createElement("p"), { textContent: text.replaceAll("**", "") });
  if (me) p.className = "me";
  log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
};
say("Bonjour, je suis DomBot. Quelle tâche aimeriez-vous ne plus faire à la main ?");
$$("[data-chat]").forEach((b) => b.addEventListener("click", () => {
  if (!chat.open) chat.show();
  opener.hidden = true;
  input.focus();
}));
const closeChat = () => { chat.close(); opener.hidden = false; opener.focus(); };
$(".chat-close").addEventListener("click", closeChat);
chat.addEventListener("keydown", (e) => e.key === "Escape" && closeChat());
let busy = false;
async function ask(text) {
  text = text.trim();
  if (!text || busy) return;
  busy = true;
  input.value = "";
  say(text, true);
  const wait = say("DomBot écrit…");
  let reply;
  try {
    const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, history }) });
    const data = await r.json();
    reply = data.text || data.error;
    if (r.ok) history.push({ role: "user", content: text }, { role: "model", content: reply });
  } catch { /* réponse de secours ci-dessous */ }
  wait.remove();
  say(reply || "La connexion a échoué. Écrivez-nous sur WhatsApp au +228 91 69 69 23.");
  busy = false;
}
$("form", chat).addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
$(".chips", chat).addEventListener("click", (e) => e.target.matches("button") && ask(e.target.textContent));
