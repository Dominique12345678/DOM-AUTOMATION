import nodemailer from "nodemailer";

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
    const { company, email, phone, focusedTopic, additionalDetails } = req.body;
    
    if (!company || !email) {
      return res.status(400).json({ error: "Entreprise et Email de contact requis." });
    }

    const rawAdminEmail = process.env.ADMIN_EMAIL || "domautomation7@gmail.com";
    const rawGmailUser = process.env.GMAIL_USER;
    const rawGmailAppPass = process.env.GMAIL_APP_PASSWORD;

    const cleanAdminEmail = rawAdminEmail.replace(/["']/g, "").trim();
    const cleanGmailUser = rawGmailUser ? rawGmailUser.replace(/["']/g, "").trim() : undefined;
    const cleanGmailAppPass = rawGmailAppPass ? rawGmailAppPass.replace(/["']/g, "").replace(/\s+/g, "") : undefined;

    const emailSubject = `🚨 Nouveau Lead Audit DOM AUTOMATION - ${company}`;
    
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
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: {
          user: cleanGmailUser,
          pass: cleanGmailAppPass,
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      await transporter.sendMail({
        from: `"DOM AUTOMATION Hub" <${cleanGmailUser}>`,
        to: cleanAdminEmail,
        cc: email,
        subject: emailSubject,
        html: htmlContent,
      });

      return res.status(200).json({ success: true, method: "gmail_smtp" });
    } else {
      return res.status(400).json({ 
        error: "GMAIL_USER ou GMAIL_APP_PASSWORD non configurés dans l'environnement de production. Veuillez ajouter vos secrets e-mail.",
        method: "failover_simulation"
      });
    }

  } catch (error: any) {
    console.error("Error in serverless /api/submit-audit:", error);
    return res.status(500).json({ 
      error: `Erreur d'envoi SMTP: ${error.message || "Erreur inconnue"}` 
    });
  }
}
