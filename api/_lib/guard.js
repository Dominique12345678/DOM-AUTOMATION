// Protections communes aux fonctions publiques.
const hits = new Map();

export const clean = (value, max) =>
  typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : "";

export const oneLine = (value, max) => clean(value, max).replace(/[\r\n\t]+/g, " ");

export const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const env = (name) => (process.env[name] || "").replace(/["']/g, "").trim();

function sameOrigin(req) {
  try {
    return new URL(req.headers.origin).host === (req.headers["x-forwarded-host"] || req.headers.host);
  } catch {
    return false;
  }
}

// Limite par adresse IP, propre à chaque instance : elle freine les abus simples.
// Pour une limite globale, ajouter une règle dans le pare-feu Vercel.
function limited(key, max, windowMs) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

/** Renvoie true si la requête peut continuer, sinon répond elle-même. */
export function allow(req, res, { name, max, windowMs }) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Méthode non autorisée." });
    return false;
  }
  if (!sameOrigin(req)) {
    res.status(403).json({ error: "Requête refusée." });
    return false;
  }
  if (!req.body || typeof req.body !== "object") {
    res.status(400).json({ error: "Requête invalide." });
    return false;
  }
  const ip = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "?").split(",")[0];
  if (limited(`${name}:${ip}`, max, windowMs)) {
    res.status(429).json({ error: "Trop de demandes en peu de temps. Réessayez dans quelques minutes." });
    return false;
  }
  return true;
}
