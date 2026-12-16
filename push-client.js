/* TITANLIFT — client notificări push pentru pauza dintre serii.
 * La startRestTimer programează pe server o notificare; la stop/ajustare o anulează sau o reprogramează.
 * Nu modifică datele aplicației. Cheie nouă în localStorage: titan_push_client (id anonim al dispozitivului).
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getMessaging, getToken, isSupported } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js";

const cfg = window.TITAN_PUSH_CONFIG || {};
const firebaseConfig = {
  apiKey: "AIzaSyDpJvBsvGo6MHhQDYe6rZdQi5VVNbGGzz8",
  authDomain: "titanlift-57f38.firebaseapp.com",
  projectId: "titanlift-57f38",
  storageBucket: "titanlift-57f38.firebasestorage.app",
  messagingSenderId: "584324131652",
  appId: "1:584324131652:web:d99fb1ce70b5769b78c511"
};

(function () {
  if (!cfg.functionsBaseUrl) return; // oprit până la configurare (vapidKey e opțională: Firebase folosește cheia implicită)
  if (!("serviceWorker" in navigator) || !("Notification" in window)) return;

  const base = cfg.functionsBaseUrl.replace(/\/+$/, "");
  const clientId = (() => {
    try {
      let id = localStorage.getItem("titan_push_client");
      if (!id) { id = "c" + Math.random().toString(36).slice(2, 12); localStorage.setItem("titan_push_client", id); }
      return id;
    } catch (_) { return "c" + Math.random().toString(36).slice(2, 12); }
  })();

  let tokenPromise = null;
  let pendingId = null;

  async function getPushToken() {
    if (Notification.permission !== "granted") return null;
    if (!tokenPromise) {
      tokenPromise = (async () => {
        if (!(await isSupported())) return null;
        const app = initializeApp(firebaseConfig, "titan-push");
        const messaging = getMessaging(app);
        const reg = await navigator.serviceWorker.ready;
        return getToken(messaging, cfg.vapidKey ? { vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg } : { serviceWorkerRegistration: reg });
      })().catch((e) => { console.warn("[push] token indisponibil:", e && e.message); tokenPromise = null; return null; });
    }
    return tokenPromise;
  }

  function post(path, body) {
    return fetch(base + "/" + path, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), keepalive: true
    }).then((r) => (r.ok ? r.json().catch(() => ({})) : null)).catch(() => null);
  }

  async function cancelPending() {
    const id = pendingId; pendingId = null;
    clearTimeout(visibleCancelTimer);
    if (id) await post("cancelRestPush", { id });
  }

  // O singură notificare: reprogramările rapide (ex. două apeluri la bifare) se contopesc, iar ultima cerere câștigă.
  let seq = 0;
  let visibleCancelTimer = null;
  async function schedule(seconds) {
    const mine = ++seq;
    const oldId = pendingId; pendingId = null;      // marcăm imediat: orice notificare programată înainte devine veche
    clearTimeout(visibleCancelTimer);
    if (oldId) post("cancelRestPush", { id: oldId });
    const token = await getPushToken();
    if (!token || mine !== seq) return;              // între timp a venit o cerere mai nouă
    const id = clientId + "-" + Date.now().toString(36) + "-" + mine;
    pendingId = id;
    const res = await post("scheduleRestPush", { token, id, delaySeconds: Math.max(1, Math.round(seconds)) });
    if (mine !== seq) { post("cancelRestPush", { id }); return; } // am fost înlocuit cât timp se programa
    if (!res) { pendingId = null; return; }
    // Dacă aplicația e deschisă și vizibilă când se termină pauza, sunetul/vibrația locale sunt de ajuns: anulăm push-ul cu 3 secunde înainte.
    if (seconds > 6) {
      visibleCancelTimer = setTimeout(() => {
        if (document.visibilityState === "visible" && pendingId === id) { pendingId = null; post("cancelRestPush", { id }); }
      }, (seconds - 3) * 1000);
    }
  }
  window.__titanPushActive = () => pendingId !== null;

  function wrap(name, fn) {
    const orig = window[name];
    if (typeof orig !== "function" || orig.__pushWrapped) return false;
    const w = function () { const r = orig.apply(this, arguments); try { fn.apply(this, arguments); } catch (_) {} return r; };
    w.__pushWrapped = true;
    window[name] = w;
    return true;
  }

  function install() {
    wrap("startRestTimer", (sec) => schedule(sec));
    wrap("adjustRestTimer", () => {
      try { if (state.restEndTime) schedule((state.restEndTime - Date.now()) / 1000); } catch (_) {}
    });
    wrap("stopRestTimer", () => { cancelPending(); });
  }
  if (document.readyState === "complete") install(); else window.addEventListener("load", install);

  // Când pauza se termină cu aplicația deschisă, notificarea locală are același tag și o înlocuiește pe cea push.
})();
