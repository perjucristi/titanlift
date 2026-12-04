// ============================================================================
// TITANLIFT — PRO FLAGSHIP EXPERIENCE (titan-pro.js)
// 1. OLED Boot Splash Screen (stil App Store, 1x per sesiune)
// 2. Card Titan Readiness (0–100) + Pentagon Radar Neon 5-Axe (Acasă)
// 3. Radar Chart Suprapus 1 vs. 1 (Tu vs. Prieten) în Titan Squad Duel
// 4. Vitrina de Trofee Metalice SVG (10 Realizări cu progres live, în Profil)
// 5. Studio de Teme Premium (5 Accent Skins cu Signal Orange default, în Profil)
// 6. Micro-Animații Tactile: Odometru Cifre, Badge Streak în Header & PR Shimmer
// ============================================================================
(() => {
  const THEME_STORAGE_KEY = "titanlift_accent_theme_v1";
  const SPLASH_SESSION_KEY = "titanlift_splash_shown_v1";
  const GROUPS = ["Piept", "Spate", "Picioare", "Umeri", "Brațe"];

  const THEMES = [
    {
      id: "orange",
      name: "Signal Orange",
      tag: "Semnătură",
      primary: "#FF4D00",
      bright: "#FF6B24",
      deep: "#E04000",
      soft: "#FF8A4C",
      rgb: "255, 77, 0"
    },
    {
      id: "gold",
      name: "Titanium Gold",
      tag: "Luxury",
      primary: "#F59E0B",
      bright: "#FBBF24",
      deep: "#D97706",
      soft: "#FCD34D",
      rgb: "245, 158, 11"
    },
    {
      id: "crimson",
      name: "Crimson Volt",
      tag: "Power",
      primary: "#F43F5E",
      bright: "#FB7185",
      deep: "#E11D48",
      soft: "#FDA4AF",
      rgb: "244, 63, 94"
    },
    {
      id: "cyan",
      name: "Cyber Cyan",
      tag: "Sci-Fi",
      primary: "#06B6D4",
      bright: "#22D3EE",
      deep: "#0891B2",
      soft: "#67E8F9",
      rgb: "6, 182, 212"
    },
    {
      id: "emerald",
      name: "Acid Emerald",
      tag: "Stealth",
      primary: "#10B981",
      bright: "#34D399",
      deep: "#059669",
      soft: "#6EE7B7",
      rgb: "16, 185, 129"
    }
  ];

  // Stare strict în memorie (nu declanșează sync inutil în Firebase)
  let selectedRadarIdx = 0;
  let selectedBadgeId = null;
  let lastOdometerVisitId = "";

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getActiveThemeId() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && THEMES.some((t) => t.id === saved)) return saved;
    } catch {}
    return "orange";
  }

  function getActiveTheme() {
    const id = getActiveThemeId();
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  function applyAccentTheme(themeId, persist = false) {
    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    const root = document.documentElement;
    root.style.setProperty("--tp-accent", theme.primary);
    root.style.setProperty("--tp-accent-bright", theme.bright);
    root.style.setProperty("--tp-accent-deep", theme.deep);
    root.style.setProperty("--tp-accent-soft", theme.soft);
    root.style.setProperty("--tp-accent-rgb", theme.rgb);
    root.setAttribute("data-titan-theme", theme.id);

    if (persist) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
      } catch {}
    }
  }

  // --------------------------------------------------------------------------
  // 1. STILURI PRO FLAGSHIP (COMPATIBILE CU STEALTH OLED 4.0)
  // --------------------------------------------------------------------------
  function injectProStyles() {
    if (document.getElementById("tpro-styles")) return;
    const style = document.createElement("style");
    style.id = "tpro-styles";
    style.textContent = `
      :root {
        --tp-accent: #FF4D00;
        --tp-accent-bright: #FF6B24;
        --tp-accent-deep: #E04000;
        --tp-accent-soft: #FF8A4C;
        --tp-accent-rgb: 255, 77, 0;
      }

      /* Aplicare coerentă a Accent Skin-ului selectat peste interfață */
      html[data-titan-theme]:not([data-titan-theme="orange"]) #tsui-ambient-glow {
        background:
          radial-gradient(ellipse 75% 48% at 50% -8%, rgba(var(--tp-accent-rgb), 0.17) 0%, rgba(var(--tp-accent-rgb), 0.045) 45%, transparent 76%),
          radial-gradient(ellipse 42% 30% at 88% 4%, rgba(var(--tp-accent-rgb), 0.07) 0%, transparent 70%) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) .hero-radial-card {
        background:
          radial-gradient(ellipse 85% 75% at 94% -4%, rgba(var(--tp-accent-rgb), 0.18) 0%, rgba(var(--tp-accent-rgb), 0.04) 44%, transparent 74%),
          linear-gradient(180deg, rgba(var(--tp-accent-rgb), 0.06) 0%, rgba(16, 16, 22, 0.94) 38%, rgba(12, 12, 16, 0.96) 100%) !important;
        border-top-color: rgba(var(--tp-accent-rgb), 0.38) !important;
        box-shadow:
          inset 0 1px 0 rgba(var(--tp-accent-rgb), 0.25),
          0 22px 48px -22px rgba(0, 0, 0, 0.95),
          0 0 36px -18px rgba(var(--tp-accent-rgb), 0.28) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) .btn-primary,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .tc-btn-primary,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .tc-tab.active,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .thc-seg-btn.active,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .twt-seg-btn.active,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .tev-lib-toggle-btn.active,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .anatomy-mode-btn.active,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .anatomy-toggle-btn.active,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .smart-prop-start-btn,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .tvc-btn-share {
        background: linear-gradient(180deg, var(--tp-accent-bright) 0%, var(--tp-accent-deep) 100%) !important;
        background-image: linear-gradient(180deg, var(--tp-accent-bright) 0%, var(--tp-accent-deep) 100%) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 10px 24px -10px rgba(var(--tp-accent-rgb), 0.72) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) .ios-tab-btn.is-active {
        background: radial-gradient(circle at 50% 42%, rgba(var(--tp-accent-rgb), 0.2) 0%, rgba(var(--tp-accent-rgb), 0.04) 75%) !important;
        color: var(--tp-accent-bright) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) .ios-tab-btn.is-active svg {
        filter: drop-shadow(0 0 8px rgba(var(--tp-accent-rgb), 0.7)) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) .tc-brand-title-accent,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .tsui-ico-orange,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .thc-kicker,
      html[data-titan-theme]:not([data-titan-theme="orange"]) .twt-kicker {
        color: var(--tp-accent-bright) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) .input-premium:focus {
        border-color: var(--tp-accent) !important;
        box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.4), 0 0 0 3px rgba(var(--tp-accent-rgb), 0.18) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) input[type="range"] {
        accent-color: var(--tp-accent) !important;
      }
      html[data-titan-theme]:not([data-titan-theme="orange"]) #titan-duel-pill {
        border-color: rgba(var(--tp-accent-rgb), 0.45) !important;
        background: linear-gradient(180deg, rgba(var(--tp-accent-rgb), 0.22) 0%, rgba(14, 14, 20, 0.86) 100%) !important;
      }

      /* 1. OLED BOOT SPLASH SCREEN */
      #tpro-splash {
        position: fixed;
        inset: 0;
        z-index: 10020;
        background:
          radial-gradient(ellipse 68% 45% at 50% 42%, rgba(var(--tp-accent-rgb), 0.18) 0%, #050507 65%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        transition: opacity 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
        cursor: pointer;
      }
      #tpro-splash.is-leaving {
        opacity: 0;
        transform: scale(1.03);
        pointer-events: none;
      }
      .tpro-splash-logo {
        width: 78px;
        height: 78px;
        border-radius: 22px;
        overflow: hidden;
        border: 1px solid rgba(var(--tp-accent-rgb), 0.55);
        box-shadow:
          0 0 42px rgba(var(--tp-accent-rgb), 0.38),
          0 16px 36px rgba(0, 0, 0, 0.85);
        background: #050507;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: tproSplashPop 460ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tpro-splash-logo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transform: scale(1.06);
        display: block;
      }
      .tpro-splash-fallback {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 32px;
        font-weight: 800;
        color: var(--tp-accent-bright);
        letter-spacing: 0.06em;
      }
      .tpro-splash-scan {
        position: absolute;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent 0%, var(--tp-accent-bright) 50%, transparent 100%);
        box-shadow: 0 0 12px var(--tp-accent);
        animation: tproScanLine 780ms ease-in-out forwards;
      }
      .tpro-splash-title {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 30px;
        font-weight: 800;
        letter-spacing: 0.16em;
        color: #F5F5F7;
        line-height: 1;
      }
      .tpro-splash-title span {
        color: var(--tp-accent);
      }
      .tpro-splash-sub {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.24em;
        text-transform: uppercase;
        color: #71717A;
      }
      @keyframes tproSplashPop {
        from { opacity: 0; transform: scale(0.86) translateY(8px); }
        to   { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes tproScanLine {
        0%   { top: 0%; opacity: 0; }
        20%  { opacity: 1; }
        85%  { opacity: 1; }
        100% { top: 100%; opacity: 0; }
      }

      /* 2. STREAK PILL ÎN HEADER */
      .tpro-header-streak {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 5px 9px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.045);
        border: 1px solid rgba(255, 255, 255, 0.085);
        color: #A1A1AA;
        font-size: 11px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 160ms ease, transform 120ms ease, color 160ms ease;
      }
      .tpro-header-streak.is-hot {
        background: rgba(var(--tp-accent-rgb), 0.14);
        border-color: rgba(var(--tp-accent-rgb), 0.42);
        color: #FFFFFF;
        box-shadow: 0 0 18px -6px rgba(var(--tp-accent-rgb), 0.65);
      }
      .tpro-header-streak:active { transform: scale(0.95); }

      /* 3. CARD TITAN READINESS & PENTAGON RADAR (DASHBOARD) */
      .tpro-command-card {
        background:
          radial-gradient(ellipse 60% 60% at 0% 0%, rgba(var(--tp-accent-rgb), 0.09) 0%, transparent 65%),
          linear-gradient(180deg, rgba(255, 255, 255, 0.028) 0%, rgba(255, 255, 255, 0) 36%),
          rgba(16, 16, 21, 0.9) !important;
        border: 1px solid rgba(255, 255, 255, 0.068) !important;
        border-top-color: rgba(255, 255, 255, 0.12) !important;
        border-radius: 24px;
        padding: 20px;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.08),
          0 18px 42px -24px rgba(0, 0, 0, 0.94);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
      }
      @media (min-width: 640px) {
        .tpro-command-card { padding: 24px; }
      }
      .tpro-command-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
        align-items: center;
      }
      @media (min-width: 860px) {
        .tpro-command-grid {
          grid-template-columns: 1.05fr 1fr;
          gap: 26px;
        }
      }
      .tpro-kicker {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--tp-accent-bright);
      }
      .tpro-readiness-row {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-top: 12px;
      }
      .tpro-gauge-wrap {
        position: relative;
        width: 112px;
        height: 112px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .tpro-gauge-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }
      .tpro-gauge-num {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 38px;
        font-weight: 800;
        line-height: 0.95;
        color: #FFFFFF;
        font-variant-numeric: tabular-nums;
      }
      .tpro-gauge-lbl {
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #8E8E93;
        margin-top: 3px;
      }
      .tpro-readiness-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .tpro-verdict-title {
        font-size: 16px;
        font-weight: 800;
        color: #F5F5F7;
        line-height: 1.25;
      }
      .tpro-verdict-desc {
        font-size: 12px;
        color: #A1A1AA;
        line-height: 1.48;
      }
      .tpro-ready-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 14px;
      }
      .tpro-ready-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(11, 11, 15, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.07);
        font-size: 11px;
        font-weight: 700;
        color: #D4D4D8;
        font-variant-numeric: tabular-nums;
      }
      .tpro-dot {
        width: 6.5px;
        height: 6.5px;
        border-radius: 999px;
        flex-shrink: 0;
      }

      /* Pentagon Radar Panel */
      .tpro-radar-panel {
        background: rgba(10, 10, 14, 0.76);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 20px;
        padding: 14px 14px 12px;
        box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.52);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .tpro-radar-head {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .tpro-radar-svg {
        width: 100%;
        max-width: 245px;
        height: auto;
        display: block;
        overflow: visible;
      }
      .tpro-radar-vertex {
        cursor: pointer;
        touch-action: manipulation;
      }
      .tpro-radar-readout {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 11px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 11.5px;
        font-variant-numeric: tabular-nums;
      }

      /* Duel Radar Overlay (1 vs 1) */
      .tpro-duel-radar-box {
        background: rgba(12, 12, 16, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px;
        padding: 14px;
        margin-bottom: 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .tpro-duel-legend {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        font-size: 11.5px;
        font-weight: 700;
        color: #D4D4D8;
      }

      /* 4. VITRINA DE TROFEE METALICE (PROFIL) */
      .tpro-section-card {
        background:
          linear-gradient(180deg, rgba(255, 255, 255, 0.028) 0%, rgba(255, 255, 255, 0) 36%),
          rgba(16, 16, 21, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.068);
        border-top-color: rgba(255, 255, 255, 0.11);
        border-radius: 24px;
        padding: 20px;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.075),
          0 18px 42px -24px rgba(0, 0, 0, 0.94);
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      @media (min-width: 640px) {
        .tpro-section-card { padding: 24px; }
      }
      .tpro-badges-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      @media (min-width: 640px) {
        .tpro-badges-grid {
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
        }
      }
      .tpro-badge-tile {
        position: relative;
        background: rgba(11, 11, 15, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.065);
        border-radius: 18px;
        padding: 13px 10px 11px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 8px;
        cursor: pointer;
        transition: border-color 180ms ease, transform 150ms ease, background-color 180ms ease;
        -webkit-tap-highlight-color: transparent;
      }
      .tpro-badge-tile:hover {
        transform: translateY(-2px);
        border-color: rgba(var(--tp-accent-rgb), 0.4);
      }
      .tpro-badge-tile.is-unlocked {
        background:
          radial-gradient(circle at 50% 24%, rgba(var(--tp-accent-rgb), 0.12) 0%, rgba(13, 13, 18, 0.92) 72%);
        border-color: rgba(255, 255, 255, 0.12);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      .tpro-badge-tile.is-selected {
        border-color: var(--tp-accent) !important;
        box-shadow: 0 0 0 1px var(--tp-accent), 0 10px 24px -12px rgba(var(--tp-accent-rgb), 0.65);
      }
      .tpro-badge-tile.is-locked {
        opacity: 0.66;
      }
      .tpro-medal-svg {
        width: 48px;
        height: 48px;
        display: block;
      }
      .tpro-badge-name {
        font-size: 11.5px;
        font-weight: 800;
        color: #F5F5F7;
        line-height: 1.2;
      }
      .tpro-badge-bar {
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }
      .tpro-badge-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--tp-accent) 0%, var(--tp-accent-soft) 100%);
      }
      .tpro-badge-detail-bar {
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(11, 11, 15, 0.86);
        border: 1px solid rgba(var(--tp-accent-rgb), 0.3);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        font-size: 12px;
      }

      /* 5. STUDIO DE TEME (ACCENT SKINS ÎN PROFIL) */
      .tpro-themes-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }
      @media (min-width: 640px) {
        .tpro-themes-grid {
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 10px;
        }
      }
      .tpro-theme-btn {
        background: rgba(11, 11, 15, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.075);
        border-radius: 16px;
        padding: 11px 10px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        transition: border-color 160ms ease, transform 140ms ease, box-shadow 160ms ease;
      }
      .tpro-theme-btn:hover { transform: translateY(-1px); border-color: rgba(255, 255, 255, 0.2); }
      .tpro-theme-btn.is-active {
        border-color: var(--swatch-col, #FF4D00);
        background: radial-gradient(circle at 15% 15%, rgba(var(--swatch-rgb, 255, 77, 0), 0.16) 0%, rgba(12, 12, 16, 0.95) 75%);
        box-shadow: 0 0 18px -8px var(--swatch-col, #FF4D00);
      }
      .tpro-swatch-orb {
        width: 22px;
        height: 22px;
        border-radius: 999px;
        box-shadow: 0 0 12px var(--swatch-col, #FF4D00);
        border: 2px solid rgba(255, 255, 255, 0.35);
      }

      /* 6. PR SHIMMER PE CARDUL EXERCIȚIULUI DIN WORKOUT */
      @keyframes tproPrGlow {
        0%, 100% { box-shadow: inset 0 1px 0 rgba(255, 214, 102, 0.28), 0 0 0 1px rgba(var(--tp-accent-rgb), 0.42), 0 14px 30px -16px rgba(var(--tp-accent-rgb), 0.45); }
        50%      { box-shadow: inset 0 1px 0 rgba(255, 214, 102, 0.55), 0 0 0 1.5px rgba(251, 191, 36, 0.72), 0 16px 36px -12px rgba(var(--tp-accent-rgb), 0.7); }
      }
      section.card-clean:has(.workout-pr-bar.has-new-pr) {
        border-color: rgba(251, 191, 36, 0.48) !important;
        animation: tproPrGlow 2.4s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 2. OLED BOOT SPLASH SCREEN (O SINGURĂ DATĂ PER SESIUNE)
  // --------------------------------------------------------------------------
  function maybeShowBootSplash() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY) === "1") return;
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      return;
    }

    const splash = document.createElement("div");
    splash.id = "tpro-splash";
    splash.setAttribute("aria-hidden", "true");
    splash.innerHTML = `
      <div class="tpro-splash-logo">
        <img src="./icons/icon-192x192.png" alt="TitanLift" onerror="this.remove();this.parentNode.insertAdjacentHTML('afterbegin','<span class=tpro-splash-fallback>TL</span>')" />
        <div class="tpro-splash-scan"></div>
      </div>
      <div class="tpro-splash-title">TITAN<span>LIFT</span></div>
      <div class="tpro-splash-sub">STEALTH PERFORMANCE ENGINE</div>
    `;

    const dismiss = () => {
      if (!splash.isConnected || splash.classList.contains("is-leaving")) return;
      splash.classList.add("is-leaving");
      setTimeout(() => splash.remove(), 400);
    };

    splash.onclick = dismiss;
    document.body.appendChild(splash);
    setTimeout(dismiss, 820);
  }

  // --------------------------------------------------------------------------
  // 3. CALCUL STREAK REAL & BADGE ÎN HEADER
  // --------------------------------------------------------------------------
  function computeCurrentActivityStreak() {
    if (typeof state === "undefined") return 0;
    const daySet = new Set();
    const toKey = (raw) => {
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return "";
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    (state.workouts || []).forEach((w) => {
      const k = toKey(w?.date || w?.createdAt);
      if (k) daySet.add(k);
    });
    (state.cardioLogs || []).forEach((c) => {
      const k = toKey(c?.date || c?.createdAt);
      if (k) daySet.add(k);
    });

    if (!daySet.size) return 0;
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!daySet.has(toKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
      if (!daySet.has(toKey(cursor))) return 0;
    }
    let streak = 0;
    while (daySet.has(toKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function injectHeaderStreakPill() {
    if (typeof state === "undefined" || !state.profile) return;
    const header = document.querySelector("header.ios-glass-header");
    if (!header) return;
    const startBtn = header.querySelector('button[onclick="startNewWorkout()"]');
    if (!startBtn || !startBtn.parentElement) return;

    const streak = computeCurrentActivityStreak();
    let pill = document.getElementById("tpro-header-streak-pill");
    if (!pill) {
      pill = document.createElement("button");
      pill.id = "tpro-header-streak-pill";
      pill.type = "button";
      pill.title = "Zile consecutive active (Streak)";
      pill.onclick = () => {
        if (state.activeTab !== "dashboard" && typeof window.setActiveTab === "function") {
          window.setActiveTab("dashboard");
          setTimeout(() => {
            const hm = document.querySelector(".consistency-heatmap-grid");
            if (hm) hm.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 120);
        } else {
          const hm = document.querySelector(".consistency-heatmap-grid");
          if (hm) hm.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      };

      const rightWrap = document.createElement("div");
      rightWrap.style.cssText = "display:inline-flex;align-items:center;gap:7px;flex-shrink:0;";
      startBtn.parentElement.insertBefore(rightWrap, startBtn);
      rightWrap.appendChild(pill);
      rightWrap.appendChild(startBtn);
    }

    pill.className = `tpro-header-streak ${streak > 0 ? "is-hot" : ""}`;
    pill.innerHTML = `
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="${streak > 0 ? "var(--tp-accent-bright)" : "#71717A"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
      </svg>
      <span>${streak}z</span>
    `;
  }

  // --------------------------------------------------------------------------
  // 4. TITAN READINESS SCORE & PENTAGON RADAR NEON (DASHBOARD)
  // --------------------------------------------------------------------------
  function getPentagonPoint(cx, cy, radius, index, total = 5) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle)
    };
  }

  function buildRadarPolygonPoints(cx, cy, maxR, ratios) {
    return ratios
      .map((ratio, idx) => {
        const clamped = Math.max(0.08, Math.min(1, ratio));
        const p = getPentagonPoint(cx, cy, maxR * clamped, idx, ratios.length);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(" ");
  }

  function renderReadinessAndRadarCard() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    if (typeof analyzeMuscleStrength !== "function") return;

    const hero = document.querySelector("section.hero-radial-card");
    if (!hero) return;

    const analyses = GROUPS.map((m) => analyzeMuscleStrength(m, state.selectedPredictiveReps || 8));

    const avgRecovery = Math.round(
      analyses.reduce((sum, a) => sum + Math.max(0, Math.min(100, Number(a.recoveryPercent) || 100)), 0) /
        analyses.length
    );

    const readyGroups = analyses.filter((a) => (Number(a.recoveryPercent) || 100) >= 85);
    const fatiguedGroups = analyses.filter((a) => (Number(a.recoveryPercent) || 100) < 60);

    let verdictTitle = "Pregătit pentru Performanță";
    let verdictDesc = "Grupele musculare majore sunt refăcute — moment bun pentru progressive overload sau un PR nou.";
    let gaugeColor = "#22C55E";

    if (avgRecovery >= 85) {
      gaugeColor = "#22C55E";
      if (fatiguedGroups.length > 0) {
        const readyNames = readyGroups.slice(0, 2).map((g) => g.muscle).join(" & ");
        verdictTitle = `Focus ideal azi: ${readyNames || "Forță"}`;
        verdictDesc = `${fatiguedGroups.map((g) => g.muscle).join(", ")} încă se reface, dar ai energie plină pentru ${readyNames || "restul grupelor"}.`;
      }
    } else if (avgRecovery >= 65) {
      gaugeColor = "var(--tp-accent-bright)";
      const bestReady = [...analyses].sort((a, b) => b.recoveryPercent - a.recoveryPercent).slice(0, 2);
      verdictTitle = `Antrenament țintit: ${bestReady.map((g) => g.muscle).join(" & ")}`;
      verdictDesc = `Recuperare moderată (${avgRecovery}%). Lucrează grupele cele mai proaspete și lasă grupele obosite să se refacă.`;
    } else {
      gaugeColor = "#F59E0B";
      verdictTitle = "Zi recomandată de Refacere / Cardio ușor";
      verdictDesc = `Mai multe grupe sunt sub 60% recuperare. Somnul, pașii ușori și proteinele susțin cel mai bine progresul azi.`;
    }

    const radarMetrics = analyses.map((a) => {
      const elite = Math.max(1, Number(a.thresholds?.elita) || 100);
      const rm = Math.max(0, Number(a.currentRaw1RM) || 0);
      const ratio = rm > 0 ? Math.min(1, rm / elite) : 0.08;
      return {
        muscle: a.muscle,
        rm,
        tier: a.tier,
        recovery: a.recoveryPercent,
        scorePct: Math.round((rm / elite) * 100),
        ratio
      };
    });

    if (selectedRadarIdx < 0 || selectedRadarIdx >= radarMetrics.length) selectedRadarIdx = 0;
    const activeMetric = radarMetrics[selectedRadarIdx];

    let card = document.getElementById("tpro-command-card");
    if (!card) {
      card = document.createElement("section");
      card.id = "tpro-command-card";
      card.className = "tpro-command-card";
      hero.insertAdjacentElement("afterend", card);
    }

    const r = 46;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - avgRecovery / 100);

    const cx = 120;
    const cy = 114;
    const maxR = 76;
    const gridRingsSVG = [0.25, 0.5, 0.75, 1.0]
      .map((lvl) => {
        const pts = GROUPS.map((_, i) => {
          const p = getPentagonPoint(cx, cy, maxR * lvl, i, 5);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,${lvl === 1 ? 0.13 : 0.06})" stroke-width="${lvl === 1 ? 1.1 : 0.85}" />`;
      })
      .join("");

    const axesSVG = GROUPS.map((_, i) => {
      const p = getPentagonPoint(cx, cy, maxR, i, 5);
      return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="rgba(255,255,255,0.07)" stroke-width="0.9" />`;
    }).join("");

    const dataPoly = buildRadarPolygonPoints(
      cx,
      cy,
      maxR,
      radarMetrics.map((m) => m.ratio)
    );

    const verticesAndLabelsSVG = radarMetrics
      .map((m, i) => {
        const pt = getPentagonPoint(cx, cy, maxR * Math.max(0.08, m.ratio), i, 5);
        const lbl = getPentagonPoint(cx, cy, maxR + 20, i, 5);
        const isSel = i === selectedRadarIdx;
        return `
          <g class="tpro-radar-vertex" data-tpro-axis="${i}">
            <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="14" fill="transparent" />
            ${isSel ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="8.5" fill="rgba(var(--tp-accent-rgb), 0.28)" />` : ""}
            <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${isSel ? 4.8 : 3.2}"
              fill="${isSel ? "#FFFFFF" : "var(--tp-accent-bright)"}"
              stroke="${isSel ? "var(--tp-accent)" : "#0B0B0F"}"
              stroke-width="${isSel ? 2.2 : 1.3}" />
            <text x="${lbl.x.toFixed(1)}" y="${(lbl.y + 3).toFixed(1)}"
              text-anchor="middle"
              fill="${isSel ? "#FFFFFF" : "#94A3B8"}"
              font-size="${isSel ? 10.5 : 9.5}"
              font-weight="${isSel ? 800 : 700}">${esc(m.muscle)}</text>
          </g>
        `;
      })
      .join("");

    const chipsHTML = analyses
      .map((a) => {
        const rec = Number(a.recoveryPercent) || 100;
        const col = rec >= 85 ? "#22C55E" : rec >= 60 ? "#F59E0B" : "#EF4444";
        return `
          <span class="tpro-ready-chip">
            <span class="tpro-dot" style="background:${col};box-shadow:0 0 6px ${col};"></span>
            <span>${esc(a.muscle)}</span>
            <span style="color:${col};">${rec}%</span>
          </span>
        `;
      })
      .join("");

    card.innerHTML = `
      <div class="tpro-command-grid">
        <div>
          <span class="tpro-kicker">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            Titan Readiness & Focus Azi
          </span>

          <div class="tpro-readiness-row">
            <div class="tpro-gauge-wrap">
              <svg width="112" height="112" viewBox="0 0 112 112" style="transform:rotate(-90deg);">
                <circle cx="56" cy="56" r="${r}" fill="none" stroke="rgba(255,255,255,0.075)" stroke-width="8.5" />
                <circle cx="56" cy="56" r="${r}" fill="none" stroke="${gaugeColor}" stroke-width="8.5" stroke-linecap="round"
                  stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
                  style="filter:drop-shadow(0 0 8px rgba(var(--tp-accent-rgb), 0.45));transition:stroke-dashoffset 500ms cubic-bezier(0.22,1,0.36,1);" />
              </svg>
              <div class="tpro-gauge-center">
                <span class="tpro-gauge-num" id="tpro-readiness-val">${avgRecovery}</span>
                <span class="tpro-gauge-lbl">Readiness</span>
              </div>
            </div>

            <div class="tpro-readiness-info">
              <div class="tpro-verdict-title">${esc(verdictTitle)}</div>
              <div class="tpro-verdict-desc">${esc(verdictDesc)}</div>
            </div>
          </div>

          <div class="tpro-ready-chips">${chipsHTML}</div>
        </div>

        <div class="tpro-radar-panel">
          <div class="tpro-radar-head">
            <span class="tpro-kicker" style="font-size:10px;">Echilibru Forță (Radar 5-Axe)</span>
            <span style="font-size:10px;color:#71717A;font-weight:600;">Atinge un colț</span>
          </div>

          <svg class="tpro-radar-svg" viewBox="0 0 240 228" role="img" aria-label="Radar Echilibru Muscular">
            ${gridRingsSVG}
            ${axesSVG}
            <polygon points="${dataPoly}"
              fill="rgba(var(--tp-accent-rgb), 0.24)"
              stroke="var(--tp-accent-bright)"
              stroke-width="2.2"
              stroke-linejoin="round"
              style="filter:drop-shadow(0 0 8px rgba(var(--tp-accent-rgb), 0.55));" />
            ${verticesAndLabelsSVG}
          </svg>

          <div class="tpro-radar-readout">
            <span>
              <strong style="color:#F5F5F7;">${esc(activeMetric.muscle)}</strong>
              <span style="color:#8E8E93;"> • ${esc(activeMetric.tier)}</span>
            </span>
            <strong style="color:var(--tp-accent-bright);">
              ${activeMetric.rm} kg <span style="color:#8E8E93;font-weight:600;">(${activeMetric.scorePct}% Elită)</span>
            </strong>
          </div>
        </div>
      </div>
    `;

    card.querySelectorAll("[data-tpro-axis]").forEach((el) => {
      el.onclick = () => {
        selectedRadarIdx = parseInt(el.dataset.tproAxis, 10) || 0;
        renderReadinessAndRadarCard();
      };
    });
  }

  // --------------------------------------------------------------------------
  // 5. RADAR CHART SUPRAPUS ÎN DUEL 1 VS 1 (TU VS. PRIETEN)
  // --------------------------------------------------------------------------
  function injectDuelOverlapRadar() {
    const duelOverlay = document.getElementById("titan-duel-overlay");
    if (!duelOverlay || !duelOverlay.classList.contains("open")) return;
    if (duelOverlay.querySelector(".tpro-duel-radar-box")) return;

    const compRows = Array.from(duelOverlay.querySelectorAll(".td-comp-row"));
    if (compRows.length < 5) return;

    const parsed = compRows.slice(0, 5).map((row) => {
      const spans = row.querySelectorAll(".td-comp-head span");
      const myVal = parseFloat((spans[0]?.textContent || "0").replace(/[^\d.]/g, "")) || 0;
      const label = (spans[1]?.textContent || "").trim();
      const frVal = parseFloat((spans[2]?.textContent || "0").replace(/[^\d.]/g, "")) || 0;
      return { label, myVal, frVal };
    });

    const maxScale = Math.max(40, ...parsed.flatMap((p) => [p.myVal, p.frVal]));
    const cx = 120;
    const cy = 114;
    const maxR = 74;

    const rings = [0.33, 0.66, 1.0]
      .map((lvl) => {
        const pts = parsed
          .map((_, i) => {
            const p = getPentagonPoint(cx, cy, maxR * lvl, i, 5);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(" ");
        return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,${lvl === 1 ? 0.14 : 0.06})" stroke-width="1" />`;
      })
      .join("");

    const myPoly = buildRadarPolygonPoints(cx, cy, maxR, parsed.map((p) => p.myVal / maxScale));
    const frPoly = buildRadarPolygonPoints(cx, cy, maxR, parsed.map((p) => p.frVal / maxScale));

    const labels = parsed
      .map((p, i) => {
        const lp = getPentagonPoint(cx, cy, maxR + 19, i, 5);
        return `<text x="${lp.x.toFixed(1)}" y="${(lp.y + 3).toFixed(1)}" text-anchor="middle" fill="#CBD5E1" font-size="9.5" font-weight="700">${esc(p.label)}</text>`;
      })
      .join("");

    const scoreBox = duelOverlay.querySelector(".td-duel-score")?.closest(".td-box");
    if (!scoreBox || !scoreBox.parentNode) return;

    const friendTitle = duelOverlay.querySelector(".td-duel-score")?.textContent || "Prieten";
    const friendNameMatch = friendTitle.split("–")[1]?.replace(/^\s*\d+\s*/, "").trim() || "Prieten";

    const radarBox = document.createElement("div");
    radarBox.className = "tpro-duel-radar-box";
    radarBox.innerHTML = `
      <span class="tpro-kicker" style="font-size:10px;">Comparație Radar 1 vs. 1</span>
      <svg class="tpro-radar-svg" viewBox="0 0 240 226" role="img" aria-label="Radar Duel">
        ${rings}
        <polygon points="${frPoly}" fill="rgba(0, 229, 255, 0.2)" stroke="#00E5FF" stroke-width="2" stroke-linejoin="round" />
        <polygon points="${myPoly}" fill="rgba(var(--tp-accent-rgb), 0.25)" stroke="var(--tp-accent-bright)" stroke-width="2.2" stroke-linejoin="round" />
        ${labels}
      </svg>
      <div class="tpro-duel-legend">
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="tpro-dot" style="background:var(--tp-accent-bright);box-shadow:0 0 6px var(--tp-accent);"></span>Tu</span>
        <span style="display:inline-flex;align-items:center;gap:6px;"><span class="tpro-dot" style="background:#00E5FF;box-shadow:0 0 6px #00E5FF;"></span>${esc(friendNameMatch)}</span>
      </div>
    `;

    scoreBox.parentNode.insertBefore(radarBox, scoreBox);
  }

  // --------------------------------------------------------------------------
  // 6. VITRINA DE TROFEE METALICE SVG (10 REALIZĂRI ÎN PROFIL)
  // --------------------------------------------------------------------------
  function computeAchievements() {
    const workouts = (typeof state !== "undefined" && Array.isArray(state.workouts)) ? state.workouts : [];
    const cardio = (typeof state !== "undefined" && Array.isArray(state.cardioLogs)) ? state.cardioLogs : [];
    const analyses =
      typeof analyzeMuscleStrength === "function" ? GROUPS.map((m) => analyzeMuscleStrength(m, 8)) : [];

    let totalVolume = 0;
    let maxSessionVolume = 0;
    workouts.forEach((w) => {
      let sVol = 0;
      (w?.exercises || []).forEach((ex) => {
        (ex?.sets || []).forEach((s) => {
          if (s && s.completed !== false && Number(s.weight) > 0 && Number(s.reps) > 0) {
            sVol += Number(s.weight) * Number(s.reps);
          }
        });
      });
      totalVolume += sVol;
      if (sVol > maxSessionVolume) maxSessionVolume = sVol;
    });

    const max1RM = Math.max(0, ...analyses.map((a) => Number(a.currentRaw1RM) || 0));
    const maxTierIdx = Math.max(0, ...analyses.map((a) => Number(a.tierIndex) || 0));
    const initiatedGroups = analyses.filter((a) => (Number(a.tierIndex) || 0) >= 1).length;
    const maxRunKm = Math.max(0, ...cardio.map((c) => Number(c.distanceKm) || 0));
    const streak = computeCurrentActivityStreak();

    return [
      {
        id: "first-spark",
        name: "Prima Scânteie",
        desc: "Finalizează primul tău antrenament în TitanLift.",
        tier: "bronze",
        pct: Math.min(100, workouts.length * 100),
        progressText: `${Math.min(1, workouts.length)} / 1 sesiune`,
        icon: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`
      },
      {
        id: "iron-10",
        name: "Fier Forjat",
        desc: "Adună 10 antrenamente complete în jurnal.",
        tier: "silver",
        pct: Math.min(100, Math.round((workouts.length / 10) * 100)),
        progressText: `${workouts.length} / 10 sesiuni`,
        icon: `<path d="M6.5 6.5h11"/><path d="M6.5 17.5h11"/><path d="M4 9v6"/><path d="M20 9v6"/><path d="M12 6.5v11"/>`
      },
      {
        id: "club-100",
        name: "Clubul 100 KG",
        desc: "Atinge un 1RM estimat de cel puțin 100 kg pe orice grupă.",
        tier: "gold",
        pct: Math.min(100, Math.round((max1RM / 100) * 100)),
        progressText: `${Math.round(max1RM)} / 100 kg 1RM`,
        icon: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`
      },
      {
        id: "session-5t",
        name: "Mașină de Tonaj",
        desc: "Ridică peste 5.000 kg volum total într-o singură sesiune.",
        tier: "gold",
        pct: Math.min(100, Math.round((maxSessionVolume / 5000) * 100)),
        progressText: `${Math.round(maxSessionVolume).toLocaleString("ro-RO")} / 5.000 kg`,
        icon: `<path d="M12 3l8 4v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/>`
      },
      {
        id: "total-50t",
        name: "Titanul Volumului",
        desc: "Cumulează 50.000 kg ridicate în toate antrenamentele tale.",
        tier: "obsidian",
        pct: Math.min(100, Math.round((totalVolume / 50000) * 100)),
        progressText: `${Math.round(totalVolume).toLocaleString("ro-RO")} / 50.000 kg`,
        icon: `<polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9 12 2"/>`
      },
      {
        id: "streak-7",
        name: "Fără Scuze (7z)",
        desc: "Menține un streak de 7 zile consecutive de activitate.",
        tier: "gold",
        pct: Math.min(100, Math.round((streak / 7) * 100)),
        progressText: `${streak} / 7 zile`,
        icon: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>`
      },
      {
        id: "balanced-5",
        name: "Echilibru Total",
        desc: "Activează toate cele 5 grupe musculare (Piept, Spate, Picioare, Umeri, Brațe).",
        tier: "silver",
        pct: Math.min(100, Math.round((initiatedGroups / 5) * 100)),
        progressText: `${initiatedGroups} / 5 grupe`,
        icon: `<polygon points="12 2 22 8.5 18 20 6 20 2 8.5 12 2"/>`
      },
      {
        id: "hybrid-5k",
        name: "Atlet Hibrid 5K",
        desc: "Salvează o alergare de cel puțin 5 km în Cardio Lab.",
        tier: "silver",
        pct: Math.min(100, Math.round((maxRunKm / 5) * 100)),
        progressText: `${maxRunKm.toFixed(1)} / 5.0 km`,
        icon: `<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>`
      },
      {
        id: "advanced-tier",
        name: "Nivel Avansat",
        desc: "Urcă cel puțin o grupă musculară la nivelul Avansat sau Elită.",
        tier: "obsidian",
        pct: Math.min(100, Math.round((maxTierIdx / 3) * 100)),
        progressText: maxTierIdx >= 3 ? "Atins!" : `Nivel max: ${maxTierIdx} / 3`,
        icon: `<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>`
      },
      {
        id: "iron-25",
        name: "Consistență de Fier",
        desc: "Finalizează 25 de antrenamente complete în TitanLift.",
        tier: "obsidian",
        pct: Math.min(100, Math.round((workouts.length / 25) * 100)),
        progressText: `${workouts.length} / 25 sesiuni`,
        icon: `<circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/>`
      }
    ].map((b) => ({ ...b, unlocked: b.pct >= 100 }));
  }

  function buildMedalSVG(badge) {
    const palettes = {
      bronze:   { c1: "#E6A972", c2: "#A05A2C", rim: "#F5CBA7" },
      silver:   { c1: "#F1F5F9", c2: "#64748B", rim: "#FFFFFF" },
      gold:     { c1: "#FDE047", c2: "#CA8A04", rim: "#FEF08A" },
      obsidian: { c1: "var(--tp-accent-bright)", c2: "#18181F", rim: "var(--tp-accent-soft)" }
    };
    const p = palettes[badge.tier] || palettes.silver;
    const gid = `tpro-m-${badge.id}`;

    if (!badge.unlocked) {
      return `
        <svg class="tpro-medal-svg" viewBox="0 0 64 64" aria-hidden="true">
          <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#18181F" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
          <g transform="translate(20, 20)" stroke="#52525B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">
            ${badge.icon}
          </g>
        </svg>
      `;
    }

    return `
      <svg class="tpro-medal-svg" viewBox="0 0 64 64" aria-hidden="true" style="filter:drop-shadow(0 6px 12px rgba(0,0,0,0.65));">
        <defs>
          <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${p.c1}" />
            <stop offset="100%" stop-color="${p.c2}" />
          </linearGradient>
        </defs>
        <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="url(#${gid})" stroke="${p.rim}" stroke-width="1.8" />
        <polygon points="32,9 51,20 51,44 32,55 13,44 13,20" fill="rgba(5,5,7,0.38)" stroke="rgba(255,255,255,0.22)" stroke-width="1" />
        <g transform="translate(20, 20)" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">
          ${badge.icon}
        </g>
      </svg>
    `;
  }

  function renderProfileProSections() {
    if (typeof state === "undefined" || state.activeTab !== "studio") return;
    const mainWrap = document.querySelector("main > .space-y-6");
    if (!mainWrap) return;

    const firstGrid = mainWrap.querySelector(".grid.grid-cols-1.lg\\:grid-cols-2");
    if (!firstGrid) return;

    const badges = computeAchievements();
    const unlockedCount = badges.filter((b) => b.unlocked).length;
    if (!selectedBadgeId || !badges.some((b) => b.id === selectedBadgeId)) {
      selectedBadgeId = (badges.find((b) => b.unlocked) || badges[0]).id;
    }
    const activeBadge = badges.find((b) => b.id === selectedBadgeId) || badges[0];

    let trophyCard = document.getElementById("tpro-trophies-card");
    if (!trophyCard) {
      trophyCard = document.createElement("section");
      trophyCard.id = "tpro-trophies-card";
      trophyCard.className = "tpro-section-card";
      firstGrid.insertAdjacentElement("afterend", trophyCard);
    }

    trophyCard.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
        <div>
          <span class="tpro-kicker">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            Titan Achievements
          </span>
          <h3 style="margin:3px 0 0;font-size:17px;font-weight:800;color:#F5F5F7;">Vitrina ta de Trofee</h3>
        </div>
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:800;color:var(--tp-accent-bright);font-variant-numeric:tabular-nums;">
          ${unlockedCount} <span style="font-size:14px;color:#8E8E93;">/ ${badges.length} deblocate</span>
        </span>
      </div>

      <div class="tpro-badges-grid">
        ${badges
          .map(
            (b) => `
          <button type="button" class="tpro-badge-tile ${b.unlocked ? "is-unlocked" : "is-locked"} ${b.id === activeBadge.id ? "is-selected" : ""}" data-tpro-badge="${esc(b.id)}">
            ${buildMedalSVG(b)}
            <span class="tpro-badge-name">${esc(b.name)}</span>
            <div class="tpro-badge-bar">
              <div class="tpro-badge-bar-fill" style="width:${b.pct}%;${b.unlocked ? "background:#22C55E;" : ""}"></div>
            </div>
          </button>
        `
          )
          .join("")}
      </div>

      <div class="tpro-badge-detail-bar">
        <div>
          <strong style="color:#FFFFFF;">${esc(activeBadge.name)}</strong>
          <span style="color:#A1A1AA;"> — ${esc(activeBadge.desc)}</span>
        </div>
        <span style="font-weight:800;color:${activeBadge.unlocked ? "#22C55E" : "var(--tp-accent-bright)"};font-variant-numeric:tabular-nums;">
          ${activeBadge.unlocked ? "Deblocat ✓" : esc(activeBadge.progressText)}
        </span>
      </div>
    `;

    trophyCard.querySelectorAll("[data-tpro-badge]").forEach((btn) => {
      btn.onclick = () => {
        selectedBadgeId = btn.dataset.tproBadge;
        renderProfileProSections();
      };
    });

    const activeTheme = getActiveTheme();
    let themeCard = document.getElementById("tpro-themes-card");
    if (!themeCard) {
      themeCard = document.createElement("section");
      themeCard.id = "tpro-themes-card";
      themeCard.className = "tpro-section-card";
      trophyCard.insertAdjacentElement("afterend", themeCard);
    }

    themeCard.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
        <div>
          <span class="tpro-kicker">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18"/></svg>
            Personalizare Stealth OLED
          </span>
          <h3 style="margin:3px 0 0;font-size:17px;font-weight:800;color:#F5F5F7;">Temă de Accent (Sync pe Telefon)</h3>
        </div>
        <span style="font-size:11.5px;font-weight:700;color:#8E8E93;">Activă: <strong style="color:${activeTheme.bright};">${esc(activeTheme.name)}</strong></span>
      </div>

      <div class="tpro-themes-grid">
        ${THEMES.map(
          (t) => `
          <button type="button" class="tpro-theme-btn ${t.id === activeTheme.id ? "is-active" : ""}"
            style="--swatch-col:${t.primary};--swatch-rgb:${t.rgb};" data-tpro-theme="${esc(t.id)}">
            <span class="tpro-swatch-orb" style="background:linear-gradient(135deg, ${t.bright} 0%, ${t.deep} 100%);"></span>
            <div>
              <div style="font-size:12px;font-weight:800;color:#F5F5F7;line-height:1.2;">${esc(t.name)}</div>
              <div style="font-size:10px;font-weight:600;color:#8E8E93;margin-top:2px;">${esc(t.tag)}</div>
            </div>
          </button>
        `
        ).join("")}
      </div>
    `;

    themeCard.querySelectorAll("[data-tpro-theme]").forEach((btn) => {
      btn.onclick = () => {
        const nextId = btn.dataset.tproTheme;
        applyAccentTheme(nextId, true);
        renderProfileProSections();
        if (typeof showToast === "function") {
          const picked = THEMES.find((x) => x.id === nextId);
          showToast(`Temă activată: ${picked ? picked.name : nextId}`);
        }
      };
    });
  }

  // --------------------------------------------------------------------------
  // 7. ODOMETRU ANIMAT (ROLLING NUMBERS) LA INTRAREA PE DASHBOARD
  // --------------------------------------------------------------------------
  function animateSingleCounter(el, targetVal, formatRo = false) {
    if (!el || !Number.isFinite(targetVal) || targetVal <= 0) return;
    const duration = 520;
    const start = performance.now();
    const tick = (now) => {
      if (!el.isConnected) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(targetVal * eased);
      el.textContent = formatRo ? val.toLocaleString("ro-RO") : String(val);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function runDashboardOdometerIfNewVisit() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") {
      lastOdometerVisitId = "";
      return;
    }
    const visitKey = `dash-${(state.workouts || []).length}-${state.nutrition?.dailyStepsAverage || 0}`;
    if (lastOdometerVisitId === visitKey) return;
    lastOdometerVisitId = visitKey;

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const readinessEl = document.getElementById("tpro-readiness-val");
    if (readinessEl) {
      const target = parseInt(readinessEl.textContent || "0", 10);
      if (target > 0) animateSingleCounter(readinessEl, target, false);
    }

    const hero = document.querySelector("section.hero-radial-card");
    if (hero) {
      const bigNums = hero.querySelectorAll(".grid.grid-cols-3 .font-display");
      if (bigNums[0]) {
        const kcal = parseInt((bigNums[0].textContent || "").replace(/[^\d]/g, ""), 10);
        if (kcal > 100) animateSingleCounter(bigNums[0], kcal, false);
      }
      if (bigNums[1]) {
        const vol = parseInt((bigNums[1].textContent || "").replace(/[^\d]/g, ""), 10);
        if (vol > 0) animateSingleCounter(bigNums[1], vol, true);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. ORCHESTRARE & HOOK-URI SIGURE
  // --------------------------------------------------------------------------
  function runAllProUpgrades() {
    applyAccentTheme(getActiveThemeId(), false);
    injectProStyles();
    injectHeaderStreakPill();
    renderReadinessAndRadarCard();
    renderProfileProSections();
    injectDuelOverlapRadar();
    runDashboardOdometerIfNewVisit();
  }

  function installProHooks() {
    ["renderApp", "renderModal"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__tproWrapped) {
        const orig = window[fnName];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          runAllProUpgrades();
          return res;
        };
        wrapped.__tproWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  function bootProExperience() {
    applyAccentTheme(getActiveThemeId(), false);
    injectProStyles();
    maybeShowBootSplash();
    installProHooks();
    runAllProUpgrades();

    let raf = 0;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        injectDuelOverlapRadar();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootProExperience);
  } else {
    bootProExperience();
  }
})();