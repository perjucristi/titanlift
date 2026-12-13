/* TITANLIFT — mișcare & gesturi (Runda 2)
 * 1) tranziție scurtă la schimbarea tab-ului (doar la setActiveTab, nu la fiecare re-randare)
 * 2) intrare pentru ferestrele modale (doar când se deschid, nu când se re-randează)
 * 3) swipe în jos pe partea de sus a unui modal = îl închide (urmărește degetul 1:1, cu viteză)
 * Nu atinge date, localStorage, cloud.js sau service worker.
 */
(function () {
  "use strict";

  // 1) Tab enter -------------------------------------------------------------
  function patchSetActiveTab() {
    const orig = window.setActiveTab;
    if (typeof orig !== "function" || orig.__motion) return false;
    const wrapped = function (tabId) {
      const changed = !(typeof state !== "undefined" && state && state.activeTab === tabId);
      const r = orig.apply(this, arguments);
      if (changed) {
        const main = document.querySelector("main");
        if (main) {
          main.classList.remove("tab-enter");
          void main.offsetWidth; // repornește animația
          main.classList.add("tab-enter");
          main.addEventListener("animationend", () => main.classList.remove("tab-enter"), { once: true });
        }
      }
      return r;
    };
    wrapped.__motion = true;
    window.setActiveTab = wrapped;
    return true;
  }
  if (!patchSetActiveTab()) window.addEventListener("load", patchSetActiveTab);

  // 2) Modal enter -----------------------------------------------------------
  function addGrabber(backdrop) {
    const panel = backdrop.firstElementChild;
    if (!panel || panel.querySelector(":scope > .m-grabber")) return;
    if (getComputedStyle(panel).position === "static") panel.style.position = "relative";
    const gr = document.createElement("div");
    gr.className = "m-grabber";
    gr.setAttribute("aria-hidden", "true");
    panel.appendChild(gr);
  }
  const BACKDROP = "#modal-root > div, .swap-modal-backdrop";
  let rootOpen = false;
  function onMutations() {
    const root = document.getElementById("modal-root");
    const hasRoot = !!(root && root.firstElementChild);
    if (hasRoot && !rootOpen) root.firstElementChild.classList.add("m-enter");
    if (hasRoot) addGrabber(root.firstElementChild); // și după re-randări ale modalului
    rootOpen = hasRoot;
    document.querySelectorAll(".swap-modal-backdrop:not([data-m-seen])").forEach((b) => {
      b.setAttribute("data-m-seen", "1");
      b.classList.add("m-enter");
    });
    document.querySelectorAll(".swap-modal-backdrop").forEach(addGrabber);
  }
  new MutationObserver(onMutations).observe(document.documentElement, { childList: true, subtree: true });

  // 3) Swipe-down to dismiss -------------------------------------------------
  const ZONE = 72;            // px de sus ai panoului unde începe gestul
  const DISMISS_DIST = 110;   // px
  const DISMISS_VEL = 0.6;    // px/ms
  let g = null;

  const interactive = (el) => el.closest("button, a, input, select, textarea, label, canvas, [role='button']");

  document.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    const backdrop = e.target.closest && e.target.closest(BACKDROP);
    if (!backdrop) return;
    const panel = backdrop.firstElementChild;
    if (!panel || !panel.contains(e.target)) return;
    const onGrabber = !!e.target.closest(".m-grabber");
    const t = e.touches[0];
    const rect = panel.getBoundingClientRect();
    if (!onGrabber && (interactive(e.target) || t.clientY - rect.top > ZONE)) return;
    g = { backdrop, panel, y0: t.clientY, x0: t.clientX, dy: 0, t0: e.timeStamp, last: e.timeStamp, lastY: t.clientY, vel: 0, on: false };
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (!g) return;
    const t = e.touches[0];
    const dy = t.clientY - g.y0;
    const dx = t.clientX - g.x0;
    if (!g.on) {
      if (Math.abs(dx) > Math.abs(dy) || Math.abs(dy) < 6) return; // gest orizontal / prea mic
      g.on = true;
      g.backdrop.classList.add("m-dragging");
    }
    e.preventDefault();
    g.dy = dy > 0 ? dy : dy * 0.15; // elastic în sus
    const dt = Math.max(e.timeStamp - g.last, 1);
    g.vel = (t.clientY - g.lastY) / dt;
    g.last = e.timeStamp; g.lastY = t.clientY;
    g.panel.style.transform = `translateY(${g.dy}px)`;
    g.backdrop.style.opacity = String(Math.max(0.35, 1 - Math.max(g.dy, 0) / 420));
  }, { passive: false });

  function finish() {
    if (!g) return;
    const { backdrop, panel, dy, vel, on } = g;
    g = null;
    if (!on) return;
    backdrop.classList.remove("m-dragging");
    const dismiss = dy > DISMISS_DIST || (vel > DISMISS_VEL && dy > 30);
    const ease = "cubic-bezier(.23,1,.32,1)";
    if (dismiss) {
      panel.style.transition = `transform .2s ${ease}`;
      backdrop.style.transition = "opacity .2s ease-out";
      panel.style.transform = `translateY(${window.innerHeight}px)`;
      backdrop.style.opacity = "0";
      setTimeout(() => backdrop.click(), 190); // folosește handlerul existent de închidere
    } else {
      panel.style.transition = `transform .26s ${ease}`;
      backdrop.style.transition = "opacity .26s ease-out";
      panel.style.transform = "";
      backdrop.style.opacity = "";
      setTimeout(() => { panel.style.transition = ""; backdrop.style.transition = ""; }, 280);
    }
  }
  document.addEventListener("touchend", finish, { passive: true });
  document.addEventListener("touchcancel", finish, { passive: true });
})();
