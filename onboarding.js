/* TITANLIFT — ghid la prima deschidere (4 pași).
 * Apare o singură dată, doar dacă nu există antrenamente salvate. Cheie nouă: titan_onboarded_v1.
 * Nu modifică datele existente. Se poate redeschide din Profil → „Ghid rapid" (window.openTitanGuide()).
 */
(function () {
  "use strict";
  const KEY = "titan_onboarded_v1";
  const store = {
    get() { try { return localStorage.getItem(KEY) === "1"; } catch (_) { return false; } },
    set() { try { localStorage.setItem(KEY, "1"); } catch (_) {} }
  };

  const STEPS = [
    { n: "1", title: "Alege exercițiile", body: "Apasă Start, apoi „Adaugă exercițiu”. Poți căuta după nume sau grupă musculară și vezi cum se execută fiecare." },
    { n: "2", title: "Bifează seriile", body: "Scrie kilogramele și repetările, apoi apasă bifa. Pauza pornește singură, iar telefonul sună când s-a terminat." },
    { n: "3", title: "Urmărește progresul", body: "Pe Acasă vezi nivelul pe grupe musculare. La Exerciții → Detalii vezi graficul fiecărui exercițiu și recordurile." },
    { n: "4", title: "Păstrează-ți datele", body: "În Profil poți exporta tot progresul într-un fișier. Fă un export din când în când, ca să nu pierzi nimic." }
  ];

  function injectCSS() {
    if (document.getElementById("titan-guide-css")) return;
    const s = document.createElement("style");
    s.id = "titan-guide-css";
    s.textContent = `
      #titan-guide{position:fixed;inset:0;z-index:100000;background:#000;color:#F5F5F7;display:flex;flex-direction:column;
        padding:max(20px,env(safe-area-inset-top)) 24px max(24px,env(safe-area-inset-bottom));font-family:-apple-system,"SF Pro Text",system-ui,sans-serif;
        animation:tgFade .22s ease-out both}
      @keyframes tgFade{from{opacity:0}to{opacity:1}}
      html.nomotion #titan-guide{animation:none}
      #titan-guide .tg-top{display:flex;justify-content:space-between;align-items:center;min-height:44px}
      #titan-guide .tg-brand{font:800 18px/1 "Barlow Condensed",system-ui,sans-serif;letter-spacing:.16em}
      #titan-guide .tg-brand span{color:#C8F031}
      #titan-guide .tg-skip{background:none;border:0;color:#8E8E93;font-size:15px;min-height:44px;min-width:44px;padding:0 4px;cursor:pointer}
      #titan-guide .tg-body{flex:1;display:flex;flex-direction:column;justify-content:center;gap:18px}
      #titan-guide .tg-num{font:700 96px/1 -apple-system,"SF Pro Display",system-ui,sans-serif;color:#C8F031;font-variant-numeric:tabular-nums;letter-spacing:-.04em}
      #titan-guide .tg-title{font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-.02em;margin:0}
      #titan-guide .tg-text{font-size:17px;line-height:1.5;color:#8E8E93;margin:0;max-width:34ch}
      #titan-guide .tg-foot{display:flex;flex-direction:column;gap:18px}
      #titan-guide .tg-dots{display:flex;gap:8px;justify-content:center}
      #titan-guide .tg-dot{width:7px;height:7px;border-radius:50%;background:#2A2A2F}
      #titan-guide .tg-dot.on{background:#F5F5F7}
      #titan-guide .tg-btn{border:0;border-radius:14px;min-height:54px;font-size:17px;font-weight:700;background:#fff;color:#000;cursor:pointer;touch-action:manipulation}
      #titan-guide .tg-btn:active{transform:scale(.98)}
      #titan-guide .tg-back{background:none;border:0;color:#8E8E93;font-size:15px;min-height:44px;cursor:pointer}
    `;
    document.head.appendChild(s);
  }

  let root = null;
  function close(done) {
    if (done) store.set();
    if (root) { root.remove(); root = null; }
  }

  function render(i) {
    const st = STEPS[i];
    const last = i === STEPS.length - 1;
    root.innerHTML = `
      <div class="tg-top">
        <span class="tg-brand">TITAN<span>LIFT</span></span>
        <button type="button" class="tg-skip" data-act="skip">Sari</button>
      </div>
      <div class="tg-body">
        <div class="tg-num">${st.n}</div>
        <h2 class="tg-title">${st.title}</h2>
        <p class="tg-text">${st.body}</p>
      </div>
      <div class="tg-foot">
        <div class="tg-dots">${STEPS.map((_, k) => `<span class="tg-dot ${k === i ? "on" : ""}"></span>`).join("")}</div>
        <button type="button" class="tg-btn" data-act="next">${last ? "Începe primul antrenament" : "Înainte"}</button>
        ${i > 0 ? `<button type="button" class="tg-back" data-act="back">Înapoi</button>` : `<div style="min-height:44px"></div>`}
      </div>`;
    root.querySelector('[data-act="skip"]').onclick = () => close(true);
    root.querySelector('[data-act="next"]').onclick = () => {
      if (!last) return render(i + 1);
      close(true);
      try { if (typeof window.startNewWorkout === "function") window.startNewWorkout(); } catch (_) {}
    };
    const back = root.querySelector('[data-act="back"]');
    if (back) back.onclick = () => render(i - 1);
  }

  function open() {
    if (root) return;
    injectCSS();
    root = document.createElement("div");
    root.id = "titan-guide";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Ghid rapid TITANLIFT");
    document.body.appendChild(root);
    render(0);
  }
  window.openTitanGuide = open;

  // Prima deschidere: doar dacă nu există antrenamente și ghidul nu a fost văzut; așteaptă să se închidă ecranul de cont (cloud)
  function maybeAuto(tries) {
    if (store.get()) return;
    try { if (typeof state !== "undefined" && Array.isArray(state.workouts) && state.workouts.length > 0) { store.set(); return; } } catch (_) {}
    const cloudOpen = document.querySelector("#titan-cloud-overlay.open");
    if (cloudOpen) { if (tries < 600) setTimeout(() => maybeAuto(tries + 1), 1500); return; }
    open();
  }
  window.addEventListener("load", () => setTimeout(() => maybeAuto(0), 1800));
})();
