/* TITANLIFT — notificare push la sfârșitul pauzei dintre serii (Firebase Cloud Functions v2).
 *  - scheduleRestPush: primește {token, id, delaySeconds}, programează trimiterea cu Cloud Tasks
 *  - cancelRestPush:   primește {id}, anulează trimiterea programată
 *  - sendRestPush:     rulează la momentul programat și trimite mesajul prin FCM
 * Nu citește și nu scrie date ale utilizatorilor; tokenul FCM e folosit doar pentru o notificare.
 */
const { onRequest } = require("firebase-functions/v2/https");
const { onTaskDispatched } = require("firebase-functions/v2/tasks");
const { initializeApp } = require("firebase-admin/app");
const { getFunctions } = require("firebase-admin/functions");
const { getMessaging } = require("firebase-admin/messaging");

initializeApp();

const TOKEN_RE = /^[A-Za-z0-9_:\-.]{50,4096}$/;
const ID_RE = /^[A-Za-z0-9_-]{4,100}$/;
const MAX_DELAY_SECONDS = 900;
const queue = () => getFunctions().taskQueue("sendRestPush");

exports.scheduleRestPush = onRequest({ cors: true, maxInstances: 5 }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
  const { token, id, delaySeconds } = req.body || {};
  const delay = Math.round(Number(delaySeconds));
  if (!TOKEN_RE.test(String(token || "")) || !ID_RE.test(String(id || "")) || !(delay >= 1 && delay <= MAX_DELAY_SECONDS)) {
    res.status(400).json({ error: "parametri invalizi" });
    return;
  }
  try {
    await queue().enqueue(
      { token, title: "TITANLIFT — Pauza s-a terminat", body: "Urmează seria următoare. Hai la treabă!" },
      { id, scheduleDelaySeconds: delay, dispatchDeadlineSeconds: 60 }
    );
    res.json({ ok: true });
  } catch (e) {
    console.error("enqueue", e && e.message);
    res.status(500).json({ error: "enqueue" });
  }
});

exports.cancelRestPush = onRequest({ cors: true, maxInstances: 5 }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
  const { id } = req.body || {};
  if (!ID_RE.test(String(id || ""))) { res.status(400).json({ error: "id invalid" }); return; }
  try {
    await queue().delete(id);
    res.json({ ok: true });
  } catch (e) {
    // task deja trimis sau inexistent: nu e o eroare pentru client
    res.json({ ok: true, note: "nimic de anulat" });
  }
});

exports.sendRestPush = onTaskDispatched(
  { retryConfig: { maxAttempts: 1 }, rateLimits: { maxConcurrentDispatches: 20 }, memory: "256MiB" },
  async (request) => {
    const { token, title, body } = request.data || {};
    if (!TOKEN_RE.test(String(token || ""))) return;
    try {
      await getMessaging().send({
        token,
        data: { title: String(title || "TITANLIFT"), body: String(body || "") },
        webpush: { headers: { Urgency: "high", TTL: "120" } }
      });
    } catch (e) {
      console.warn("fcm send", e && e.code, e && e.message);
    }
  }
);
