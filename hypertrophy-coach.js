// ============================================================================
// TITANLIFT — PASUL 3: COACH DE HIPERTROFIE
// (Volum Săptămânal pe Grupe Musculare + Grafic Neon de Progresie pe Exercițiu)
// ============================================================================
(() => {
  const GROUPS = ["Piept", "Spate", "Picioare", "Umeri", "Brațe"];
  const OPTIMAL_MIN = 10;
  const OPTIMAL_MAX = 20;
  const BAR_SCALE_MAX = 22;

  // Stare strict în memorie (nu scrie în localStorage → zero sync inutil în Cloud)
  let weeklyWindowMode = "7d"; // "7d" | "week"
  let expandedVolumeGroup = null;
  let progMetricMode = "1rm"; // "1rm" | "weight" | "volume"
  let selectedPointIndex = -1;
  let lastRenderedExerciseId = null;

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

  function formatNum(val) {
    const n = Math.round((Number(val) || 0) * 10) / 10;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function formatShortDate(rawDate) {
    if (!rawDate) return "";
    const d = new Date(rawDate);
    if (Number.isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString("ro-RO", { day: "numeric", month: "short" });
    } catch {
      return `${d.getDate()}.${d.getMonth() + 1}`;
    }
  }

  function getCatalog() {
    if (typeof state !== "undefined" && Array.isArray(state.exercises) && state.exercises.length) {
      return state.exercises;
    }
    if (typeof INITIAL_EXERCISES !== "undefined" && Array.isArray(INITIAL_EXERCISES)) {
      return INITIAL_EXERCISES;
    }
    return [];
  }

  function getWorkouts() {
    if (typeof state === "undefined") return [];
    if (Array.isArray(state.workouts)) return state.workouts;
    if (Array.isArray(state.history)) return state.history;
    return [];
  }

  function resolveCatalogExercise(wEx) {
    if (!wEx) return null;
    const cat = getCatalog();
    const targetId = norm(wEx.exerciseId || wEx.id);
    const targetName = norm(wEx.name || wEx.title);
    return (
      cat.find((c) => targetId && norm(c.id) === targetId) ||
      cat.find((c) => targetName && norm(c.name) === targetName) ||
      null
    );
  }

  function mapToMainGroup(rawGroup) {
    const g = norm(rawGroup);
    if (g.includes("piept") || g.includes("chest")) return "Piept";
    if (g.includes("spate") || g.includes("back")) return "Spate";
    if (g.includes("picioare") || g.includes("leg")) return "Picioare";
    if (g.includes("umeri") || g.includes("shoulder")) return "Umeri";
    if (g.includes("brate") || g.includes("arm") || g.includes("bicep") || g.includes("tricep")) return "Brațe";
    return "";
  }

  function compute1RM(weight, reps) {
    const w = parseFloat(weight) || 0;
    const r = parseInt(reps, 10) || 0;
    if (w <= 0 || r <= 0) return 0;
    return r === 1 ? w : w * (1 + r / 30);
  }

  // --------------------------------------------------------------------------
  // 1. STILURI STEALTH OLED PENTRU COACH DE HIPERTROFIE
  // --------------------------------------------------------------------------
  function injectCoachStyles() {
    if (document.getElementById("thc-coach-styles")) return;
    const style = document.createElement("style");
    style.id = "thc-coach-styles";
    style.textContent = `
      /* Card Volum Săptămânal (Dashboard) */
      .thc-vol-card {
        background:
          radial-gradient(ellipse 75% 55% at 100% 0%, rgba(255, 77, 0, 0.065) 0%, transparent 65%),
          #111114;
        border: 1px solid rgba(255, 255, 255, 0.075);
        border-radius: 20px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      @media (min-width: 640px) {
        .thc-vol-card { padding: 22px 24px; }
      }
      .thc-vol-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }
      .thc-kicker {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: #FF4D00;
      }
      .thc-title {
        font-size: 17px;
        font-weight: 800;
        color: #F5F5F7;
        margin: 3px 0 0;
        letter-spacing: -0.01em;
      }
      .thc-sub {
        font-size: 11.5px;
        color: #8E8E93;
        margin-top: 2px;
      }

      .thc-seg {
        display: inline-flex;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 11px;
        padding: 3px;
        gap: 3px;
      }
      .thc-seg-btn {
        border: none;
        background: transparent;
        color: #8E8E93;
        font-size: 11.5px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
        white-space: nowrap;
      }
      .thc-seg-btn.active {
        background: #FF4D00;
        color: #FFFFFF;
      }

      .thc-summary-strip {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .thc-kpi {
        background: #16161B;
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 14px;
        padding: 11px 13px;
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
      }
      .thc-kpi-lbl {
        font-size: 11px;
        font-weight: 600;
        color: #8E8E93;
      }
      .thc-kpi-val {
        font-family: "Barlow Condensed", "Barlow Fallback", sans-serif;
        font-size: 26px;
        font-weight: 800;
        color: #F5F5F7;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .thc-group-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .thc-group-row {
        background: #16161B;
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 14px;
        padding: 11px 13px;
        cursor: pointer;
        transition: border-color 150ms ease, background-color 150ms ease;
        -webkit-tap-highlight-color: transparent;
      }
      .thc-group-row:hover {
        border-color: rgba(255, 77, 0, 0.35);
        background: #1A1A21;
      }
      .thc-group-row.is-open {
        border-color: rgba(255, 77, 0, 0.45);
      }
      .thc-group-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }
      .thc-group-left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .thc-group-name {
        font-size: 13.5px;
        font-weight: 700;
        color: #F5F5F7;
      }
      .thc-status-pill {
        font-size: 10px;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 999px;
        letter-spacing: 0.03em;
        white-space: nowrap;
      }
      .thc-status-none { background: rgba(148, 163, 184, 0.14); color: #94A3B8; }
      .thc-status-low  { background: rgba(245, 158, 11, 0.14); color: #FBBF24; }
      .thc-status-opt  { background: rgba(34, 197, 94, 0.16); color: #4ADE80; }
      .thc-status-high { background: rgba(192, 75, 255, 0.18); color: #D896FF; }

      .thc-group-right {
        display: inline-flex;
        align-items: baseline;
        gap: 5px;
        font-variant-numeric: tabular-nums;
      }
      .thc-sets-num {
        font-family: "Barlow Condensed", "Barlow Fallback", sans-serif;
        font-size: 22px;
        font-weight: 800;
        line-height: 1;
      }
      .thc-sets-target {
        font-size: 11px;
        color: #8E8E93;
        font-weight: 600;
      }

      /* Bară cu zona optimă 10-20 marcată vizual pe fundal */
      .thc-track {
        position: relative;
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: #23232B;
        overflow: hidden;
      }
      .thc-optimal-zone {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 45.45%;
        width: 45.45%;
        background: rgba(34, 197, 94, 0.14);
        border-left: 1px dashed rgba(34, 197, 94, 0.55);
        border-right: 1px dashed rgba(34, 197, 94, 0.45);
        pointer-events: none;
      }
      .thc-fill {
        position: relative;
        z-index: 2;
        height: 100%;
        border-radius: 999px;
        transition: width 360ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      .thc-breakdown {
        margin-top: 10px;
        padding-top: 9px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .thc-bd-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11.5px;
        color: #A1A1AA;
      }
      .thc-bd-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #E4E4E7;
        font-weight: 600;
      }

      .thc-coach-tip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 10px 13px;
        border-radius: 13px;
        background: rgba(255, 77, 0, 0.08);
        border: 1px solid rgba(255, 77, 0, 0.24);
        font-size: 12px;
        color: #E4E4E7;
      }

      /* Grafic Progresie Exercițiu (în modalul Detalii Exercițiu) */
      .thc-prog-box {
        background: #141419;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 16px;
        padding: 13px 14px;
        margin: 10px 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .thc-prog-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .thc-prog-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        color: #FF7A40;
      }
      .thc-delta-pill {
        font-size: 11px;
        font-weight: 800;
        padding: 2px 8px;
        border-radius: 999px;
        font-variant-numeric: tabular-nums;
      }
      .thc-delta-up   { background: rgba(34, 197, 94, 0.16); color: #4ADE80; border: 1px solid rgba(34, 197, 94, 0.32); }
      .thc-delta-flat { background: rgba(148, 163, 184, 0.15); color: #CBD5E1; }
      .thc-delta-down { background: rgba(245, 158, 11, 0.16); color: #FBBF24; }

      .thc-prog-controls {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .thc-prog-readout {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 10px;
        background: #1B1B22;
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 11.5px;
        color: #A1A1AA;
        font-variant-numeric: tabular-nums;
      }
      .thc-prog-readout strong {
        color: #F5F5F7;
        font-weight: 700;
      }
      .thc-chart-svg {
        width: 100%;
        height: auto;
        display: block;
        overflow: visible;
      }
      .thc-dot-hit {
        cursor: pointer;
        touch-action: manipulation;
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 2. LOGICA DE VOLUM SĂPTĂMÂNAL PE GRUPE MUSCULARE (DASHBOARD)
  // --------------------------------------------------------------------------
  function getWindowStartTimestamp(mode) {
    const now = new Date();
    if (mode === "week") {
      // Luni ora 00:00 din săptămâna curentă
      const day = now.getDay(); // 0 = Duminică, 1 = Luni...
      const diffToMonday = day === 0 ? 6 : day - 1;
      const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday, 0, 0, 0, 0);
      return mon.getTime();
    }
    // Ultimele 7 zile (inclusiv azi)
    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
    return sevenDaysAgo.getTime();
  }

  function computeWeeklyVolumeData(mode) {
    const minTs = getWindowStartTimestamp(mode);
    const workouts = getWorkouts();

    const stats = {};
    GROUPS.forEach((g) => {
      stats[g] = { group: g, workingSets: 0, warmupSkipped: 0, exercisesMap: {} };
    });

    let totalWorkingSets = 0;

    workouts.forEach((w) => {
      if (!w || !Array.isArray(w.exercises)) return;
      const rawDate = w.date || w.createdAt || w.timestamp;
      const ts = typeof rawDate === "number" ? rawDate : Date.parse(rawDate);
      if (!ts || Number.isNaN(ts) || ts < minTs) return;

      w.exercises.forEach((wEx) => {
        if (!wEx || !Array.isArray(wEx.sets)) return;
        const catEx = resolveCatalogExercise(wEx);
        const grp = mapToMainGroup((catEx && catEx.primaryMuscle) || wEx.primaryMuscle || wEx.muscleGroup);
        if (!grp || !stats[grp]) return;

        const exName = (catEx && catEx.name) || wEx.name || wEx.title || "Exercițiu";

        wEx.sets.forEach((s) => {
          if (!s) return;
          if (s.completed === false || s.done === false || s.checked === false) return;
          const reps = parseInt(s.reps, 10) || 0;
          if (reps <= 0) return;

          if (String(s.setType || "").toUpperCase() === "W") {
            stats[grp].warmupSkipped += 1;
            return;
          }

          stats[grp].workingSets += 1;
          totalWorkingSets += 1;
          stats[grp].exercisesMap[exName] = (stats[grp].exercisesMap[exName] || 0) + 1;
        });
      });
    });

    const list = GROUPS.map((g) => {
      const item = stats[g];
      const sets = item.workingSets;
      let statusLabel = "Nelucrat";
      let statusCls = "thc-status-none";
      let barColor = "#475569";

      if (sets >= OPTIMAL_MIN && sets <= OPTIMAL_MAX) {
        statusLabel = "Zonă Optimă ✓";
        statusCls = "thc-status-opt";
        barColor = "#22C55E";
      } else if (sets > OPTIMAL_MAX) {
        statusLabel = "Volum Ridicat";
        statusCls = "thc-status-high";
        barColor = "#C04BFF";
      } else if (sets > 0) {
        statusLabel = `Mai ai ${OPTIMAL_MIN - sets} până la 10`;
        statusCls = "thc-status-low";
        barColor = "#FF4D00";
      }

      const breakdown = Object.entries(item.exercisesMap)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count }));

      return {
        group: g,
        sets,
        warmupSkipped: item.warmupSkipped,
        statusLabel,
        statusCls,
        barColor,
        pct: Math.min(100, Math.round((sets / BAR_SCALE_MAX) * 100)),
        breakdown
      };
    });

    const optimalCount = list.filter((x) => x.sets >= OPTIMAL_MIN && x.sets <= OPTIMAL_MAX).length;
    const underTarget = [...list].filter((x) => x.sets < OPTIMAL_MIN).sort((a, b) => a.sets - b.sets);

    return { list, totalWorkingSets, optimalCount, underTarget };
  }

  function renderWeeklyVolumeCardIntoDashboard() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    const anatomyCard = document.querySelector("main .anatomy-card");
    if (!anatomyCard) return;

    let card = document.getElementById("thc-weekly-volume-card");
    if (!card) {
      card = document.createElement("section");
      card.id = "thc-weekly-volume-card";
      card.className = "thc-vol-card";
      anatomyCard.insertAdjacentElement("afterend", card);
    }

    const data = computeWeeklyVolumeData(weeklyWindowMode);

    let coachTipText = "Toate grupele au atins pragul minim de hipertrofie în această perioadă — excelent ritm!";
    if (data.totalWorkingSets === 0) {
      coachTipText = "Nu ai serii de lucru înregistrate în acest interval. Primul antrenament aprinde automat contorul.";
    } else if (data.underTarget.length > 0) {
      const top2 = data.underTarget
        .slice(0, 2)
        .map((g) => `<strong>${g.group}</strong> (${g.sets}/${OPTIMAL_MIN})`)
        .join(" și ");
      coachTipText = `Focus sugerat în sesiunile următoare: ${top2}.`;
    }

    const rowsHTML = data.list
      .map((item) => {
        const isOpen = expandedVolumeGroup === item.group;
        const bdHTML = isOpen
          ? `<div class="thc-breakdown">
              ${
                item.breakdown.length > 0
                  ? item.breakdown
                      .map(
                        (b) => `
                    <div class="thc-bd-row">
                      <span class="thc-bd-name">${esc(b.name)}</span>
                      <span style="color:#FF7A40;font-weight:700;flex-shrink:0;">${b.count} ${b.count === 1 ? "serie" : "serii"}</span>
                    </div>`
                      )
                      .join("")
                  : `<div class="thc-bd-row"><span>Nicio serie de lucru înregistrată pentru ${esc(item.group)} în acest interval.</span></div>`
              }
            </div>`
          : "";

        return `
          <div class="thc-group-row ${isOpen ? "is-open" : ""}" data-thc-group="${esc(item.group)}">
            <div class="thc-group-top">
              <div class="thc-group-left">
                <span class="thc-group-name">${esc(item.group)}</span>
                <span class="thc-status-pill ${item.statusCls}">${esc(item.statusLabel)}</span>
              </div>
              <div class="thc-group-right">
                <span class="thc-sets-num" style="color:${item.sets > 0 ? item.barColor : "#8E8E93"};">${item.sets}</span>
                <span class="thc-sets-target">/ ${OPTIMAL_MIN}–${OPTIMAL_MAX} serii</span>
              </div>
            </div>
            <div class="thc-track" title="Zona verde marchează reperul 10–20 serii/săptămână">
              <div class="thc-optimal-zone"></div>
              <div class="thc-fill" style="width:${item.pct}%;background:${item.barColor};${item.sets > 0 ? `box-shadow:0 0 8px ${item.barColor}66;` : ""}"></div>
            </div>
            ${bdHTML}
          </div>
        `;
      })
      .join("");

    card.innerHTML = `
      <div class="thc-vol-head">
        <div>
          <span class="thc-kicker">⚡ Coach de Hipertrofie</span>
          <h3 class="thc-title">Volum Săptămânal pe Grupe</h3>
          <p class="thc-sub">Serii de lucru (fără încălzire W) • Reper tipic hipertrofie: 10–20 serii/săpt.</p>
        </div>
        <div class="thc-seg" role="tablist" aria-label="Interval volum">
          <button type="button" class="thc-seg-btn ${weeklyWindowMode === "7d" ? "active" : ""}" data-thc-win="7d">Ultimele 7 zile</button>
          <button type="button" class="thc-seg-btn ${weeklyWindowMode === "week" ? "active" : ""}" data-thc-win="week">Săpt. curentă</button>
        </div>
      </div>

      <div class="thc-summary-strip">
        <div class="thc-kpi">
          <span class="thc-kpi-lbl">Total serii de lucru</span>
          <span class="thc-kpi-val" style="color:#FF4D00;">${data.totalWorkingSets}</span>
        </div>
        <div class="thc-kpi">
          <span class="thc-kpi-lbl">Grupe în zona 10–20</span>
          <span class="thc-kpi-val" style="color:${data.optimalCount > 0 ? "#22C55E" : "#F5F5F7"};">${data.optimalCount} <span style="font-size:15px;color:#8E8E93;">/ 5</span></span>
        </div>
      </div>

      <div class="thc-group-list">
        ${rowsHTML}
      </div>

      <div class="thc-coach-tip">
        <span>${coachTipText}</span>
        <span style="font-size:10.5px;color:#8E8E93;">Atinge o grupă pentru detalii</span>
      </div>
    `;

    card.querySelectorAll("[data-thc-win]").forEach((btn) => {
      btn.onclick = () => {
        weeklyWindowMode = btn.dataset.thcWin;
        renderWeeklyVolumeCardIntoDashboard();
      };
    });

    card.querySelectorAll("[data-thc-group]").forEach((row) => {
      row.onclick = () => {
        const g = row.dataset.thcGroup;
        expandedVolumeGroup = expandedVolumeGroup === g ? null : g;
        renderWeeklyVolumeCardIntoDashboard();
      };
    });
  }

  // --------------------------------------------------------------------------
  // 3. GRAFIC NEON DE PROGRESIE PE EXERCIȚIU (ÎN MODALUL DETALII EXERCIȚIU)
  // --------------------------------------------------------------------------
  function getExerciseProgressionSeries(exerciseId) {
    if (!exerciseId) return [];
    const cat = getCatalog();
    const targetEx = cat.find((e) => norm(e.id) === norm(exerciseId) || norm(e.name) === norm(exerciseId));
    const validKeys = new Set([norm(exerciseId)]);
    if (targetEx) {
      if (targetEx.id) validKeys.add(norm(targetEx.id));
      if (targetEx.name) validKeys.add(norm(targetEx.name));
    }

    const workouts = getWorkouts();
    const points = [];

    workouts.forEach((w) => {
      if (!w || !Array.isArray(w.exercises)) return;
      const rawDate = w.date || w.createdAt || w.timestamp;
      const ts = typeof rawDate === "number" ? rawDate : Date.parse(rawDate) || 0;

      let best1RM = 0;
      let maxWeight = 0;
      let maxRepsBW = 0;
      let exVolume = 0;
      let bestSetText = "";
      let foundInSession = false;

      w.exercises.forEach((wEx) => {
        if (!wEx) return;
        const idKey = norm(wEx.exerciseId || wEx.id);
        const nameKey = norm(wEx.name || wEx.title);
        if (!validKeys.has(idKey) && !validKeys.has(nameKey)) return;

        (wEx.sets || []).forEach((s) => {
          if (!s || s.completed === false || s.done === false || s.checked === false) return;
          const reps = parseInt(s.reps, 10) || 0;
          if (reps <= 0) return;
          foundInSession = true;

          const wt = Math.max(0, parseFloat(s.weight ?? s.kg ?? 0) || 0);
          const rm = compute1RM(wt, reps);
          if (wt > 0) exVolume += wt * reps;
          if (wt > maxWeight) maxWeight = wt;
          if (wt === 0 && reps > maxRepsBW) maxRepsBW = reps;

          if (rm > best1RM || (wt === 0 && best1RM === 0 && reps >= maxRepsBW)) {
            best1RM = rm;
            bestSetText = wt > 0 ? `${formatNum(wt)} kg × ${reps} rep` : `BW × ${reps} rep`;
          }
        });
      });

      if (foundInSession) {
        points.push({
          ts,
          dateLabel: formatShortDate(rawDate) || "Sesiune",
          oneRM: Math.round(best1RM * 10) / 10,
          maxWeight: Math.round(maxWeight * 10) / 10,
          maxRepsBW,
          volume: Math.round(exVolume),
          bestSetText
        });
      }
    });

    // Sortăm cronologic (cea mai veche la stânga -> cea mai recentă la dreapta) și păstrăm ultimele 12 sesiuni
    points.sort((a, b) => a.ts - b.ts);
    return points.slice(-12);
  }

  function renderExerciseProgressionChartInModal() {
    if (typeof state === "undefined" || state.activeModal !== "exerciseDetail") return;
    const exId = state.selectedExerciseDetailId;
    if (!exId) return;

    const modalRoot = document.getElementById("modal-root");
    if (!modalRoot) return;

    const anchor = modalRoot.querySelector(".best-set-modal-box") || modalRoot.querySelector(".alt-detail-section");
    if (!anchor) return;

    if (lastRenderedExerciseId !== exId) {
      lastRenderedExerciseId = exId;
      selectedPointIndex = -1;
    }

    let box = document.getElementById("thc-exercise-prog-card");
    if (!box) {
      box = document.createElement("div");
      box.id = "thc-exercise-prog-card";
      box.className = "thc-prog-box";
      if (anchor.classList.contains("best-set-modal-box")) {
        anchor.insertAdjacentElement("afterend", box);
      } else {
        anchor.insertAdjacentElement("beforebegin", box);
      }
    }

    const series = getExerciseProgressionSeries(exId);

    // Caz 0 sesiuni
    if (series.length === 0) {
      box.innerHTML = `
        <div class="thc-prog-head">
          <span class="thc-prog-title">📈 Progresie în Timp</span>
          <span class="thc-delta-pill thc-delta-flat">Fără istoric</span>
        </div>
        <div style="font-size:12px;color:#8E8E93;line-height:1.45;">
          Salvează acest exercițiu în 2 antrenamente ca să desenez curba ta neon de progresie (1RM, Greutate Max și Volum).
        </div>
      `;
      return;
    }

    const isBodyweightOnly = series.every((p) => p.maxWeight === 0);
    const getVal = (pt) => {
      if (isBodyweightOnly) return pt.maxRepsBW;
      if (progMetricMode === "weight") return pt.maxWeight;
      if (progMetricMode === "volume") return pt.volume;
      return pt.oneRM;
    };
    const unit = isBodyweightOnly ? "rep" : "kg";
    const metricLabel = isBodyweightOnly
      ? "Max Repetări"
      : progMetricMode === "weight"
        ? "Greutate Max"
        : progMetricMode === "volume"
          ? "Volum Sesiune"
          : "1RM Estimat";

    // Caz 1 singură sesiune (Baseline curat)
    if (series.length === 1) {
      const p = series[0];
      box.innerHTML = `
        <div class="thc-prog-head">
          <span class="thc-prog-title">📈 Progresie în Timp</span>
          <span class="thc-delta-pill thc-delta-flat">Reper inițial</span>
        </div>
        <div class="thc-prog-readout">
          <span>${esc(p.dateLabel)} • <strong>${esc(p.bestSetText)}</strong></span>
          <strong style="color:#FF4D00;">${formatNum(getVal(p))} ${unit}</strong>
        </div>
        <div style="font-size:11.5px;color:#8E8E93;line-height:1.4;">
          Ai 1 sesiune salvată. Mai finalizează încă un antrenament cu acest exercițiu ca să apară graficul de evoluție.
        </div>
      `;
      return;
    }

    // Caz >= 2 sesiuni: desenăm graficul SVG neon interactiv
    const vals = series.map(getVal);
    const firstVal = vals[0];
    const lastVal = vals[vals.length - 1];
    const diff = Math.round((lastVal - firstVal) * 10) / 10;
    const pctChange = firstVal > 0 ? Math.round(((lastVal - firstVal) / firstVal) * 1000) / 10 : 0;

    let deltaCls = "thc-delta-flat";
    let deltaText = "Stabil";
    if (diff > 0) {
      deltaCls = "thc-delta-up";
      deltaText = `+${pctChange}% (+${formatNum(diff)} ${unit})`;
    } else if (diff < 0) {
      deltaCls = "thc-delta-down";
      deltaText = `${pctChange}% (${formatNum(diff)} ${unit})`;
    }

    if (selectedPointIndex < 0 || selectedPointIndex >= series.length) {
      selectedPointIndex = series.length - 1;
    }

    const W = 320;
    const H = 128;
    const padL = 38;
    const padR = 14;
    const padT = 16;
    const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = maxV - minV;
    const yMin = span === 0 ? Math.max(0, minV - 5) : minV - span * 0.16;
    const yMax = span === 0 ? maxV + 5 : maxV + span * 0.16;
    const yRange = Math.max(0.1, yMax - yMin);

    const coords = series.map((pt, i) => {
      const x = padL + (i / (series.length - 1)) * plotW;
      const y = padT + plotH - ((getVal(pt) - yMin) / yRange) * plotH;
      return { x, y, pt, val: getVal(pt), i };
    });

    const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const areaPath =
      `M ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
      coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ") +
      ` L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const midY = padT + plotH / 2;
    const midVal = (yMin + yMax) / 2;

    const xLabelIndices = new Set([0, series.length - 1]);
    if (series.length >= 4) xLabelIndices.add(Math.floor((series.length - 1) / 2));

    const activeC = coords[selectedPointIndex];

    const gradId = `thc-area-grad-${Date.now().toString(36)}`;

    box.innerHTML = `
      <div class="thc-prog-head">
        <span class="thc-prog-title">📈 Progresie (${series.length} sesiuni)</span>
        <span class="thc-delta-pill ${deltaCls}">${esc(deltaText)}</span>
      </div>

      ${
        !isBodyweightOnly
          ? `<div class="thc-prog-controls">
              <div class="thc-seg">
                <button type="button" class="thc-seg-btn ${progMetricMode === "1rm" ? "active" : ""}" data-thc-metric="1rm">1RM Est.</button>
                <button type="button" class="thc-seg-btn ${progMetricMode === "weight" ? "active" : ""}" data-thc-metric="weight">Max Kg</button>
                <button type="button" class="thc-seg-btn ${progMetricMode === "volume" ? "active" : ""}" data-thc-metric="volume">Volum</button>
              </div>
              <span style="font-size:10.5px;color:#8E8E93;">Atinge un punct</span>
            </div>`
          : ""
      }

      <div class="thc-prog-readout">
        <span>${esc(activeC.pt.dateLabel)} • <strong>${esc(activeC.pt.bestSetText)}</strong></span>
        <strong style="color:#FF4D00;">${formatNum(activeC.val)} ${unit} <span style="font-weight:500;color:#8E8E93;font-size:10px;">${esc(metricLabel)}</span></strong>
      </div>

      <svg class="thc-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafic progresie exercițiu">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FF4D00" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#FF4D00" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- Linii grilă orizontale -->
        <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3" />
        <line x1="${padL}" y1="${midY.toFixed(1)}" x2="${W - padR}" y2="${midY.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.09)" />

        <!-- Etichete axă Y -->
        <text x="${padL - 6}" y="${padT + 3}" text-anchor="end" fill="#71717A" font-size="9" font-weight="700">${formatNum(yMax)}</text>
        <text x="${padL - 6}" y="${(midY + 3).toFixed(1)}" text-anchor="end" fill="#71717A" font-size="9" font-weight="700">${formatNum(midVal)}</text>
        <text x="${padL - 6}" y="${padT + plotH + 3}" text-anchor="end" fill="#71717A" font-size="9" font-weight="700">${formatNum(yMin)}</text>

        <!-- Zonă portocalie sub linie -->
        <path d="${areaPath}" fill="url(#${gradId})" />

        <!-- Linia neon portocalie -->
        <polyline points="${linePoints}" fill="none" stroke="#FF4D00" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
          style="filter:drop-shadow(0 0 5px rgba(255,77,0,0.65));" />

        <!-- Linie ghidaj verticală pe punctul selectat -->
        <line x1="${activeC.x.toFixed(1)}" y1="${activeC.y.toFixed(1)}" x2="${activeC.x.toFixed(1)}" y2="${padT + plotH}"
          stroke="rgba(255,77,0,0.45)" stroke-width="1" stroke-dasharray="2 2" />

        <!-- Puncte interactive -->
        ${coords
          .map((c) => {
            const isSel = c.i === selectedPointIndex;
            return `
              <g class="thc-dot-hit" data-thc-pt="${c.i}">
                <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="13" fill="transparent" />
                <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isSel ? 5.2 : 3.4}"
                  fill="${isSel ? "#FFFFFF" : "#FF4D00"}"
                  stroke="${isSel ? "#FF4D00" : "#141419"}"
                  stroke-width="${isSel ? 2.4 : 1.5}" />
              </g>
            `;
          })
          .join("")}

        <!-- Etichete date pe axa X -->
        ${coords
          .filter((c) => xLabelIndices.has(c.i))
          .map((c) => {
            const anchorPos = c.i === 0 ? "start" : c.i === series.length - 1 ? "end" : "middle";
            return `<text x="${c.x.toFixed(1)}" y="${H - 5}" text-anchor="${anchorPos}" fill="#8E8E93" font-size="9.5" font-weight="600">${esc(c.pt.dateLabel)}</text>`;
          })
          .join("")}
      </svg>
    `;

    box.querySelectorAll("[data-thc-metric]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        progMetricMode = btn.dataset.thcMetric;
        renderExerciseProgressionChartInModal();
      };
    });

    box.querySelectorAll("[data-thc-pt]").forEach((ptEl) => {
      ptEl.onclick = (e) => {
        e.stopPropagation();
        selectedPointIndex = parseInt(ptEl.dataset.thcPt, 10);
        renderExerciseProgressionChartInModal();
      };
    });
  }

  // --------------------------------------------------------------------------
  // 4. HOOK-URI AUTOMATE PE RANDARE
  // --------------------------------------------------------------------------
  function runCoachUpgrades() {
    injectCoachStyles();
    renderWeeklyVolumeCardIntoDashboard();
    renderExerciseProgressionChartInModal();
  }

  function installCoachHooks() {
    ["renderApp", "renderModal"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__thcWrapped) {
        const orig = window[fnName];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          runCoachUpgrades();
          return res;
        };
        wrapped.__thcWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  function bootCoach() {
    installCoachHooks();
    runCoachUpgrades();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCoach);
  } else {
    bootCoach();
  }
})();