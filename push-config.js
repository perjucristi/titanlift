/* TITANLIFT — configurare notificări push (sfârșit de pauză, cu aplicația închisă).
 * Cât timp `functionsBaseUrl` e gol, funcția e oprită și aplicația
 * folosește doar alertele locale (sunet/vibrație/notificare cât e deschisă).
 * Pași de completare: vezi push-backend/README.md
 */
window.TITAN_PUSH_CONFIG = {
  // Opțional. Dacă rămâne gol, Firebase folosește cheia implicită. Altfel: Console → Cloud Messaging → Web Push certificates
  vapidKey: "",
  // URL-ul de bază al funcțiilor după deploy, ex.: "https://us-central1-titanlift-57f38.cloudfunctions.net"
  functionsBaseUrl: "https://us-central1-titanlift-57f38.cloudfunctions.net"
};
