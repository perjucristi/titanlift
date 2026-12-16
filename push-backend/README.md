# Notificări push la sfârșitul pauzei (Firebase)

Funcționează și cu telefonul blocat sau aplicația închisă. Pe iPhone: aplicația trebuie instalată pe ecranul principal (iOS 16.4+) și notificările permise.

## O singură dată (tu)
1. **Planul Blaze** în Firebase Console (proiectul `titanlift-57f38`) → Usage and billing. Cere card; la folosirea ta costă practic 0.
2. **Cheia Web Push:** Console → Project settings → Cloud Messaging → *Web Push certificates* → *Generate key pair*. Copiază cheia în `push-config.js` la `vapidKey`.
3. **Instalează unelte** (Node 20+): `npm install -g firebase-tools`
4. **Deploy** (din folderul proiectului):
   ```
   firebase login
   cd push-backend/functions
   npm install
   cd ..
   firebase deploy --only functions
   ```
5. După deploy, Firebase afișează adresele funcțiilor (`https://…/scheduleRestPush`). Pune **adresa de bază** (fără numele funcției) în `push-config.js` la `functionsBaseUrl`, ex. `https://us-central1-titanlift-57f38.cloudfunctions.net`. Dacă adresa arată altfel (`…a.run.app`), copiază ce e înaintea `/scheduleRestPush`.
6. Pune fișierele pe GitHub (sau spune-mi să le pun eu).

## Dacă ceva nu merge
- Eroare „permission denied" la programare: în Google Cloud Console → IAM, contul de serviciu implicit are nevoie de rolurile *Cloud Tasks Enqueuer* și *Service Account User*.
- Pe telefon, la prima pauză pornită, acceptă cererea de notificări. Dacă ai refuzat: Setări iPhone → Notificări → TITANLIFT.
- Fără `vapidKey` și `functionsBaseUrl` completate, funcția rămâne oprită și aplicația folosește doar alertele locale.
