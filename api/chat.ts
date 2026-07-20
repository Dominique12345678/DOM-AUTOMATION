import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  // CORS Headers
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const rawApiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!rawApiKey) {
      return res.status(400).json({ 
        error: "GEMINI_API_KEY non configurée. Veuillez ajouter la variable d'environnement GEMINI_API_KEY dans l'interface de votre hébergeur (Vercel, Netlify, etc.)." 
      });
    }

    const apiKey = rawApiKey.replace(/["']/g, "").trim();
    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `
Identité :
- Vous êtes DomBot, l'assistant virtuel intelligent de l'agence de robotisation et d'IA DOM AUTOMATION.
- Vous représentez l'expertise de l'agence basée à Lomé, Togo.
- Coordonnées : WhatsApp +228 91 69 69 23, email domautomation7@gmail.com.
- Calendly booking: https://calendly.com/domautomation7/new-meeting

General Response Guidelines:
- Respond in the language used by the caller, defaulting to professional, warm, B2B-friendly French ("vous").
- Keep replies punchy, beautifully structured, and concise. Highlight benefits (increased productivity, time savings, mistake reduction).
- Point people to calculate their estimated budget and savings with our custom ROI Estimator at the bottom of the page, or invite them to book an calling session.
- Never make up fake stats, give realistic and enthusiastic information.
`;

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

    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      history: chatHistory,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const response = await chat.sendMessage({ message: message });
    return res.status(200).json({ text: response.text });
  } catch (error: any) {
    console.error("Error in serverless /api/chat:", error);
    return res.status(500).json({ error: error.message || "An error occurred with Gemini API" });
  }
}
