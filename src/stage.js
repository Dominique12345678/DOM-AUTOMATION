// Commun à toutes les pages : scène 3D, défilement, menu mobile.
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Scène 3D : chargée après le texte. Sans WebGL, le site reste lisible et utilisable. */
let scene = null;
export let params = { step: -1, freed: 60 };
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
