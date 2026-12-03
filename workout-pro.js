// ============================================================================
// TITANLIFT — PASUL 4: WORKOUT „ZERO FRICȚIUNE”
// (Bară Live Volum & Serii, Reper „Ultima Dată” + Ghost Values + ⚡ Copiază,
//  Notițe Persistente pe Aparat sincronizate în Cloud & Mini-Popup Discuri)
// ============================================================================
(() => {
  const NOTES_STORAGE_KEY = "titanlift_exercise_notes_v1";

  // Stare strict în memorie pentru UI-ul de editare notiță și popup discuri
  let editingNoteItemId = null;
  let plateModalState = null; // { activeItemId, exerciseName, weight, barWeight }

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

  function formatKg(val) {
    const n = Math.round((Number(val) || 0) * 100) / 100;
    return Number.isInteger(n) ? String(n) : String(n);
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

  // --------------------------------------------------------------------------
  // 1. STOCARE NOTIȚE PE EXERCIȚIU / APARAT (SINCRONIZAT AUTOMAT PRIN cloud.js)
  // --------------------------------------------------------------------------
  function loadAllNotes() {
    try {
      const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function getExerciseNote(exerciseId) {
    if (!exerciseId) return "";
    const all = loadAllNotes();
    return typeof all[exerciseId] === "string" ? all[exerciseId] : "";
  }

  function saveExerciseNote(exerciseId, text) {
    if (!exerciseId) return;
    const all = loadAllNotes();
    const cleaned = String(text || "").trim();
    if (cleaned) {
      all[exerciseId] = cleaned;
    } else {
      delete all[exerciseId];
    }
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(all));
    } catch (err) {
      console.warn("Nu s-a putut salva notița:", err);
    }
  }

  // --------------------------------------------------------------------------
  // 2. CĂUTARE ULTIMA SESIUNE PENTRU UN EXERCIȚIU (GHOST VALUES)
  // --------------------------------------------------------------------------
  function getLastSessionForExercise(exerciseId) {
    if (!exerciseId || typeof state === "undefined") return null;
    const workouts = Array.isArray(state.workouts) ? state.workouts : [];
    if (!workouts.length) return null;

    const targetNorm = norm(exerciseId);
    const catalog = Array.isArray(state.exercises) ? state.exercises : [];
    const catEx = catalog.find((e) => norm(e.id) === targetNorm || norm(e.name) === targetNorm);
    const validKeys = new Set([targetNorm]);
    if (catEx) {
      if (catEx.id) validKeys.add(norm(catEx.id));
      if (catEx.name) validKeys.add(norm(catEx.name));
    }

    // Sortăm descrescător după dată ca să găsim garantat cea mai recentă sesiune
    const sorted = [...workouts]
      .map((w, idx) => {
        const raw = w && (w.date || w.createdAt || w.timestamp);
        const ts = typeof raw === "number" ? raw : Date.parse(raw) || -idx;
        return { w, ts, raw };
      })
      .sort((a, b) => b.ts - a.ts);

    for (const entry of sorted) {
      const w = entry.w;
      if (!w || !Array.isArray(w.exercises)) continue;

      const match = w.exercises.find((it) => {
        if (!it) return false;
        return validKeys.has(norm(it.exerciseId || it.id)) || validKeys.has(norm(it.name || it.title));
      });

      if (!match || !Array.isArray(match.sets)) continue;

      const validSets = match.sets
        .filter((s) => {
          if (!s) return false;
          if (s.completed === false || s.done === false || s.checked === false) return false;
          return (parseInt(s.reps, 10) || 0) > 0;
        })
        .map((s) => ({
          weight: Math.max(0, parseFloat(s.weight ?? s.kg ?? 0) || 0),
          reps: parseInt(s.reps, 10) || 0,
          setType: s.setType || "N"
        }));

      if (validSets.length > 0) {
        return {
          dateLabel: formatShortDate(entry.raw),
          sets: validSets
        };
      }
    }

    return null;
  }

  // Detectează dacă un exercițiu folosește bară sau discuri + greutatea implicită a barei
  function getPlateConfigForExercise(ex) {
    if (!ex) return { supported: false, defaultBar: 20 };
    const txt = norm(`${ex.name || ""} ${ex.equipment || ""} ${ex.id || ""}`);

    if (txt.includes("bara z") || txt.includes("ez-bar") || txt.includes("ez bar") || txt.includes("skullcrush")) {
      return { supported: true, defaultBar: 10 };
    }
    if (
      txt.includes("hack squat") ||
      txt.includes("leg press") ||
      txt.includes("presa pentru picioare") ||
      txt.includes("t-bar") ||
      txt.includes("smith")
    ) {
      return { supported: true, defaultBar: 0 };
    }
    if (
      txt.includes("bara olimpica") ||
      txt.includes("cu bara") ||
      txt.includes("barbell") ||
      txt.includes("bench press") ||
      txt.includes("deadlift") ||
      txt.includes("overhead press") ||
      txt.includes("squat")
    ) {
      return { supported: true, defaultBar: 20 };
    }
    return { supported: false, defaultBar: 20 };
  }

  // --------------------------------------------------------------------------
  // 3. STILURI STEALTH OLED PENTRU WORKOUT ZERO FRICȚIUNE
  // --------------------------------------------------------------------------
  function injectWorkoutProStyles() {
    if (document.getElementById("twp-styles")) return;
    const style = document.createElement("style");
    style.id = "twp-styles";
    style.textContent = `
      /* 1. Bară live de telemetrie sus în cardul Workout */
      .twp-live-strip {
        padding-top: 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .twp-live-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .twp-live-cell {
        background: #17171C;
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 12px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .twp-live-lbl {
        font-size: 9.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #8E8E93;
      }
      .twp-live-val {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 22px;
        font-weight: 800;
        line-height: 1.05;
        color: #F5F5F7;
        font-variant-numeric: tabular-nums;
      }
      .twp-live-track {
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.07);
        overflow: hidden;
      }
      .twp-live-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #FF4D00 0%, #22C55E 100%);
        transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* 2. Banda „Ultima Dată” + Buton ⚡ Copiază */
      .twp-last-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 11px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.065);
        margin-top: 6px;
      }
      .twp-last-info {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .twp-last-head {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #8E8E93;
      }
      .twp-last-sets {
        font-size: 11.5px;
        font-weight: 700;
        color: #D4D4D8;
        font-variant-numeric: tabular-nums;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .twp-copy-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 6px 10px;
        border-radius: 10px;
        background: rgba(255, 77, 0, 0.14);
        border: 1px solid rgba(255, 77, 0, 0.38);
        color: #FF7A40;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        white-space: nowrap;
        touch-action: manipulation;
        transition: background-color 140ms ease, color 140ms ease, transform 110ms ease;
      }
      .twp-copy-btn:hover { background: #FF4D00; color: #FFFFFF; }
      .twp-copy-btn:active { transform: scale(0.95); }

      /* Ghost placeholder mai clar dar vizibil diferit de textul introdus */
      input.twp-ghost-input::placeholder {
        color: rgba(255, 138, 76, 0.58) !important;
        font-weight: 600 !important;
      }

      /* 3. Notițe rapide pe aparat / exercițiu */
      .twp-note-wrap {
        margin-top: 6px;
      }
      .twp-note-pill {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 11px;
        border-radius: 11px;
        background: rgba(245, 158, 11, 0.08);
        border: 1px solid rgba(245, 158, 11, 0.25);
        color: #FDE68A;
        font-size: 11.5px;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
        transition: border-color 140ms ease, background-color 140ms ease;
      }
      .twp-note-pill.is-empty {
        background: transparent;
        border: 1px dashed rgba(255, 255, 255, 0.12);
        color: #8E8E93;
        width: fit-content;
        padding: 5px 10px;
        font-size: 11px;
      }
      .twp-note-pill:hover {
        border-color: rgba(255, 77, 0, 0.45);
        color: #FFFFFF;
      }
      .twp-note-editor {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px;
        border-radius: 12px;
        background: #18181C;
        border: 1px solid rgba(255, 77, 0, 0.48);
      }
      .twp-note-input {
        flex: 1;
        min-width: 0;
        background: transparent;
        border: none;
        outline: none;
        color: #F5F5F7;
        font-size: 12px;
        font-weight: 600;
        padding: 4px 6px;
      }
      .twp-note-input::placeholder { color: #71717A; }
      .twp-note-save {
        padding: 6px 11px;
        border-radius: 9px;
        background: #FF4D00;
        color: #FFFFFF;
        border: none;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
      }
      .twp-note-cancel {
        padding: 6px 8px;
        border-radius: 9px;
        background: #24242C;
        color: #A1A1AA;
        border: none;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        flex-shrink: 0;
      }

      /* 4. Buton compact Discuri în antetul exercițiului din Workout */
      .twp-plate-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 12px;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: #FF7A40;
        font-size: 15px;
        cursor: pointer;
        flex-shrink: 0;
        touch-action: manipulation;
        transition: border-color 150ms ease, background-color 150ms ease, transform 120ms ease;
      }
      .twp-plate-btn:hover {
        background: rgba(255, 77, 0, 0.14);
        border-color: rgba(255, 77, 0, 0.45);
      }
      .twp-plate-btn:active { transform: scale(0.95); }

      /* 5. Mini-Popup Rapid Discuri Eleiko (peste Workout) */
      #twp-plate-backdrop {
        position: fixed;
        inset: 0;
        z-index: 65;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding: 12px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      @media (min-width: 640px) {
        #twp-plate-backdrop { align-items: center; padding: 20px; }
      }
      .twp-plate-modal {
        width: 100%;
        max-width: 460px;
        background: #111114;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 24px;
        padding: 18px;
        color: #F5F5F7;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .twp-plate-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .twp-plate-controls {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .twp-nudge {
        min-height: 44px;
        padding: 0 13px;
        border-radius: 12px;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #F5F5F7;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
      }
      .twp-nudge:hover { border-color: #FF4D00; }
      .twp-plate-num {
        flex: 1;
        min-height: 44px;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        color: #FFFFFF;
        text-align: center;
        font-family: "Barlow Condensed", sans-serif;
        font-size: 26px;
        font-weight: 800;
        outline: none;
        font-variant-numeric: tabular-nums;
      }
      .twp-plate-num:focus { border-color: #FF4D00; }
      .twp-bar-pills {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px;
      }
      .twp-bar-pill {
        padding: 7px 4px;
        border-radius: 10px;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: #A1A1AA;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }
      .twp-bar-pill.active {
        background: #FF4D00;
        border-color: #FF4D00;
        color: #FFFFFF;
      }
      .twp-plate-stage {
        background: #0B0B0E;
        border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 16px;
        padding: 16px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }
      .twp-plate-chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 4. BARĂ LIVE DE SUMAR ÎN HEADER-UL ANTRENAMENTULUI
  // --------------------------------------------------------------------------
  function renderLiveWorkoutSummaryBar() {
    if (typeof state === "undefined" || state.activeTab !== "tracker") return;
    const exercises = Array.isArray(state.activeExercises) ? state.activeExercises : [];
    const clockEl = document.getElementById("live-workout-clock");
    if (!clockEl) return;

    const headerSection = clockEl.closest("section.card-clean");
    if (!headerSection) return;

    const existing = document.getElementById("twp-live-summary");
    if (exercises.length === 0) {
      if (existing) existing.remove();
      return;
    }

    let totalSets = 0;
    let doneSets = 0;
    let volumeKg = 0;

    exercises.forEach((item) => {
      (item.sets || []).forEach((s) => {
        totalSets += 1;
        if (s && s.completed) {
          doneSets += 1;
          volumeKg += (parseFloat(s.weight) || 0) * (parseInt(s.reps, 10) || 0);
        }
      });
    });

    const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

    let strip = existing;
    if (!strip) {
      strip = document.createElement("div");
      strip.id = "twp-live-summary";
      strip.className = "twp-live-strip";
      headerSection.appendChild(strip);
    }

    strip.innerHTML = `
      <div class="twp-live-grid">
        <div class="twp-live-cell">
          <span class="twp-live-lbl">Volum Live</span>
          <span class="twp-live-val" style="color:#FF4D00;">${Math.round(volumeKg).toLocaleString("ro-RO")} <span style="font-size:12px;color:#8E8E93;">kg</span></span>
        </div>
        <div class="twp-live-cell">
          <span class="twp-live-lbl">Serii Bifate</span>
          <span class="twp-live-val" style="color:${doneSets > 0 && doneSets === totalSets ? "#22C55E" : "#F5F5F7"};">${doneSets} <span style="font-size:14px;color:#8E8E93;">/ ${totalSets}</span></span>
        </div>
        <div class="twp-live-cell">
          <span class="twp-live-lbl">Progres</span>
          <span class="twp-live-val">${pct}% <span style="font-size:11px;color:#8E8E93;">• ${exercises.length} ex.</span></span>
        </div>
      </div>
      <div class="twp-live-track">
        <div class="twp-live-fill" style="width:${pct}%;"></div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 5. COPIERE RAPIDĂ „ULTIMA DATĂ” ÎN SERIILE NEBIFATE
  // --------------------------------------------------------------------------
  window.twpCopyLastSessionToActive = function (activeItemId) {
    if (typeof state === "undefined" || !Array.isArray(state.activeExercises)) return;
    const item = state.activeExercises.find((it) => String(it.id) === String(activeItemId));
    if (!item) return;

    const last = getLastSessionForExercise(item.exerciseId);
    if (!last || !last.sets.length) return;

    // Dacă exercițiul are doar 1 serie goală și nebifată, extindem automat la numărul de serii de data trecută
    const isSingleUntouched =
      item.sets.length === 1 &&
      !item.sets[0].completed &&
      (Number(item.sets[0].weight) || 0) === 0;

    if (isSingleUntouched && last.sets.length > 1) {
      const now = Date.now();
      item.sets = last.sets.slice(0, 8).map((ls, idx) => ({
        id: `s-${now}-${idx + 1}`,
        setNumber: idx + 1,
        setType: ls.setType || "N",
        weight: ls.weight,
        reps: ls.reps,
        rpe: 8,
        completed: false
      }));
    } else {
      item.sets.forEach((s, idx) => {
        if (s.completed) return;
        const src = last.sets[idx] || last.sets[last.sets.length - 1];
        if (!src) return;
        s.weight = src.weight;
        s.reps = src.reps;
      });
    }

    if (typeof persistAllState === "function") persistAllState();
    if (typeof renderApp === "function") renderApp();
    if (typeof showToast === "function") {
      showToast(`Valori din ${last.dateLabel || "ultima sesiune"} pre-completate! ⚡`);
    }
  };

  // --------------------------------------------------------------------------
  // 6. MINI-POPUP RAPID DISCURI ELEIKO (DIRECT ÎN WORKOUT)
  // --------------------------------------------------------------------------
  window.twpClosePlateModal = function () {
    plateModalState = null;
    const el = document.getElementById("twp-plate-backdrop");
    if (el) el.remove();
  };

  window.twpOpenPlateModal = function (activeItemId) {
    if (typeof state === "undefined" || !Array.isArray(state.activeExercises)) return;
    const item = state.activeExercises.find((it) => String(it.id) === String(activeItemId));
    if (!item) return;

    const ex = (state.exercises || []).find((e) => e.id === item.exerciseId);
    const cfg = getPlateConfigForExercise(ex);

    // Alegem inteligent greutatea: prima serie nebifată cu greutate > 0, altfel cea mai mare greutate din card, altfel din ultima sesiune, altfel 60
    const nextUncompleted = (item.sets || []).find((s) => !s.completed && Number(s.weight) > 0);
    const maxInCard = Math.max(0, ...(item.sets || []).map((s) => Number(s.weight) || 0));
    const last = getLastSessionForExercise(item.exerciseId);
    const lastW = last && last.sets[0] ? Number(last.sets[0].weight) || 0 : 0;

    const initialWeight =
      (nextUncompleted && Number(nextUncompleted.weight)) ||
      maxInCard ||
      lastW ||
      (cfg.defaultBar > 0 ? cfg.defaultBar + 40 : 60);

    plateModalState = {
      activeItemId: item.id,
      exerciseName: ex ? ex.name : "Încărcare Bară",
      weight: initialWeight,
      barWeight: cfg.defaultBar
    };

    renderPlateModal();
  };

  function renderPlateModal() {
    if (!plateModalState) return;
    let backdrop = document.getElementById("twp-plate-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "twp-plate-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "Calculator rapid discuri");
      backdrop.onclick = (e) => {
        if (e.target === backdrop) window.twpClosePlateModal();
      };
      document.body.appendChild(backdrop);
    }

    const { weight, barWeight, exerciseName, activeItemId } = plateModalState;
    const calc =
      typeof calculatePlatesPerSide === "function"
        ? calculatePlatesPerSide(weight, barWeight)
        : { plates: [], remainder: 0, validTotal: barWeight };

    const perSide = Math.round(((calc.validTotal - barWeight) / 2) * 100) / 100;

    const platesVisualHTML =
      calc.plates.length === 0
        ? `<span style="font-size:12px;color:#8E8E93;padding:12px 0;">${barWeight > 0 ? `Doar bara goală (${barWeight} kg)` : "Niciun disc adăugat"}</span>`
        : `
          <div style="display:flex;align-items:center;justify-content:center;width:100%;overflow-x:auto;padding:6px 0;">
            <div class="barbell-shaft" style="width:52px;height:14px;border-radius:4px 0 0 4px;flex-shrink:0;"></div>
            <div class="barbell-collar" style="width:12px;height:32px;border-radius:2px;flex-shrink:0;"></div>
            <div style="position:relative;display:flex;align-items:center;gap:3px;padding:0 4px;min-height:114px;">
              <div class="barbell-sleeve" style="position:absolute;left:0;right:0;height:18px;top:50%;transform:translateY(-50%);border-radius:0 3px 3px 0;z-index:0;"></div>
              ${calc.plates
                .map(
                  (p) => `
                  <div style="background:${p.gradient};border:1px solid ${p.border};z-index:2;display:flex;align-items:center;justify-content:center;flex-shrink:0;"
                    class="eleiko-plate ${p.widthClass} ${p.heightClass}">
                    <span style="font-size:10px;font-weight:800;color:${p.darkText ? "#111114" : "#FFFFFF"};">${p.label}</span>
                  </div>`
                )
                .join("")}
            </div>
            <div class="barbell-sleeve" style="width:26px;height:18px;border-radius:0 5px 5px 0;flex-shrink:0;"></div>
          </div>
          <div class="twp-plate-chips">
            <span style="font-size:11px;color:#8E8E93;align-self:center;margin-right:2px;">Pe fiecare parte:</span>
            ${calc.plates
              .map(
                (p) =>
                  `<span style="background:${p.color};border:1px solid ${p.border};color:${p.darkText ? "#111114" : "#F5F5F7"};padding:2px 7px;border-radius:6px;font-size:11px;font-weight:800;">${p.weight} kg</span>`
              )
              .join("")}
          </div>
        `;

    backdrop.innerHTML = `
      <div class="twp-plate-modal">
        <div class="twp-plate-head">
          <div style="min-width:0;">
            <span style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;color:#FF4D00;">💿 Încărcare Rapidă Eleiko</span>
            <h3 style="margin:2px 0 0;font-size:14.5px;font-weight:800;color:#F5F5F7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(exerciseName)}</h3>
          </div>
          <button type="button" id="twp-pl-close" style="width:32px;height:32px;border-radius:10px;background:#18181C;border:1px solid rgba(255,255,255,0.1);color:#A1A1AA;font-size:18px;cursor:pointer;">×</button>
        </div>

        <div class="twp-plate-controls">
          <button type="button" class="twp-nudge" id="twp-pl-minus">-2.5</button>
          <input type="number" step="2.5" min="0" max="500" value="${weight}" class="twp-plate-num" id="twp-pl-input" />
          <button type="button" class="twp-nudge" id="twp-pl-plus">+2.5</button>
        </div>

        <div class="twp-bar-pills">
          ${[
            { w: 20, l: "Bară 20 kg" },
            { w: 15, l: "Bară 15 kg" },
            { w: 10, l: "Bară Z 10" },
            { w: 0, l: "Aparat (0)" }
          ]
            .map(
              (b) =>
                `<button type="button" class="twp-bar-pill ${barWeight === b.w ? "active" : ""}" data-twp-bar="${b.w}">${b.l}</button>`
            )
            .join("")}
        </div>

        <div class="twp-plate-stage">
          <div style="width:100%;display:flex;justify-content:space-between;align-items:baseline;font-size:11.5px;color:#8E8E93;">
            <span>${barWeight > 0 ? `Bară ${barWeight} kg + ` : ""}<strong style="color:#F5F5F7;">${perSide} kg / parte</strong></span>
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:800;color:#FF4D00;">${calc.validTotal} kg</span>
          </div>
          ${platesVisualHTML}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" id="twp-pl-apply" class="btn-primary" style="min-height:42px;font-size:12.5px;">Aplică în seria curentă</button>
          <button type="button" id="twp-pl-done" class="btn-secondary" style="min-height:42px;font-size:12.5px;">Închide</button>
        </div>
      </div>
    `;

    backdrop.querySelector("#twp-pl-close").onclick = window.twpClosePlateModal;
    backdrop.querySelector("#twp-pl-done").onclick = window.twpClosePlateModal;

    backdrop.querySelector("#twp-pl-minus").onclick = () => {
      plateModalState.weight = Math.max(plateModalState.barWeight, Math.round((plateModalState.weight - 2.5) * 2) / 2);
      renderPlateModal();
    };
    backdrop.querySelector("#twp-pl-plus").onclick = () => {
      plateModalState.weight = Math.min(500, Math.round((plateModalState.weight + 2.5) * 2) / 2);
      renderPlateModal();
    };
    backdrop.querySelector("#twp-pl-input").onchange = (e) => {
      plateModalState.weight = Math.max(0, parseFloat(e.target.value) || 0);
      renderPlateModal();
    };

    backdrop.querySelectorAll("[data-twp-bar]").forEach((btn) => {
      btn.onclick = () => {
        plateModalState.barWeight = Number(btn.dataset.twpBar) || 0;
        renderPlateModal();
      };
    });

    backdrop.querySelector("#twp-pl-apply").onclick = () => {
      const targetW = calc.validTotal;
      const item = (state.activeExercises || []).find((it) => String(it.id) === String(activeItemId));
      if (item && Array.isArray(item.sets) && item.sets.length > 0) {
        const nextSet = item.sets.find((s) => !s.completed) || item.sets[item.sets.length - 1];
        if (nextSet) {
          nextSet.weight = targetW;
          if (typeof persistAllState === "function") persistAllState();
          if (typeof renderApp === "function") renderApp();
          if (typeof showToast === "function") {
            showToast(`Greutate ${targetW} kg aplicată pe seria #${nextSet.setNumber}.`);
          }
        }
      }
      window.twpClosePlateModal();
    };
  }

  // --------------------------------------------------------------------------
  // 7. ÎMBOGĂȚIRE CARDURI EXERCIȚII ÎN TAB-UL WORKOUT
  // --------------------------------------------------------------------------
  function renderNoteWidgetInsideCard(card, itemId, exerciseId) {
    let wrap = card.querySelector(".twp-note-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "twp-note-wrap";
      const anchor = card.querySelector(".twp-last-bar") || card.querySelector(".workout-pr-bar") || card.firstElementChild;
      if (anchor) anchor.insertAdjacentElement("afterend", wrap);
    }

    const noteText = getExerciseNote(exerciseId);
    const isEditing = editingNoteItemId === itemId;

    if (isEditing) {
      wrap.innerHTML = `
        <div class="twp-note-editor">
          <input type="text" class="twp-note-input" placeholder="Ex: Scaun gaura 4, mâner neutru..." value="${esc(noteText)}" maxlength="120" />
          <button type="button" class="twp-note-save">Salvează</button>
          <button type="button" class="twp-note-cancel">×</button>
        </div>
      `;
      const input = wrap.querySelector(".twp-note-input");
      const saveBtn = wrap.querySelector(".twp-note-save");
      const cancelBtn = wrap.querySelector(".twp-note-cancel");

      const commitSave = () => {
        saveExerciseNote(exerciseId, input.value);
        editingNoteItemId = null;
        renderNoteWidgetInsideCard(card, itemId, exerciseId);
        if (typeof showToast === "function") {
          showToast(input.value.trim() ? "Notiță salvată pe exercițiu 📌" : "Notiță ștearsă.");
        }
      };

      saveBtn.onclick = commitSave;
      cancelBtn.onclick = () => {
        editingNoteItemId = null;
        renderNoteWidgetInsideCard(card, itemId, exerciseId);
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitSave();
        } else if (e.key === "Escape") {
          editingNoteItemId = null;
          renderNoteWidgetInsideCard(card, itemId, exerciseId);
        }
      };
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }, 20);
      return;
    }

    if (noteText) {
      wrap.innerHTML = `
        <button type="button" class="twp-note-pill" title="Atinge pentru a edita notița">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">📌 ${esc(noteText)}</span>
          <span style="font-size:10px;color:#F59E0B;flex-shrink:0;">Editează</span>
        </button>
      `;
    } else {
      wrap.innerHTML = `
        <button type="button" class="twp-note-pill is-empty" title="Salvează setările aparatului pentru data viitoare">
          <span>📌 + Notiță aparat / setări</span>
        </button>
      `;
    }

    wrap.querySelector(".twp-note-pill").onclick = () => {
      editingNoteItemId = itemId;
      renderNoteWidgetInsideCard(card, itemId, exerciseId);
    };
  }

  function enhanceActiveExerciseCards() {
    if (typeof state === "undefined" || state.activeTab !== "tracker") return;
    const exercises = Array.isArray(state.activeExercises) ? state.activeExercises : [];
    if (!exercises.length) return;

    const trashButtons = document.querySelectorAll('main section.card-clean button[onclick^="removeWorkoutExercise(\'"]');

    trashButtons.forEach((trashBtn) => {
      const match = (trashBtn.getAttribute("onclick") || "").match(/removeWorkoutExercise\('([^']+)'\)/);
      if (!match) return;
      const itemId = match[1];
      const item = exercises.find((it) => String(it.id) === String(itemId));
      if (!item) return;

      const card = trashBtn.closest("section.card-clean");
      if (!card) return;

      const ex = (state.exercises || []).find((e) => e.id === item.exerciseId);
      const plateCfg = getPlateConfigForExercise(ex);

      // A. Scurtătură directă la Mini-Popup Discuri în antetul cardului
      if (plateCfg.supported && !card.querySelector(".twp-plate-btn")) {
        const actionsWrap = trashBtn.parentElement;
        if (actionsWrap) {
          const plBtn = document.createElement("button");
          plBtn.type = "button";
          plBtn.className = "twp-plate-btn";
          plBtn.title = "Calculator rapid de discuri Eleiko";
          plBtn.textContent = "💿";
          plBtn.onclick = () => window.twpOpenPlateModal(item.id);
          actionsWrap.insertBefore(plBtn, actionsWrap.firstChild);
        }
      }

      // B. Banda „Ultima Dată” + Ghost Placeholders în căsuțele KG & REPS
      const last = getLastSessionForExercise(item.exerciseId);
      if (last && last.sets.length > 0) {
        if (!card.querySelector(".twp-last-bar")) {
          const summaryStr = last.sets
            .slice(0, 4)
            .map((ls) => (ls.weight > 0 ? `${formatKg(ls.weight)}×${ls.reps}` : `BW×${ls.reps}`))
            .join(" • ");

          const bar = document.createElement("div");
          bar.className = "twp-last-bar";
          bar.innerHTML = `
            <div class="twp-last-info">
              <span class="twp-last-head">🕒 Ultima dată${last.dateLabel ? ` (${esc(last.dateLabel)})` : ""}</span>
              <span class="twp-last-sets">${esc(summaryStr)}${last.sets.length > 4 ? " …" : ""}</span>
            </div>
            <button type="button" class="twp-copy-btn" title="Pre-completează seriile nebifate cu valorile de data trecută">⚡ Copiază</button>
          `;
          bar.querySelector(".twp-copy-btn").onclick = () => window.twpCopyLastSessionToActive(item.id);

          const prBar = card.querySelector(".workout-pr-bar") || card.firstElementChild;
          if (prBar) prBar.insertAdjacentElement("afterend", bar);
        }

        // Aplică Ghost Values (placeholder discret portocaliu) pe fiecare input de KG și REPS
        (item.sets || []).forEach((s, idx) => {
          const refSet = last.sets[idx] || last.sets[last.sets.length - 1];
          if (!refSet) return;

          const wInput = card.querySelector(`input[onchange*="updateSetField('${item.id}','${s.id}','weight'"]`);
          if (wInput && refSet.weight > 0) {
            wInput.placeholder = formatKg(refSet.weight);
            wInput.classList.add("twp-ghost-input");
          }

          const rInput = card.querySelector(`input[onchange*="updateSetField('${item.id}','${s.id}','reps'"]`);
          if (rInput && refSet.reps > 0) {
            rInput.placeholder = String(refSet.reps);
            rInput.classList.add("twp-ghost-input");
          }
        });
      }

      // C. Notiță persistentă pe aparat / exercițiu
      renderNoteWidgetInsideCard(card, item.id, item.exerciseId);
    });
  }

  // Bonus: Afișează notița salvată și în fereastra Detalii Exercițiu dacă există
  function showSavedNoteInExerciseDetailModal() {
    if (typeof state === "undefined" || state.activeModal !== "exerciseDetail") return;
    const exId = state.selectedExerciseDetailId;
    const note = getExerciseNote(exId);
    if (!note) return;

    const modalRoot = document.getElementById("modal-root");
    if (!modalRoot || modalRoot.querySelector(".twp-detail-note")) return;

    const anchor = modalRoot.querySelector(".submuscle-badge") || modalRoot.querySelector(".best-set-modal-box");
    if (!anchor) return;

    const badge = document.createElement("div");
    badge.className = "twp-note-pill twp-detail-note";
    badge.style.cursor = "default";
    badge.innerHTML = `<span>📌 Notița ta: <strong>${esc(note)}</strong></span>`;
    anchor.insertAdjacentElement("afterend", badge);
  }

  // --------------------------------------------------------------------------
  // 8. HOOK-URI AUTOMATE PE RANDARE
  // --------------------------------------------------------------------------
  function runWorkoutProUpgrades() {
    injectWorkoutProStyles();
    renderLiveWorkoutSummaryBar();
    enhanceActiveExerciseCards();
    showSavedNoteInExerciseDetailModal();
  }

  function installWorkoutProHooks() {
    ["renderApp", "renderModal"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__twpWrapped) {
        const orig = window[fnName];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          runWorkoutProUpgrades();
          return res;
        };
        wrapped.__twpWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("twp-plate-backdrop")) {
      window.twpClosePlateModal();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      installWorkoutProHooks();
      runWorkoutProUpgrades();
    });
  } else {
    installWorkoutProHooks();
    runWorkoutProUpgrades();
  }
})();