// ============================================================================
// TITANLIFT — PASUL 2: DESIGN STEALTH OLED 2.0
// (Siluetă Umană în Duel 1v1, Istoric Compact în Profil, Bottom Sheets iOS,
//  Protecție suprapunere Cronometru Pauză & Inele Circulare SVG de Progres)
// ============================================================================
(() => {
  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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

  // --------------------------------------------------------------------------
  // 1. STILURI STEALTH OLED 2.0 (GLASS RIM, BOTTOM SHEETS, RINGS, COMPACT LIST)
  // --------------------------------------------------------------------------
  function injectStealthStyles() {
    if (document.getElementById("tsui-stealth-styles")) return;
    const style = document.createElement("style");
    style.id = "tsui-stealth-styles";
    style.textContent = `
      /* Finisaj OLED subtil: muchie superioară fină pe carduri + adâncime curată */
      .card-clean,
      .surface-card,
      .hero-radial-card {
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.065),
          0 12px 32px -18px rgba(0, 0, 0, 0.85);
      }

      /* Glisare lină a pastilelor Cloud/Duel ca să nu se suprapună peste cronometrul de pauză */
      #titan-floating-bar {
        transition: bottom 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms ease, opacity 200ms ease;
      }

      @media (max-width: 768px) {
        body.tsui-rest-pill-visible #titan-floating-bar {
          bottom: calc(146px + env(safe-area-inset-bottom, 0px)) !important;
        }
        body.tsui-tab-tracker main {
          padding-bottom: 48px !important;
        }
      }

      @media (min-width: 1024px) {
        body.tsui-rest-pill-visible #titan-floating-bar {
          bottom: 92px !important;
        }
      }

      /* Modale native tip iOS Bottom Sheet pe mobil */
      @keyframes tsuiSheetSlideUp {
        from { opacity: 0; transform: translate3d(0, 42px, 0); }
        to   { opacity: 1; transform: translate3d(0, 0, 0); }
      }

      @media (max-width: 640px) {
        #modal-root > .fixed.inset-0 {
          align-items: flex-end !important;
          padding: 0 !important;
        }
        #modal-root > .fixed.inset-0 > div,
        #modal-root > .fixed.inset-0 > form {
          width: 100% !important;
          max-width: 100% !important;
          border-radius: 26px 26px 0 0 !important;
          border-bottom: none !important;
          max-height: 89dvh !important;
          padding-bottom: calc(14px + env(safe-area-inset-bottom, 0px)) !important;
          animation: tsuiSheetSlideUp 240ms cubic-bezier(0.22, 1, 0.36, 1);
          position: relative;
        }
        #modal-root > .fixed.inset-0 > div::before,
        #modal-root > .fixed.inset-0 > form::before {
          content: "";
          position: absolute;
          top: 7px;
          left: 50%;
          transform: translateX(-50%);
          width: 38px;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.24);
          z-index: 25;
          pointer-events: none;
        }

        /* Bottom Sheet și pentru fereastra TITANCLOUD */
        #titan-cloud-overlay {
          align-items: flex-end !important;
          padding: 0 !important;
        }
        #titan-cloud-overlay .tc-card {
          max-width: 100% !important;
          border-radius: 26px 26px 0 0 !important;
          padding-top: 28px !important;
          padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)) !important;
          animation: tsuiSheetSlideUp 240ms cubic-bezier(0.22, 1, 0.36, 1);
          position: relative;
        }
        #titan-cloud-overlay .tc-card::before {
          content: "";
          position: absolute;
          top: 9px;
          left: 50%;
          transform: translateX(-50%);
          width: 40px;
          height: 4px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.22);
        }
      }

      /* Inel XP pe Hero Card */
      .tsui-xp-strip {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px 14px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.028);
        border: 1px solid rgba(255, 255, 255, 0.06);
      }
      .tsui-ring-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .tsui-ring-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }
      .tsui-ring-pct {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 17px;
        font-weight: 800;
        color: #F5F5F7;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      /* Triple Activity Rings în Pași & Menținere */
      .tsui-nutri-rings-box {
        display: flex;
        align-items: center;
        gap: 18px;
        padding: 14px;
        border-radius: 16px;
        background: radial-gradient(circle at 22% 50%, rgba(255, 77, 0, 0.08) 0%, #15151A 68%);
        border: 1px solid rgba(255, 255, 255, 0.07);
      }
      @media (max-width: 420px) {
        .tsui-nutri-rings-box {
          gap: 13px;
          padding: 12px;
        }
      }
      .tsui-nutri-legend {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .tsui-nutri-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
      }
      .tsui-nutri-lbl {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        color: #A1A1AA;
        font-weight: 600;
      }
      .tsui-nutri-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        flex-shrink: 0;
      }
      .tsui-nutri-val {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 17px;
        font-weight: 800;
        color: #F5F5F7;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .tsui-nutri-val small {
        font-family: "Plus Jakarta Sans", sans-serif;
        font-size: 10.5px;
        font-weight: 600;
        color: #8E8E93;
      }

      /* Carduri compacte în Jurnalul din Profil */
      .tsui-journal-list {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .tsui-journal-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 13px 14px;
        border-radius: 16px;
        background: #16161B;
        border: 1px solid rgba(255, 255, 255, 0.07);
        cursor: pointer;
        transition: border-color 160ms ease, background-color 160ms ease, transform 120ms ease;
        -webkit-tap-highlight-color: transparent;
      }
      .tsui-journal-card:hover {
        background: #1B1B22;
        border-color: rgba(255, 77, 0, 0.42);
      }
      .tsui-journal-card:active {
        transform: scale(0.988);
      }
      .tsui-journal-main {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .tsui-journal-title-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .tsui-journal-title {
        font-size: 14px;
        font-weight: 800;
        color: #F5F5F7;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .tsui-journal-date {
        font-size: 11px;
        font-weight: 600;
        color: #8E8E93;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      .tsui-journal-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px 10px;
        font-size: 11.5px;
        color: #A1A1AA;
        font-variant-numeric: tabular-nums;
      }
      .tsui-journal-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 7px;
        background: rgba(255, 77, 0, 0.12);
        color: #FF7A40;
        font-weight: 700;
        font-size: 11px;
      }
      .tsui-journal-actions {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .tsui-j-icon-btn {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        background: #1F1F26;
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: #A1A1AA;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        cursor: pointer;
        transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
      }
      .tsui-j-icon-btn:hover { border-color: rgba(255, 77, 0, 0.45); color: #FFF; }
      .tsui-j-icon-btn.danger:hover { border-color: rgba(239, 68, 68, 0.5); color: #F87171; background: rgba(239, 68, 68, 0.12); }
      .tsui-journal-chevron {
        font-size: 18px;
        font-weight: 700;
        color: #71717A;
        padding-left: 2px;
      }

      /* Siluetă umană reală (Față + Spate) în Duel 1 vs 1 */
      .tsui-duel-dual {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        max-width: 320px;
        margin: 4px auto 8px;
      }
      .tsui-duel-fig {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }
      .tsui-duel-fig svg {
        width: 100%;
        max-width: 142px;
        height: auto;
        overflow: visible;
        display: block;
      }
      .tsui-duel-caption {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #94A3B8;
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 2. SILUETĂ UMANĂ REALĂ (FAȚĂ + SPATE) PENTRU DUEL 1 VS 1 (cloud.js)
  // --------------------------------------------------------------------------
  const HUMAN_SIL = `
    M 100 14 C 111 14,116 22,116 33 C 116 42,111 50,107 53 L 108 64
    C 118 68,132 71,144 76 C 155 81,160 93,159 108 C 162 126,165 144,165 158
    C 171 174,176 194,179 214 C 183 223,184 235,179 242 C 175 246,170 242,168 234
    L 166 220 C 160 202,153 182,148 164 C 145 150,143 135,139 120
    C 138 136,132 156,128 176 C 127 186,133 196,135 212 C 139 236,137 268,131 298
    C 130 305,131 312,133 322 C 136 338,133 360,126 382 C 126 390,132 398,133 404
    C 133 409,123 411,114 409 C 109 408,108 402,110 392 L 112 380
    C 108 358,107 334,110 310 C 108 296,105 266,102 224 C 101 218,99 218,98 224
    C 95 266,92 296,90 310 C 93 334,92 358,88 380 L 90 392
    C 92 402,91 408,86 409 C 77 411,67 409,67 404 C 68 398,74 390,74 382
    C 67 360,64 338,67 322 C 69 312,70 305,69 298 C 63 268,61 236,65 212
    C 67 196,73 186,72 176 C 68 156,62 136,61 120 C 57 135,55 150,52 164
    C 47 182,40 202,34 220 L 32 234 C 30 242,25 246,21 242 C 16 235,17 223,21 214
    C 24 194,29 174,35 158 C 35 144,38 126,41 108 C 40 93,45 81,56 76
    C 68 71,82 68,92 64 L 93 53 C 89 50,84 42,84 33 C 84 22,89 14,100 14 Z
  `;

  function buildDuelZoneAttrs(colorHex) {
    const c = String(colorHex || "#334155").trim().toUpperCase();
    const isIdle = !c || c === "#334155" || c === "#2A3347";
    if (isIdle) {
      return `fill="#2A3347" fill-opacity="0.94" stroke="#64748B" stroke-width="1.1"`;
    }
    const strokeCol = c === "#FF6B00" ? "#FFD600" : "#FFFFFF";
    return `fill="${c}" fill-opacity="0.92" stroke="${strokeCol}" stroke-width="1.15" style="filter:drop-shadow(0 0 6px ${c});"`;
  }

  function upgradeDuelSilhouette() {
    const oldSvg = document.querySelector("#titan-duel-overlay svg.td-svg");
    if (!oldSvg) return;

    // Extragem cele 5 culori neon exacte calculate de cloud.js pentru prietenul curent
    const paths = oldSvg.querySelectorAll("path");
    const cShoulders = oldSvg.querySelector('ellipse[cx="62"]')?.getAttribute("fill") || "#334155";
    const cChest = paths[0]?.getAttribute("fill") || "#334155";
    const cBack = paths[1]?.getAttribute("fill") || "#334155";
    const cArms = oldSvg.querySelector('rect[x="44"]')?.getAttribute("fill") || "#334155";
    const cLegs = oldSvg.querySelector('rect[x="73"]')?.getAttribute("fill") || "#334155";

    const aShoulders = buildDuelZoneAttrs(cShoulders);
    const aChest = buildDuelZoneAttrs(cChest);
    const aBack = buildDuelZoneAttrs(cBack);
    const aArms = buildDuelZoneAttrs(cArms);
    const aLegs = buildDuelZoneAttrs(cLegs);

    const wrap = document.createElement("div");
    wrap.className = "tsui-duel-dual";
    wrap.dataset.tsuiUpgraded = "true";
    wrap.innerHTML = `
      <div class="tsui-duel-fig">
        <svg viewBox="0 0 200 420" role="img" aria-label="Profil Forță Față">
          <path d="${HUMAN_SIL}" fill="#161C29" stroke="rgba(186,230,253,0.68)" stroke-width="1.5" style="filter:drop-shadow(0 0 4px rgba(148,210,255,0.28));" />
          <path d="M 100 124 L 100 186 M 88 148 Q 100 151 112 148 M 89 164 Q 100 167 111 164" fill="none" stroke="rgba(186,230,253,0.25)" stroke-width="1" />
          <!-- Umeri -->
          <g ${aShoulders}>
            <path d="M 64 78 C 53 80,45 88,43 102 C 42 110,45 117,51 120 C 57 115,62 105,65 92 Z" />
            <path d="M 136 78 C 147 80,155 88,157 102 C 158 110,155 117,149 120 C 143 115,138 105,135 92 Z" />
          </g>
          <!-- Piept -->
          <g ${aChest}>
            <path d="M 98 85 C 86 84,72 87,65 95 C 63 103,65 114,71 120 C 79 125,92 124,98 118 Z" />
            <path d="M 102 85 C 114 84,128 87,135 95 C 137 103,135 114,129 120 C 121 125,108 124,102 118 Z" />
          </g>
          <!-- Brațe -->
          <g ${aArms}>
            <path d="M 51 122 C 44 124,40 135,39 148 C 39 156,43 161,49 161 C 54 156,57 143,57 129 Z" />
            <path d="M 149 122 C 156 124,160 135,161 148 C 161 156,157 161,151 161 C 146 156,143 143,143 129 Z" />
            <path d="M 47 164 C 39 165,33 177,27 198 C 25 207,26 214,31 216 C 36 212,42 197,48 178 Z" />
            <path d="M 153 164 C 161 165,167 177,173 198 C 175 207,174 214,169 216 C 164 212,158 197,152 178 Z" />
          </g>
          <!-- Picioare -->
          <g ${aLegs}>
            <path d="M 70 212 C 64 232,64 260,70 288 C 74 295,84 296,89 289 C 94 272,96 244,94 218 Z" />
            <path d="M 130 212 C 136 232,136 260,130 288 C 126 295,116 296,111 289 C 106 272,104 244,106 218 Z" />
            <path d="M 71 316 C 67 332,69 356,76 376 C 81 378,86 374,87 362 C 89 344,88 326,84 316 Z" />
            <path d="M 129 316 C 133 332,131 356,124 376 C 119 378,114 374,113 362 C 111 344,112 326,116 316 Z" />
          </g>
        </svg>
        <span class="tsui-duel-caption">Față</span>
      </div>
      <div class="tsui-duel-fig">
        <svg viewBox="0 0 200 420" role="img" aria-label="Profil Forță Spate">
          <path d="${HUMAN_SIL}" fill="#161C29" stroke="rgba(186,230,253,0.68)" stroke-width="1.5" style="filter:drop-shadow(0 0 4px rgba(148,210,255,0.28));" />
          <path d="M 100 66 L 100 194" fill="none" stroke="rgba(186,230,253,0.25)" stroke-width="1" />
          <!-- Umeri posteriori -->
          <g ${aShoulders}>
            <path d="M 64 78 C 52 81,44 90,43 104 C 43 112,47 118,53 120 C 60 113,64 102,66 89 Z" />
            <path d="M 136 78 C 148 81,156 90,157 104 C 157 112,153 118,147 120 C 140 113,136 102,134 89 Z" />
          </g>
          <!-- Spate -->
          <g ${aBack}>
            <path d="M 92 66 C 84 71,74 74,67 79 C 74 92,86 112,100 132 C 114 112,126 92,133 79 C 126 74,116 71,108 66 Z" />
            <path d="M 66 96 C 61 112,63 136,72 160 C 80 164,90 156,97 140 C 89 124,78 108,66 96 Z" />
            <path d="M 134 96 C 139 112,137 136,128 160 C 120 164,110 156,103 140 C 111 124,122 108,134 96 Z" />
            <path d="M 98 144 C 91 156,82 166,76 174 C 77 186,84 195,97 196 Z" />
            <path d="M 102 144 C 109 156,118 166,124 174 C 123 186,116 195,103 196 Z" />
          </g>
          <!-- Brațe spate -->
          <g ${aArms}>
            <path d="M 53 122 C 45 123,39 135,39 150 C 40 158,44 162,50 161 C 56 154,58 140,57 127 Z" />
            <path d="M 147 122 C 155 123,161 135,161 150 C 160 158,156 162,150 161 C 144 154,142 140,143 127 Z" />
            <path d="M 47 164 C 39 165,33 177,27 198 C 25 207,26 214,31 216 C 36 212,42 197,48 178 Z" />
            <path d="M 153 164 C 161 165,167 177,173 198 C 175 207,174 214,169 216 C 164 212,158 197,152 178 Z" />
          </g>
          <!-- Picioare spate -->
          <g ${aLegs}>
            <path d="M 72 198 C 66 208,65 224,71 236 C 80 242,92 240,98 231 L 98 202 Z" />
            <path d="M 128 198 C 134 208,135 224,129 236 C 120 242,108 240,102 231 L 102 202 Z" />
            <path d="M 70 240 C 66 258,67 278,72 296 C 78 300,86 299,90 293 C 94 276,95 256,94 240 Z" />
            <path d="M 130 240 C 134 258,133 278,128 296 C 122 300,114 299,110 293 C 106 276,105 256,106 240 Z" />
            <path d="M 71 316 C 66 329,67 347,74 363 C 77 368,82 368,85 362 C 90 347,91 330,86 316 Z" />
            <path d="M 129 316 C 134 329,133 347,126 363 C 123 368,118 368,115 362 C 110 347,109 330,114 316 Z" />
          </g>
        </svg>
        <span class="tsui-duel-caption">Spate</span>
      </div>
    `;

    oldSvg.replaceWith(wrap);
  }

  // --------------------------------------------------------------------------
  // 3. CARDURI COMPACTE ÎN JURNALUL DE ANTRENAMENTE (TAB PROFIL / STUDIO)
  // --------------------------------------------------------------------------
  function upgradeProfileJournalToCompactCards() {
    if (typeof state === "undefined" || state.activeTab !== "studio") return;
    if (!Array.isArray(state.workouts) || state.workouts.length === 0) return;

    const sections = document.querySelectorAll("main section.card-clean");
    for (const sec of sections) {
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
        let vol = 0;
        let setsCount = 0;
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
              <span>•</span>
              <span>${setsCount} ${setsCount === 1 ? "serie" : "serii"}</span>
              <span>•</span>
              <span>${exercises.length} ex.</span>
            </div>
          </div>
          <div class="tsui-journal-actions">
            ${
              typeof window.openVictoryScreen === "function"
                ? `<button type="button" class="tsui-j-icon-btn" data-act="share" title="Card Victorie PNG">📸</button>`
                : ""
            }
            <button type="button" class="tsui-j-icon-btn danger" data-act="delete" title="Șterge antrenamentul">🗑</button>
            <span class="tsui-journal-chevron">›</span>
          </div>
        `;

        card.addEventListener("click", (e) => {
          const btn = e.target.closest("button[data-act]");
          if (btn) {
            e.stopPropagation();
            const act = btn.dataset.act;
            if (act === "share" && typeof window.openVictoryScreen === "function") {
              window.openVictoryScreen(w, null, false);
            } else if (act === "delete" && typeof window.deleteWorkout === "function") {
              if (window.confirm(`Sigur vrei să ștergi „${title}” din jurnal?`)) {
                window.deleteWorkout(w.id);
              }
            }
            return;
          }
          if (typeof window.openConsistencyDayOverlay === "function") {
            window.openConsistencyDayOverlay([w], dateKey);
          } else if (typeof window.openWorkoutDetailView === "function") {
            window.openWorkoutDetailView(w);
          }
        });

        listEl.appendChild(card);
      });

      oldList.replaceWith(listEl);
    }
  }

  // --------------------------------------------------------------------------
  // 4. INEL CIRCULAR SVG XP PE HERO CARD (DASHBOARD)
  // --------------------------------------------------------------------------
  function upgradeHeroXpRing() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    const hero = document.querySelector("section.hero-radial-card");
    if (!hero || hero.dataset.tsuiXpRing === "true") return;

    const track = hero.querySelector(".progress-track-4");
    if (!track || !track.parentElement) return;

    let pct = 0;
    let level = 0;
    let xpPoints = 0;
    let isInitiated = false;

    try {
      if (typeof MUSCLE_GROUPS !== "undefined" && typeof analyzeMuscleStrength === "function" && typeof getOverallStats === "function") {
        const analyses = MUSCLE_GROUPS.map((m) => analyzeMuscleStrength(m, state.selectedPredictiveReps || 8));
        const overall = getOverallStats(analyses);
        pct = Math.max(0, Math.min(100, Number(overall.xpProgressPercent) || 0));
        level = Number(overall.level) || 0;
        xpPoints = Number(overall.xpPoints) || 0;
        isInitiated = Boolean(overall.isInitiated);
      }
    } catch {}

    hero.dataset.tsuiXpRing = "true";

    const r = 22;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - pct / 100);

    const strip = document.createElement("div");
    strip.className = "tsui-xp-strip";
    strip.innerHTML = `
      <div class="tsui-ring-wrap" style="width:54px;height:54px;">
        <svg width="54" height="54" viewBox="0 0 54 54" style="transform:rotate(-90deg);">
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5" />
          <circle cx="27" cy="27" r="${r}" fill="none" stroke="#FF4D00" stroke-width="5" stroke-linecap="round"
            stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            style="filter:drop-shadow(0 0 5px rgba(255,77,0,0.65));transition:stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1);" />
        </svg>
        <div class="tsui-ring-center">
          <span class="tsui-ring-pct">${pct}%</span>
        </div>
      </div>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:12.5px;font-weight:700;color:#F5F5F7;">
            ${isInitiated ? `Progres spre Nivel ${level + 1}` : "Pregătit pentru Nivel 1"}
          </span>
          <span style="font-size:11px;font-weight:700;color:#FF7A40;font-variant-numeric:tabular-nums;">
            ${xpPoints.toLocaleString("ro-RO")} XP
          </span>
        </div>
        <div style="font-size:11px;color:#8E8E93;margin-top:2px;">
          ${isInitiated ? `Mai ai ${Math.max(1, 300 - (xpPoints % 300))} XP până la următorul nivel` : "Finalizează primul antrenament ca să deblochezi XP-ul"}
        </div>
      </div>
    `;

    track.parentElement.replaceWith(strip);
  }

  // --------------------------------------------------------------------------
  // 5. INELE CONCENTRICE SVG (CALORII / PROTEINE / APĂ) ÎN PAȘI & MENȚINERE
  // --------------------------------------------------------------------------
  function upgradeNutritionActivityRings() {
    if (typeof state === "undefined" || state.activeTab !== "nutrition") return;
    if (typeof calculateStepsAndTDEE !== "function") return;

    const sections = document.querySelectorAll("main section.card-clean");
    for (const sec of sections) {
      if (sec.dataset.tsuiRings === "true") continue;
      const h3 = sec.querySelector("h3");
      if (!h3 || !(h3.textContent || "").includes("Jurnal Caloric Azi")) continue;

      const flatBar = sec.querySelector(".h-2.bg-\\[\\#18181C\\]");
      if (!flatBar) continue;

      sec.dataset.tsuiRings = "true";

      const tdee = calculateStepsAndTDEE();
      const kcalNow = Number(state.nutrition?.consumedKcalToday) || 0;
      const kcalMax = Math.max(1, Number(tdee.targetKcal) || 2500);
      const kcalPct = Math.min(1, kcalNow / kcalMax);

      const protNow = Number(state.nutrition?.consumedProteinToday) || 0;
      const protMax = Math.max(1, Number(tdee.proteinGrams) || 160);
      const protPct = Math.min(1, protNow / protMax);

      const waterNow = Number(state.nutrition?.waterMlToday) || 0;
      const waterMax = Math.max(1, Number(tdee.recommendedWaterMl) || 3000);
      const waterPct = Math.min(1, waterNow / waterMax);

      const r1 = 44, c1 = 2 * Math.PI * r1;
      const r2 = 34, c2 = 2 * Math.PI * r2;
      const r3 = 24, c3 = 2 * Math.PI * r3;

      const box = document.createElement("div");
      box.className = "tsui-nutri-rings-box";
      box.innerHTML = `
        <div class="tsui-ring-wrap" style="width:104px;height:104px;">
          <svg width="104" height="104" viewBox="0 0 104 104" style="transform:rotate(-90deg);">
            <!-- Calorii (exterior) -->
            <circle cx="52" cy="52" r="${r1}" fill="none" stroke="rgba(255,77,0,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r1}" fill="none" stroke="#FF4D00" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="${c1.toFixed(1)}" stroke-dashoffset="${(c1 * (1 - kcalPct)).toFixed(1)}"
              style="filter:drop-shadow(0 0 4px rgba(255,77,0,0.65));" />
            <!-- Proteine (mijloc) -->
            <circle cx="52" cy="52" r="${r2}" fill="none" stroke="rgba(34,197,94,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r2}" fill="none" stroke="#22C55E" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="${c2.toFixed(1)}" stroke-dashoffset="${(c2 * (1 - protPct)).toFixed(1)}"
              style="filter:drop-shadow(0 0 4px rgba(34,197,94,0.6));" />
            <!-- Apă (interior) -->
            <circle cx="52" cy="52" r="${r3}" fill="none" stroke="rgba(0,229,255,0.16)" stroke-width="7" />
            <circle cx="52" cy="52" r="${r3}" fill="none" stroke="#00E5FF" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="${c3.toFixed(1)}" stroke-dashoffset="${(c3 * (1 - waterPct)).toFixed(1)}"
              style="filter:drop-shadow(0 0 4px rgba(0,229,255,0.6));" />
          </svg>
          <div class="tsui-ring-center">
            <span class="tsui-ring-pct" style="font-size:16px;">${Math.round(kcalPct * 100)}%</span>
          </div>
        </div>

        <div class="tsui-nutri-legend">
          <div class="tsui-nutri-row">
            <span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#FF4D00;box-shadow:0 0 6px #FF4D00;"></span>Calorii</span>
            <span class="tsui-nutri-val">${kcalNow} <small>/ ${kcalMax} kcal</small></span>
          </div>
          <div class="tsui-nutri-row">
            <span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#22C55E;box-shadow:0 0 6px #22C55E;"></span>Proteine</span>
            <span class="tsui-nutri-val">${protNow}g <small>/ ${protMax}g</small></span>
          </div>
          <div class="tsui-nutri-row">
            <span class="tsui-nutri-lbl"><span class="tsui-nutri-dot" style="background:#00E5FF;box-shadow:0 0 6px #00E5FF;"></span>Hidratare</span>
            <span class="tsui-nutri-val">${waterNow} <small>/ ${waterMax} ml</small></span>
          </div>
        </div>
      `;

      flatBar.replaceWith(box);
    }
  }

  // --------------------------------------------------------------------------
  // 6. SINCRONIZARE STARE CRONOMETRU PAUZĂ & TAB ACTIV (PENTRU POZIȚIA PASTILELOR)
  // --------------------------------------------------------------------------
  function syncFloatingPillClearance() {
    const restPill = document.getElementById("floating-rest-pill");
    const isRestVisible = Boolean(restPill && !restPill.classList.contains("hidden"));
    document.body.classList.toggle("tsui-rest-pill-visible", isRestVisible);

    const isTracker = typeof state !== "undefined" && state.activeTab === "tracker";
    document.body.classList.toggle("tsui-tab-tracker", isTracker);
  }

  function runAllStealthUpgrades() {
    injectStealthStyles();
    upgradeDuelSilhouette();
    upgradeProfileJournalToCompactCards();
    upgradeHeroXpRing();
    upgradeNutritionActivityRings();
    syncFloatingPillClearance();
  }

  function installStealthHooks() {
    ["renderApp", "renderModal", "syncAllTimersNow"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__tsuiWrapped) {
        const orig = window[fnName];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          if (fnName === "syncAllTimersNow") {
            syncFloatingPillClearance();
          } else {
            runAllStealthUpgrades();
          }
          return res;
        };
        wrapped.__tsuiWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  function bootStealthUI() {
    installStealthHooks();
    runAllStealthUpgrades();

    // Observer ușor pentru elementele injectate dinamic (ex: Duel 1v1 din cloud.js)
    let raf = 0;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        upgradeDuelSilhouette();
        syncFloatingPillClearance();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootStealthUI);
  } else {
    bootStealthUI();
  }
})();