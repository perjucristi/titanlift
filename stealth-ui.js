// ============================================================================
// TITANLIFT — STEALTH OLED 5.1 (ZERO-LAG MOBILE + ARCHITECTURAL STUDIO)
// Fix: Elimină bucla MutationObserver + elimină blur-ul greu la scroll pe mobil
// ============================================================================
(() => {
  const DASH_VIEW_SESSION_KEY = "titanlift_dash_view_v5";
  let lastAnimatedTab = null;
  let scrollRaf = 0;
  let scrollDimTimer = null;
  let spotlightOpen = false;
  let spotlightQuery = "";
  let isInternalMutation = false;

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function norm(str) {
    return String(str || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function formatDurationCompact(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    if (s <= 0) return "—";
    if (s < 60) return `${s}s`;
    const mins = Math.round(s / 60);
    if (mins >= 60) {
      const h = Math.floor(mins / 60), m = mins % 60;
      return m > 0 ? `${h}h ${m}m` : `${h}h`;
    }
    return `${mins} min`;
  }

  function formatShortRoDate(raw) {
    if (!raw) return "";
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return "";
    try { return d.toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric" }); }
    catch { return String(raw).slice(0, 10); }
  }

  function getDashViewMode() {
    try {
      const v = sessionStorage.getItem(DASH_VIEW_SESSION_KEY);
      if (v === "history") return "overview";
      if (v && ["all", "overview", "anatomy"].includes(v)) return v;
    } catch {}
    return "overview";
  }

  function setDashViewMode(mode) {
    try { sessionStorage.setItem(DASH_VIEW_SESSION_KEY, mode); } catch {}
    runGuarded(() => applyDashboardFocusFilter(true));
  }

  function runGuarded(fn) {
    if (isInternalMutation) return;
    isInternalMutation = true;
    try { fn(); } finally {
      queueMicrotask(() => { isInternalMutation = false; });
    }
  }

  // --------------------------------------------------------------------------
  // 1. ATMOSFERĂ OLED & STILURI OPTIMIZATE PENTRU 60/120 FPS PE TELEFON
  // --------------------------------------------------------------------------
  function ensureAmbientLayers() {
    if (!document.getElementById("tsui-ambient-glow")) {
      const glow = document.createElement("div");
      glow.id = "tsui-ambient-glow";
      glow.setAttribute("aria-hidden", "true");
      document.body.prepend(glow);
    }
    if (!document.getElementById("tsui-scroll-progress")) {
      const bar = document.createElement("div");
      bar.id = "tsui-scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }
  }

  function injectStealthStyles() {
    if (document.getElementById("tsui-stealth-styles-v51")) return;
    ["tsui-stealth-styles", "tsui-stealth-styles-v4", "tsui-stealth-styles-v5"].forEach((id) => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    const style = document.createElement("style");
    style.id = "tsui-stealth-styles-v51";
    style.textContent = `
      :root {
        --tl-oled: #050507;
        --tl-surface: rgba(15, 16, 22, 0.94);
        --tl-surface-recessed: #0A0B0F;
        --tl-orange: #FF4D00;
        --tl-orange-bright: #FF6B24;
        --tl-copper: #FF8A4C;
        --tl-rim: rgba(255, 255, 255, 0.11);
        --tl-border: rgba(255, 255, 255, 0.065);
      }

      body { background-color: var(--tl-oled) !important; text-rendering: optimizeLegibility; }
      #app > .min-h-screen { background-color: transparent !important; position: relative; z-index: 1; }

      #tsui-ambient-glow {
        position: fixed; top: 0; left: 0; right: 0; height: 440px; pointer-events: none; z-index: 0;
        background:
          radial-gradient(ellipse 72% 46% at 50% -10%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.165) 0%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.04) 46%, transparent 76%),
          radial-gradient(ellipse 38% 28% at 90% 6%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.065) 0%, transparent 70%);
      }

      #tsui-scroll-progress {
        position: fixed; top: 0; left: 0; height: 2px; width: 0%; z-index: 50; pointer-events: none; opacity: 0;
        background: linear-gradient(90deg, var(--tp-accent, #FF4D00) 0%, var(--tp-accent-soft, #FF8A4C) 100%);
        transition: opacity 200ms ease;
      }
      body.tsui-scrolled #tsui-scroll-progress { opacity: 0.95; }

      main.max-w-6xl { max-width: 1060px !important; padding: 20px 16px 0 !important; }
      @media (min-width: 768px) { main.max-w-6xl { padding: 28px 26px 0 !important; } }

      main > .space-y-6 > :not([hidden]) ~ :not([hidden]),
      main > .space-y-5 > :not([hidden]) ~ :not([hidden]) { margin-top: 22px !important; }
      @media (min-width: 768px) {
        main > .space-y-6 > :not([hidden]) ~ :not([hidden]),
        main > .space-y-5 > :not([hidden]) ~ :not([hidden]) { margin-top: 26px !important; }
      }

      /* Carduri OLED curate — FĂRĂ backdrop-filter pe mobil (zero lag la scroll/swipe!) */
      .card-clean, .surface-card, .anatomy-card, .thc-vol-card, .twt-card, .smart-prop-section {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0) 34%), var(--tl-surface) !important;
        border: 1px solid var(--tl-border) !important;
        border-top-color: var(--tl-rim) !important;
        border-radius: 24px !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.075), 0 16px 36px -22px rgba(0, 0, 0, 0.92) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      .hero-radial-card {
        background:
          radial-gradient(ellipse 88% 72% at 96% -6%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.19) 0%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.04) 44%, transparent 74%),
          linear-gradient(180deg, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.065) 0%, rgba(16, 17, 23, 0.96) 38%, rgba(11, 12, 16, 0.98) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.085) !important;
        border-top-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.36) !important;
        border-radius: 26px !important;
        box-shadow: inset 0 1px 0 rgba(255, 175, 130, 0.2), 0 20px 44px -22px rgba(0, 0, 0, 0.94) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      /* Blur-ul de sticlă pe carduri rămâne activ doar pe Desktop (ecran mare + mouse) */
      @media (min-width: 1024px) and (hover: hover) {
        .card-clean, .surface-card, .anatomy-card, .thc-vol-card, .twt-card, .smart-prop-section {
          background-color: rgba(15, 16, 22, 0.84) !important;
          backdrop-filter: blur(16px) !important;
          -webkit-backdrop-filter: blur(16px) !important;
        }
      }

      .thc-kpi, .thc-group-row, .twt-kpi, .twt-form-row, .twt-chart-box, .twp-live-cell,
      .smart-prop-card, .workout-pr-bar, .tsui-xp-strip, .tsui-nutri-rings-box,
      .tsui-journal-card, .anatomy-detail-panel {
        background-color: rgba(10, 11, 15, 0.88) !important;
        border-color: rgba(255, 255, 255, 0.06) !important;
      }
      .card-divider { border-top: 1px solid rgba(255, 255, 255, 0.052) !important; }

      /* Slidere custom de precizie */
      input[type="range"] {
        -webkit-appearance: none; appearance: none; height: 6px; border-radius: 999px; outline: none;
        background: linear-gradient(90deg, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.48) 0%, rgba(255, 255, 255, 0.1) 100%);
      }
      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none; appearance: none; width: 20px; height: 20px; border-radius: 999px;
        background: #FFFFFF; border: 3px solid var(--tp-accent, #FF4D00); cursor: pointer;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.65);
      }
      input[type="range"]::-moz-range-thumb {
        width: 18px; height: 18px; border-radius: 999px; background: #FFFFFF;
        border: 3px solid var(--tp-accent, #FF4D00); cursor: pointer;
      }

      /* Bara de Focus pe Dashboard */
      .tsui-dash-focus-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        padding: 5px; border-radius: 18px; background: rgba(14, 15, 20, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.075);
      }
      .tsui-dash-pills { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; width: 100%; }
      @media (min-width: 640px) { .tsui-dash-pills { width: auto; display: inline-flex; } }
      .tsui-dash-pill {
        border: none; background: transparent; color: #8A8F98; font-size: 12.5px; font-weight: 700;
        min-height: 40px; padding: 8px 14px; border-radius: 13px; cursor: pointer; white-space: nowrap; text-align: center;
        -webkit-tap-highlight-color: transparent; touch-action: manipulation;
      }
      .tsui-dash-pill.active {
        background: linear-gradient(180deg, var(--tp-accent-bright, #FF641F) 0%, var(--tp-accent-deep, #E64500) 100%);
        color: #FFFFFF;
      }
      .tsui-dash-hidden { display: none !important; }

      /* Quick Command Spotlight (Ctrl+K) */
      .tsui-cmd-trigger {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 9px;
        border-radius: 11px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.09);
        color: #A1A1AA; font-size: 11px; font-weight: 700; cursor: pointer; flex-shrink: 0; touch-action: manipulation;
      }
      .tsui-cmd-kbd { display: none; font-size: 10px; padding: 1px 5px; border-radius: 5px; background: rgba(255, 255, 255, 0.07); color: #71717A; }
      @media (min-width: 1024px) { .tsui-cmd-kbd { display: inline-block; } }

      #tsui-spotlight-backdrop {
        position: fixed; inset: 0; z-index: 10015; background: rgba(4, 4, 7, 0.86);
        display: flex; align-items: flex-start; justify-content: center;
        padding: calc(44px + env(safe-area-inset-top, 0px)) 14px 20px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      .tsui-spot-box {
        width: 100%; max-width: 520px; background: #111218;
        border: 1px solid rgba(255, 255, 255, 0.13); border-radius: 22px; overflow: hidden;
        display: flex; flex-direction: column; max-height: 76dvh; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.9);
      }
      .tsui-spot-head { display: flex; align-items: center; gap: 10px; padding: 13px 15px; border-bottom: 1px solid rgba(255, 255, 255, 0.07); }
      .tsui-spot-input { flex: 1; min-width: 0; background: transparent; border: none; outline: none; color: #FFF; font-size: 15px; font-weight: 600; }
      .tsui-spot-input::placeholder { color: #71717A; }
      .tsui-spot-list { overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 4px; }
      .tsui-spot-section { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #71717A; padding: 8px 10px 4px; }
      .tsui-spot-item {
        width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 12px; border-radius: 13px; background: transparent; border: 1px solid transparent;
        color: #F5F5F7; font-size: 13px; font-weight: 700; text-align: left; cursor: pointer;
      }
      .tsui-spot-item:hover { background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.14); border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.35); }
      .tsui-spot-meta { font-size: 11px; font-weight: 600; color: #8E8E93; flex-shrink: 0; }

      /* Header & Floating Dock ușor pe mobil (fără blur greu care blochează swipe-ul) */
      .ios-glass-header {
        background: rgba(7, 7, 11, 0.92) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.065) !important;
        backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;
      }

      @media (max-width: 1023px) {
        nav.ios-glass-tabbar, nav.ios-glass-tabbar[data-titan-bottom-nav="true"] {
          background: linear-gradient(180deg, rgba(5, 5, 7, 0) 0%, rgba(5, 5, 7, 0.85) 50%, rgba(5, 5, 7, 0.98) 100%) !important;
          border-top: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
          padding: 4px 10px calc(10px + env(safe-area-inset-bottom, 0px)) !important; box-shadow: none !important;
        }
        nav.ios-glass-tabbar > div {
          background: rgba(18, 19, 26, 0.96) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          border-top-color: rgba(255, 255, 255, 0.16) !important;
          border-radius: 22px !important; padding: 6px 4px !important;
          backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.88) !important;
        }
        .ios-tab-btn { border-radius: 15px; padding: 5px 2px !important; touch-action: manipulation; }
        .ios-tab-btn .tab-indicator { display: none !important; }
        .ios-tab-btn.is-active {
          background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16) !important;
          color: var(--tp-accent-bright, #FF5E1A) !important;
        }
      }

      /* Input-uri, Butoane & Grila Exerciții */
      .input-premium {
        background-color: var(--tl-surface-recessed) !important; border: 1px solid rgba(255, 255, 255, 0.085) !important;
        border-radius: 14px !important;
      }
      .input-premium:focus {
        background-color: #12131A !important; border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.85) !important;
        box-shadow: 0 0 0 3px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16) !important;
      }
      .btn-primary {
        border-radius: 14px !important;
        background-image: linear-gradient(180deg, var(--tp-accent-bright, #FF641F) 0%, var(--tp-accent-deep, #E64500) 100%) !important;
        border-top: 1px solid rgba(255, 255, 255, 0.24) !important;
        touch-action: manipulation;
      }
      .btn-secondary {
        border-radius: 14px !important; background: rgba(255, 255, 255, 0.05) !important;
        border-color: rgba(255, 255, 255, 0.085) !important; touch-action: manipulation;
      }
      .set-row-completed {
        background: linear-gradient(90deg, rgba(34, 197, 94, 0.14) 0%, rgba(19, 34, 25, 0.82) 65%) !important;
        border-color: rgba(34, 197, 94, 0.28) !important;
      }

      .exercises-grid { gap: 14px !important; }
      @media (min-width: 768px) { .exercises-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 18px !important; } }
      .exercise-card {
        border-radius: 22px !important; background: #12131A !important;
        border: 1px solid rgba(255, 255, 255, 0.07) !important; border-top-color: rgba(255, 255, 255, 0.12) !important;
      }

      /* Pastile plutitoare ușoare + ferire automată de cronometrul de pauză */
      #titan-floating-bar { transition: bottom 220ms ease, opacity 180ms ease; }
      body.tsui-is-scrolling #titan-floating-bar { opacity: 0.45; }
      #titan-cloud-pill, #titan-duel-pill {
        background: rgba(15, 16, 22, 0.94) !important; border: 1px solid rgba(255, 255, 255, 0.11) !important;
        backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
      }
      #titan-duel-pill {
        border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.45) !important;
        background: rgba(32, 18, 14, 0.95) !important;
      }
      @media (max-width: 768px) {
        #titan-floating-bar { right: 12px !important; bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important; }
        body.tsui-rest-pill-visible #titan-floating-bar { bottom: calc(156px + env(safe-area-inset-bottom, 0px)) !important; }
        body.tsui-tab-tracker main { padding-bottom: 60px !important; }
        .floating-rest-pill { bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important; border-radius: 20px !important; }
      }
      @media (min-width: 1024px) { body.tsui-rest-pill-visible #titan-floating-bar { bottom: 92px !important; } }

      .tsui-ico { display: inline-block; width: 1.05em; height: 1.05em; vertical-align: -0.17em; flex-shrink: 0; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
      .tsui-ico-orange { color: var(--tp-accent-bright, #FF5E1A); }
      .tsui-ico-green  { color: #22C55E; }
      .tsui-ico-amber  { color: #F59E0B; }

      /* Bottom Sheet iOS pe mobil */
      @media (max-width: 640px) {
        #modal-root > .fixed.inset-0, #titan-cloud-overlay { align-items: flex-end !important; padding: 0 !important; }
        #modal-root > .fixed.inset-0 > div, #modal-root > .fixed.inset-0 > form, #titan-cloud-overlay .tc-card {
          width: 100% !important; max-width: 100% !important; border-radius: 26px 26px 0 0 !important; border-bottom: none !important;
          max-height: 89dvh !important; padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px)) !important; position: relative;
        }
        #modal-root > .fixed.inset-0 > div::before, #modal-root > .fixed.inset-0 > form::before, #titan-cloud-overlay .tc-card::before {
          content: ""; position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
          width: 38px; height: 4px; border-radius: 999px; background: rgba(255, 255, 255, 0.24); z-index: 25; pointer-events: none;
        }
      }

      /* Inel XP, Activity Rings, Jurnal Compact & Siluetă Duel */
      .tsui-xp-strip { display: flex; align-items: center; gap: 14px; padding: 13px 15px; border-radius: 18px; }
      .tsui-ring-wrap { position: relative; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .tsui-ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
      .tsui-ring-pct { font-family: "Barlow Condensed", sans-serif; font-size: 17px; font-weight: 800; color: #F5F5F7; line-height: 1; font-variant-numeric: tabular-nums; }

      .tsui-nutri-rings-box { display: flex; align-items: center; gap: 18px; padding: 15px; border-radius: 18px; }
      @media (max-width: 420px) { .tsui-nutri-rings-box { gap: 13px; padding: 13px; } }
      .tsui-nutri-legend { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
      .tsui-nutri-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
      .tsui-nutri-lbl { display: inline-flex; align-items: center; gap: 7px; color: #A1A1AA; font-weight: 600; }
      .tsui-nutri-dot { width: 8px; height: 8px; border-radius: 999px; flex-shrink: 0; }
      .tsui-nutri-val { font-family: "Barlow Condensed", sans-serif; font-size: 18px; font-weight: 800; color: #F5F5F7; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .tsui-nutri-val small { font-family: "Plus Jakarta Sans", sans-serif; font-size: 10.5px; font-weight: 600; color: #8E8E93; }

      .tsui-journal-list { display: flex; flex-direction: column; gap: 10px; }
      .tsui-journal-card { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-radius: 18px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .tsui-journal-main { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 6px; }
      .tsui-journal-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .tsui-journal-title { font-size: 14px; font-weight: 800; color: #F5F5F7; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .tsui-journal-more { min-height: 44px; border-radius: 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); color: #F5F5F7; font-size: 13px; font-weight: 700; cursor: pointer; }
      .tsui-journal-date { font-size: 11px; font-weight: 600; color: #8E8E93; flex-shrink: 0; font-variant-numeric: tabular-nums; }
      .tsui-journal-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; font-size: 11.5px; color: #A1A1AA; font-variant-numeric: tabular-nums; }
      .tsui-journal-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 8px; background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.14); color: var(--tp-accent-soft, #FF7A40); font-weight: 700; font-size: 11px; }
      .tsui-journal-actions { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .tsui-j-icon-btn { width: 40px; height: 40px; border-radius: 12px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.08); color: #A1A1AA; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; cursor: pointer; }
      .tsui-journal-chevron { font-size: 18px; font-weight: 700; color: #71717A; padding-left: 2px; }

      .tsui-duel-dual { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-width: 320px; margin: 4px auto 8px; }
      .tsui-duel-fig { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .tsui-duel-fig svg { width: 100%; max-width: 142px; height: auto; overflow: visible; display: block; }
      .tsui-duel-caption { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #94A3B8; }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 2. BARA DE FOCUS PE DASHBOARD (FĂRĂ RESCRIERE INUTILĂ!)
  // --------------------------------------------------------------------------
  function applyDashboardFocusFilter(forceRedraw = false) {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    const container = document.querySelector("main > .space-y-6");
    if (!container) return;
    const hero = container.querySelector("section.hero-radial-card");
    if (!hero) return;

    const mode = getDashViewMode();
    let bar = document.getElementById("tsui-dash-focus-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "tsui-dash-focus-bar";
      bar.className = "tsui-dash-focus-bar";
      bar.setAttribute("role", "tablist");
      hero.insertAdjacentElement("afterend", bar);
      forceRedraw = true;
    }

    // FIX CRITIC: Rescriem innerHTML DOAR când se schimbă efectiv modul (oprește bucla 60 FPS!)
    if (forceRedraw || bar.dataset.renderedMode !== mode) {
      bar.dataset.renderedMode = mode;
      const tabs = [
        { id: "overview", label: "Esențial" },
        { id: "anatomy", label: "Analiză" },
        { id: "all", label: "Toate" }
      ];
      bar.innerHTML = `
        <div class="tsui-dash-pills">
          ${tabs.map((t) => `<button type="button" class="tsui-dash-pill ${mode === t.id ? "active" : ""}" data-dash-view="${t.id}">${t.label}</button>`).join("")}
        </div>
      `;
      bar.querySelectorAll("[data-dash-view]").forEach((btn) => {
        btn.onclick = () => setDashViewMode(btn.dataset.dashView);
      });
    }

    Array.from(container.children).forEach((child) => {
      if (child === hero || child === bar) {
        child.classList.remove("tsui-dash-hidden");
        return;
      }
      const id = child.id || "";
      const isCommand = id === "tpro-command-card";
      const isAnatomy = child.classList.contains("anatomy-card");
      const isWeeklyVol = id === "thc-weekly-volume-card";
      const isMuscleGrid = child.classList.contains("grid") && Boolean(child.querySelector("h3")?.textContent?.includes("Nivel pe Grupe"));
      const isVolChart = Boolean(child.querySelector("h3")?.textContent?.includes("Evoluția Volumului"));
      const isHeatmap = Boolean(child.querySelector(".consistency-heatmap-grid"));

      let visible = true;
      if (mode === "overview") visible = isVolChart || isHeatmap;
      else if (mode === "anatomy") visible = isCommand || isAnatomy || isWeeklyVol || isMuscleGrid;

      child.classList.toggle("tsui-dash-hidden", !visible);
    });
  }

  // --------------------------------------------------------------------------
  // 3. QUICK COMMAND SPOTLIGHT (CTRL+K / BUTON LUPĂ ÎN HEADER)
  // --------------------------------------------------------------------------
  function closeSpotlight() {
    spotlightOpen = false;
    const el = document.getElementById("tsui-spotlight-backdrop");
    if (el) el.remove();
  }

  function openSpotlight() {
    if (typeof state === "undefined" || !state.profile) return;
    closeSpotlight();
    spotlightOpen = true;
    spotlightQuery = "";

    const backdrop = document.createElement("div");
    backdrop.id = "tsui-spotlight-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.onclick = (e) => { if (e.target === backdrop) closeSpotlight(); };
    backdrop.innerHTML = `
      <div class="tsui-spot-box">
        <div class="tsui-spot-head">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--tp-accent-bright,#FF6B24)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="tsui-spot-input" class="tsui-spot-input" placeholder="Caută exercițiu, tab, greutate (ex. 100)..." autocomplete="off" />
          <button type="button" id="tsui-spot-close" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#A1A1AA;border-radius:8px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;">ESC</button>
        </div>
        <div class="tsui-spot-list" id="tsui-spot-list"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = backdrop.querySelector("#tsui-spot-input");
    const listEl = backdrop.querySelector("#tsui-spot-list");
    backdrop.querySelector("#tsui-spot-close").onclick = closeSpotlight;

    const renderResults = () => {
      const q = norm(spotlightQuery);
      const items = [];
      const numMatch = spotlightQuery.trim().match(/^(\d{2,3}(?:[.,]\d)?)\s*(?:kg)?$/i);
      if (numMatch) {
        const wVal = Math.min(400, Math.max(20, parseFloat(numMatch[1].replace(",", "."))));
        items.push({ section: "Acțiune Instant 3D", label: `Încarcă ${wVal} kg pe Bara Olimpică 3D`, meta: "Discuri 3D", run: () => window.openPlatesWithWeight?.(wVal) });
      }
      const quickActions = [
        { label: "Pornește / Continuă Antrenament", meta: "Workout", keys: "start workout antrenament sala", run: () => window.startNewWorkout?.() },
        { label: "Bara Olimpică 3D (Eleiko Studio)", meta: "Discuri", keys: "discuri 3d bara plate", run: () => window.setActiveTab?.("plates") },
        { label: "Pași, TDEE & Jurnal Greutate 7z", meta: "Nutriție", keys: "pasi calorii mentinere greutate tdee", run: () => window.setActiveTab?.("nutrition") },
        { label: "Cardio & Pace Calculator", meta: "Cardio", keys: "cardio alergare pace 5k 10k", run: () => window.setActiveTab?.("cardio") },
        { label: "Profil, Card 3D Titanium & Trofee", meta: "Profil", keys: "profil trofee medalii teme backup", run: () => window.setActiveTab?.("studio") },
        { label: "Pornește Timer Pauză 90s", meta: "Timer", keys: "pauza timer 90 cronometru", run: () => { window.setActiveTab?.("tracker"); window.startRestTimer?.(90); } }
      ];
      quickActions.forEach((a) => {
        if (!q || norm(a.label).includes(q) || a.keys.includes(q)) items.push({ section: "Navigare & Acțiuni Rapide", label: a.label, meta: a.meta, run: a.run });
      });
      if (q && Array.isArray(state.exercises)) {
        state.exercises
          .filter((ex) => norm(ex.name).includes(q) || norm(ex.primaryMuscle).includes(q) || norm(ex.subGroup).includes(q))
          .slice(0, 8)
          .forEach((ex) => items.push({ section: "Exerciții", label: ex.name, meta: ex.primaryMuscle, run: () => window.openExerciseDetail?.(ex.id) }));
      }
      if (!items.length) {
        listEl.innerHTML = `<div style="padding:20px;text-align:center;font-size:12.5px;color:#8E8E93;">Niciun rezultat pentru „${esc(spotlightQuery)}”.</div>`;
        return;
      }
      let lastSec = "";
      listEl.innerHTML = items.map((it, idx) => {
        const sh = it.section !== lastSec ? `<div class="tsui-spot-section">${esc(it.section)}</div>` : "";
        lastSec = it.section;
        return `${sh}<button type="button" class="tsui-spot-item" data-spot-idx="${idx}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.label)}</span><span class="tsui-spot-meta">${esc(it.meta)}</span></button>`;
      }).join("");
      listEl.querySelectorAll("[data-spot-idx]").forEach((btn) => {
        btn.onclick = () => { const it = items[parseInt(btn.dataset.spotIdx, 10)]; closeSpotlight(); it?.run?.(); };
      });
    };

    renderResults();
    input.oninput = (e) => { spotlightQuery = e.target.value || ""; renderResults(); };
    input.onkeydown = (e) => {
      if (e.key === "Enter") listEl.querySelector("[data-spot-idx]")?.click();
      else if (e.key === "Escape") closeSpotlight();
    };
    setTimeout(() => input.focus(), 20);
  }

  function injectHeaderSpotlightButton() {
    if (typeof state === "undefined" || !state.profile) return;
    const header = document.querySelector("header.ios-glass-header");
    if (!header || document.getElementById("tsui-cmd-btn")) return;
    const startBtn = header.querySelector('button[onclick="startNewWorkout()"]');
    if (!startBtn || !startBtn.parentElement) return;

    const btn = document.createElement("button");
    btn.id = "tsui-cmd-btn";
    btn.type = "button";
    btn.className = "tsui-cmd-trigger";
    btn.title = "Căutare rapidă (Ctrl+K)";
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><span class="tsui-cmd-kbd">Ctrl K</span>`;
    btn.onclick = openSpotlight;
    startBtn.parentElement.insertBefore(btn, startBtn.parentElement.firstChild);
  }

  // --------------------------------------------------------------------------
  // 4. ICONIȚE VECTORIALE SVG (DOAR PE ELEMENTE NOI, FĂRĂ SCANARE INFINITĂ)
  // --------------------------------------------------------------------------
  const EMOJI_SVG_MAP = {
    "⚡": { cls: "tsui-ico tsui-ico-orange", d: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>` },
    "⚖️": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0Z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0Z"/><path d="M8 21h8"/>` },
    "⚖":  { cls: "tsui-ico tsui-ico-orange", d: `<path d="M12 3v18"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a2 2 0 0 1-4 0Z"/><path d="M17 14l2-7 2 7a2 2 0 0 1-4 0Z"/><path d="M8 21h8"/>` },
    "📈": { cls: "tsui-ico tsui-ico-orange", d: `<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>` },
    "🕒": { cls: "tsui-ico", d: `<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>` },
    "⏱":  { cls: "tsui-ico tsui-ico-orange", d: `<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>` },
    "📌": { cls: "tsui-ico tsui-ico-amber", d: `<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>` },
    "💿": { cls: "tsui-ico tsui-ico-orange", d: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>` },
    "📸": { cls: "tsui-ico", d: `<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>` },
    "🗑":  { cls: "tsui-ico", d: `<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>` },
    "🗑️": { cls: "tsui-ico", d: `<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>` },
    "⚔️": { cls: "tsui-ico tsui-ico-orange", d: `<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>` },
    "⚔":  { cls: "tsui-ico tsui-ico-orange", d: `<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>` },
    "🔥": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>` },
    "🏆": { cls: "tsui-ico tsui-ico-amber", d: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>` },
    "🔴": { cls: "tsui-ico tsui-ico-orange", d: `<circle cx="12" cy="12" r="4"/>` },
    "🚀": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>` },
    "🔗": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>` }
  };

  const EMOJI_KEYS = Object.keys(EMOJI_SVG_MAP).sort((a, b) => b.length - a.length);
  const EMOJI_REGEX = new RegExp(EMOJI_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "OPTION", "TITLE", "CODE", "PRE", "NOSCRIPT"]);

  function createSvgIconElement(token) {
    const spec = EMOJI_SVG_MAP[token];
    if (!spec) return document.createTextNode(token);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", spec.cls);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = spec.d;
    return svg;
  }

  function replaceEmojisWithCrispIcons(rootEl) {
    const root = rootEl || document.body;
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const val = node.nodeValue;
        if (!val || !EMOJI_REGEX.test(val)) return NodeFilter.FILTER_REJECT;
        EMOJI_REGEX.lastIndex = 0;
        const p = node.parentElement;
        if (!p || SKIP_TAGS.has(p.tagName) || p.closest("svg")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    for (const tn of nodes) {
      const text = tn.nodeValue || "";
      EMOJI_REGEX.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0, match;
      while ((match = EMOJI_REGEX.exec(text)) !== null) {
        if (match.index > lastIdx) frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        frag.appendChild(createSvgIconElement(match[0]));
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < text.length) frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
    }
  }

  // --------------------------------------------------------------------------
  // 5. CURBE SMOOTH BEZIER PE GRAFICE, DUEL SILHOUETTE, JURNAL & RINGS
  // --------------------------------------------------------------------------
  function buildMonotonicBezierPath(pts) {
    if (pts.length < 2) return "";
    if (pts.length === 2) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
    const n = pts.length, dx = [], dy = [], slopes = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = Math.max(0.001, pts[i + 1].x - pts[i].x); dy[i] = pts[i + 1].y - pts[i].y; slopes[i] = dy[i] / dx[i]; }
    const tangents = new Array(n); tangents[0] = slopes[0]; tangents[n - 1] = slopes[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (slopes[i - 1] * slopes[i] <= 0) tangents[i] = 0;
      else { const w1 = 2 * dx[i] + dx[i - 1], w2 = dx[i] + 2 * dx[i - 1]; tangents[i] = (w1 + w2) / (w1 / slopes[i - 1] + w2 / slopes[i]); }
    }
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i] / 3;
      d += ` C ${(pts[i].x + h).toFixed(1)} ${(pts[i].y + tangents[i] * h).toFixed(1)}, ${(pts[i + 1].x - h).toFixed(1)} ${(pts[i + 1].y - tangents[i + 1] * h).toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
    }
    return d;
  }

  function upgradeChartsToSmoothCurves() {
    const ns = "http://www.w3.org/2000/svg";
    document.querySelectorAll("svg.thc-chart-svg, svg.twt-svg").forEach((svg) => {
      if (svg.dataset.tsuiSmooth === "true") return;
      svg.dataset.tsuiSmooth = "true";
      let primarySmoothD = null, primaryPts = null;
      Array.from(svg.querySelectorAll("polyline")).forEach((pl) => {
        const pts = String(pl.getAttribute("points") || "").trim().split(/\s+/).map((p) => p.split(",").map(Number)).filter((p) => p.length === 2 && Number.isFinite(p[0])).map(([x, y]) => ({ x, y }));
        if (pts.length < 3) return;
        const smoothD = buildMonotonicBezierPath(pts);
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", smoothD);
        ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "style"].forEach((a) => { const v = pl.getAttribute(a); if (v !== null) path.setAttribute(a, v); });
        if ((pl.getAttribute("stroke") || "").toUpperCase().includes("FF4D00")) { primarySmoothD = smoothD; primaryPts = pts; }
        pl.replaceWith(path);
      });
      if (primarySmoothD && primaryPts && primaryPts.length >= 3) {
        const areaPath = Array.from(svg.querySelectorAll("path")).find((p) => String(p.getAttribute("fill") || "").startsWith("url("));
        if (areaPath) {
          const baseMatch = (areaPath.getAttribute("d") || "").match(/^M\s+[\d.-]+\s+([\d.-]+)/);
          const baseY = baseMatch ? baseMatch[1] : (primaryPts[0].y + 40).toFixed(1);
          const curveNoM = primarySmoothD.replace(/^M\s+[\d.-]+\s+[\d.-]+/, "");
          areaPath.setAttribute("d", `M ${primaryPts[0].x.toFixed(1)} ${baseY} L ${primaryPts[0].x.toFixed(1)} ${primaryPts[0].y.toFixed(1)}${curveNoM} L ${primaryPts[primaryPts.length - 1].x.toFixed(1)} ${baseY} Z`);
        }
      }
    });
  }

  const HUMAN_SIL = `M 100 14 C 111 14,116 22,116 33 C 116 42,111 50,107 53 L 108 64 C 118 68,132 71,144 76 C 155 81,160 93,159 108 C 162 126,165 144,165 158 C 171 174,176 194,179 214 C 183 223,184 235,179 242 C 175 246,170 242,168 234 L 166 220 C 160 202,153 182,148 164 C 145 150,143 135,139 120 C 138 136,132 156,128 176 C 127 186,133 196,135 212 C 139 236,137 268,131 298 C 130 305,131 312,133 322 C 136 338,133 360,126 382 C 126 390,132 398,133 404 C 133 409,123 411,114 409 C 109 408,108 402,110 392 L 112 380 C 108 358,107 334,110 310 C 108 296,105 266,102 224 C 101 218,99 218,98 224 C 95 266,92 296,90 310 C 93 334,92 358,88 380 L 90 392 C 92 402,91 408,86 409 C 77 411,67 409,67 404 C 68 398,74 390,74 382 C 67 360,64 338,67 322 C 69 312,70 305,69 298 C 63 268,61 236,65 212 C 67 196,73 186,72 176 C 68 156,62 136,61 120 C 57 135,55 150,52 164 C 47 182,40 202,34 220 L 32 234 C 30 242,25 246,21 242 C 16 235,17 223,21 214 C 24 194,29 174,35 158 C 35 144,38 126,41 108 C 40 93,45 81,56 76 C 68 71,82 68,92 64 L 93 53 C 89 50,84 42,84 33 C 84 22,89 14,100 14 Z`;

  function buildDuelZoneAttrs(colorHex) {
    const c = String(colorHex || "#334155").trim().toUpperCase();
    if (!c || c === "#334155" || c === "#2A3347") return `fill="#2A3347" fill-opacity="0.94" stroke="#64748B" stroke-width="1.1"`;
    return `fill="${c}" fill-opacity="0.92" stroke="${c === "#FF6B00" ? "#FFD600" : "#FFFFFF"}" stroke-width="1.15"`;
  }

  function upgradeDuelSilhouette() {
    const oldSvg = document.querySelector("#titan-duel-overlay svg.td-svg");
    if (!oldSvg) return;
    const paths = oldSvg.querySelectorAll("path");
    const aShoulders = buildDuelZoneAttrs(oldSvg.querySelector('ellipse[cx="62"]')?.getAttribute("fill"));
    const aChest = buildDuelZoneAttrs(paths[0]?.getAttribute("fill"));
    const aBack = buildDuelZoneAttrs(paths[1]?.getAttribute("fill"));
    const aArms = buildDuelZoneAttrs(oldSvg.querySelector('rect[x="44"]')?.getAttribute("fill"));
    const aLegs = buildDuelZoneAttrs(oldSvg.querySelector('rect[x="73"]')?.getAttribute("fill"));
    const wrap = document.createElement("div");
    wrap.className = "tsui-duel-dual";
    wrap.innerHTML = `
      <div class="tsui-duel-fig"><svg viewBox="0 0 200 420"><path d="${HUMAN_SIL}" fill="#161C29" stroke="rgba(186,230,253,0.68)" stroke-width="1.5" /><g ${aShoulders}><path d="M 64 78 C 53 80,45 88,43 102 C 42 110,45 117,51 120 C 57 115,62 105,65 92 Z" /><path d="M 136 78 C 147 80,155 88,157 102 C 158 110,155 117,149 120 C 143 115,138 105,135 92 Z" /></g><g ${aChest}><path d="M 98 85 C 86 84,72 87,65 95 C 63 103,65 114,71 120 C 79 125,92 124,98 118 Z" /><path d="M 102 85 C 114 84,128 87,135 95 C 137 103,135 114,129 120 C 121 125,108 124,102 118 Z" /></g><g ${aArms}><path d="M 51 122 C 44 124,40 135,39 148 C 39 156,43 161,49 161 C 54 156,57 143,57 129 Z" /><path d="M 149 122 C 156 124,160 135,161 148 C 161 156,157 161,151 161 C 146 156,143 143,143 129 Z" /></g><g ${aLegs}><path d="M 70 212 C 64 232,64 260,70 288 C 74 295,84 296,89 289 C 94 272,96 244,94 218 Z" /><path d="M 130 212 C 136 232,136 260,130 288 C 126 295,116 296,111 289 C 106 272,104 244,106 218 Z" /></g></svg><span class="tsui-duel-caption">Față</span></div>
      <div class="tsui-duel-fig"><svg viewBox="0 0 200 420"><path d="${HUMAN_SIL}" fill="#161C29" stroke="rgba(186,230,253,0.68)" stroke-width="1.5" /><g ${aShoulders}><path d="M 64 78 C 52 81,44 90,43 104 C 43 112,47 118,53 120 C 60 113,64 102,66 89 Z" /><path d="M 136 78 C 148 81,156 90,157 104 C 157 112,153 118,147 120 C 140 113,136 102,134 89 Z" /></g><g ${aBack}><path d="M 92 66 C 84 71,74 74,67 79 C 74 92,86 112,100 132 C 114 112,126 92,133 79 C 126 74,116 71,108 66 Z" /><path d="M 66 96 C 61 112,63 136,72 160 C 80 164,90 156,97 140 C 89 124,78 108,66 96 Z" /><path d="M 134 96 C 139 112,137 136,128 160 C 120 164,110 156,103 140 C 111 124,122 108,134 96 Z" /></g><g ${aArms}><path d="M 53 122 C 45 123,39 135,39 150 C 40 158,44 162,50 161 C 56 154,58 140,57 127 Z" /><path d="M 147 122 C 155 123,161 135,161 150 C 160 158,156 162,150 161 C 144 154,142 140,143 127 Z" /></g><g ${aLegs}><path d="M 72 198 C 66 208,65 224,71 236 C 80 242,92 240,98 231 L 98 202 Z" /><path d="M 128 198 C 134 208,135 224,129 236 C 120 242,108 240,102 231 L 102 202 Z" /><path d="M 70 240 C 66 258,67 278,72 296 C 78 300,86 299,90 293 C 94 276,95 256,94 240 Z" /><path d="M 130 240 C 134 258,133 278,128 296 C 122 300,114 299,110 293 C 106 276,105 256,106 240 Z" /></g></svg><span class="tsui-duel-caption">Spate</span></div>
    `;
    oldSvg.replaceWith(wrap);
  }

  function upgradeProfileJournalToCompactCards() {
    if (typeof state === "undefined" || state.activeTab !== "studio" || !Array.isArray(state.workouts) || !state.workouts.length) return;
    for (const sec of document.querySelectorAll("main section.card-clean")) {
      if (sec.dataset.tsuiJournal === "true") continue;
      { const ht = sec.querySelector("h3")?.textContent || ""; if (!(ht.includes("Istoric (") || ht.includes("Jurnal Antrenamente"))) continue; }
      const oldList = sec.querySelector(".divide-y");
      if (!oldList) continue;
      sec.dataset.tsuiJournal = "true";

      const listEl = document.createElement("div");
      listEl.className = "tsui-journal-list";
      state.workouts.forEach((w) => {
        if (!w) return;
        const exs = Array.isArray(w.exercises) ? w.exercises : [];
        let vol = 0, setsCount = 0;
        exs.forEach((it) => (it.sets || []).forEach((s) => { if (s && s.completed !== false && Number(s.reps) > 0) { setsCount++; vol += (Number(s.weight) || 0) * (Number(s.reps) || 0); } }));
        const title = w.title || w.name || "Antrenament Forță";
        const dateKey = typeof toLocalDateKey === "function" ? toLocalDateKey(w.date) : "";
        const card = document.createElement("div");
        card.className = "tsui-journal-card";
        card.innerHTML = `
          <div class="tsui-journal-main">
            <span class="tsui-journal-title">${esc(title)}</span>
            <div class="tsui-journal-meta"><span>${esc(formatShortRoDate(w.date))}</span><span>·</span><span>${esc(formatDurationCompact(w.durationSeconds))}</span><span>·</span><span><strong>${Math.round(vol).toLocaleString("ro-RO")}</strong> kg</span><span>·</span><span>${setsCount} serii</span></div>
          </div>
          <div class="tsui-journal-actions">
            ${typeof window.openVictoryScreen === "function" ? `<button type="button" class="tsui-j-icon-btn" data-act="share" title="Card Victorie" aria-label="Card Victorie">📸</button>` : ""}
            <button type="button" class="tsui-j-icon-btn" data-act="delete" title="Șterge" aria-label="Șterge antrenamentul">🗑</button>
          </div>
        `;
        card.onclick = (e) => {
          const btn = e.target.closest("button[data-act]");
          if (btn) {
            e.stopPropagation();
            if (btn.dataset.act === "share") window.openVictoryScreen?.(w, null, false);
            else if (btn.dataset.act === "delete" && window.confirm(`Ștergi „${title}”?`)) window.deleteWorkout?.(w.id);
            return;
          }
          if (typeof window.openConsistencyDayOverlay === "function") window.openConsistencyDayOverlay([w], dateKey);
          else window.openWorkoutDetailView?.(w);
        };
        listEl.appendChild(card);
      });
      // Primele 10 vizibile; restul la cerere (lista crește la nesfârșit)
      const LIMIT = 10;
      const cardsAll = Array.from(listEl.children);
      if (cardsAll.length > LIMIT) {
        cardsAll.slice(LIMIT).forEach((c) => { c.style.display = "none"; });
        const more = document.createElement("button");
        more.type = "button";
        more.className = "tsui-journal-more";
        more.textContent = `Arată toate (${cardsAll.length})`;
        more.onclick = () => { cardsAll.forEach((c) => { c.style.display = ""; }); more.remove(); };
        listEl.appendChild(more);
      }
      oldList.replaceWith(listEl);
    }
  }

  function upgradeHeroXpRing() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    const hero = document.querySelector("section.hero-radial-card");
    if (!hero || hero.dataset.tsuiXpRing === "true") return;
    const track = hero.querySelector(".progress-track-4");
    if (!track || !track.parentElement) return;
    let pct = 0, level = 0, xpPoints = 0, isInitiated = false;
    try {
      if (typeof MUSCLE_GROUPS !== "undefined" && typeof analyzeMuscleStrength === "function" && typeof getOverallStats === "function") {
        const overall = getOverallStats(MUSCLE_GROUPS.map((m) => analyzeMuscleStrength(m, state.selectedPredictiveReps || 8)));
        pct = Math.max(0, Math.min(100, Number(overall.xpProgressPercent) || 0));
        level = Number(overall.level) || 0; xpPoints = Number(overall.xpPoints) || 0; isInitiated = Boolean(overall.isInitiated);
      }
    } catch {}
    hero.dataset.tsuiXpRing = "true";
    const r = 22, c = 2 * Math.PI * r;
    const strip = document.createElement("div");
    strip.className = "tsui-xp-strip";
    strip.innerHTML = `
      <div class="tsui-ring-wrap" style="width:54px;height:54px;">
        <svg width="54" height="54" viewBox="0 0 54 54" style="transform:rotate(-90deg);">
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5" />
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--tp-accent,#FF4D00)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}" />
        </svg>
        <div class="tsui-ring-center"><span class="tsui-ring-pct">${pct}%</span></div>
      </div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:12.5px;font-weight:700;color:#F5F5F7;">${isInitiated ? `Progres spre Nivel ${level + 1}` : "Pregătit pentru Nivel 1"}</span>
          <span style="font-size:11px;font-weight:700;color:var(--tp-accent-soft,#FF7A40);">${xpPoints.toLocaleString("ro-RO")} XP</span>
        </div>
        <div style="font-size:11px;color:#8E8E93;margin-top:2px;">${isInitiated ? `Mai ai ${Math.max(1, 300 - (xpPoints % 300))} XP până la următorul nivel` : "Finalizează primul antrenament"}</div>
      </div>
    `;
    track.parentElement.replaceWith(strip);
  }

  function upgradeNutritionActivityRings() {
    if (typeof state === "undefined" || state.activeTab !== "nutrition" || typeof calculateStepsAndTDEE !== "function") return;
    for (const sec of document.querySelectorAll("main section.card-clean")) {
      if (sec.dataset.tsuiRings === "true") continue;
      if (!(sec.querySelector("h3")?.textContent || "").includes("Jurnal Caloric Azi")) continue;
      const flatBar = sec.querySelector(".h-2.bg-\\[\\#18181C\\]");
      if (!flatBar) continue;
      sec.dataset.tsuiRings = "true";
      const tdee = calculateStepsAndTDEE();
      const kcalNow = Number(state.nutrition?.consumedKcalToday) || 0, kcalMax = Math.max(1, Number(tdee.targetKcal) || 2500);
      const protNow = Number(state.nutrition?.consumedProteinToday) || 0, protMax = Math.max(1, Number(tdee.proteinGrams) || 160);
      const waterNow = Number(state.nutrition?.waterMlToday) || 0, waterMax = Math.max(1, Number(tdee.recommendedWaterMl) || 3000);
      const r1 = 44, c1 = 2 * Math.PI * r1, r2 = 34, c2 = 2 * Math.PI * r2, r3 = 24, c3 = 2 * Math.PI * r3;
      const box = document.createElement("div");
      box.className = "tsui-nutri-rings-box";
      box.innerHTML = `
        <div class="tsui-ring-wrap" style="width:104px;height:104px;">
          <svg width="104" height="104" viewBox="0 0 104 104" style="transform:rotate(-90deg);">
            <circle cx="52" cy="52" r="${r1}" fill="none" stroke="rgba(var(--tp-accent-rgb,255,77,0),0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r1}" fill="none" stroke="var(--tp-accent,#FF4D00)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c1.toFixed(1)}" stroke-dashoffset="${(c1 * (1 - Math.min(1, kcalNow / kcalMax))).toFixed(1)}" />
            <circle cx="52" cy="52" r="${r2}" fill="none" stroke="rgba(34,197,94,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r2}" fill="none" stroke="#22C55E" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c2.toFixed(1)}" stroke-dashoffset="${(c2 * (1 - Math.min(1, protNow / protMax))).toFixed(1)}" />
            <circle cx="52" cy="52" r="${r3}" fill="none" stroke="rgba(255,154,92,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r3}" fill="none" stroke="#FF9A5C" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c3.toFixed(1)}" stroke-dashoffset="${(c3 * (1 - Math.min(1, waterNow / waterMax))).toFixed(1)}" />
          </svg>
          <div class="tsui-ring-center"><span class="tsui-ring-pct" style="font-size:16px;">${Math.round(Math.min(1, kcalNow / kcalMax) * 100)}%</span></div>
        </div>
        <div class="tsui-nutri-legend">
          <div class="tsui-nutri-row"><span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:var(--tp-accent,#FF4D00);"></span>Calorii</span><span class="tsui-nutri-val">${kcalNow} <small>/ ${kcalMax} kcal</small></span></div>
          <div class="tsui-nutri-row"><span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#22C55E;"></span>Proteine</span><span class="tsui-nutri-val">${protNow}g <small>/ ${protMax}g</small></span></div>
          <div class="tsui-nutri-row"><span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#FF9A5C;"></span>Hidratare</span><span class="tsui-nutri-val">${waterNow} <small>/ ${waterMax} ml</small></span></div>
        </div>
      `;
      flatBar.replaceWith(box);
    }
  }

  // --------------------------------------------------------------------------
  // 6. SCROLL THROTTLED & HOOK-URI FĂRĂ BUCLE
  // --------------------------------------------------------------------------
  function syncScrollState() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const sy = window.scrollY || 0;
      document.body.classList.toggle("tsui-scrolled", sy > 12);
      const bar = document.getElementById("tsui-scroll-progress");
      if (bar) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        bar.style.width = `${Math.min(100, Math.max(0, (sy / docH) * 100)).toFixed(1)}%`;
      }
      document.body.classList.add("tsui-is-scrolling");
      clearTimeout(scrollDimTimer);
      scrollDimTimer = setTimeout(() => document.body.classList.remove("tsui-is-scrolling"), 280);
    });
  }

  function syncTabAndPillState() {
    const activeTab = (typeof state !== "undefined" && state.activeTab) || "dashboard";
    document.body.setAttribute("data-titan-tab", activeTab);
    lastAnimatedTab = activeTab;
    const restPill = document.getElementById("floating-rest-pill");
    document.body.classList.toggle("tsui-rest-pill-visible", Boolean(restPill && !restPill.classList.contains("hidden")));
    document.body.classList.toggle("tsui-tab-tracker", activeTab === "tracker");
  }

  function runAllStealthUpgrades() {
    runGuarded(() => {
      ensureAmbientLayers();
      injectStealthStyles();
      syncTabAndPillState();
      injectHeaderSpotlightButton();
      upgradeDuelSilhouette();
      upgradeProfileJournalToCompactCards();
      upgradeHeroXpRing();
      upgradeNutritionActivityRings();
      applyDashboardFocusFilter(false);
      upgradeChartsToSmoothCurves();
      replaceEmojisWithCrispIcons(document.body);
    });
  }

  function installStealthHooks() {
    ["renderApp", "renderModal", "syncAllTimersNow"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__tsuiWrapped) {
        const orig = window[fnName];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          if (fnName === "syncAllTimersNow") syncTabAndPillState();
          else {
            runAllStealthUpgrades();
            requestAnimationFrame(() => runGuarded(() => {
              applyDashboardFocusFilter(false);
              upgradeChartsToSmoothCurves();
              replaceEmojisWithCrispIcons(document.body);
            }));
          }
          return res;
        };
        wrapped.__tsuiWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (spotlightOpen) closeSpotlight(); else openSpotlight();
    } else if (e.key === "Escape" && spotlightOpen) closeSpotlight();
  });

  function bootStealthUI() {
    installStealthHooks();
    runAllStealthUpgrades();
    window.addEventListener("scroll", syncScrollState, { passive: true });

    // Observer protejat cu isInternalMutation -> ZERO bucle infinite!
    let obsTimer = 0;
    const obs = new MutationObserver(() => {
      if (isInternalMutation || obsTimer) return;
      obsTimer = setTimeout(() => {
        obsTimer = 0;
        runGuarded(() => {
          upgradeDuelSilhouette();
          upgradeChartsToSmoothCurves();
          replaceEmojisWithCrispIcons(document.body);
          syncTabAndPillState();
        });
      }, 90);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootStealthUI);
  else bootStealthUI();
})();