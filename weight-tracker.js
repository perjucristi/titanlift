// ============================================================================
// TITANLIFT — PASUL 5: TRACKER GREUTATE CORPORALĂ & MEDIE MOBILĂ PE 7 ZILE
// (Grafic cu 2 linii: Cântăriri Zilnice + Medie 7z, Trend & Recalibrare TDEE/1RM)
// ============================================================================
(() => {
  const WEIGHT_LOGS_KEY = "titanlift_weight_logs_v1";

  // Stare strict în memorie (nu scrie în localStorage -> fără sync inutil la click-uri UI)
  let chartRangeDays = 30; // 14 | 30 | 90 | 0 (Tot)
  let selectedIdx = -1;
  let showHistoryList = false;

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getTodayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function parseDateKeyNoon(dateKey) {
    const parts = String(dateKey || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  }

  function formatShortRoDate(dateKey) {
    const d = parseDateKeyNoon(dateKey);
    if (!d) return String(dateKey || "");
    try {
      return d.toLocaleDateString("ro-RO", { day: "numeric", month: "short" });
    } catch {
      return `${d.getDate()}.${d.getMonth() + 1}`;
    }
  }

  function formatWeight(val) {
    const n = Math.round((Number(val) || 0) * 10) / 10;
    return n.toFixed(1);
  }

  // --------------------------------------------------------------------------
  // 1. STOCARE & CALCUL MEDIE MOBILĂ PE 7 ZILE CALENDARISTICE
  // --------------------------------------------------------------------------
  function loadWeightLogs() {
    try {
      const raw = window.localStorage.getItem(WEIGHT_LOGS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((it) => it && /^\d{4}-\d{2}-\d{2}$/.test(String(it.dateKey)) && Number(it.weightKg) > 0)
        .map((it) => ({
          dateKey: String(it.dateKey),
          weightKg: Math.round(Number(it.weightKg) * 10) / 10
        }))
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    } catch {
      return [];
    }
  }

  function saveWeightLogs(logs) {
    const sorted = [...logs].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    try {
      window.localStorage.setItem(WEIGHT_LOGS_KEY, JSON.stringify(sorted));
    } catch (err) {
      console.warn("Nu s-au putut salva cântăririle:", err);
    }
  }

  function upsertWeightEntry(dateKey, weightKg) {
    const cleanKey = /^\d{4}-\d{2}-\d{2}$/.test(String(dateKey)) ? String(dateKey) : getTodayDateKey();
    const w = Math.max(30, Math.min(250, Math.round((parseFloat(weightKg) || 0) * 10) / 10));
    if (!Number.isFinite(w) || w < 30) return false;

    const logs = loadWeightLogs();
    const idx = logs.findIndex((it) => it.dateKey === cleanKey);
    if (idx >= 0) {
      logs[idx].weightKg = w;
    } else {
      logs.push({ dateKey: cleanKey, weightKg: w });
    }
    saveWeightLogs(logs);
    selectedIdx = -1;
    return true;
  }

  function deleteWeightEntry(dateKey) {
    const logs = loadWeightLogs().filter((it) => it.dateKey !== dateKey);
    saveWeightLogs(logs);
    selectedIdx = -1;
  }

  // Pentru fiecare intrare, calculează media tuturor cântăririlor din fereastra [zi - 6 zile ... zi]
  function enrichWithRollingAverage(logs) {
    const DAY_MS = 86400000;
    const dated = logs.map((it) => ({
      ...it,
      ts: parseDateKeyNoon(it.dateKey)?.getTime() || 0
    }));

    return dated.map((cur, idx) => {
      let sum = 0;
      let count = 0;
      for (let j = idx; j >= 0; j--) {
        const diffDays = Math.round((cur.ts - dated[j].ts) / DAY_MS);
        if (diffDays > 6) break;
        if (diffDays >= 0) {
          sum += dated[j].weightKg;
          count += 1;
        }
      }
      const avg7 = count > 0 ? Math.round((sum / count) * 100) / 100 : cur.weightKg;
      return {
        ...cur,
        avg7,
        avg7Display: Math.round(avg7 * 10) / 10,
        windowCount: count
      };
    });
  }

  // Calculează ritmul săptămânal (kg / săpt.) pe baza mediei mobile
  function computeWeeklyTrend(enriched) {
    if (enriched.length < 2) return null;
    const latest = enriched[enriched.length - 1];
    const DAY_MS = 86400000;

    // Căutăm punctul cel mai apropiat de acum 7 zile (ideal între 5 și 14 zile în urmă)
    let ref = null;
    let bestDist = Infinity;
    for (let i = enriched.length - 2; i >= 0; i--) {
      const daysAgo = (latest.ts - enriched[i].ts) / DAY_MS;
      if (daysAgo >= 4 && daysAgo <= 14) {
        const dist = Math.abs(daysAgo - 7);
        if (dist < bestDist) {
          bestDist = dist;
          ref = enriched[i];
        }
      }
    }

    if (!ref) {
      ref = enriched[0];
    }

    const totalDays = Math.max(1, (latest.ts - ref.ts) / DAY_MS);
    const deltaAvg = latest.avg7 - ref.avg7;
    const perWeek = totalDays >= 4 ? (deltaAvg / totalDays) * 7 : deltaAvg;
    return {
      deltaKg: Math.round(perWeek * 100) / 100,
      isNormalized: totalDays >= 4,
      daysSpan: Math.round(totalDays)
    };
  }

  // --------------------------------------------------------------------------
  // 2. STILURI STEALTH OLED PENTRU TRACKER-UL DE GREUTATE
  // --------------------------------------------------------------------------
  function injectWeightTrackerStyles() {
    if (document.getElementById("twt-styles")) return;
    const style = document.createElement("style");
    style.id = "twt-styles";
    style.textContent = `
      .twt-card {
        background:
          radial-gradient(ellipse 75% 50% at 100% 0%, rgba(255, 77, 0, 0.07) 0%, transparent 65%),
          #111114;
        border: 1px solid rgba(255, 255, 255, 0.075);
        border-radius: 20px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      @media (min-width: 640px) {
        .twt-card { padding: 24px; }
      }

      .twt-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }
      .twt-kicker {
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: #FF4D00;
      }
      .twt-title {
        font-size: 18px;
        font-weight: 800;
        color: #F5F5F7;
        margin: 3px 0 0;
        letter-spacing: -0.01em;
      }
      .twt-sub {
        font-size: 12px;
        color: #8E8E93;
        margin-top: 2px;
      }

      .twt-seg {
        display: inline-flex;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 11px;
        padding: 3px;
        gap: 3px;
      }
      .twt-seg-btn {
        border: none;
        background: transparent;
        color: #8E8E93;
        font-size: 11.5px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
      }
      .twt-seg-btn.active {
        background: #FF4D00;
        color: #FFFFFF;
      }

      /* Formular rapid cântărire */
      .twt-form-row {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
        padding: 13px;
        border-radius: 16px;
        background: #16161B;
        border: 1px solid rgba(255, 255, 255, 0.06);
      }
      @media (min-width: 640px) {
        .twt-form-row {
          grid-template-columns: 155px 1fr auto;
          align-items: center;
        }
      }
      .twt-date-input {
        width: 100%;
        min-height: 44px;
        padding: 8px 11px;
        border-radius: 11px;
        background: #1E1E25;
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: #F5F5F7;
        font-size: 13px;
        font-weight: 600;
        outline: none;
      }
      .twt-date-input:focus { border-color: #FF4D00; }

      .twt-weight-stepper {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .twt-step-btn {
        min-height: 44px;
        padding: 0 12px;
        border-radius: 11px;
        background: #1E1E25;
        border: 1px solid rgba(255, 255, 255, 0.09);
        color: #E4E4E7;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
      }
      .twt-step-btn:hover { border-color: rgba(255, 77, 0, 0.55); color: #FFF; }
      .twt-weight-input {
        flex: 1;
        min-width: 74px;
        min-height: 44px;
        padding: 6px 10px;
        border-radius: 11px;
        background: #1E1E25;
        border: 1px solid rgba(255, 255, 255, 0.09);
        color: #FFFFFF;
        text-align: center;
        font-family: "Barlow Condensed", sans-serif;
        font-size: 25px;
        font-weight: 800;
        outline: none;
        font-variant-numeric: tabular-nums;
      }
      .twt-weight-input:focus { border-color: #FF4D00; }

      /* KPI-uri */
      .twt-kpis {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }
      .twt-kpi {
        background: #16161B;
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 14px;
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .twt-kpi-lbl {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        color: #8E8E93;
      }
      .twt-kpi-val {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 26px;
        font-weight: 800;
        line-height: 1.05;
        color: #F5F5F7;
        font-variant-numeric: tabular-nums;
      }
      .twt-kpi-sub {
        font-size: 10.5px;
        color: #8E8E93;
        font-weight: 600;
      }

      /* Banner Recalibrare TDEE & 1RM */
      .twt-recal-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: linear-gradient(135deg, rgba(255, 77, 0, 0.13) 0%, #17171D 70%);
        border: 1px solid rgba(255, 77, 0, 0.36);
      }
      .twt-recal-bar.is-synced {
        background: rgba(34, 197, 94, 0.08);
        border-color: rgba(34, 197, 94, 0.25);
      }
      .twt-recal-btn {
        padding: 8px 14px;
        border-radius: 11px;
        background: #FF4D00;
        color: #FFFFFF;
        border: none;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        box-shadow: 0 6px 18px -4px rgba(255, 77, 0, 0.55);
      }
      .twt-recal-btn:hover { background: #FF621F; }

      /* Grafic SVG cu două linii */
      .twt-chart-box {
        background: #141419;
        border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 16px;
        padding: 13px 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .twt-readout {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 11px;
        border-radius: 10px;
        background: #1B1B22;
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 11.5px;
        color: #A1A1AA;
        font-variant-numeric: tabular-nums;
      }
      .twt-legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: #8E8E93;
      }
      .twt-leg-items {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .twt-leg-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-weight: 600;
      }
      .twt-svg {
        width: 100%;
        height: auto;
        display: block;
        overflow: visible;
      }
      .twt-hit {
        cursor: pointer;
        touch-action: manipulation;
      }

      /* Lista compactă de cântăriri recente */
      .twt-hist-toggle {
        background: none;
        border: none;
        color: #A1A1AA;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 2px 0;
        width: fit-content;
      }
      .twt-hist-toggle:hover { color: #FF7A40; }
      .twt-hist-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 220px;
        overflow-y: auto;
      }
      .twt-hist-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 11px;
        border-radius: 11px;
        background: #16161B;
        border: 1px solid rgba(255, 255, 255, 0.05);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }
      .twt-del-btn {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        background: #202028;
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: #8E8E93;
        font-size: 14px;
        cursor: pointer;
      }
      .twt-del-btn:hover { color: #F87171; border-color: rgba(239, 68, 68, 0.45); }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 3. RANDAREA SECȚIUNII ÎN TAB-UL PAȘI & MENȚINERE
  // --------------------------------------------------------------------------
  function renderWeightTrackerSection() {
    if (typeof state === "undefined" || state.activeTab !== "nutrition") return;

    const mainWrap = document.querySelector("main > .space-y-6");
    if (!mainWrap) return;

    let card = document.getElementById("twt-weight-card");
    if (!card) {
      card = document.createElement("section");
      card.id = "twt-weight-card";
      card.className = "twt-card";
      mainWrap.appendChild(card);
    }

    const rawLogs = loadWeightLogs();
    const enriched = enrichWithRollingAverage(rawLogs);
    const latest = enriched.length > 0 ? enriched[enriched.length - 1] : null;
    const profileWeight = Number(state.profile?.bodyWeightKg) || 80;
    const defaultInputWeight = latest ? latest.weightKg : profileWeight;
    const trend = computeWeeklyTrend(enriched);

    // Filtrare pe interval pentru grafic
    let visible = enriched;
    if (chartRangeDays > 0 && enriched.length > 0) {
      const latestTs = enriched[enriched.length - 1].ts;
      const cutoffTs = latestTs - (chartRangeDays - 1) * 86400000;
      const sliced = enriched.filter((it) => it.ts >= cutoffTs);
      visible = sliced.length >= 2 ? sliced : enriched.slice(-chartRangeDays);
    }

    // Banner recalibrare TDEE & 1RM față de media pe 7 zile
    let recalHTML = "";
    if (latest) {
      const avgRounded = Math.round(latest.avg7 * 10) / 10;
      const diffFromProfile = Math.round((avgRounded - profileWeight) * 10) / 10;
      if (Math.abs(diffFromProfile) >= 0.2) {
        const sign = diffFromProfile > 0 ? "+" : "";
        recalHTML = `
          <div class="twt-recal-bar">
            <div style="font-size:12px;color:#E4E4E7;line-height:1.4;">
              Media ta pe 7 zile este <strong style="color:#FF7A40;">${formatWeight(avgRounded)} kg</strong>
              (${sign}${diffFromProfile.toFixed(1)} kg față de profilul actual de ${formatWeight(profileWeight)} kg).
            </div>
            <button type="button" class="twt-recal-btn" id="twt-recal-btn">
              ⚡ Recalibrează TDEE & 1RM la ${formatWeight(avgRounded)} kg
            </button>
          </div>
        `;
      } else {
        recalHTML = `
          <div class="twt-recal-bar is-synced">
            <span style="font-size:12px;color:#86EFAC;font-weight:600;">
              ✓ Profilul de calorii (TDEE) și pragurile 1RM sunt aliniate cu media ta pe 7 zile (${formatWeight(avgRounded)} kg).
            </span>
          </div>
        `;
      }
    }

    // Graficul cu două linii (Zilnic + Medie 7 zile)
    let chartHTML = "";
    if (visible.length === 0) {
      chartHTML = `
        <div class="twt-chart-box">
          <div style="font-size:12.5px;color:#A1A1AA;line-height:1.5;">
            Încă nu ai cântăriri înregistrate. Adaugă prima greutate de azi (preferabil dimineața, în condiții similare) — după câteva zile va apărea <strong style="color:#FF7A40;">linia portocalie a mediei pe 7 zile</strong> care filtrează fluctuațiile normale de apă.
          </div>
        </div>
      `;
    } else if (visible.length === 1) {
      const p = visible[0];
      chartHTML = `
        <div class="twt-chart-box">
          <div class="twt-readout">
            <span>Prima cântărire: <strong style="color:#F5F5F7;">${esc(formatShortRoDate(p.dateKey))}</strong></span>
            <strong style="color:#FF4D00;">${formatWeight(p.weightKg)} kg</strong>
          </div>
          <div style="font-size:11.5px;color:#8E8E93;">
            Adaugă încă o cântărire în altă zi ca să desenez graficul cu linia zilnică și linia mediei pe 7 zile.
          </div>
        </div>
      `;
    } else {
      if (selectedIdx < 0 || selectedIdx >= visible.length) {
        selectedIdx = visible.length - 1;
      }

      const W = 540;
      const H = 175;
      const padL = 44;
      const padR = 16;
      const padT = 18;
      const padB = 28;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const allVals = visible.flatMap((v) => [v.weightKg, v.avg7]);
      const minRaw = Math.min(...allVals);
      const maxRaw = Math.max(...allVals);
      const span = maxRaw - minRaw;
      const yMin = span < 0.6 ? minRaw - 0.6 : minRaw - span * 0.18;
      const yMax = span < 0.6 ? maxRaw + 0.6 : maxRaw + span * 0.18;
      const yRange = Math.max(0.2, yMax - yMin);

      const mapY = (v) => padT + plotH - ((v - yMin) / yRange) * plotH;

      const coords = visible.map((pt, i) => {
        const x = padL + (i / (visible.length - 1)) * plotW;
        return {
          i,
          x,
          yDaily: mapY(pt.weightKg),
          yAvg: mapY(pt.avg7),
          pt
        };
      });

      const dailyLine = coords.map((c) => `${c.x.toFixed(1)},${c.yDaily.toFixed(1)}`).join(" ");
      const avgLine = coords.map((c) => `${c.x.toFixed(1)},${c.yAvg.toFixed(1)}`).join(" ");
      const avgArea =
        `M ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
        coords.map((c) => `L ${c.x.toFixed(1)} ${c.yAvg.toFixed(1)}`).join(" ") +
        ` L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

      const midY = padT + plotH / 2;
      const midVal = (yMin + yMax) / 2;
      const activeC = coords[selectedIdx];
      const deltaVsAvg = Math.round((activeC.pt.weightKg - activeC.pt.avg7) * 10) / 10;
      const deltaNote =
        Math.abs(deltaVsAvg) < 0.15
          ? "aproape de medie"
          : deltaVsAvg > 0
            ? `+${deltaVsAvg.toFixed(1)} kg peste medie`
            : `${deltaVsAvg.toFixed(1)} kg sub medie`;

      const xLabels = new Set([0, visible.length - 1]);
      if (visible.length >= 4) xLabels.add(Math.floor((visible.length - 1) / 2));

      const gradId = `twt-grad-${Date.now().toString(36)}`;

      chartHTML = `
        <div class="twt-chart-box">
          <div class="twt-readout">
            <span>
              <strong style="color:#F5F5F7;">${esc(formatShortRoDate(activeC.pt.dateKey))}</strong>
              • Cântar: <strong style="color:#CBD5E1;">${formatWeight(activeC.pt.weightKg)} kg</strong>
              <span style="color:#8E8E93;">(${esc(deltaNote)})</span>
            </span>
            <strong style="color:#FF4D00;">Medie 7z: ${formatWeight(activeC.pt.avg7)} kg</strong>
          </div>

          <svg class="twt-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafic evoluție greutate și medie pe 7 zile">
            <defs>
              <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FF4D00" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#FF4D00" stop-opacity="0.01" />
              </linearGradient>
            </defs>

            <!-- Grilă -->
            <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3" />
            <line x1="${padL}" y1="${midY.toFixed(1)}" x2="${W - padR}" y2="${midY.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 3" />
            <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.09)" />

            <!-- Axă Y -->
            <text x="${padL - 7}" y="${padT + 3}" text-anchor="end" fill="#71717A" font-size="10" font-weight="700">${formatWeight(yMax)}</text>
            <text x="${padL - 7}" y="${(midY + 3).toFixed(1)}" text-anchor="end" fill="#71717A" font-size="10" font-weight="700">${formatWeight(midVal)}</text>
            <text x="${padL - 7}" y="${padT + plotH + 3}" text-anchor="end" fill="#71717A" font-size="10" font-weight="700">${formatWeight(yMin)}</text>

            <!-- Umplere sub media pe 7 zile -->
            <path d="${avgArea}" fill="url(#${gradId})" />

            <!-- Linia zilnică (gri discret, punctată) -->
            <polyline points="${dailyLine}" fill="none" stroke="rgba(148,163,184,0.45)" stroke-width="1.5" stroke-dasharray="4 3" />

            <!-- Linia Mediei pe 7 zile (portocaliu neon) -->
            <polyline points="${avgLine}" fill="none" stroke="#FF4D00" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"
              style="filter:drop-shadow(0 0 5px rgba(255,77,0,0.6));" />

            <!-- Ghidaj vertical pe ziua selectată -->
            <line x1="${activeC.x.toFixed(1)}" y1="${padT}" x2="${activeC.x.toFixed(1)}" y2="${padT + plotH}"
              stroke="rgba(255,77,0,0.38)" stroke-width="1" stroke-dasharray="2 2" />

            <!-- Puncte interactive -->
            ${coords
              .map((c) => {
                const isSel = c.i === selectedIdx;
                return `
                  <g class="twt-hit" data-twt-idx="${c.i}">
                    <rect x="${(c.x - 12).toFixed(1)}" y="${padT}" width="24" height="${plotH}" fill="transparent" />
                    <circle cx="${c.x.toFixed(1)}" cy="${c.yDaily.toFixed(1)}" r="${isSel ? 4.2 : 2.8}"
                      fill="${isSel ? "#E2E8F0" : "#94A3B8"}" opacity="${isSel ? 1 : 0.72}" />
                    <circle cx="${c.x.toFixed(1)}" cy="${c.yAvg.toFixed(1)}" r="${isSel ? 5.5 : 3.4}"
                      fill="${isSel ? "#FFFFFF" : "#FF4D00"}"
                      stroke="${isSel ? "#FF4D00" : "#141419"}"
                      stroke-width="${isSel ? 2.4 : 1.5}" />
                  </g>
                `;
              })
              .join("")}

            <!-- Etichete axă X -->
            ${coords
              .filter((c) => xLabels.has(c.i))
              .map((c) => {
                const align = c.i === 0 ? "start" : c.i === visible.length - 1 ? "end" : "middle";
                return `<text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="${align}" fill="#8E8E93" font-size="10" font-weight="600">${esc(formatShortRoDate(c.pt.dateKey))}</text>`;
              })
              .join("")}
          </svg>

          <div class="twt-legend">
            <div class="twt-leg-items">
              <span class="twt-leg-item"><span style="width:12px;height:3px;border-radius:99px;background:#FF4D00;display:inline-block;"></span>Medie 7 zile</span>
              <span class="twt-leg-item"><span style="width:7px;height:7px;border-radius:99px;background:#94A3B8;display:inline-block;"></span>Cântărire zilnică</span>
            </div>
            <span>Atinge graficul pentru detalii</span>
          </div>
        </div>
      `;
    }

    // Trend text
    let trendValText = "—";
    let trendSubText = "Minim 2 zile";
    let trendColor = "#8E8E93";
    if (trend) {
      const sign = trend.deltaKg > 0 ? "+" : "";
      trendValText = `${sign}${trend.deltaKg.toFixed(2)} kg`;
      trendSubText = trend.isNormalized ? "ritm / săptămână" : `în ${trend.daysSpan} zile`;
      trendColor = Math.abs(trend.deltaKg) < 0.08 ? "#CBD5E1" : trend.deltaKg > 0 ? "#FF7A40" : "#22C55E";
    }

    // Istoric recent (pliabil)
    const recentDesc = [...enriched].reverse().slice(0, 20);
    const historyHTML =
      recentDesc.length > 0
        ? `
          <div>
            <button type="button" class="twt-hist-toggle" id="twt-toggle-hist">
              ${showHistoryList ? "▾ Ascunde" : "▸ Vezi"} istoricul cântăririlor (${enriched.length})
            </button>
            ${
              showHistoryList
                ? `<div class="twt-hist-list" style="margin-top:8px;">
                    ${recentDesc
                      .map(
                        (r) => `
                      <div class="twt-hist-row">
                        <span style="color:#A1A1AA;font-weight:600;">${esc(formatShortRoDate(r.dateKey))}</span>
                        <span>Cântar: <strong style="color:#F5F5F7;">${formatWeight(r.weightKg)} kg</strong></span>
                        <span style="color:#FF7A40;font-weight:700;">Medie 7z: ${formatWeight(r.avg7)} kg</span>
                        <button type="button" class="twt-del-btn" data-twt-del="${esc(r.dateKey)}" title="Șterge intrarea">×</button>
                      </div>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>
        `
        : "";

    card.innerHTML = `
      <div class="twt-head">
        <div>
          <span class="twt-kicker">⚖️ Jurnal Greutate & Tendință</span>
          <h3 class="twt-title">Greutate Corporală & Medie pe 7 Zile</h3>
          <p class="twt-sub">Filtrează fluctuațiile zilnice de apă și recalibrează TDEE-ul după media reală.</p>
        </div>
        <div class="twt-seg" role="tablist" aria-label="Interval grafic greutate">
          ${[
            { d: 14, l: "14z" },
            { d: 30, l: "30z" },
            { d: 90, l: "90z" },
            { d: 0, l: "Tot" }
          ]
            .map(
              (r) =>
                `<button type="button" class="twt-seg-btn ${chartRangeDays === r.d ? "active" : ""}" data-twt-range="${r.d}">${r.l}</button>`
            )
            .join("")}
        </div>
      </div>

      <!-- Formular rapid cântărire -->
      <form id="twt-add-form" class="twt-form-row">
        <input type="date" id="twt-date-in" class="twt-date-input" value="${esc(getTodayDateKey())}" max="${esc(getTodayDateKey())}" />
        <div class="twt-weight-stepper">
          <button type="button" class="twt-step-btn" id="twt-minus">-0.1</button>
          <input type="number" id="twt-weight-in" step="0.1" min="30" max="250" value="${formatWeight(defaultInputWeight)}" class="twt-weight-input" required />
          <button type="button" class="twt-step-btn" id="twt-plus">+0.1</button>
        </div>
        <button type="submit" class="btn-primary" style="min-height:44px;padding:0 18px;">Salvează kg</button>
      </form>

      <!-- 3 KPI-uri principale -->
      <div class="twt-kpis">
        <div class="twt-kpi">
          <span class="twt-kpi-lbl">Ultima cântărire</span>
          <span class="twt-kpi-val">${latest ? `${formatWeight(latest.weightKg)} <span style="font-size:13px;color:#8E8E93;">kg</span>` : "—"}</span>
          <span class="twt-kpi-sub">${latest ? esc(formatShortRoDate(latest.dateKey)) : "Niciun log"}</span>
        </div>
        <div class="twt-kpi">
          <span class="twt-kpi-lbl">Medie 7 zile</span>
          <span class="twt-kpi-val" style="color:#FF4D00;">${latest ? `${formatWeight(latest.avg7)} <span style="font-size:13px;color:#8E8E93;">kg</span>` : "—"}</span>
          <span class="twt-kpi-sub">${latest ? `din ${latest.windowCount} ${latest.windowCount === 1 ? "zi" : "zile"}` : "Media reală"}</span>
        </div>
        <div class="twt-kpi">
          <span class="twt-kpi-lbl">Trend</span>
          <span class="twt-kpi-val" style="color:${trendColor};font-size:23px;">${esc(trendValText)}</span>
          <span class="twt-kpi-sub">${esc(trendSubText)}</span>
        </div>
      </div>

      ${recalHTML}
      ${chartHTML}
      ${historyHTML}
    `;

    // Evenimente formular & stepper
    const weightIn = card.querySelector("#twt-weight-in");
    const dateIn = card.querySelector("#twt-date-in");

    card.querySelector("#twt-minus").onclick = () => {
      const v = Math.max(30, Math.round(((parseFloat(weightIn.value) || defaultInputWeight) - 0.1) * 10) / 10);
      weightIn.value = v.toFixed(1);
    };
    card.querySelector("#twt-plus").onclick = () => {
      const v = Math.min(250, Math.round(((parseFloat(weightIn.value) || defaultInputWeight) + 0.1) * 10) / 10);
      weightIn.value = v.toFixed(1);
    };

    card.querySelector("#twt-add-form").onsubmit = (e) => {
      e.preventDefault();
      if (upsertWeightEntry(dateIn.value, weightIn.value)) {
        if (typeof showToast === "function") {
          showToast(`Greutate salvată: ${formatWeight(weightIn.value)} kg (${formatShortRoDate(dateIn.value)})`);
        }
        renderWeightTrackerSection();
      }
    };

    // Recalibrare TDEE & 1RM dintr-un click
    const recalBtn = card.querySelector("#twt-recal-btn");
    if (recalBtn && latest) {
      recalBtn.onclick = () => {
        const newAvg = Math.round(latest.avg7 * 10) / 10;
        if (state.profile) {
          state.profile.bodyWeightKg = newAvg;
          if (typeof persistAllState === "function") persistAllState();
          if (typeof window.exportTitanPublicStats === "function") window.exportTitanPublicStats(true);
          if (typeof showToast === "function") {
            showToast(`Profil recalibrat la ${formatWeight(newAvg)} kg! TDEE și pragurile 1RM s-au actualizat.`, true);
          }
          if (typeof renderApp === "function") renderApp();
        }
      };
    }

    // Filtre interval
    card.querySelectorAll("[data-twt-range]").forEach((btn) => {
      btn.onclick = () => {
        chartRangeDays = Number(btn.dataset.twtRange) || 0;
        selectedIdx = -1;
        renderWeightTrackerSection();
      };
    });

    // Puncte interactive pe grafic
    card.querySelectorAll("[data-twt-idx]").forEach((el) => {
      el.onclick = () => {
        selectedIdx = parseInt(el.dataset.twtIdx, 10);
        renderWeightTrackerSection();
      };
    });

    // Istoric pliabil + ștergere
    const histBtn = card.querySelector("#twt-toggle-hist");
    if (histBtn) {
      histBtn.onclick = () => {
        showHistoryList = !showHistoryList;
        renderWeightTrackerSection();
      };
    }

    card.querySelectorAll("[data-twt-del]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.twtDel;
        deleteWeightEntry(key);
        if (typeof showToast === "function") showToast("Cântărire ștearsă.");
        renderWeightTrackerSection();
      };
    });
  }

  // --------------------------------------------------------------------------
  // 4. HOOK AUTOMAT PE RANDARE
  // --------------------------------------------------------------------------
  function runWeightTracker() {
    injectWeightTrackerStyles();
    renderWeightTrackerSection();
  }

  function installWeightHooks() {
    if (typeof window.renderApp === "function" && !window.renderApp.__twtWrapped) {
      const orig = window.renderApp;
      const wrapped = function (...args) {
        const res = orig.apply(this, args);
        runWeightTracker();
        return res;
      };
      wrapped.__twtWrapped = true;
      window.renderApp = wrapped;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      installWeightHooks();
      runWeightTracker();
    });
  } else {
    installWeightHooks();
    runWeightTracker();
  }
})();