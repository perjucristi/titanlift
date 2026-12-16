/* TITANLIFT — handler Web Push pentru sfârșitul pauzei (importat din service-worker.js).
 * Primește mesajul trimis de backend (Firebase Cloud Functions → FCM) și afișează notificarea.
 * Același `tag` ca notificarea locală din aplicație, deci nu apar dubluri. */
self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) { payload = {}; }
  const d = payload.data || (payload.notification ? { title: payload.notification.title, body: payload.notification.body } : payload) || {};
  const title = d.title || "TITANLIFT — Pauza s-a terminat";
  const options = {
    body: d.body || "Urmează seria următoare. Hai la treabă!",
    tag: "titan-rest-done",
    renotify: true,
    icon: "icons/icon-192x192.png",
    badge: "icons/icon-192x192.png",
    vibrate: [350, 120, 350, 120, 600],
    data: { url: "./" }
  };
  // Gardă anti-dublură: dacă există deja o notificare cu acest tag afișată în ultimele 30 s, nu o mai repetăm
  event.waitUntil((async () => {
    try {
      const existing = await self.registration.getNotifications({ tag: options.tag });
      if (existing.some((n) => n.data && n.data.t && Date.now() - n.data.t < 30000)) return;
    } catch (e) {}
    options.data.t = Date.now();
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return self.clients.openWindow("./");
    })
  );
});
