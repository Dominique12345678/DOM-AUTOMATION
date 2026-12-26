import test from "node:test";
import assert from "node:assert/strict";
import chat, { buildContents } from "../api/chat.js";
import audit, { buildMail } from "../api/submit-audit.js";

const call = async (fn, { method = "POST", origin = "https://site.test", body = {}, ip = "1.1.1.1" } = {}) => {
  const out = { headers: {} };
  const res = {
    setHeader: (k, v) => (out.headers[k] = v),
    status(c) { out.code = c; return this; },
    json(b) { out.body = b; return this; },
  };
  await fn({ method, body, headers: { origin, host: "site.test", "x-real-ip": ip } }, res);
  return out;
};
console.error = () => {};
for (const k of ["GEMINI_API_KEY", "GMAIL_USER", "GMAIL_APP_PASSWORD"]) delete process.env[k];

test("refuse GET et les autres sites", async () => {
  assert.equal((await call(chat, { method: "GET" })).code, 405);
  assert.equal((await call(chat, { origin: "https://pirate.test", body: { message: "x" } })).code, 403);
  assert.equal((await call(audit, { origin: undefined, body: {} })).code, 400);
  assert.equal((await call(audit, { origin: "null", body: {} })).code, 403);
});

test("DomBot répond sans Gemini et sans détail technique", async () => {
  const r = await call(chat, { ip: "2", body: { message: "Quel est le prix ?" } });
  assert.equal(r.code, 200);
  assert.equal(r.body.source, "fallback");
  assert.match(r.body.text, /diagnostic/);
  assert.doesNotMatch(r.body.text, /GEMINI|clé/i);
});

test("DomBot bascule sur le secours quand Gemini renvoie 401, et lit une réponse valide", async () => {
  process.env.GEMINI_API_KEY = "test";
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response("{}", { status: 401 });
  assert.equal((await call(chat, { ip: "3", body: { message: "Bonjour" } })).body.source, "fallback");
  globalThis.fetch = async () => Response.json({ candidates: [{ content: { parts: [{ text: "Salut" }] } }] });
  assert.deepEqual((await call(chat, { ip: "3", body: { message: "Bonjour" } })).body, { text: "Salut", source: "ai" });
  globalThis.fetch = real;
  delete process.env.GEMINI_API_KEY;
});

test("limite le nombre de messages par visiteur", async () => {
  let r;
  for (let i = 0; i < 16; i++) r = await call(chat, { ip: "4", body: { message: "x" } });
  assert.equal(r.code, 429);
});

test("l'historique alterne et finit par le visiteur", () => {
  const c = buildContents([{ role: "model", content: "a" }, { role: "user", content: "b" }, { role: "model", content: "c" }, { role: "user", content: "d" }], "e");
  assert.deepEqual(c.map((x) => x.role), ["user", "model", "user"]);
});

test("l'e-mail échappe le HTML et ne met jamais le visiteur en copie", () => {
  const m = buildMail({ company: "A\r\nBcc: x@y.z", email: "a@b.co", additionalDetails: "<img src=x>" }, { from: "f@f.co", to: "t@t.co" });
  assert.equal(m.cc, undefined);
  assert.equal(m.to, "t@t.co");
  assert.doesNotMatch(m.subject, /[\r\n]/);
  assert.match(m.html, /&lt;img/);
  assert.equal(buildMail({ company: "A", email: "a@b.co,c@d.co" }, {}), null);
});

test("robot piégé, et échec d'envoi signalé sans détail", async () => {
  assert.equal((await call(audit, { ip: "5", body: { website: "spam" } })).code, 200);
  const r = await call(audit, { ip: "6", body: { company: "A", email: "a@b.co" } });
  assert.equal(r.code, 502);
  assert.doesNotMatch(r.body.error, /GMAIL/);
});
