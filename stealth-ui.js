// ============================================================================
// TITANLIFT — STEALTH OLED 5.0 (ARCHITECTURAL STUDIO EDITION)
// ============================================================================
(() => {
  const DASH_VIEW_SESSION_KEY = "titanlift_dash_view_v5";
  let lastAnimatedTab = null;
  let scrollDimTimer = null;
  let spotlightOpen = false;
  let spotlightQuery = "";

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function norm(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function formatDurationCompact(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    if (s <= 0) return "—";
    if (s < 60) return `${s}s`;
    const mins = Math.round(s / 60);
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m > 0 ? `${h}h ${m}m` : `${h}h`;
    }
    return `${mins} min`;
  }

  function formatShortRoDate(raw) {
    if (!raw) return "";
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString("ro-RO", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return String(raw).slice(0, 10);
    }
  }

  function getDashViewMode() {
    try {
      const v = sessionStorage.getItem(DASH_VIEW_SESSION_KEY);
      if (v && ["all", "overview", "anatomy", "history"].includes(v)) return v;
    } catch {}
    return "all";
  }

  function setDashViewMode(mode) {
    try {
      sessionStorage.setItem(DASH_VIEW_SESSION_KEY, mode);
    } catch {}
    applyDashboardFocusFilter();
  }

  // --------------------------------------------------------------------------
  // 1. ATMOSFERĂ OLED STUDIO (GLOW PORTOCALIU + MICRO-TEXTURĂ + SCROLL BAR)
  // --------------------------------------------------------------------------
  function ensureAmbientLayers() {
    if (!document.getElementById("tsui-ambient-glow")) {
      const glow = document.createElement("div");
      glow.id = "tsui-ambient-glow";
      glow.setAttribute("aria-hidden", "true");
      document.body.prepend(glow);
    }
    if (!document.getElementById("tsui-oled-grain")) {
      const grain = document.createElement("div");
      grain.id = "tsui-oled-grain";
      grain.setAttribute("aria-hidden", "true");
      document.body.prepend(grain);
    }
    if (!document.getElementById("tsui-scroll-progress")) {
      const bar = document.createElement("div");
      bar.id = "tsui-scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }
  }

  // --------------------------------------------------------------------------
  // 2. STILURI STEALTH OLED 5.0
  // --------------------------------------------------------------------------
  function injectStealthStyles() {
    if (document.getElementById("tsui-stealth-styles-v5")) return;
    ["tsui-stealth-styles", "tsui-stealth-styles-v4"].forEach((id) => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    const style = document.createElement("style");
    style.id = "tsui-stealth-styles-v5";
    style.textContent = `
      :root {
        --tl-oled: #050507;
        --tl-surface: rgba(15, 16, 21, 0.88);
        --tl-surface-recessed: #0A0B0F;
        --tl-orange: #FF4D00;
        --tl-orange-bright: #FF6B24;
        --tl-copper: #FF8A4C;
        --tl-rim: rgba(255, 255, 255, 0.11);
        --tl-border: rgba(255, 255, 255, 0.062);
      }

      html { scroll-behavior: smooth; }
      body { background-color: var(--tl-oled) !important; font-feature-settings: "cv02","cv03","cv04","cv11"; text-rendering: optimizeLegibility; }
      #app > .min-h-screen { background-color: transparent !important; position: relative; z-index: 1; }

      /* Aură OLED unitară + Micro-textură mată */
      #tsui-ambient-glow {
        position: fixed; top: 0; left: 0; right: 0; height: 480px; pointer-events: none; z-index: 0;
        background:
          radial-gradient(ellipse 72% 46% at 50% -10%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.165) 0%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.04) 46%, transparent 76%),
          radial-gradient(ellipse 38% 28% at 90% 6%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.065) 0%, transparent 70%);
        transition: opacity 320ms ease;
      }
      body[data-titan-tab="tracker"] #tsui-ambient-glow { opacity: 0.78; }
      body[data-titan-tab="studio"] #tsui-ambient-glow  { opacity: 0.72; }

      #tsui-oled-grain {
        position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: 0.024;
        background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        background-repeat: repeat; background-size: 180px 180px;
      }

      /* Linie fină de progres la scroll (2px) */
      #tsui-scroll-progress {
        position: fixed; top: 0; left: 0; height: 2px; width: 0%; z-index: 50; pointer-events: none; opacity: 0;
        background: linear-gradient(90deg, var(--tp-accent, #FF4D00) 0%, var(--tp-accent-soft, #FF8A4C) 100%);
        box-shadow: 0 0 10px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.75);
        transition: width 90ms linear, opacity 200ms ease;
      }
      body.tsui-scrolled #tsui-scroll-progress { opacity: 0.95; }

      /* Aerisire editorială container & ritm vertical */
      main.max-w-6xl { max-width: 1060px !important; padding: 22px 16px 0 !important; }
      @media (min-width: 768px) { main.max-w-6xl { padding: 30px 28px 0 !important; } }

      main > .space-y-6 > :not([hidden]) ~ :not([hidden]),
      main > .space-y-5 > :not([hidden]) ~ :not([hidden]) { margin-top: 24px !important; }
      @media (min-width: 768px) {
        main > .space-y-6 > :not([hidden]) ~ :not([hidden]),
        main > .space-y-5 > :not([hidden]) ~ :not([hidden]) { margin-top: 28px !important; }
      }

      @keyframes tsuiTabEnter {
        from { opacity: 0.25; transform: translate3d(0, 8px, 0); }
        to   { opacity: 1; transform: translate3d(0, 0, 0); }
      }
      main.tsui-tab-enter { animation: tsuiTabEnter 220ms cubic-bezier(0.22, 1, 0.36, 1); }

      /* Materialitate OLED: 3 nivele de adâncime */
      .card-clean, .surface-card, .anatomy-card, .thc-vol-card, .twt-card, .smart-prop-section {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0) 34%), var(--tl-surface) !important;
        border: 1px solid var(--tl-border) !important;
        border-top-color: var(--tl-rim) !important;
        border-radius: 26px !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.075), 0 20px 46px -26px rgba(0, 0, 0, 0.96) !important;
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      }

      .hero-radial-card {
        background:
          radial-gradient(ellipse 88% 72% at 96% -6%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.19) 0%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.04) 44%, transparent 74%),
          linear-gradient(180deg, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.065) 0%, rgba(16, 17, 23, 0.94) 38%, rgba(11, 12, 16, 0.97) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.085) !important;
        border-top-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.36) !important;
        border-radius: 28px !important;
        box-shadow: inset 0 1px 0 rgba(255, 175, 130, 0.2), 0 24px 52px -24px rgba(0, 0, 0, 0.96), 0 0 42px -20px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.28) !important;
      }

      .thc-kpi, .thc-group-row, .twt-kpi, .twt-form-row, .twt-chart-box, .twp-live-cell,
      .smart-prop-card, .workout-pr-bar, .tsui-xp-strip, .tsui-nutri-rings-box,
      .tsui-journal-card, .anatomy-detail-panel {
        background-color: rgba(10, 11, 15, 0.8) !important;
        border-color: rgba(255, 255, 255, 0.06) !important;
        box-shadow: inset 0 1px 5px rgba(0, 0, 0, 0.56) !important;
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
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.7), 0 0 12px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.55);
        transition: transform 140ms ease;
      }
      input[type="range"]::-webkit-slider-thumb:hover { transform: scale(1.12); }
      input[type="range"]::-moz-range-thumb {
        width: 18px; height: 18px; border-radius: 999px; background: #FFFFFF;
        border: 3px solid var(--tp-accent, #FF4D00); cursor: pointer;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.7), 0 0 12px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.55);
      }

      /* Bara de Focus pe Dashboard */
      .tsui-dash-focus-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        padding: 5px; border-radius: 18px; background: rgba(14, 15, 20, 0.86);
        border: 1px solid rgba(255, 255, 255, 0.07); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
        backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
      }
      .tsui-dash-pills { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; width: 100%; }
      @media (min-width: 640px) { .tsui-dash-pills { width: auto; display: inline-flex; } }
      .tsui-dash-pill {
        border: none; background: transparent; color: #8A8F98; font-size: 11.5px; font-weight: 700;
        padding: 8px 12px; border-radius: 13px; cursor: pointer; white-space: nowrap; text-align: center;
        transition: background-color 160ms ease, color 160ms ease; -webkit-tap-highlight-color: transparent;
      }
      .tsui-dash-pill:hover:not(.active) { color: #F5F5F7; background: rgba(255, 255, 255, 0.04); }
      .tsui-dash-pill.active {
        background: linear-gradient(180deg, var(--tp-accent-bright, #FF641F) 0%, var(--tp-accent-deep, #E64500) 100%);
        color: #FFFFFF; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 6px 16px -6px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.72);
      }
      .tsui-dash-hidden { display: none !important; }

      /* Quick Command Spotlight (Ctrl+K) */
      .tsui-cmd-trigger {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; padding: 0 10px;
        border-radius: 12px; background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.085);
        color: #A1A1AA; font-size: 11.5px; font-weight: 700; cursor: pointer; flex-shrink: 0;
        transition: border-color 160ms ease, color 160ms ease, background-color 160ms ease, transform 120ms ease;
      }
      .tsui-cmd-trigger:hover { border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.55); color: #FFF; background: rgba(255, 255, 255, 0.075); }
      .tsui-cmd-trigger:active { transform: scale(0.95); }
      .tsui-cmd-kbd { display: none; font-size: 10px; font-weight: 700; padding: 1px 5px; border-radius: 5px; background: rgba(255, 255, 255, 0.07); color: #71717A; border: 1px solid rgba(255, 255, 255, 0.08); }
      @media (min-width: 1024px) { .tsui-cmd-kbd { display: inline-block; } }

      #tsui-spotlight-backdrop {
        position: fixed; inset: 0; z-index: 10015; background: rgba(4, 4, 7, 0.8);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        display: flex; align-items: flex-start; justify-content: center;
        padding: calc(48px + env(safe-area-inset-top, 0px)) 14px 20px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      .tsui-spot-box {
        width: 100%; max-width: 520px; background: rgba(16, 17, 23, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.12); border-top-color: rgba(255, 255, 255, 0.22);
        border-radius: 24px; overflow: hidden; display: flex; flex-direction: column; max-height: 76dvh;
        box-shadow: 0 32px 72px rgba(0, 0, 0, 0.92), 0 0 40px -18px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.35);
      }
      .tsui-spot-head { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.07); }
      .tsui-spot-input { flex: 1; min-width: 0; background: transparent; border: none; outline: none; color: #FFF; font-size: 15px; font-weight: 600; }
      .tsui-spot-input::placeholder { color: #71717A; }
      .tsui-spot-list { overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 4px; }
      .tsui-spot-section { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #71717A; padding: 8px 10px 4px; }
      .tsui-spot-item {
        width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 12px; border-radius: 14px; background: transparent; border: 1px solid transparent;
        color: #F5F5F7; font-size: 13px; font-weight: 700; text-align: left; cursor: pointer;
      }
      .tsui-spot-item:hover { background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.12); border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.32); }
      .tsui-spot-meta { font-size: 11px; font-weight: 600; color: #8E8E93; flex-shrink: 0; }

      /* Header adaptiv & Floating Glass Dock pe mobil */
      .ios-glass-header {
        background: rgba(5, 5, 7, 0.45) !important; border-bottom: 1px solid transparent !important;
        backdrop-filter: blur(14px) !important; -webkit-backdrop-filter: blur(14px) !important;
        transition: background-color 220ms ease, border-color 220ms ease, box-shadow 220ms ease !important;
      }
      body.tsui-scrolled .ios-glass-header {
        background: rgba(7, 7, 11, 0.86) !important; border-bottom-color: rgba(255, 255, 255, 0.075) !important;
        box-shadow: 0 10px 30px -14px rgba(0, 0, 0, 0.9) !important;
        backdrop-filter: blur(24px) saturate(165%) !important; -webkit-backdrop-filter: blur(24px) saturate(165%) !important;
      }

      @media (max-width: 1023px) {
        nav.ios-glass-tabbar, nav.ios-glass-tabbar[data-titan-bottom-nav="true"] {
          background: linear-gradient(180deg, rgba(5, 5, 7, 0) 0%, rgba(5, 5, 7, 0.72) 48%, rgba(5, 5, 7, 0.96) 100%) !important;
          border-top: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
          padding: 4px 10px calc(10px + env(safe-area-inset-bottom, 0px)) !important; box-shadow: none !important;
        }
        nav.ios-glass-tabbar > div {
          background: rgba(18, 19, 26, 0.88) !important; border: 1px solid rgba(255, 255, 255, 0.095) !important;
          border-top-color: rgba(255, 255, 255, 0.16) !important; border-radius: 24px !important; padding: 6px 4px !important;
          backdrop-filter: blur(26px) saturate(170%) !important; -webkit-backdrop-filter: blur(26px) saturate(170%) !important;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 16px 38px rgba(0, 0, 0, 0.9) !important;
        }
        .ios-tab-btn { border-radius: 16px; padding: 5px 2px !important; transition: color 180ms ease, background-color 180ms ease !important; }
        .ios-tab-btn .tab-indicator { display: none !important; }
        .ios-tab-btn.is-active {
          background: radial-gradient(circle at 50% 42%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.2) 0%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.04) 75%) !important;
          color: var(--tp-accent-bright, #FF5E1A) !important;
        }
        .ios-tab-btn.is-active svg { filter: drop-shadow(0 0 8px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.72)); }
      }

      /* Input-uri, Butoane & Grila Exerciții */
      .input-premium {
        background-color: var(--tl-surface-recessed) !important; border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 14px !important; box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.5) !important;
      }
      .input-premium:focus {
        background-color: #12131A !important; border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.85) !important;
        box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.42), 0 0 0 3px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16) !important;
      }
      .btn-primary {
        border-radius: 14px !important;
        background-image: linear-gradient(180deg, var(--tp-accent-bright, #FF641F) 0%, var(--tp-accent-deep, #E64500) 100%) !important;
        border-top: 1px solid rgba(255, 255, 255, 0.26) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 10px 24px -10px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.72) !important;
      }
      .btn-primary:hover { filter: brightness(1.05); }
      .btn-secondary {
        border-radius: 14px !important;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.03) 100%) !important;
        border-color: rgba(255, 255, 255, 0.085) !important;
      }

      @keyframes tsuiSetFlash {
        0%   { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.42); }
        100% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
      }
      .set-row-completed {
        background: linear-gradient(90deg, rgba(34, 197, 94, 0.14) 0%, rgba(19, 34, 25, 0.78) 65%) !important;
        border-color: rgba(34, 197, 94, 0.28) !important; animation: tsuiSetFlash 420ms ease-out;
      }

      .exercises-grid { gap: 14px !important; }
      @media (min-width: 768px) { .exercises-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 18px !important; } }
      .exercise-card {
        border-radius: 24px !important;
        background: linear-gradient(180deg, rgba(20, 21, 28, 0.94) 0%, rgba(12, 13, 17, 0.98) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.065) !important; border-top-color: rgba(255, 255, 255, 0.12) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.065), 0 16px 34px -22px rgba(0, 0, 0, 0.92) !important;
      }

      /* Pastile plutitoare + auto-dim la scroll */
      #titan-floating-bar { transition: bottom 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, transform 220ms ease; }
      body.tsui-is-scrolling #titan-floating-bar { opacity: 0.46; transform: translateY(2px); }
      #titan-floating-bar:hover { opacity: 1 !important; transform: none !important; }
      #titan-cloud-pill, #titan-duel-pill {
        background: rgba(14, 15, 21, 0.8) !important; border: 1px solid rgba(255, 255, 255, 0.1) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 8px 22px rgba(0, 0, 0, 0.65) !important;
        backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(18px) !important;
      }
      #titan-duel-pill {
        border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.42) !important;
        background: linear-gradient(180deg, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.2) 0%, rgba(14, 15, 21, 0.85) 100%) !important;
      }
      @media (max-width: 768px) {
        #titan-floating-bar { right: 12px !important; bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important; }
        body.tsui-rest-pill-visible #titan-floating-bar { bottom: calc(156px + env(safe-area-inset-bottom, 0px)) !important; }
        body.tsui-tab-tracker main { padding-bottom: 60px !important; }
        .floating-rest-pill { bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important; border-radius: 20px !important; border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.28) !important; }
      }
      @media (min-width: 1024px) { body.tsui-rest-pill-visible #titan-floating-bar { bottom: 92px !important; } }

      /* Iconițe vectoriale SVG & halo grafice */
      .tsui-ico { display: inline-block; width: 1.05em; height: 1.05em; vertical-align: -0.17em; flex-shrink: 0; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; fill: none; }
      .tsui-ico-orange { color: var(--tp-accent-bright, #FF5E1A); }
      .tsui-ico-green  { color: #22C55E; }
      .tsui-ico-amber  { color: #F59E0B; }

      @keyframes tsuiDotHalo { 0%, 100% { opacity: 0.45; transform: scale(1); } 50% { opacity: 0.14; transform: scale(1.35); } }
      .tsui-chart-halo { transform-box: fill-box; transform-origin: center; animation: tsuiDotHalo 2.4s ease-in-out infinite; }

      /* Modale tip iOS Bottom Sheet pe mobil */
      @keyframes tsuiSheetSlideUp { from { opacity: 0; transform: translate3d(0, 42px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
      @media (max-width: 640px) {
        #modal-root > .fixed.inset-0, #titan-cloud-overlay { align-items: flex-end !important; padding: 0 !important; }
        #modal-root > .fixed.inset-0 > div, #modal-root > .fixed.inset-0 > form, #titan-cloud-overlay .tc-card {
          width: 100% !important; max-width: 100% !important; border-radius: 28px 28px 0 0 !important; border-bottom: none !important;
          max-height: 89dvh !important; padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px)) !important;
          animation: tsuiSheetSlideUp 240ms cubic-bezier(0.22, 1, 0.36, 1); position: relative;
        }
        #modal-root > .fixed.inset-0 > div::before, #modal-root > .fixed.inset-0 > form::before, #titan-cloud-overlay .tc-card::before {
          content: ""; position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
          width: 38px; height: 4px; border-radius: 999px; background: rgba(255, 255, 255, 0.24); z-index: 25; pointer-events: none;
        }
      }

      /* Inel XP, Triple Activity Rings, Jurnal Compact & Siluetă Duel */
      .tsui-xp-strip { display: flex; align-items: center; gap: 14px; padding: 13px 15px; border-radius: 18px; }
      .tsui-ring-wrap { position: relative; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .tsui-ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
      .tsui-ring-pct { font-family: "Barlow Condensed", sans-serif; font-size: 17px; font-weight: 800; color: #F5F5F7; line-height: 1; font-variant-numeric: tabular-nums; }

      .tsui-nutri-rings-box { display: flex; align-items: center; gap: 18px; padding: 16px; border-radius: 18px; }
      @media (max-width: 420px) { .tsui-nutri-rings-box { gap: 13px; padding: 13px; } }
      .tsui-nutri-legend { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
      .tsui-nutri-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
      .tsui-nutri-lbl { display: inline-flex; align-items: center; gap: 7px; color: #A1A1AA; font-weight: 600; }
      .tsui-nutri-dot { width: 8px; height: 8px; border-radius: 999px; flex-shrink: 0; }
      .tsui-nutri-val { font-family: "Barlow Condensed", sans-serif; font-size: 18px; font-weight: 800; color: #F5F5F7; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .tsui-nutri-val small { font-family: "Plus Jakarta Sans", sans-serif; font-size: 10.5px; font-weight: 600; color: #8E8E93; }

      .tsui-journal-list { display: flex; flex-direction: column; gap: 10px; }
      .tsui-journal-card {
        display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-radius: 18px;
        cursor: pointer; transition: border-color 160ms ease, background-color 160ms ease, transform 120ms ease; -webkit-tap-highlight-color: transparent;
      }
      .tsui-journal-card:hover { background-color: rgba(26, 27, 35, 0.92) !important; border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.44) !important; }
      .tsui-journal-card:active { transform: scale(0.988); }
      .tsui-journal-main { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 6px; }
      .tsui-journal-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .tsui-journal-title { font-size: 14px; font-weight: 800; color: #F5F5F7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .tsui-journal-date { font-size: 11px; font-weight: 600; color: #8E8E93; flex-shrink: 0; font-variant-numeric: tabular-nums; }
      .tsui-journal-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; font-size: 11.5px; color: #A1A1AA; font-variant-numeric: tabular-nums; }
      .tsui-journal-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 8px; background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.14); color: var(--tp-accent-soft, #FF7A40); font-weight: 700; font-size: 11px; }
      .tsui-journal-actions { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .tsui-j-icon-btn { width: 32px; height: 32px; border-radius: 10px; background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.08); color: #A1A1AA; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; cursor: pointer; }
      .tsui-j-icon-btn:hover { border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.45); color: #FFF; }
      .tsui-j-icon-btn.danger:hover { border-color: rgba(239, 68, 68, 0.5); color: #F87171; background: rgba(239, 68, 68, 0.12); }
      .tsui-journal-chevron { font-size: 18px; font-weight: 700; color: #71717A; padding-left: 2px; }

      .tsui-duel-dual { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-width: 320px; margin: 4px auto 8px; }
      .tsui-duel-fig { display: flex; flex-direction: column; align-items: center; gap: 4px; }
      .tsui-duel-fig svg { width: 100%; max-width: 142px; height: auto; overflow: visible; display: block; }
      .tsui-duel-caption { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #94A3B8; }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 3. BARA DE FOCUS PE DASHBOARD
  // --------------------------------------------------------------------------
  function applyDashboardFocusFilter() {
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
      bar.setAttribute("aria-label", "Vedere Dashboard");
      hero.insertAdjacentElement("afterend", bar);
    }

    const tabs = [
      { id: "all", label: "Toate" },
      { id: "overview", label: "Esențial" },
      { id: "anatomy", label: "Anatomie" },
      { id: "history", label: "Consistență" }
    ];

    bar.innerHTML = `
      <div class="tsui-dash-pills">
        ${tabs.map((t) => `<button type="button" class="tsui-dash-pill ${mode === t.id ? "active" : ""}" data-dash-view="${t.id}">${t.label}</button>`).join("")}
      </div>
      <span class="hidden sm:inline text-[11px] font-semibold text-[#71717A] pr-2">
        ${
          mode === "all"
            ? "Toate modulele vizibile"
            : mode === "overview"
              ? "Readiness, Radar 5-Axe & Volum 3D"
              : mode === "anatomy"
                ? "Scanner, Volum Săptămânal & Predictiv 1RM"
                : "Evoluție Volum 3D & Calendar Streak"
        }
      </span>
    `;

    bar.querySelectorAll("[data-dash-view]").forEach((btn) => {
      btn.onclick = () => setDashViewMode(btn.dataset.dashView);
    });

    Array.from(container.children).forEach((child) => {
      if (child === hero || child === bar) {
        child.classList.remove("tsui-dash-hidden");
        return;
      }
      const id = child.id || "";
      const isCommand = id === "tpro-command-card";
      const isAnatomy = child.classList.contains("anatomy-card");
      const isWeeklyVol = id === "thc-weekly-volume-card";
      const isMuscleGrid = child.classList.contains("grid") && child.querySelector("h3")?.textContent?.includes("Nivel pe Grupe");
      const isVolChart = Boolean(child.querySelector("h3")?.textContent?.includes("Evoluția Volumului"));
      const isHeatmap = Boolean(child.querySelector(".consistency-heatmap-grid"));

      let visible = true;
      if (mode === "overview") visible = isCommand || isVolChart;
      else if (mode === "anatomy") visible = isAnatomy || isWeeklyVol || isMuscleGrid;
      else if (mode === "history") visible = isVolChart || isHeatmap;

      child.classList.toggle("tsui-dash-hidden", !visible);
    });
  }

  // --------------------------------------------------------------------------
  // 4. QUICK COMMAND SPOTLIGHT (CTRL+K / BUTON CĂUTARE ÎN HEADER)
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
        items.push({
          section: "Acțiune Instant 3D",
          label: `Încarcă ${wVal} kg pe Bara Olimpică 3D`,
          meta: "Discuri 3D",
          run: () => { if (typeof window.openPlatesWithWeight === "function") window.openPlatesWithWeight(wVal); }
        });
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
        if (!q || norm(a.label).includes(q) || a.keys.includes(q)) {
          items.push({ section: "Navigare & Acțiuni Rapide", label: a.label, meta: a.meta, run: a.run });
        }
      });

      const exercises = Array.isArray(state.exercises) ? state.exercises : [];
      if (q) {
        exercises
          .filter((ex) => norm(ex.name).includes(q) || norm(ex.primaryMuscle).includes(q) || norm(ex.subGroup).includes(q) || norm(ex.equipment).includes(q))
          .slice(0, 8)
          .forEach((ex) => {
            items.push({
              section: "Exerciții din Bibliotecă",
              label: ex.name,
              meta: ex.primaryMuscle,
              run: () => { if (typeof window.openExerciseDetail === "function") window.openExerciseDetail(ex.id); }
            });
          });
      }

      if (!items.length) {
        listEl.innerHTML = `<div style="padding:24px 12px;text-align:center;font-size:12.5px;color:#8E8E93;">Niciun rezultat pentru „${esc(spotlightQuery)}”.</div>`;
        return;
      }

      let lastSec = "";
      listEl.innerHTML = items
        .map((it, idx) => {
          const secHeader = it.section !== lastSec ? `<div class="tsui-spot-section">${esc(it.section)}</div>` : "";
          lastSec = it.section;
          return `${secHeader}<button type="button" class="tsui-spot-item" data-spot-idx="${idx}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.label)}</span><span class="tsui-spot-meta">${esc(it.meta)}</span></button>`;
        })
        .join("");

      listEl.querySelectorAll("[data-spot-idx]").forEach((btn) => {
        btn.onclick = () => {
          const item = items[parseInt(btn.dataset.spotIdx, 10)];
          closeSpotlight();
          if (item && typeof item.run === "function") item.run();
        };
      });
    };

    renderResults();
    input.oninput = (e) => { spotlightQuery = e.target.value || ""; renderResults(); };
    input.onkeydown = (e) => {
      if (e.key === "Enter") { const firstBtn = listEl.querySelector("[data-spot-idx]"); if (firstBtn) firstBtn.click(); }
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
    btn.setAttribute("aria-label", "Căutare rapidă");
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <span class="tsui-cmd-kbd">Ctrl K</span>
    `;
    btn.onclick = openSpotlight;
    startBtn.parentElement.insertBefore(btn, startBtn.parentElement.firstChild);
  }

  // --------------------------------------------------------------------------
  // 5. ÎNLOCUIRE AUTOMATĂ EMOJI-URI CU ICONIȚE VECTORIALE SVG CURATE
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
    "🏆": { cls: "tsui-ico tsui-ico-amber", d: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>` },
    "🔴": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>` },
    "🚀": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>` },
    "🔗": { cls: "tsui-ico tsui-ico-orange", d: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>` },
    "📋": { cls: "tsui-ico", d: `<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>` },
    "📤": { cls: "tsui-ico", d: `<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/>` }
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
    let current;
    while ((current = walker.nextNode())) nodes.push(current);

    for (const textNode of nodes) {
      const text = textNode.nodeValue || "";
      EMOJI_REGEX.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let match;
      while ((match = EMOJI_REGEX.exec(text)) !== null) {
        if (match.index > lastIdx) frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        frag.appendChild(createSvgIconElement(match[0]));
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < text.length) frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
    }
  }

  // --------------------------------------------------------------------------
  // 6. CURBE BEZIER MONOTONE (SMOOTH CHARTS) PE GRAFICE
  // --------------------------------------------------------------------------
  function parsePolylinePoints(str) {
    return String(str || "").trim().split(/\s+/)
      .map((pair) => pair.split(",").map(Number))
      .filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))
      .map(([x, y]) => ({ x, y }));
  }

  function buildMonotonicBezierPath(pts) {
    if (pts.length < 2) return "";
    if (pts.length === 2) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
    const n = pts.length, dx = [], dy = [], slopes = [];
    for (let i = 0; i < n - 1; i++) {
      dx[i] = Math.max(0.001, pts[i + 1].x - pts[i].x);
      dy[i] = pts[i + 1].y - pts[i].y;
      slopes[i] = dy[i] / dx[i];
    }
    const tangents = new Array(n);
    tangents[0] = slopes[0];
    tangents[n - 1] = slopes[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (slopes[i - 1] * slopes[i] <= 0) tangents[i] = 0;
      else {
        const w1 = 2 * dx[i] + dx[i - 1], w2 = dx[i] + 2 * dx[i - 1];
        tangents[i] = (w1 + w2) / (w1 / slopes[i - 1] + w2 / slopes[i]);
      }
    }
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i] / 3;
      d += ` C ${(pts[i].x + h).toFixed(1)} ${(pts[i].y + tangents[i] * h).toFixed(1)}, ${(pts[i + 1].x - h).toFixed(1)} ${(pts[i + 1].y - tangents[i + 1] * h).toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
    }
    return d;
  }

  function upgradeChartsToSmoothCurves() {
    const svgs = document.querySelectorAll("svg.thc-chart-svg, svg.twt-svg");
    const ns = "http://www.w3.org/2000/svg";
    svgs.forEach((svg) => {
      if (svg.dataset.tsuiSmooth === "true") return;
      svg.dataset.tsuiSmooth = "true";
      let primarySmoothD = null, primaryPts = null;
      Array.from(svg.querySelectorAll("polyline")).forEach((pl) => {
        const pts = parsePolylinePoints(pl.getAttribute("points"));
        if (pts.length < 3) return;
        const smoothD = buildMonotonicBezierPath(pts);
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", smoothD);
        ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "style"].forEach((a) => {
          const v = pl.getAttribute(a);
          if (v !== null) path.setAttribute(a, v);
        });
        if ((pl.getAttribute("stroke") || "").toUpperCase().includes("FF4D00")) {
          primarySmoothD = smoothD;
          primaryPts = pts;
        }
        pl.replaceWith(path);
      });

      if (primarySmoothD && primaryPts && primaryPts.length >= 3) {
        const areaPath = Array.from(svg.querySelectorAll("path")).find((p) => String(p.getAttribute("fill") || "").startsWith("url("));
        if (areaPath) {
          const oldD = areaPath.getAttribute("d") || "";
          const baseMatch = oldD.match(/^M\s+[\d.-]+\s+([\d.-]+)/);
          const baseY = baseMatch ? baseMatch[1] : (primaryPts[0].y + 40).toFixed(1);
          const firstX = primaryPts[0].x.toFixed(1), lastX = primaryPts[primaryPts.length - 1].x.toFixed(1);
          const curveNoM = primarySmoothD.replace(/^M\s+[\d.-]+\s+[\d.-]+/, "");
          areaPath.setAttribute("d", `M ${firstX} ${baseY} L ${firstX} ${primaryPts[0].y.toFixed(1)}${curveNoM} L ${lastX} ${baseY} Z`);
        }
      }

      const activeDot = svg.querySelector('circle[fill="#FFFFFF"][stroke="#FF4D00"]');
      if (activeDot && activeDot.parentNode) {
        const halo = document.createElementNS(ns, "circle");
        halo.setAttribute("cx", activeDot.getAttribute("cx"));
        halo.setAttribute("cy", activeDot.getAttribute("cy"));
        halo.setAttribute("r", "10");
        halo.setAttribute("fill", "rgba(var(--tp-accent-rgb, 255, 77, 0), 0.28)");
        halo.setAttribute("class", "tsui-chart-halo");
        activeDot.parentNode.insertBefore(halo, activeDot);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 7. SILUETĂ UMANĂ REALĂ (FAȚĂ + SPATE) PENTRU DUEL 1 VS 1 (cloud.js)
  // --------------------------------------------------------------------------
  const HUMAN_SIL = `M 100 14 C 111 14,116 22,116 33 C 116 42,111 50,107 53 L 108 64 C 118 68,132 71,144 76 C 155 81,160 93,159 108 C 162 126,165 144,165 158 C 171 174,176 194,179 214 C 183 223,184 235,179 242 C 175 246,170 242,168 234 L 166 220 C 160 202,153 182,148 164 C 145 150,143 135,139 120 C 138 136,132 156,128 176 C 127 186,133 196,135 212 C 139 236,137 268,131 298 C 130 305,131 312,133 322 C 136 338,133 360,126 382 C 126 390,132 398,133 404 C 133 409,123 411,114 409 C 109 408,108 402,110 392 L 112 380 C 108 358,107 334,110 310 C 108 296,105 266,102 224 C 101 218,99 218,98 224 C 95 266,92 296,90 310 C 93 334,92 358,88 380 L 90 392 C 92 402,91 408,86 409 C 77 411,67 409,67 404 C 68 398,74 390,74 382 C 67 360,64 338,67 322 C 69 312,70 305,69 298 C 63 268,61 236,65 212 C 67 196,73 186,72 176 C 68 156,62 136,61 120 C 57 135,55 150,52 164 C 47 182,40 202,34 220 L 32 234 C 30 242,25 246,21 242 C 16 235,17 223,21 214 C 24 194,29 174,35 158 C 35 144,38 126,41 108 C 40 93,45 81,56 76 C 68 71,82 68,92 64 L 93 53 C 89 50,84 42,84 33 C 84 22,89 14,100 14 Z`;

  function buildDuelZoneAttrs(colorHex) {
    const c = String(colorHex || "#334155").trim().toUpperCase();
    if (!c || c === "#334155" || c === "#2A3347") return `fill="#2A3347" fill-opacity="0.94" stroke="#64748B" stroke-width="1.1"`;
    const strokeCol = c === "#FF6B00" ? "#FFD600" : "#FFFFFF";
    return `fill="${c}" fill-opacity="0.92" stroke="${strokeCol}" stroke-width="1.15" style="filter:drop-shadow(0 0 6px ${c});"`;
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
      <div class="tsui-duel-fig">
        <svg viewBox="0 0 200 420" role="img" aria-label="Profil Forță Față">
          <path d="${HUMAN_SIL}" fill="#161C29" stroke="rgba(186,230,253,0.68)" stroke-width="1.5" />
          <g ${aShoulders}><path d="M 64 78 C 53 80,45 88,43 102 C 42 110,45 117,51 120 C 57 115,62 105,65 92 Z" /><path d="M 136 78 C 147 80,155 88,157 102 C 158 110,155 117,149 120 C 143 115,138 105,135 92 Z" /></g>
          <g ${aChest}><path d="M 98 85 C 86 84,72 87,65 95 C 63 103,65 114,71 120 C 79 125,92 124,98 118 Z" /><path d="M 102 85 C 114 84,128 87,135 95 C 137 103,135 114,129 120 C 121 125,108 124,102 118 Z" /></g>
          <g ${aArms}><path d="M 51 122 C 44 124,40 135,39 148 C 39 156,43 161,49 161 C 54 156,57 143,57 129 Z" /><path d="M 149 122 C 156 124,160 135,161 148 C 161 156,157 161,151 161 C 146 156,143 143,143 129 Z" /><path d="M 47 164 C 39 165,33 177,27 198 C 25 207,26 214,31 216 C 36 212,42 197,48 178 Z" /><path d="M 153 164 C 161 165,167 177,173 198 C 175 207,174 214,169 216 C 164 212,158 197,152 178 Z" /></g>
          <g ${aLegs}><path d="M 70 212 C 64 232,64 260,70 288 C 74 295,84 296,89 289 C 94 272,96 244,94 218 Z" /><path d="M 130 212 C 136 232,136 260,130 288 C 126 295,116 296,111 289 C 106 272,104 244,106 218 Z" /><path d="M 71 316 C 67 332,69 356,76 376 C 81 378,86 374,87 362 C 89 344,88 326,84 316 Z" /><path d="M 129 316 C 133 332,131 356,124 376 C 119 378,114 374,113 362 C 111 344,112 326,116 316 Z" /></g>
        </svg>
        <span class="tsui-duel-caption">Față</span>
      </div>
      <div class="tsui-duel-fig">
        <svg viewBox="0 0 200 420" role="img" aria-label="Profil Forță Spate">
          <path d="${HUMAN_SIL}" fill="#161C29" stroke="rgba(186,230,253,0.68)" stroke-width="1.5" />
          <g ${aShoulders}><path d="M 64 78 C 52 81,44 90,43 104 C 43 112,47 118,53 120 C 60 113,64 102,66 89 Z" /><path d="M 136 78 C 148 81,156 90,157 104 C 157 112,153 118,147 120 C 140 113,136 102,134 89 Z" /></g>
          <g ${aBack}><path d="M 92 66 C 84 71,74 74,67 79 C 74 92,86 112,100 132 C 114 112,126 92,133 79 C 126 74,116 71,108 66 Z" /><path d="M 66 96 C 61 112,63 136,72 160 C 80 164,90 156,97 140 C 89 124,78 108,66 96 Z" /><path d="M 134 96 C 139 112,137 136,128 160 C 120 164,110 156,103 140 C 111 124,122 108,134 96 Z" /><path d="M 98 144 C 91 156,82 166,76 174 C 77 186,84 195,97 196 Z" /><path d="M 102 144 C 109 156,118 166,124 174 C 123 186,116 195,103 196 Z" /></g>
          <g ${aArms}><path d="M 53 122 C 45 123,39 135,39 150 C 40 158,44 162,50 161 C 56 154,58 140,57 127 Z" /><path d="M 147 122 C 155 123,161 135,161 150 C 160 158,156 162,150 161 C 144 154,142 140,143 127 Z" /><path d="M 47 164 C 39 165,33 177,27 198 C 25 207,26 214,31 216 C 36 212,42 197,48 178 Z" /><path d="M 153 164 C 161 165,167 177,173 198 C 175 207,174 214,169 216 C 164 212,158 197,152 178 Z" /></g>
          <g ${aLegs}><path d="M 72 198 C 66 208,65 224,71 236 C 80 242,92 240,98 231 L 98 202 Z" /><path d="M 128 198 C 134 208,135 224,129 236 C 120 242,108 240,102 231 L 102 202 Z" /><path d="M 70 240 C 66 258,67 278,72 296 C 78 300,86 299,90 293 C 94 276,95 256,94 240 Z" /><path d="M 130 240 C 134 258,133 278,128 296 C 122 300,114 299,110 293 C 106 276,105 256,106 240 Z" /><path d="M 71 316 C 66 329,67 347,74 363 C 77 368,82 368,85 362 C 90 347,91 330,86 316 Z" /><path d="M 129 316 C 134 329,133 347,126 363 C 123 368,118 368,115 362 C 110 347,109 330,114 316 Z" /></g>
        </svg>
        <span class="tsui-duel-caption">Spate</span>
      </div>
    `;
    oldSvg.replaceWith(wrap);
  }

  // --------------------------------------------------------------------------
  // 8. CARDURI COMPACTE ÎN JURNALUL DE ANTRENAMENTE (PROFIL)
  // --------------------------------------------------------------------------
  function upgradeProfileJournalToCompactCards() {
    if (typeof state === "undefined" || state.activeTab !== "studio") return;
    if (!Array.isArray(state.workouts) || state.workouts.length === 0) return;

    for (const sec of document.querySelectorAll("main section.card-clean")) {
      if (sec.dataset.tsuiJournal === "true") continue;
      const h3 = sec.querySelector("h3");
      if (!h3 || !(h3.textContent || "").includes("Jurnal Antrenamente")) continue;
      const oldList = sec.querySelector(".divide-y");
      if (!oldList) continue;

      sec.dataset.tsuiJournal = "true";
      const listEl = document.createElement("div");
      listEl.className = "tsui-journal-list";

      state.workouts.forEach((w) => {
        if (!w) return;
        const exercises = Array.isArray(w.exercises) ? w.exercises : [];
        let vol = 0, setsCount = 0;
        exercises.forEach((it) => {
          (it.sets || []).forEach((s) => {
            if (s && s.completed !== false && Number(s.reps) > 0) {
              setsCount += 1;
              vol += (Number(s.weight) || 0) * (Number(s.reps) || 0);
            }
          });
        });

        const title = w.title || w.name || "Antrenament Forță";
        const dateStr = formatShortRoDate(w.date);
        const durStr = formatDurationCompact(w.durationSeconds || 0);
        const dateKey = typeof toLocalDateKey === "function" ? toLocalDateKey(w.date) : "";

        const card = document.createElement("div");
        card.className = "tsui-journal-card";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.innerHTML = `
          <div class="tsui-journal-main">
            <div class="tsui-journal-title-row">
              <span class="tsui-journal-title">${esc(title)}</span>
              <span class="tsui-journal-date">${esc(dateStr)}</span>
            </div>
            <div class="tsui-journal-meta">
              <span class="tsui-journal-pill">⏱ ${esc(durStr)}</span>
              <span><strong>${Math.round(vol).toLocaleString("ro-RO")}</strong> kg</span>
              <span>•</span><span>${setsCount} ${setsCount === 1 ? "serie" : "serii"}</span>
              <span>•</span><span>${exercises.length} ex.</span>
            </div>
          </div>
          <div class="tsui-journal-actions">
            ${typeof window.openVictoryScreen === "function" ? `<button type="button" class="tsui-j-icon-btn" data-act="share" title="Card Victorie PNG">📸</button>` : ""}
            <button type="button" class="tsui-j-icon-btn danger" data-act="delete" title="Șterge antrenamentul">🗑</button>
            <span class="tsui-journal-chevron">›</span>
          </div>
        `;

        card.addEventListener("click", (e) => {
          const btn = e.target.closest("button[data-act]");
          if (btn) {
            e.stopPropagation();
            if (btn.dataset.act === "share" && typeof window.openVictoryScreen === "function") window.openVictoryScreen(w, null, false);
            else if (btn.dataset.act === "delete" && typeof window.deleteWorkout === "function") {
              if (window.confirm(`Sigur vrei să ștergi „${title}” din jurnal?`)) window.deleteWorkout(w.id);
            }
            return;
          }
          if (typeof window.openConsistencyDayOverlay === "function") window.openConsistencyDayOverlay([w], dateKey);
          else if (typeof window.openWorkoutDetailView === "function") window.openWorkoutDetailView(w);
        });
        listEl.appendChild(card);
      });

      oldList.replaceWith(listEl);
    }
  }

  // --------------------------------------------------------------------------
  // 9. INEL XP & TRIPLE ACTIVITY RINGS
  // --------------------------------------------------------------------------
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
        level = Number(overall.level) || 0;
        xpPoints = Number(overall.xpPoints) || 0;
        isInitiated = Boolean(overall.isInitiated);
      }
    } catch {}

    hero.dataset.tsuiXpRing = "true";
    const r = 22, c = 2 * Math.PI * r, offset = c * (1 - pct / 100);
    const strip = document.createElement("div");
    strip.className = "tsui-xp-strip";
    strip.innerHTML = `
      <div class="tsui-ring-wrap" style="width:54px;height:54px;">
        <svg width="54" height="54" viewBox="0 0 54 54" style="transform:rotate(-90deg);">
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5" />
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="var(--tp-accent,#FF4D00)" stroke-width="5" stroke-linecap="round"
            stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            style="filter:drop-shadow(0 0 6px rgba(var(--tp-accent-rgb,255,77,0),0.7));transition:stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1);" />
        </svg>
        <div class="tsui-ring-center"><span class="tsui-ring-pct">${pct}%</span></div>
      </div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:12.5px;font-weight:700;color:#F5F5F7;">${isInitiated ? `Progres spre Nivel ${level + 1}` : "Pregătit pentru Nivel 1"}</span>
          <span style="font-size:11px;font-weight:700;color:var(--tp-accent-soft,#FF7A40);font-variant-numeric:tabular-nums;">${xpPoints.toLocaleString("ro-RO")} XP</span>
        </div>
        <div style="font-size:11px;color:#8E8E93;margin-top:2px;">
          ${isInitiated ? `Mai ai ${Math.max(1, 300 - (xpPoints % 300))} XP până la următorul nivel` : "Finalizează primul antrenament ca să deblochezi XP-ul"}
        </div>
      </div>
    `;
    track.parentElement.replaceWith(strip);
  }

  function upgradeNutritionActivityRings() {
    if (typeof state === "undefined" || state.activeTab !== "nutrition" || typeof calculateStepsAndTDEE !== "function") return;
    for (const sec of document.querySelectorAll("main section.card-clean")) {
      if (sec.dataset.tsuiRings === "true") continue;
      const h3 = sec.querySelector("h3");
      if (!h3 || !(h3.textContent || "").includes("Jurnal Caloric Azi")) continue;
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
            <circle cx="52" cy="52" r="${r1}" fill="none" stroke="var(--tp-accent,#FF4D00)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c1.toFixed(1)}" stroke-dashoffset="${(c1 * (1 - Math.min(1, kcalNow / kcalMax))).toFixed(1)}" style="filter:drop-shadow(0 0 5px rgba(var(--tp-accent-rgb,255,77,0),0.68));" />
            <circle cx="52" cy="52" r="${r2}" fill="none" stroke="rgba(34,197,94,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r2}" fill="none" stroke="#22C55E" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c2.toFixed(1)}" stroke-dashoffset="${(c2 * (1 - Math.min(1, protNow / protMax))).toFixed(1)}" style="filter:drop-shadow(0 0 5px rgba(34,197,94,0.6));" />
            <circle cx="52" cy="52" r="${r3}" fill="none" stroke="rgba(255,154,92,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r3}" fill="none" stroke="#FF9A5C" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c3.toFixed(1)}" stroke-dashoffset="${(c3 * (1 - Math.min(1, waterNow / waterMax))).toFixed(1)}" style="filter:drop-shadow(0 0 4px rgba(255,154,92,0.55));" />
          </svg>
          <div class="tsui-ring-center"><span class="tsui-ring-pct" style="font-size:16px;">${Math.round(Math.min(1, kcalNow / kcalMax) * 100)}%</span></div>
        </div>
        <div class="tsui-nutri-legend">
          <div class="tsui-nutri-row"><span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:var(--tp-accent,#FF4D00);box-shadow:0 0 6px var(--tp-accent,#FF4D00);"></span>Calorii</span><span class="tsui-nutri-val">${kcalNow} <small>/ ${kcalMax} kcal</small></span></div>
          <div class="tsui-nutri-row"><span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#22C55E;box-shadow:0 0 6px #22C55E;"></span>Proteine</span><span class="tsui-nutri-val">${protNow}g <small>/ ${protMax}g</small></span></div>
          <div class="tsui-nutri-row"><span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#FF9A5C;box-shadow:0 0 6px #FF9A5C;"></span>Hidratare</span><span class="tsui-nutri-val">${waterNow} <small>/ ${waterMax} ml</small></span></div>
        </div>
      `;
      flatBar.replaceWith(box);
    }
  }

  // --------------------------------------------------------------------------
  // 10. SCROLL PROGRESS, AUTO-DIM & HOOK-URI
  // --------------------------------------------------------------------------
  function syncScrollState() {
    const sy = window.scrollY || 0;
    document.body.classList.toggle("tsui-scrolled", sy > 12);
    const bar = document.getElementById("tsui-scroll-progress");
    if (bar) {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      bar.style.width = `${Math.min(100, Math.max(0, (sy / docH) * 100)).toFixed(1)}%`;
    }
    document.body.classList.add("tsui-is-scrolling");
    clearTimeout(scrollDimTimer);
    scrollDimTimer = setTimeout(() => document.body.classList.remove("tsui-is-scrolling"), 320);
  }

  function syncTabAndPillState() {
    const activeTab = (typeof state !== "undefined" && state.activeTab) || "dashboard";
    document.body.setAttribute("data-titan-tab", activeTab);
    if (lastAnimatedTab !== null && lastAnimatedTab !== activeTab) {
      const mainEl = document.querySelector("main");
      if (mainEl) {
        mainEl.classList.remove("tsui-tab-enter");
        void mainEl.offsetWidth;
        mainEl.classList.add("tsui-tab-enter");
      }
    }
    lastAnimatedTab = activeTab;
    const restPill = document.getElementById("floating-rest-pill");
    document.body.classList.toggle("tsui-rest-pill-visible", Boolean(restPill && !restPill.classList.contains("hidden")));
    document.body.classList.toggle("tsui-tab-tracker", activeTab === "tracker");
  }

  function runAllStealthUpgrades() {
    ensureAmbientLayers();
    injectStealthStyles();
    syncScrollState();
    syncTabAndPillState();
    injectHeaderSpotlightButton();
    upgradeDuelSilhouette();
    upgradeProfileJournalToCompactCards();
    upgradeHeroXpRing();
    upgradeNutritionActivityRings();
    applyDashboardFocusFilter();
    upgradeChartsToSmoothCurves();
    replaceEmojisWithCrispIcons(document.body);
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
            requestAnimationFrame(() => {
              applyDashboardFocusFilter();
              upgradeChartsToSmoothCurves();
              replaceEmojisWithCrispIcons(document.body);
            });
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
      if (spotlightOpen) closeSpotlight();
      else openSpotlight();
    } else if (e.key === "Escape" && spotlightOpen) {
      closeSpotlight();
    }
  });

  function bootStealthUI() {
    installStealthHooks();
    runAllStealthUpgrades();
    window.addEventListener("scroll", syncScrollState, { passive: true });
    let raf = 0;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        upgradeDuelSilhouette();
        applyDashboardFocusFilter();
        upgradeChartsToSmoothCurves();
        replaceEmojisWithCrispIcons(document.body);
        syncTabAndPillState();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootStealthUI);
  else bootStealthUI();
})();