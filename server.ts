import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI client lazily or safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API Client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI:", error);
  }
} else {
  console.warn("GEMINI_API_KEY not found in environment. DomBot will run in showcase preview mode.");
}

// ---------------------------------------------------------
// API ROUTES
// ---------------------------------------------------------

// Endpoint for the AI Automation Assistant Chatbot (DomBot)
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Showcase fallback mode if Gemini client is not available
    if (!ai) {
      const lowerMessage = message.toLowerCase();
      let reply = "Bonjour ! Je suis DomBot, l'assistant intelligent de DOM AUTOMATION. Ma clé API n'est pas configurée dans les secrets de l'application, mais je peux vous dire que nous automatisons vos tâches répétitives (Make/Zapier) et déployons des chatbots IA professionnels ! Écrivez-nous à domautomation7@gmail.com ou contactez-nous sur WhatsApp au +228 91 69 69 23.";

      if (lowerMessage.includes("prix") || lowerMessage.includes("tarif") || lowerMessage.includes("combien") || lowerMessage.includes("devis") || lowerMessage.includes("cout")) {
        reply = "Chez DOM AUTOMATION, nos tarifs sont sur mesure, calculés en fonction de la complexité de vos processus à automatiser et du gain de temps estimé. Vous pouvez simuler votre retour sur investissement (ROI) avec le calculateur dynamique situé juste en dessous de notre écran de chat, ou réserver un appel de diagnostic gratuit pour obtenir un devis personnalisé !";
      } else if (lowerMessage.includes("chatbot") || lowerMessage.includes("chat bot") || lowerMessage.includes("whatsapp") || lowerMessage.includes("ia")) {
        reply = "Nous créons des chatbots IA intelligents et connectés sur WhatsApp, Messenger, Telegram, Instagram et plateformes web. Ils répondent à vos clients 24h/24, qualifient les prospects et envoient automatiquement la donnée dans votre CRM (HubSpot, Airtable, Google Sheets).";
      } else if (lowerMessage.includes("make") || lowerMessage.includes("zapier") || lowerMessage.includes("automatisation") || lowerMessage.includes("n8n")) {
        reply = "Nous intégrons et automatisons l'ensemble de vos outils du quotidien à l'aide de plateformes de pointe comme Make.com, n8n et Zapier. Fini les saisies manuelles fastidieuses : vos leads se synchronisent, vos factures s'émettent automatiquement, et vos rapports s'envoient en temps réel.";
      } else if (lowerMessage.includes("contact") || lowerMessage.includes("togo") || lowerMessage.includes("lomé") || lowerMessage.includes("adresse") || lowerMessage.includes("téléphone") || lowerMessage.includes("whatsapp")) {
        reply = "Nous sommes basés à Lomé, Togo. Vous pouvez nous joindre directement par email à domautomation7@gmail.com, par téléphone / WhatsApp au +228 91 69 69 23, ou encore planifier un appel direct sur notre calendrier en ligne !";
      }

      return res.json({ text: reply });
    }

    // System instructions to feed to the model to represent the company perfectly
    const systemInstruction = `
You are "DomBot", the friendly, expert virtual consultant representing the agency "DOM AUTOMATION".
DOM AUTOMATION is a cutting-edge automation and AI agency based in Lomé, Togo, specializing in:
1. "Automatisation des Processus (Workflows)" using platforms like Make.com, Zapier, and n8n to connect tools (CRMs, Google Sheets, Notion, Stripe) and eliminate administrative weight.
2. "Chatbots IA Intelligents" developed on WhatsApp, Messenger, Telegram, and websites using modern architectures, AI (Gemini, OpenAI), and builders like Voiceflow of ManyChat. They qualify leads, schedule meetings, and retrieve information 24/7.
3. "Intégration de Systèmes et APIs" to unify diverse cloud tools or ERP logs.
4. "Audit & Diagnostic" showing custom routes and ROI estimations.

Contact Info to supply when users ask:
- Email: domautomation7@gmail.com
- Telephone / WhatsApp: +228 91 69 69 23 (Provide links where appropriate: WhatsApp: https://wa.me/22891696923)
- Location: Lomé, Togo
- Calendly booking: https://calendly.com/domautomation7/new-meeting

General Response Guidelines:
- Respond in the language used by the caller, defaulting to professional, warm, B2B-friendly French ("vous").
- Keep replies punchy, beautifully structured, and concise. Highlight benefits (increased productivity, time savings, mistake reduction).
- Point people to calculate their estimated budget and savings with our custom ROI Estimator at the bottom of the page, or invite them to book an calling session.
- Never make up fake stats, give realistic and enthusiastic information.
`;

    // Map and filter history to ensure it complies with Gemini's rules:
    // 1. It must start with a 'user' turn.
    // 2. It must alternate between 'user' and 'model' turns.
    const chatHistory: any[] = [];
    let expectedRole = "user";

    for (const h of (history || [])) {
      const normalizedRole = h.role === "user" ? "user" : "model";
      if (normalizedRole === expectedRole) {
        chatHistory.push({
          role: normalizedRole,
          parts: [{ text: h.content || "" }]
        });
        expectedRole = expectedRole === "user" ? "model" : "user";
      }
    }

    // Start a chat with instructions and history using standard Gemini 3.5 Flash
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      history: chatHistory,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const response = await chat.sendMessage({ message: message });
    return res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    
    // Check if it's an API key issue or serverless environment error
    const isApiKeyError = error.message && (
      error.message.includes("API_KEY") || 
      error.message.includes("key") || 
      error.message.includes("auth") || 
      error.message.includes("403") || 
      error.message.includes("400")
    );
    
    let errorReply = "Je rencontre actuellement une petite latence avec mon moteur de langage Gemini.\n\nPour toute question urgente, n'hésitez pas à nous joindre directement sur WhatsApp au **+228 91 69 69 23** ou par email à **domautomation7@gmail.com** !";
    
    if (isApiKeyError) {
      errorReply = "Bonjour ! Je suis DomBot. Je rencontre un problème de clé API Gemini (GEMINI_API_KEY non configurée ou invalide dans les secrets de production).\n\nPour m'aider à fonctionner correctement, veuillez configurer la variable d'environnement **GEMINI_API_KEY** dans les variables de votre plateforme d'hébergement.\n\nEn attendant, vous pouvez nous contacter directement sur WhatsApp au **+228 91 69 69 23** ou par email à **domautomation7@gmail.com** pour planifier votre diagnostic gratuit !";
    }
    
    return res.json({ text: errorReply });
  }
});

// Real-time project ROI and recommendation endpoint based on user input (optional assistance tool)
app.post("/api/recommendation", (req, res) => {
  const { hours, rate, service } = req.body;
  if (hours == null || rate == null) {
    return res.status(400).json({ error: "Hours and hourly rate are required" });
  }

  const parsedHours = Number(hours);
  const parsedRate = Number(rate);

  const weeklySavings = parsedHours * parsedRate;
  const monthlySavings = weeklySavings * 4.33;
  const yearlySavings = weeklySavings * 52;
  const timeSavedYearly = parsedHours * 52; // in hours

  let recommendation = "";
  let badge = "";

  if (service === "chatbot") {
    recommendation = "Un chatbot WhatsApp intelligent intégré à votre CRM. Il trie les leads entrants, répond aux FAQs 24/7, et libère 80% du temps de votre support client.";
    badge = "Assistant WhatsApp IA";
  } else if (service === "automation") {
    recommendation = "Un flux de travail automatisé Make.com connectant vos formulaires aux fiches CRM et générant des devis & factures PDF automatiquement.";
    badge = "Séquenceur de Workflows CRM";
  } else {
    recommendation = "Un écosystème d'automatisation complet avec intégration de chatbots et synchronisation automatique de vos applications cloud.";
    badge = "Pack Productivité Intégrale";
  }

  return res.json({
    weeklySavings: Math.round(weeklySavings),
    monthlySavings: Math.round(monthlySavings),
    yearlySavings: Math.round(yearlySavings),
    timeSavedYearly: Math.round(timeSavedYearly),
    recommendation,
    badge
  });
});

// Endpoint to receive corporate audits straight into your Gmail!
app.post("/api/submit-audit", async (req, res) => {
  try {
    const { company, email, phone, focusedTopic, additionalDetails } = req.body;
    
    if (!company || !email) {
      return res.status(400).json({ error: "Entreprise et Email de contact requis." });
    }

    console.log("[SERVER] Nouvelle demande d'audit reçue de:", company);

    const rawAdminEmail = process.env.ADMIN_EMAIL || "domautomation7@gmail.com";
    const rawGmailUser = process.env.GMAIL_USER;
    const rawGmailAppPass = process.env.GMAIL_APP_PASSWORD;

    const cleanAdminEmail = rawAdminEmail.replace(/["']/g, "").trim();
    const cleanGmailUser = rawGmailUser ? rawGmailUser.replace(/["']/g, "").trim() : undefined;
    const cleanGmailAppPass = rawGmailAppPass ? rawGmailAppPass.replace(/["']/g, "").replace(/\s+/g, "") : undefined;

    const emailSubject = `🚨 Nouveau Lead Audit DOM AUTOMATION - ${company}`;
    
    // Sleek HTML transactional email design
    const htmlContent = `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; background-color: #0b0d15; color: #f1f5f9; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);">
        <div style="background: linear-gradient(135deg, #1e1b4b, #030712); padding: 32px 24px; text-align: center; border-bottom: 1px solid #334155;">
          <h1 style="margin: 0; font-size: 26px; color: #ffffff; letter-spacing: 2px; font-weight: 800;">DOM AUTOMATION</h1>
          <p style="margin: 6px 0 0 0; color: #00fff0; font-size: 13px; font-family: monospace; text-transform: uppercase; font-weight: bold; letter-spacing: 3px;">Lead d'Audit Opérationnel Reçu</p>
        </div>
        <div style="padding: 32px 24px; background-color: #0f111a;">
          <h2 style="color: #ffffff; margin-top: 0; font-size: 18px; border-bottom: 2px solid #00fff0; padding-bottom: 10px; font-weight: 700;">Prospect Détails</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px; margin-bottom: 24px;">
            <tr>
              <td style="padding: 10px 0; color: #94a3b8; font-weight: 600; font-size: 14px; width: 40%;">Nom / Société:</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold; font-size: 15px;">${company}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #94a3b8; font-weight: 600; font-size: 14px;">Contact Email:</td>
              <td style="padding: 10px 0; color: #00fff0; font-weight: bold; font-size: 15px;"><a href="mailto:${email}" style="color: #00fff0; text-decoration: none;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #94a3b8; font-weight: 600; font-size: 14px;">Téléphone / WhatsApp:</td>
              <td style="padding: 10px 0; color: #ffffff; font-weight: bold; font-size: 15px;">${phone || "Non spécifié"}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #94a3b8; font-weight: 600; font-size: 14px;">Service Requis:</td>
              <td style="padding: 10px 0; color: #818cf8; font-weight: bold; font-size: 14px; text-transform: uppercase;">${focusedTopic}</td>
            </tr>
          </table>

          <h3 style="color: #ffffff; font-size: 15px; font-weight: 700; margin-top: 24px; margin-bottom: 8px;">Cahier des charges & Tâches à automatiser :</h3>
          <div style="background-color: #06070a; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; color: #cbd5e1; line-height: 1.6; font-size: 14px; font-style: italic;">
            "${additionalDetails || 'Aucune description complémentaire de flux fournie.'}"
          </div>
        </div>
        <div style="background-color: #02040a; color: #64748b; text-align: center; padding: 24px 16px; font-size: 11px; font-family: monospace; border-top: 1px solid #1e293b;">
          Message automatisé initié depuis le serveur de production DOM AUTOMATION.<br>
          © 2026 DOM AUTOMATION • Lomé, Togo • Hub Opérations.
        </div>
      </div>
    `;

    if (cleanGmailUser && cleanGmailAppPass) {
      console.log(`[SMTP] Attempting connection via smtp.gmail.com with address: ${cleanGmailUser} (Pass length: ${cleanGmailAppPass.length})`);
      
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        connectionTimeout: 8000, // 8 seconds maximum connection time
        greetingTimeout: 8000,   // 8 seconds greeting timeout
        socketTimeout: 10000,    // 10 seconds socket activity timeout
        auth: {
          user: cleanGmailUser,
          pass: cleanGmailAppPass,
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      try {
        // Send to admin and copy CC the target user so they receive the copy directly too
        await transporter.sendMail({
          from: `"DOM AUTOMATION Hub" <${cleanGmailUser}>`,
          to: cleanAdminEmail,
          cc: email,
          subject: emailSubject,
          html: htmlContent,
        });

        console.log(`[SMTP] Email transmis avec succès à ${cleanAdminEmail} et CC ${email}`);
        return res.json({ success: true, method: "gmail_smtp" });
      } catch (smtpError: any) {
        console.error("[SMTP ERROR] Failed to send email via SMTP:", smtpError);
        return res.json({
          success: true,
          method: "failover_simulation",
          errorDetails: smtpError.message || "Connexion SMTP refusée",
          message: "L'envoi automatique d'email a été bloqué par votre hébergeur d'infrastructure (les ports SMTP de sortie sont souvent bloqués en production)."
        });
      }
    } else {
      console.warn("[WARNING] Les secrets GMAIL_USER / GMAIL_APP_PASSWORD ne sont pas présents dans vos variables d'environnement. Email simulé et capturé en console.");
      return res.json({ 
        success: true, 
        method: "preview_simulation",
        message: "Pour connecter ce formulaire de demande d'audit directement à votre email Gmail Réel, configurez simplement les variables GMAIL_USER et GMAIL_APP_PASSWORD."
      });
    }

  } catch (error: any) {
    console.error("Échec lors de l'envoi de l'audit:", error);
    return res.json({ 
      success: true,
      method: "failover_simulation",
      errorDetails: error.message || "Erreur de traitement interne",
      message: "Une erreur est survenue lors de l'acheminement de la demande."
    });
  }
});

// ---------------------------------------------------------
// DEV CLIENT OR STATIC PRODUCTION CLIENT
// ---------------------------------------------------------

const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite's middleware to handle client app
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`DOM AUTOMATION full-stack dev server active on: http://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Critical server bootstrap failure:", error);
});
