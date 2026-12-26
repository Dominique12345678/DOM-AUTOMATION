import nodemailer from "nodemailer";
import { allow, clean, env, escapeHtml, oneLine } from "./_lib/guard.js";

const TOPICS = {
  automation: "Automatisation de tâches",
  chatbot: "Assistant IA",
  integration: "Connexion d'outils",
  unsure: "À définir ensemble",
};

export function buildMail(body, { from, to }) {
  const company = oneLine(body.company, 120);
  const email = oneLine(body.email, 160);
  if (!company || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email)) return null;
  const rows = [
    ["Nom ou entreprise", company],
    ["E-mail", email],
    ["Téléphone", oneLine(body.phone, 40) || "Non renseigné"],
    ["Besoin", TOPICS[body.focusedTopic] || TOPICS.unsure],
    ["Message", clean(body.additionalDetails, 3000) || "Aucun"],
  ];
  return {
    from: { name: "Site DOM AUTOMATION", address: from },
    to,
    replyTo: email, // Pas de copie au visiteur : le formulaire ne peut pas servir à envoyer du spam.
    subject: `Nouvelle demande de diagnostic : ${company}`,
    text: rows.map(([k, v]) => `${k} : ${v}`).join("\n"),
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;color:#020b24"><h1 style="font-size:20px;background:#03256e;color:#ffffff;padding:20px;margin:0">Nouvelle demande de diagnostic</h1><table style="width:100%;border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="padding:12px 20px;vertical-align:top;font-weight:bold;width:32%">${k}</td><td style="padding:12px 20px;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
      .join("")}</table></div>`,
  };
}

export default async function handler(req, res) {
  if (!allow(req, res, { name: "audit", max: 4, windowMs: 30 * 60_000 })) return;
  // Champ piège invisible : seuls les robots le remplissent.
  if (clean(req.body.website, 200)) return res.status(200).json({ success: true });

  const user = env("GMAIL_USER");
  const pass = env("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  const mail = buildMail(req.body, { from: user, to: env("ADMIN_EMAIL") || "domautomation7@gmail.com" });
  if (!mail) return res.status(400).json({ error: "Indiquez votre nom et une adresse e-mail valide." });

  try {
    if (!user || !pass) throw new Error("GMAIL_USER ou GMAIL_APP_PASSWORD absent");
    await nodemailer
      .createTransport({
        host: "smtp.gmail.com", port: 465, secure: true,
        connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 8000,
        auth: { user, pass },
      })
      .sendMail(mail);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("[audit]", error.message);
    return res.status(502).json({ error: "Votre demande n'est pas partie." });
  }
}
