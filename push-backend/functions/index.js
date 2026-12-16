/* TITANLIFT — notificare push la sfârșitul pauzei dintre serii (Firebase Cloud Functions v2).
 * Idempotent: pentru fiecare dispozitiv (clientId) contează DOAR ultima programare. Oricâte cereri ar veni
 * (reprogramări, apăsări repetate, cereri întârziate), se trimite maximum o notificare per pauză.
 *  - scheduleRestPush: {token, clientId, delaySeconds} -> crește versiunea și programează trimiterea (Cloud Tasks)
 *  - cancelRestPush:   {clientId} -> invalidează versiunea curentă
 *  - sendRestPush:     la momentul programat trimite prin FCM doar dacă versiunea mai e cea curentă și nu a fost trimisă
 * Se stochează doar: tokenul FCM al dispozitivului și numărul versiunii (colecția restPush).
 */
const { onRequest } = require("firebase-functions/v2/https");
const { onTaskDispatched } = require("firebase-functions/v2/tasks");
const { initializeApp } = require("firebase-admin/app");
const { getFunctions } = require("firebase-admin/functions");
const { getMessaging } = require("firebase-admin/messaging");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();
const db = () => getFirestore();

const TOKEN_RE = /^[A-Za-z0-9_:\-.]{50,4096}$/;
const ID_RE = /^[A-Za-z0-9_-]{4,100}$/;
const MAX_DELAY_SECONDS = 900;
const queue = () => getFunctions().taskQueue("sendRestPush");
const ref = (clientId) => db().collection("restPush").doc(clientId);

exports.scheduleRestPush = onRequest({ cors: true, maxInstances: 5 }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
  const { token, clientId, delaySeconds } = req.body || {};
  const delay = Math.round(Number(delaySeconds));
  if (!TOKEN_RE.test(String(token || "")) || !ID_RE.test(String(clientId || "")) || !(delay >= 1 && delay <= MAX_DELAY_SECONDS)) {
    res.status(400).json({ error: "parametri invalizi" });
    return;
  }
  try {
    const version = await db().runTransaction(async (tx) => {
      const snap = await tx.get(ref(clientId));
      const v = ((snap.exists && snap.data().version) || 0) + 1;
      tx.set(ref(clientId), { token, version: v, cancelled: false, sentVersion: (snap.exists && snap.data().sentVersion) || 0, updatedAt: Date.now() });
      return v;
    });
    await queue().enqueue({ clientId, version }, { scheduleDelaySeconds: delay, dispatchDeadlineSeconds: 60 });
    console.log("scheduled", clientId, "v" + version, "in", delay, "s");
    res.json({ ok: true, version });
  } catch (e) {
    console.error("schedule", e && e.message);
    res.status(500).json({ error: "schedule" });
  }
});

exports.cancelRestPush = onRequest({ cors: true, maxInstances: 5 }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "POST" }); return; }
  const { clientId } = req.body || {};
  if (!ID_RE.test(String(clientId || ""))) { res.status(400).json({ error: "clientId invalid" }); return; }
  try {
    await db().runTransaction(async (tx) => {
      const snap = await tx.get(ref(clientId));
      if (!snap.exists) return;
      tx.update(ref(clientId), { version: (snap.data().version || 0) + 1, cancelled: true, updatedAt: Date.now() });
    });
    console.log("cancelled", clientId);
    res.json({ ok: true });
  } catch (e) {
    console.warn("cancel", e && e.message);
    res.json({ ok: true, note: "nimic de anulat" });
  }
});

exports.sendRestPush = onTaskDispatched(
  { retryConfig: { maxAttempts: 1 }, rateLimits: { maxConcurrentDispatches: 20 }, memory: "256MiB" },
  async (request) => {
    const { clientId, version } = request.data || {};
    if (!ID_RE.test(String(clientId || ""))) return;
    // revendicăm trimiterea atomic: o singură execuție poate marca versiunea ca trimisă
    let token = null;
    await db().runTransaction(async (tx) => {
      const snap = await tx.get(ref(clientId));
      if (!snap.exists) return;
      const d = snap.data();
      if (d.cancelled || d.version !== version || d.sentVersion >= version || !TOKEN_RE.test(String(d.token || ""))) {
        console.log("skip", clientId, "v" + version, "curent v" + d.version, d.cancelled ? "(anulat)" : "");
        return;
      }
      tx.update(ref(clientId), { sentVersion: version });
      token = d.token;
    });
    if (!token) return;
    try {
      await getMessaging().send({
        token,
        data: { title: "TITANLIFT — Pauza s-a terminat", body: "Urmează seria următoare. Hai la treabă!" },
        webpush: { headers: { Urgency: "high", TTL: "120" } }
      });
      console.log("sent", clientId, "v" + version);
    } catch (e) {
      console.warn("fcm send", e && e.code, e && e.message);
    }
  }
);
