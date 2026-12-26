// Réponses de secours : DomBot reste utile même si Gemini est indisponible.
const CONTACT = "Écrivez-nous sur WhatsApp au +228 91 69 69 23 ou à domautomation7@gmail.com.";

const ANSWERS = [
  [/prix|tarif|co[uû]t|combien|devis|budget/, "Nos tarifs dépendent du nombre d'outils à relier et de la complexité du travail à automatiser. Le diagnostic de 30 minutes est gratuit et débouche sur un devis. Le simulateur de cette page vous donne déjà une idée du temps que vous pouvez récupérer."],
  [/rendez|rdv|appel|calend|r[ée]server/, "Vous pouvez choisir un créneau ici : https://calendly.com/domautomation7/new-meeting"],
  [/d[ée]lai|combien de temps|dur[ée]e|quand/, "Un premier flux simple demande quelques jours. Un projet qui relie plusieurs systèmes prend en général 2 à 4 semaines. Le délai exact est fixé après le diagnostic."],
  [/chatbot|whatsapp|assistant|robot|messenger/, "Nous créons des assistants IA pour WhatsApp, Messenger, Telegram et votre site. Ils répondent aux questions courantes, prennent les rendez-vous et passent la main à votre équipe quand il le faut."],
  [/make|zapier|n8n|automatis|factur|relance|int[ée]gr|crm|excel|sheets/, "Nous relions vos outils avec Make, n8n ou Zapier : formulaires, CRM, tableurs, facturation, messagerie. Les données passent d'un outil à l'autre sans ressaisie."],
  [/o[uù] |lom[ée]|togo|adresse|contact|t[ée]l[ée]phone|mail/, `Nous sommes à Lomé, au Togo, et nous travaillons aussi à distance. ${CONTACT}`],
];

export function fallbackAnswer(message) {
  const text = message.toLowerCase();
  const found = ANSWERS.find(([re]) => re.test(text));
  return found ? found[1] : `Je n'ai pas la réponse exacte à cette question, mais l'équipe l'aura. ${CONTACT}`;
}
