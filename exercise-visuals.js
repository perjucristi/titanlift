// ============================================================================
// TITANLIFT — BIOMECHANICAL ANIMATED EXERCISE VISUALS (46 EXERCIȚII + HIBRID)
// ============================================================================
(() => {
  // --------------------------------------------------------------------------
  // 1. SUPORT HIBRID (opțional): dacă pui un GIF/PNG real în ./exercises/,
  // trece-l aici și va avea prioritate automată (fără filtru invert)
  // --------------------------------------------------------------------------
  const CUSTOM_EXERCISE_MEDIA = {
    // Exemplu: "back-pullups": "pullups.gif"
  };

  // --------------------------------------------------------------------------
  // 2. MAPAREA CELOR 46 DE EXERCIȚII → SCENĂ BIOMECANICĂ + MUȘCHI ROȘII
  // --------------------------------------------------------------------------
  const EXERCISE_SCENE_MAP = {
    // PIEPT (9)
    "chest-incline-machine": {
      scene: "incline_press",
      mode: "machine",
      muscle: "chest_upper",
      label: "Piept Superior",
      anatomy: { primary: ["chest_upper"], secondary: ["chest_mid", "delt_front", "triceps"] }
    },
    "chest-machine-press": {
      scene: "chest_press_machine",
      mode: "machine",
      muscle: "chest_mid",
      label: "Piept Mediu",
      anatomy: { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["delt_front", "triceps"] }
    },
    "chest-high-cable-fly": {
      scene: "cable_fly",
      mode: "high",
      muscle: "chest_lower",
      label: "Piept Inferior",
      anatomy: { primary: ["chest_lower", "chest_mid"], secondary: ["delt_front"] }
    },
    "chest-barbell-bench": {
      scene: "bench_press",
      mode: "barbell",
      muscle: "chest",
      label: "Piept Mediu",
      anatomy: { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["triceps", "delt_front"] }
    },
    "chest-incline-db": {
      scene: "incline_press",
      mode: "db",
      muscle: "chest_upper",
      label: "Piept Superior",
      anatomy: { primary: ["chest_upper"], secondary: ["chest_mid", "delt_front", "triceps"] }
    },
    "chest-dips": {
      scene: "dips",
      mode: "chest",
      muscle: "chest_lower",
      label: "Piept Inferior",
      anatomy: { primary: ["chest_lower", "chest_mid"], secondary: ["triceps", "delt_front"] }
    },
    "chest-cable-fly": {
      scene: "cable_fly",
      mode: "mid",
      muscle: "chest_mid",
      label: "Piept Intern",
      anatomy: { primary: ["chest_mid", "chest_lower"], secondary: ["delt_front"] }
    },
    "chest-pushups": {
      scene: "pushups",
      mode: "floor",
      muscle: "chest",
      label: "Piept & Core",
      anatomy: { primary: ["chest_mid", "chest_lower"], secondary: ["triceps", "delt_front", "abs"] }
    },
    "chest-pec-deck": {
      scene: "cable_fly",
      mode: "pecdeck",
      muscle: "chest_mid",
      label: "Piept Mediu",
      anatomy: { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["delt_front"] }
    },

    // SPATE (10)
    "back-assisted-pullups": {
      scene: "pullup",
      mode: "assisted",
      muscle: "lats",
      label: "Marele Dorsal",
      anatomy: { primary: ["lats"], secondary: ["traps_mid", "biceps", "forearms_front", "forearms_back"] }
    },
    "back-deadlift": {
      scene: "deadlift",
      mode: "conventional",
      muscle: "lower_back",
      label: "Lanț Posterior",
      anatomy: { primary: ["lower_back", "glutes", "hamstrings"], secondary: ["traps_upper", "lats", "quads"] }
    },
    "back-straight-arm-pulldown": {
      scene: "straight_arm_pulldown",
      mode: "cable",
      muscle: "lats",
      label: "Dorsal Inferior",
      anatomy: { primary: ["lats"], secondary: ["triceps", "abs"] }
    },
    "back-chest-supported-row": {
      scene: "bent_over_row",
      mode: "supported",
      muscle: "mid_back",
      label: "Spate Mediu",
      anatomy: { primary: ["traps_mid", "lats"], secondary: ["delt_rear", "biceps"] }
    },
    "back-pullups": {
      scene: "pullup",
      mode: "free",
      muscle: "lats",
      label: "Marele Dorsal",
      anatomy: { primary: ["lats"], secondary: ["traps_mid", "delt_rear", "biceps", "forearms_front", "forearms_back"] }
    },
    "back-barbell-row": {
      scene: "bent_over_row",
      mode: "barbell",
      muscle: "lats",
      label: "Spate & Dorsal",
      anatomy: { primary: ["lats", "traps_mid"], secondary: ["traps_upper", "lower_back", "biceps"] }
    },
    "back-lat-pulldown": {
      scene: "lat_pulldown",
      mode: "cable",
      muscle: "lats",
      label: "Marele Dorsal",
      anatomy: { primary: ["lats"], secondary: ["traps_mid", "biceps", "forearms_front"] }
    },
    "back-db-row": {
      scene: "bent_over_row",
      mode: "db",
      muscle: "lats",
      label: "Dorsal Unilateral",
      anatomy: { primary: ["lats", "traps_mid"], secondary: ["delt_rear", "biceps"] }
    },
    "back-seated-cable-row": {
      scene: "seated_cable_row",
      mode: "cable",
      muscle: "mid_back",
      label: "Spate Mediu",
      anatomy: { primary: ["traps_mid", "lats"], secondary: ["delt_rear", "biceps"] }
    },
    "back-hyperextensions": {
      scene: "hyperextension",
      mode: "bench",
      muscle: "lower_back",
      label: "Lombari",
      anatomy: { primary: ["lower_back"], secondary: ["glutes", "hamstrings"] }
    },

    // PICIOARE (9)
    "legs-hack-squat": {
      scene: "hack_squat",
      mode: "machine",
      muscle: "quads",
      label: "Cvadriceps",
      anatomy: { primary: ["quads"], secondary: ["glutes", "calves"] }
    },
    "legs-seated-curls": {
      scene: "seated_leg_curl",
      mode: "machine",
      muscle: "hamstrings",
      label: "Biceps Femural",
      anatomy: { primary: ["hamstrings"], secondary: ["calves"] }
    },
    "legs-adductor-machine": {
      scene: "adductor_machine",
      mode: "machine",
      muscle: "adductors",
      label: "Aductori Coapsă",
      anatomy: { primary: ["adductors"], secondary: ["glutes"] }
    },
    "legs-barbell-squat": {
      scene: "squat",
      mode: "barbell",
      muscle: "quads",
      label: "Cvadriceps & Fesieri",
      anatomy: { primary: ["quads", "glutes"], secondary: ["hamstrings", "lower_back", "abs"] }
    },
    "legs-leg-press": {
      scene: "leg_press",
      mode: "machine",
      muscle: "quads",
      label: "Cvadriceps & Fesieri",
      anatomy: { primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors"] }
    },
    "legs-rdl": {
      scene: "deadlift",
      mode: "rdl",
      muscle: "hamstrings",
      label: "Femurali & Fesieri",
      anatomy: { primary: ["hamstrings", "glutes"], secondary: ["lower_back", "traps_upper"] }
    },
    "legs-extensions": {
      scene: "leg_extension",
      mode: "machine",
      muscle: "quads",
      label: "Cvadriceps",
      anatomy: { primary: ["quads"], secondary: [] }
    },
    "legs-lying-curls": {
      scene: "lying_leg_curl",
      mode: "machine",
      muscle: "hamstrings",
      label: "Biceps Femural",
      anatomy: { primary: ["hamstrings"], secondary: ["calves"] }
    },
    "legs-calf-raises": {
      scene: "calf_raise",
      mode: "machine",
      muscle: "calves",
      label: "Gambe",
      anatomy: { primary: ["calves", "calves_front"], secondary: [] }
    },

    // UMERI (8)
    "shoulders-cable-lateral-raise": {
      scene: "lateral_raise",
      mode: "cable",
      muscle: "delt_side",
      label: "Deltoid Lateral",
      anatomy: { primary: ["delt_side", "delt_side_back"], secondary: ["traps_upper"] }
    },
    "shoulders-machine-press": {
      scene: "overhead_press",
      mode: "machine",
      muscle: "delt_front",
      label: "Deltoizi",
      anatomy: { primary: ["delt_front", "delt_side"], secondary: ["triceps", "chest_upper"] }
    },
    "shoulders-ohp": {
      scene: "overhead_press",
      mode: "barbell",
      muscle: "delt_front",
      label: "Deltoid Anterior",
      anatomy: { primary: ["delt_front", "delt_side"], secondary: ["triceps", "chest_upper"] }
    },
    "shoulders-seated-db": {
      scene: "overhead_press",
      mode: "db",
      muscle: "delt_front",
      label: "Deltoid Anterior",
      anatomy: { primary: ["delt_front", "delt_side"], secondary: ["triceps"] }
    },
    "shoulders-lateral-raise": {
      scene: "lateral_raise",
      mode: "db",
      muscle: "delt_side",
      label: "Deltoid Lateral",
      anatomy: { primary: ["delt_side", "delt_side_back"], secondary: ["traps_upper"] }
    },
    "shoulders-front-raise": {
      scene: "front_raise",
      mode: "db",
      muscle: "delt_front",
      label: "Deltoid Anterior",
      anatomy: { primary: ["delt_front"], secondary: ["chest_upper"] }
    },
    "shoulders-rear-delt": {
      scene: "rear_delt_fly",
      mode: "machine",
      muscle: "delt_rear",
      label: "Deltoid Posterior",
      anatomy: { primary: ["delt_rear"], secondary: ["traps_mid", "delt_side_back"] }
    },
    "shoulders-face-pulls": {
      scene: "face_pull",
      mode: "cable",
      muscle: "delt_rear",
      label: "Deltoid Posterior",
      anatomy: { primary: ["delt_rear", "traps_mid"], secondary: ["traps_upper", "biceps"] }
    },

    // BRAȚE (10)
    "arms-overhead-cable-ext": {
      scene: "overhead_tricep_ext",
      mode: "cable",
      muscle: "triceps",
      label: "Triceps Cap Lung",
      anatomy: { primary: ["triceps"], secondary: ["forearms_back"] }
    },
    "arms-tricep-dips": {
      scene: "dips",
      mode: "triceps",
      muscle: "triceps",
      label: "Triceps",
      anatomy: { primary: ["triceps"], secondary: ["chest_lower", "delt_front"] }
    },
    "arms-machine-preacher-curl": {
      scene: "preacher_curl",
      mode: "machine",
      muscle: "biceps",
      label: "Biceps",
      anatomy: { primary: ["biceps"], secondary: ["forearms_front"] }
    },
    "arms-seated-machine-curl": {
      scene: "preacher_curl",
      mode: "machine",
      muscle: "biceps",
      label: "Biceps",
      anatomy: { primary: ["biceps"], secondary: ["forearms_front"] }
    },
    "arms-ez-curl": {
      scene: "bicep_curl",
      mode: "bar",
      muscle: "biceps",
      label: "Biceps Brahial",
      anatomy: { primary: ["biceps"], secondary: ["forearms_front"] }
    },
    "arms-hammer-curl": {
      scene: "bicep_curl",
      mode: "hammer",
      muscle: "biceps_forearm",
      label: "Biceps & Antebraț",
      anatomy: { primary: ["biceps", "forearms_front", "forearms_back"], secondary: [] }
    },
    "arms-tricep-pushdown": {
      scene: "tricep_pushdown",
      mode: "cable",
      muscle: "triceps",
      label: "Triceps",
      anatomy: { primary: ["triceps"], secondary: ["forearms_back"] }
    },
    "arms-close-grip": {
      scene: "bench_press",
      mode: "close_grip",
      muscle: "triceps",
      label: "Triceps & Piept",
      anatomy: { primary: ["triceps"], secondary: ["chest_mid", "delt_front"] }
    },
    "arms-preacher-curl": {
      scene: "preacher_curl",
      mode: "ez",
      muscle: "biceps",
      label: "Biceps",
      anatomy: { primary: ["biceps"], secondary: ["forearms_front"] }
    },
    "arms-skullcrushers": {
      scene: "skullcrusher",
      mode: "ez",
      muscle: "triceps",
      label: "Triceps",
      anatomy: { primary: ["triceps"], secondary: ["forearms_back"] }
    }
  };

  function normStr(s) {
    return String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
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

  function findExerciseByAlt(altText) {
    const target = normStr(altText);
    if (!target) return null;
    const cat = getCatalog();
    return cat.find((e) => normStr(e.name) === target) || cat.find((e) => normStr(e.id) === target) || null;
  }

  function getExerciseSpec(ex) {
    if (!ex) return EXERCISE_SCENE_MAP["chest-barbell-bench"];
    if (ex.id && EXERCISE_SCENE_MAP[ex.id]) return EXERCISE_SCENE_MAP[ex.id];

    const txt = normStr(`${ex.name || ""} ${ex.subGroup || ""} ${ex.primaryMuscle || ""} ${ex.equipment || ""}`);
    if (txt.includes("tractiun") && (txt.includes("helcometru") || txt.includes("pulldown"))) return EXERCISE_SCENE_MAP["back-lat-pulldown"];
    if (txt.includes("tractiun") || txt.includes("pull-up") || txt.includes("pullup")) return EXERCISE_SCENE_MAP["back-pullups"];
    if (txt.includes("ramat") && txt.includes("cablu")) return EXERCISE_SCENE_MAP["back-seated-cable-row"];
    if (txt.includes("ramat") || txt.includes("row")) return EXERCISE_SCENE_MAP["back-barbell-row"];
    if (txt.includes("inclinat") && (txt.includes("piept") || txt.includes("chest"))) return EXERCISE_SCENE_MAP["chest-incline-db"];
    if (txt.includes("fluturari") && txt.includes("piept")) return EXERCISE_SCENE_MAP["chest-cable-fly"];
    if (txt.includes("paralele") || txt.includes("dips")) return txt.includes("triceps") ? EXERCISE_SCENE_MAP["arms-tricep-dips"] : EXERCISE_SCENE_MAP["chest-dips"];
    if (txt.includes("flotari")) return EXERCISE_SCENE_MAP["chest-pushups"];
    if (txt.includes("piept") || txt.includes("bench")) return EXERCISE_SCENE_MAP["chest-barbell-bench"];
    if (txt.includes("hack")) return EXERCISE_SCENE_MAP["legs-hack-squat"];
    if (txt.includes("presa") || txt.includes("leg press")) return EXERCISE_SCENE_MAP["legs-leg-press"];
    if (txt.includes("extensii") && txt.includes("picioare")) return EXERCISE_SCENE_MAP["legs-extensions"];
    if (txt.includes("flexii") && (txt.includes("picioare") || txt.includes("femural"))) return EXERCISE_SCENE_MAP["legs-seated-curls"];
    if (txt.includes("rdl") || txt.includes("romanest")) return EXERCISE_SCENE_MAP["legs-rdl"];
    if (txt.includes("indreptari") || txt.includes("deadlift")) return EXERCISE_SCENE_MAP["back-deadlift"];
    if (txt.includes("gamb") || txt.includes("calf")) return EXERCISE_SCENE_MAP["legs-calf-raises"];
    if (txt.includes("aductor") || txt.includes("abductor")) return EXERCISE_SCENE_MAP["legs-adductor-machine"];
    if (txt.includes("picioare") || txt.includes("squat") || txt.includes("genuflex")) return EXERCISE_SCENE_MAP["legs-barbell-squat"];
    if (txt.includes("face pull")) return EXERCISE_SCENE_MAP["shoulders-face-pulls"];
    if (txt.includes("posterior") || txt.includes("rear")) return EXERCISE_SCENE_MAP["shoulders-rear-delt"];
    if (txt.includes("lateral")) return txt.includes("cablu") ? EXERCISE_SCENE_MAP["shoulders-cable-lateral-raise"] : EXERCISE_SCENE_MAP["shoulders-lateral-raise"];
    if (txt.includes("front")) return EXERCISE_SCENE_MAP["shoulders-front-raise"];
    if (txt.includes("umeri") || txt.includes("shoulder") || txt.includes("ohp")) return EXERCISE_SCENE_MAP["shoulders-seated-db"];
    if (txt.includes("preacher") || txt.includes("scott")) return EXERCISE_SCENE_MAP["arms-preacher-curl"];
    if (txt.includes("pushdown") || (txt.includes("triceps") && txt.includes("scripete"))) return EXERCISE_SCENE_MAP["arms-tricep-pushdown"];
    if (txt.includes("skull")) return EXERCISE_SCENE_MAP["arms-skullcrushers"];
    if (txt.includes("triceps")) return EXERCISE_SCENE_MAP["arms-overhead-cable-ext"];
    if (txt.includes("biceps") || txt.includes("curl") || txt.includes("brate")) return EXERCISE_SCENE_MAP["arms-ez-curl"];
    return EXERCISE_SCENE_MAP["chest-machine-press"];
  }

  function getCustomRealMediaUrl(ex) {
    if (!ex) return null;
    if (ex.id && CUSTOM_EXERCISE_MEDIA[ex.id]) {
      const f = CUSTOM_EXERCISE_MEDIA[ex.id];
      return f.startsWith("http") || f.startsWith("./") ? f : `./exercises/${f}`;
    }
    const u = String(ex.imageUrl || "").trim();
    if (u && !u.includes("commons.wikimedia.org") && !u.includes("placehold.co")) return u;
    return null;
  }

  // --------------------------------------------------------------------------
  // 3. RESURSE SVG PARTAJATE (CORP UMAN SCULPTAT + ROȘU ANATOMIC + OȚEL APARAT)
  // --------------------------------------------------------------------------
  function ensureSharedSvgDefs() {
    if (document.getElementById("tev-shared-defs")) return;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.id = "tev-shared-defs";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:fixed;width:0;height:0;opacity:0;pointer-events:none;";
    svg.innerHTML = `
      <defs>
        <!-- Corp uman sculptural argintiu-gri -->
        <linearGradient id="tev-skin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#B8C2D1" />
          <stop offset="52%" stop-color="#8793A6" />
          <stop offset="100%" stop-color="#586375" />
        </linearGradient>

        <!-- Umbră corporală mai adâncă (membre din spate) -->
        <linearGradient id="tev-skin-back" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8A95A8" />
          <stop offset="100%" stop-color="#4A5464" />
        </linearGradient>

        <!-- Mușchi țintit PRINCIPAL: roșu anatomic aprins (stil Hevy) -->
        <linearGradient id="tev-red-main" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stop-color="#FF5252" />
          <stop offset="48%" stop-color="#EA1D2C" />
          <stop offset="100%" stop-color="#9E0B16" />
        </linearGradient>

        <!-- Mușchi SECUNDAR (sinergist): roșu-coral discret -->
        <linearGradient id="tev-red-sec" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stop-color="#FF856D" stop-opacity="0.86" />
          <stop offset="100%" stop-color="#C83728" stop-opacity="0.78" />
        </linearGradient>

        <!-- Oțel & cadru aparat sală -->
        <linearGradient id="tev-steel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#475569" />
          <stop offset="50%" stop-color="#64748B" />
          <stop offset="100%" stop-color="#334155" />
        </linearGradient>

        <!-- Tapițerie bancă / aparat -->
        <linearGradient id="tev-pad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2A2F3A" />
          <stop offset="100%" stop-color="#161920" />
        </linearGradient>

        <!-- Pentru harta anatomică completă (Față + Spate) -->
        <linearGradient id="tev-body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#4A5262" />
          <stop offset="50%" stop-color="#323846" />
          <stop offset="100%" stop-color="#1E222B" />
        </linearGradient>
        <linearGradient id="tev-muscle-idle" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stop-color="#768092" />
          <stop offset="55%" stop-color="#535B6B" />
          <stop offset="100%" stop-color="#373D49" />
        </linearGradient>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  // --------------------------------------------------------------------------
  // 4. STILURI & ANIMAȚII BIOMECANICE 60 FPS (COMPATIBILE 100% IPHONE SAFARI)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById("tev-visual-styles")) return;
    const style = document.createElement("style");
    style.id = "tev-visual-styles";
    style.textContent = `
      /* Elimină fundalul alb strident și inversarea de culori */
      .bg-white:has(> .tev-stage),
      .swap-alt-thumb:has(> .tev-stage) {
        background: #121318 !important;
        border-color: rgba(255, 255, 255, 0.08) !important;
        padding: 0 !important;
        overflow: hidden !important;
      }

      img.tev-real-media {
        filter: none !important;
        mix-blend-mode: normal !important;
        background-color: #FFFFFF !important;
        width: 100% !important;
        height: 100% !important;
        object-fit: contain !important;
        display: block !important;
      }

      .tev-stage {
        position: relative;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(ellipse 72% 62% at 50% 48%, rgba(255, 45, 55, 0.085) 0%, #13141A 66%, #0D0E12 100%);
        overflow: hidden;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }

      .tev-card-stage {
        height: 200px;
        padding: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.07);
      }

      .tev-detail-stage {
        height: 252px;
        padding: 10px 10px 26px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }

      .tev-picker-stage {
        height: 100%;
        min-height: 112px;
        padding: 4px;
        border-radius: 11px 11px 0 0;
      }

      .tev-thumb-stage {
        width: 100%;
        height: 100%;
        padding: 1px;
        border-radius: inherit;
      }

      .tev-scene-svg {
        width: 100%;
        height: 100%;
        max-width: 100%;
        max-height: 100%;
        display: block;
      }

      /* Stiluri corp uman & aparate */
      .tev-eq-frame { fill: url(#tev-steel); stroke: #1E293B; stroke-width: 1; }
      .tev-eq-pad   { fill: url(#tev-pad); stroke: #3F4756; stroke-width: 1; }
      .tev-eq-plate { fill: #1F242D; stroke: #94A3B8; stroke-width: 1.4; }
      .tev-eq-bar   { stroke: #CBD5E1; stroke-width: 3.4; stroke-linecap: round; fill: none; }
      .tev-eq-cable { stroke: #94A3B8; stroke-width: 1.6; stroke-linecap: round; fill: none; opacity: 0.85; }
      .tev-eq-floor { stroke: rgba(255, 255, 255, 0.14); stroke-width: 1.5; stroke-linecap: round; }
      .tev-accent   { fill: #FF4D00; }

      .tev-body      { fill: url(#tev-skin); stroke: #1E2430; stroke-width: 1; stroke-linejoin: round; }
      .tev-body-back { fill: url(#tev-skin-back); stroke: #1E2430; stroke-width: 1; stroke-linejoin: round; }
      .tev-shorts    { fill: #14161D; stroke: #3B4252; stroke-width: 1; stroke-linejoin: round; }
      .tev-shoe      { fill: #252A36; stroke: #475569; stroke-width: 0.9; }
      .tev-hair      { fill: #262B36; }

      .tev-red {
        fill: url(#tev-red-main);
        stroke: #FF9A9E;
        stroke-width: 0.85;
        filter: drop-shadow(0 0 4px rgba(255, 36, 48, 0.72));
        animation: tevRedPulse 2.6s ease-in-out infinite;
      }
      .tev-red-sec {
        fill: url(#tev-red-sec);
        stroke: rgba(255, 160, 140, 0.55);
        stroke-width: 0.7;
      }

      /* Pauză curată pentru orice animație din scenă */
      .tev-paused * {
        animation-play-state: paused !important;
      }

      /* Buton circular Pauză / Play (jos-dreapta ca să nu acopere PR / X) */
      .tev-pause-btn {
        position: absolute;
        bottom: 8px;
        right: 8px;
        z-index: 6;
        width: 28px;
        height: 28px;
        border-radius: 999px;
        background: rgba(15, 16, 22, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #E4E4E7;
        font-size: 10px;
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: border-color 150ms ease, background-color 150ms ease, transform 120ms ease;
      }
      .tev-pause-btn:hover { border-color: #FF4D00; color: #FFF; }
      .tev-pause-btn:active { transform: scale(0.92); }

      /* Etichetă discretă jos-stânga cu zona roșie țintită */
      .tev-target-tag {
        position: absolute;
        bottom: 8px;
        left: 8px;
        z-index: 5;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 999px;
        background: rgba(10, 11, 16, 0.82);
        border: 1px solid rgba(255, 45, 55, 0.35);
        color: #F5F5F7;
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.02em;
        backdrop-filter: blur(6px);
        pointer-events: none;
      }
      .tev-target-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #FF2B3A;
        box-shadow: 0 0 6px #FF2B3A;
      }

      /* Comutator Execuție <-> Harta Mușchilor în fereastra Detalii */
      .tev-mode-switch {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 6;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 10px;
        border-radius: 10px;
        background: rgba(11, 11, 14, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #F5F5F7;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        backdrop-filter: blur(10px);
      }
      .tev-mode-switch:hover { border-color: #FF4D00; }

      /* Harta anatomică completă (în comutatorul din Detalii) */
      .tev-figures-dual { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 100%; }
      .tev-fig-col { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; flex: 1; }
      .tev-svg-map { height: 100%; width: auto; max-width: 100%; overflow: visible; }
      .tev-view-caption { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #71717A; margin-top: 2px; }
      .tev-silhouette { fill: url(#tev-body-grad); stroke: rgba(226, 232, 240, 0.34); stroke-width: 1.25; }
      .tev-muscle { fill: url(#tev-muscle-idle); stroke: rgba(15, 17, 22, 0.65); stroke-width: 0.85; }
      .tev-muscle.is-primary { fill: url(#tev-red-main); stroke: #FF9494; stroke-width: 1.05; filter: drop-shadow(0 0 5px rgba(255, 38, 38, 0.65)); }
      .tev-muscle.is-secondary { fill: url(#tev-red-sec); stroke: rgba(255, 148, 120, 0.7); stroke-width: 0.9; }

      /* ==================== KEYFRAMES BIOMECANICE ==================== */
      @keyframes tevRedPulse {
        0%, 100% { filter: drop-shadow(0 0 3px rgba(255, 36, 48, 0.45)); }
        50%      { filter: drop-shadow(0 0 8px rgba(255, 42, 52, 0.95)); }
      }

      /* 1. Pull-ups */
      @keyframes tevPullupBody  { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-25px); } }
      @keyframes tevPullupFA_L  { 0%, 100% { transform: rotate(10deg); }  50% { transform: rotate(42deg); } }
      @keyframes tevPullupFA_R  { 0%, 100% { transform: rotate(-10deg); } 50% { transform: rotate(-42deg); } }
      @keyframes tevPullupUA_L  { 0%, 100% { transform: rotate(-28deg); } 50% { transform: rotate(-92deg); } }
      @keyframes tevPullupUA_R  { 0%, 100% { transform: rotate(28deg); }  50% { transform: rotate(92deg); } }
      .a-pu-body { animation: tevPullupBody 2.6s ease-in-out infinite; }
      .a-pu-fa-l { animation: tevPullupFA_L 2.6s ease-in-out infinite; }
      .a-pu-fa-r { animation: tevPullupFA_R 2.6s ease-in-out infinite; }
      .a-pu-ua-l { animation: tevPullupUA_L 2.6s ease-in-out infinite; }
      .a-pu-ua-r { animation: tevPullupUA_R 2.6s ease-in-out infinite; }

      /* 2. Lat Pulldown */
      @keyframes tevLatBar   { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(34px); } }
      @keyframes tevLatStack { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-14px); } }
      @keyframes tevLatUA_L  { 0%, 100% { transform: rotate(-145deg); } 50% { transform: rotate(-55deg); } }
      @keyframes tevLatUA_R  { 0%, 100% { transform: rotate(145deg); }  50% { transform: rotate(55deg); } }
      @keyframes tevLatFA_L  { 0%, 100% { transform: rotate(18deg); }   50% { transform: rotate(-105deg); } }
      @keyframes tevLatFA_R  { 0%, 100% { transform: rotate(-18deg); }  50% { transform: rotate(105deg); } }
      .a-lat-bar   { animation: tevLatBar   2.6s ease-in-out infinite; }
      .a-lat-stack { animation: tevLatStack 2.6s ease-in-out infinite; }
      .a-lat-ua-l  { animation: tevLatUA_L  2.6s ease-in-out infinite; }
      .a-lat-ua-r  { animation: tevLatUA_R  2.6s ease-in-out infinite; }
      .a-lat-fa-l  { animation: tevLatFA_L  2.6s ease-in-out infinite; }
      .a-lat-fa-r  { animation: tevLatFA_R  2.6s ease-in-out infinite; }

      /* 3. Seated Cable Row */
      @keyframes tevRowUA { 0%, 100% { transform: rotate(-18deg); } 50% { transform: rotate(42deg); } }
      @keyframes tevRowFA { 0%, 100% { transform: rotate(12deg); }  50% { transform: rotate(-72deg); } }
      @keyframes tevRowStack { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-16px); } }
      .a-row-ua    { animation: tevRowUA 2.5s ease-in-out infinite; }
      .a-row-fa    { animation: tevRowFA 2.5s ease-in-out infinite; }
      .a-row-stack { animation: tevRowStack 2.5s ease-in-out infinite; }

      /* 4. Bent-Over / DB / Supported Row */
      @keyframes tevBorUA { 0%, 100% { transform: rotate(4deg); }   50% { transform: rotate(56deg); } }
      @keyframes tevBorFA { 0%, 100% { transform: rotate(-4deg); }  50% { transform: rotate(-88deg); } }
      .a-bor-ua { animation: tevBorUA 2.4s ease-in-out infinite; }
      .a-bor-fa { animation: tevBorFA 2.4s ease-in-out infinite; }

      /* 5. Bench Press */
      @keyframes tevBenchUA { 0%, 100% { transform: rotate(18deg); }  50% { transform: rotate(-52deg); } }
      @keyframes tevBenchFA { 0%, 100% { transform: rotate(-112deg); } 50% { transform: rotate(-28deg); } }
      @keyframes tevBenchBar { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-30px); } }
      .a-bp-ua  { animation: tevBenchUA  2.6s ease-in-out infinite; }
      .a-bp-fa  { animation: tevBenchFA  2.6s ease-in-out infinite; }
      .a-bp-bar { animation: tevBenchBar 2.6s ease-in-out infinite; }

      /* 6. Incline Press */
      @keyframes tevIncUA  { 0%, 100% { transform: rotate(22deg); }   50% { transform: rotate(-46deg); } }
      @keyframes tevIncFA  { 0%, 100% { transform: rotate(-108deg); } 50% { transform: rotate(-20deg); } }
      .a-inc-ua { animation: tevIncUA 2.6s ease-in-out infinite; }
      .a-inc-fa { animation: tevIncFA 2.6s ease-in-out infinite; }

      /* 7. Chest Press Machine */
      @keyframes tevCpmUA { 0%, 100% { transform: rotate(35deg); }   50% { transform: rotate(-18deg); } }
      @keyframes tevCpmFA { 0%, 100% { transform: rotate(-115deg); } 50% { transform: rotate(-12deg); } }
      .a-cpm-ua { animation: tevCpmUA 2.5s ease-in-out infinite; }
      .a-cpm-fa { animation: tevCpmFA 2.5s ease-in-out infinite; }

      /* 8. Cable Fly / Pec Deck */
      @keyframes tevFlyL { 0%, 100% { transform: rotate(62deg); }  50% { transform: rotate(-14deg); } }
      @keyframes tevFlyR { 0%, 100% { transform: rotate(-62deg); } 50% { transform: rotate(14deg); } }
      .a-fly-l { animation: tevFlyL 2.6s ease-in-out infinite; }
      .a-fly-r { animation: tevFlyR 2.6s ease-in-out infinite; }

      /* 9. Pushups */
      @keyframes tevPushBody { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(15deg); } }
      @keyframes tevPushUA   { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(36deg); } }
      .a-push-body { animation: tevPushBody 2.5s ease-in-out infinite; }
      .a-push-ua   { animation: tevPushUA   2.5s ease-in-out infinite; }

      /* 10. Dips */
      @keyframes tevDipBody { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(22px); } }
      @keyframes tevDipUA   { 0%, 100% { transform: rotate(8deg); }   50% { transform: rotate(52deg); } }
      @keyframes tevDipFA   { 0%, 100% { transform: rotate(-8deg); }  50% { transform: rotate(-78deg); } }
      .a-dip-body { animation: tevDipBody 2.5s ease-in-out infinite; }
      .a-dip-ua   { animation: tevDipUA   2.5s ease-in-out infinite; }
      .a-dip-fa   { animation: tevDipFA   2.5s ease-in-out infinite; }

      /* 11. Squat */
      @keyframes tevSqTorso { 0%, 100% { transform: translate(0px, 0px) rotate(4deg); } 50% { transform: translate(-14px, 30px) rotate(24deg); } }
      @keyframes tevSqThigh { 0%, 100% { transform: rotate(6deg); }  50% { transform: rotate(-68deg); } }
      @keyframes tevSqShin  { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(84deg); } }
      .a-sq-torso { animation: tevSqTorso 2.8s ease-in-out infinite; }
      .a-sq-thigh { animation: tevSqThigh 2.8s ease-in-out infinite; }
      .a-sq-shin  { animation: tevSqShin  2.8s ease-in-out infinite; }

      /* 12. Hack Squat & Leg Press (45°) */
      @keyframes tevHackSled { 0%, 100% { transform: translate(0px, 0px); } 50% { transform: translate(-22px, 22px); } }
      @keyframes tevLpSled   { 0%, 100% { transform: translate(0px, 0px); } 50% { transform: translate(-20px, 18px); } }
      @keyframes tevLpThigh  { 0%, 100% { transform: rotate(-36deg); } 50% { transform: rotate(-76deg); } }
      @keyframes tevLpShin   { 0%, 100% { transform: rotate(10deg); }  50% { transform: rotate(78deg); } }
      .a-hack-sled { animation: tevHackSled 2.7s ease-in-out infinite; }
      .a-lp-sled   { animation: tevLpSled   2.7s ease-in-out infinite; }
      .a-lp-thigh  { animation: tevLpThigh  2.7s ease-in-out infinite; }
      .a-lp-shin   { animation: tevLpShin   2.7s ease-in-out infinite; }

      /* 13. Leg Extension / Leg Curls / Adductor / Calf */
      @keyframes tevLegExt   { 0%, 100% { transform: rotate(8deg); }   50% { transform: rotate(-76deg); } }
      @keyframes tevLegCurlS { 0%, 100% { transform: rotate(-68deg); } 50% { transform: rotate(18deg); } }
      @keyframes tevLegCurlL { 0%, 100% { transform: rotate(6deg); }   50% { transform: rotate(-92deg); } }
      @keyframes tevAddL     { 0%, 100% { transform: rotate(22deg); }  50% { transform: rotate(-4deg); } }
      @keyframes tevAddR     { 0%, 100% { transform: rotate(-22deg); } 50% { transform: rotate(4deg); } }
      @keyframes tevCalfBody { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-13px); } }
      .a-leg-ext    { animation: tevLegExt   2.5s ease-in-out infinite; }
      .a-leg-curl-s { animation: tevLegCurlS 2.5s ease-in-out infinite; }
      .a-leg-curl-l { animation: tevLegCurlL 2.5s ease-in-out infinite; }
      .a-add-l      { animation: tevAddL     2.4s ease-in-out infinite; }
      .a-add-r      { animation: tevAddR     2.4s ease-in-out infinite; }
      .a-calf-body  { animation: tevCalfBody 2.2s ease-in-out infinite; }

      /* 14. Deadlift / RDL / Hyperextension / Straight-Arm Pulldown */
      @keyframes tevHingeTorso { 0%, 100% { transform: rotate(4deg); }  50% { transform: rotate(58deg); } }
      @keyframes tevHingeArm   { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(-56deg); } }
      @keyframes tevHyperTorso { 0%, 100% { transform: rotate(52deg); } 50% { transform: rotate(-6deg); } }
      @keyframes tevSapArm     { 0%, 100% { transform: rotate(-66deg); } 50% { transform: rotate(10deg); } }
      .a-hinge-torso { animation: tevHingeTorso 2.8s ease-in-out infinite; }
      .a-hinge-arm   { animation: tevHingeArm   2.8s ease-in-out infinite; }
      .a-hyper-torso { animation: tevHyperTorso 2.6s ease-in-out infinite; }
      .a-sap-arm     { animation: tevSapArm     2.5s ease-in-out infinite; }

      /* 15. Shoulders & Arms */
      @keyframes tevOhpBar   { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-30px); } }
      @keyframes tevOhpUA_L  { 0%, 100% { transform: rotate(82deg); }  50% { transform: rotate(148deg); } }
      @keyframes tevOhpUA_R  { 0%, 100% { transform: rotate(-82deg); } 50% { transform: rotate(-148deg); } }
      @keyframes tevOhpFA_L  { 0%, 100% { transform: rotate(88deg); }  50% { transform: rotate(18deg); } }
      @keyframes tevOhpFA_R  { 0%, 100% { transform: rotate(-88deg); } 50% { transform: rotate(-18deg); } }
      @keyframes tevLatR_L   { 0%, 100% { transform: rotate(10deg); }  50% { transform: rotate(86deg); } }
      @keyframes tevLatR_R   { 0%, 100% { transform: rotate(-10deg); } 50% { transform: rotate(-86deg); } }
      @keyframes tevFrontArm { 0%, 100% { transform: rotate(4deg); }   50% { transform: rotate(-84deg); } }
      @keyframes tevFaceUA   { 0%, 100% { transform: rotate(-68deg); } 50% { transform: rotate(-12deg); } }
      @keyframes tevFaceFA   { 0%, 100% { transform: rotate(8deg); }   50% { transform: rotate(-102deg); } }
      @keyframes tevCurlFA   { 0%, 100% { transform: rotate(-10deg); } 50% { transform: rotate(-122deg); } }
      @keyframes tevPreachFA { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(-116deg); } }
      @keyframes tevTriDown  { 0%, 100% { transform: rotate(-108deg); } 50% { transform: rotate(-8deg); } }
      @keyframes tevTriOver  { 0%, 100% { transform: rotate(118deg); }  50% { transform: rotate(12deg); } }
      @keyframes tevSkullFA  { 0%, 100% { transform: rotate(98deg); }   50% { transform: rotate(8deg); } }

      .a-ohp-bar   { animation: tevOhpBar   2.5s ease-in-out infinite; }
      .a-ohp-ua-l  { animation: tevOhpUA_L  2.5s ease-in-out infinite; }
      .a-ohp-ua-r  { animation: tevOhpUA_R  2.5s ease-in-out infinite; }
      .a-ohp-fa-l  { animation: tevOhpFA_L  2.5s ease-in-out infinite; }
      .a-ohp-fa-r  { animation: tevOhpFA_R  2.5s ease-in-out infinite; }
      .a-latr-l    { animation: tevLatR_L   2.4s ease-in-out infinite; }
      .a-latr-r    { animation: tevLatR_R   2.4s ease-in-out infinite; }
      .a-front-arm { animation: tevFrontArm 2.4s ease-in-out infinite; }
      .a-face-ua   { animation: tevFaceUA   2.4s ease-in-out infinite; }
      .a-face-fa   { animation: tevFaceFA   2.4s ease-in-out infinite; }
      .a-curl-fa   { animation: tevCurlFA   2.3s ease-in-out infinite; }
      .a-preach-fa { animation: tevPreachFA 2.3s ease-in-out infinite; }
      .a-tri-down  { animation: tevTriDown  2.3s ease-in-out infinite; }
      .a-tri-over  { animation: tevTriOver  2.4s ease-in-out infinite; }
      .a-skull-fa  { animation: tevSkullFA  2.4s ease-in-out infinite; }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 5. CELE 16 SCENE BIOMECANICE ANIMATE (OM LA APARAT / CABLU / GANTERE + ROȘU)
  // --------------------------------------------------------------------------
  function buildExerciseSceneSVG(spec) {
    const s = spec.scene;
    const m = spec.mode;
    const isTri = spec.muscle === "triceps";
    const isFore = spec.muscle === "biceps_forearm";

    let content = "";

    // 1. TRACȚIUNI LA BARĂ / ASISTATE (spate 3/4, stilul exact din referința ta)
    if (s === "pullup") {
      content = `
        <!-- Cadru tracțiuni -->
        <rect x="48" y="16" width="8" height="150" rx="2" class="tev-eq-frame" />
        <rect x="164" y="16" width="8" height="150" rx="2" class="tev-eq-frame" />
        <line x1="46" y1="26" x2="174" y2="26" class="tev-eq-bar" />
        ${m === "assisted" ? `<rect x="78" y="138" width="64" height="8" rx="3" class="tev-eq-pad a-pu-body" />` : ""}

        <!-- Braț stâng ancorat fix pe bară -->
        <g transform="translate(76, 26)">
          <g class="a-pu-fa-l">
            <rect x="-4" y="0" width="8" height="28" rx="4" class="tev-red-sec" />
            <g transform="translate(0, 26)">
              <g class="a-pu-ua-l">
                <rect x="-4.5" y="0" width="9" height="28" rx="4.5" class="tev-body" />
              </g>
            </g>
          </g>
        </g>

        <!-- Braț drept ancorat fix pe bară -->
        <g transform="translate(144, 26)">
          <g class="a-pu-fa-r">
            <rect x="-4" y="0" width="8" height="28" rx="4" class="tev-red-sec" />
            <g transform="translate(0, 26)">
              <g class="a-pu-ua-r">
                <rect x="-4.5" y="0" width="9" height="28" rx="4.5" class="tev-body" />
              </g>
            </g>
          </g>
        </g>

        <!-- Corp (vedere spate atletică — urcă fluid spre bară) -->
        <g class="a-pu-body">
          <!-- Cap + păr -->
          <ellipse cx="110" cy="60" rx="9" ry="10.5" class="tev-body" />
          <path d="M101 58 C101 50, 119 50, 119 58 C116 54, 104 54, 101 58 Z" class="tev-hair" />
          <!-- Gât & umeri -->
          <path d="M90 74 C96 68, 124 68, 130 74 L126 112 L94 112 Z" class="tev-body" />
          <!-- Deltoizi posteriori (roșu secundar) -->
          <ellipse cx="90" cy="78" rx="7" ry="6" class="tev-red-sec" />
          <ellipse cx="130" cy="78" rx="7" ry="6" class="tev-red-sec" />
          <!-- Trapez mijlociu / Romboizi -->
          <path d="M99 74 L121 74 L110 95 Z" class="tev-red-sec" />
          <!-- Marele Dorsal (LATS — ROȘU APRINS) -->
          <path d="M91 81 C87 92, 90 105, 97 111 C103 108, 107 101, 108 93 Z" class="tev-red" />
          <path d="M129 81 C133 92, 130 105, 123 111 C117 108, 113 101, 112 93 Z" class="tev-red" />
          <!-- Pantaloni scurți negri -->
          <path d="M94 110 L126 110 L128 128 L112 128 L110 121 L108 128 L92 128 Z" class="tev-shorts" />
          <!-- Picioare îndoite la genunchi -->
          <path d="M95 128 L106 128 L108 148 L98 148 Z" class="tev-body" />
          <path d="M114 128 L125 128 L122 148 L112 148 Z" class="tev-body" />
          <path d="M99 147 L107 147 L112 162 L104 164 Z" class="tev-body-back" />
          <path d="M113 147 L121 147 L116 162 L108 164 Z" class="tev-body-back" />
        </g>
        <line x1="30" y1="166" x2="190" y2="166" class="tev-eq-floor" />
      `;
    }

    // 2. HELCOMETRU (LAT PULLDOWN)
    else if (s === "lat_pulldown") {
      content = `
        <!-- Turn Helcometru + Scripete sus -->
        <rect x="105" y="14" width="10" height="150" rx="2" class="tev-eq-frame" />
        <rect x="64" y="14" width="92" height="7" rx="2" class="tev-eq-frame" />
        <circle cx="110" cy="24" r="6" class="tev-eq-plate" />
        <!-- Stivă greutăți spate -->
        <g class="a-lat-stack">
          <rect x="150" y="96" width="22" height="34" rx="2" class="tev-eq-plate" />
          <line x1="152" y1="104" x2="170" y2="104" stroke="#FF4D00" stroke-width="1.5" />
          <line x1="152" y1="112" x2="170" y2="112" stroke="#64748B" stroke-width="1" />
          <line x1="152" y1="120" x2="170" y2="120" stroke="#64748B" stroke-width="1" />
        </g>
        <line x1="161" y1="22" x2="161" y2="96" class="tev-eq-cable" />
        <!-- Bancă + suport genunchi -->
        <rect x="86" y="132" width="48" height="9" rx="4" class="tev-eq-pad" />
        <rect x="92" y="116" width="36" height="6" rx="3" class="tev-eq-pad" />

        <!-- Corp din spate așezat -->
        <ellipse cx="110" cy="64" rx="9" ry="10" class="tev-body" />
        <path d="M90 78 C98 73, 122 73, 130 78 L125 122 L95 122 Z" class="tev-body" />
        <!-- Marele Dorsal (ROȘU APRINS) -->
        <path d="M91 84 C87 96, 90 112, 98 119 C105 115, 108 106, 108 95 Z" class="tev-red" />
        <path d="M129 84 C133 96, 130 112, 122 119 C115 115, 112 106, 112 95 Z" class="tev-red" />
        <path d="M94 120 L126 120 L129 134 L91 134 Z" class="tev-shorts" />
        <rect x="93" y="134" width="11" height="28" rx="4" class="tev-body-back" />
        <rect x="116" y="134" width="11" height="28" rx="4" class="tev-body-back" />

        <!-- Brațe care trag bara de sus în jos -->
        <g transform="translate(90, 82)">
          <g class="a-lat-ua-l">
            <rect x="-4.5" y="0" width="9" height="26" rx="4.5" class="tev-body" />
            <g transform="translate(0, 24)">
              <g class="a-lat-fa-l">
                <rect x="-4" y="0" width="8" height="26" rx="4" class="tev-red-sec" />
              </g>
            </g>
          </g>
        </g>
        <g transform="translate(130, 82)">
          <g class="a-lat-ua-r">
            <rect x="-4.5" y="0" width="9" height="26" rx="4.5" class="tev-body" />
            <g transform="translate(0, 24)">
              <g class="a-lat-fa-r">
                <rect x="-4" y="0" width="8" height="26" rx="4" class="tev-red-sec" />
              </g>
            </g>
          </g>
        </g>

        <!-- Bara lată + cablu mobil -->
        <g class="a-lat-bar">
          <line x1="110" y1="-16" x2="110" y2="38" class="tev-eq-cable" />
          <path d="M62 42 L74 36 L146 36 L158 42" class="tev-eq-bar" />
        </g>
        <line x1="30" y1="164" x2="190" y2="164" class="tev-eq-floor" />
      `;
    }

    // 3. RAMAT DIN ȘEZUT LA CABLU
    else if (s === "seated_cable_row") {
      content = `
        <!-- Turn cablu + stivă în dreapta -->
        <rect x="172" y="20" width="12" height="144" rx="2" class="tev-eq-frame" />
        <circle cx="170" cy="108" r="6" class="tev-eq-plate" />
        <g class="a-row-stack">
          <rect x="176" y="76" width="18" height="34" rx="2" class="tev-eq-plate" />
          <line x1="178" y1="86" x2="192" y2="86" stroke="#FF4D00" stroke-width="1.6" />
        </g>
        <!-- Bancă orizontală & suport picioare -->
        <rect x="44" y="128" width="92" height="10" rx="4" class="tev-eq-pad" />
        <rect x="58" y="138" width="8" height="26" class="tev-eq-frame" />
        <rect x="122" y="138" width="8" height="26" class="tev-eq-frame" />
        <path d="M148 136 L160 112 L166 115 L154 139 Z" class="tev-eq-frame" />

        <!-- Atlet așezat (profil lateral) -->
        <ellipse cx="78" cy="60" rx="9" ry="10" class="tev-body" />
        <path d="M70 72 L86 72 L88 122 L66 122 Z" rx="6" class="tev-body" />
        <!-- Spate mediu & Dorsal ROȘU -->
        <path d="M67 77 C63 90, 64 106, 70 114 C77 112, 81 100, 79 84 Z" class="tev-red" />
        <path d="M68 116 L96 116 L102 128 L66 128 Z" class="tev-shorts" />
        <!-- Picioare întinse spre suport -->
        <path d="M92 120 L128 112 L130 123 L94 128 Z" class="tev-body" />
        <path d="M126 113 L156 120 L153 128 L124 122 Z" class="tev-body" />

        <!-- Braț care trage mânerul cablului spre abdomen -->
        <g transform="translate(80, 82)">
          <g class="a-row-ua">
            <rect x="-5" y="0" width="10" height="30" rx="5" class="tev-body" />
            <g transform="translate(0, 28)">
              <g class="a-row-fa">
                <rect x="-4" y="0" width="32" height="8" rx="4" class="tev-red-sec" />
                <!-- Mâner V + cablu spre scripete -->
                <rect x="28" y="-3" width="6" height="14" rx="2" class="tev-eq-frame" />
                <line x1="34" y1="4" x2="115" y2="4" class="tev-eq-cable" />
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="196" y2="164" class="tev-eq-floor" />
      `;
    }

    // 4. RAMAT DIN APLECAT (BARĂ / GANTERĂ / BANCĂ ÎNCLINATĂ)
    else if (s === "bent_over_row") {
      content = `
        ${m === "supported" ? `
          <!-- Bancă înclinată de sprijin -->
          <path d="M74 164 L112 96 L120 100 L82 164 Z" class="tev-eq-frame" />
          <path d="M84 126 L132 76 L139 83 L91 133 Z" class="tev-eq-pad" />
        ` : m === "db" ? `
          <!-- Bancă plată pentru ramat unilateral cu gantera -->
          <rect x="92" y="118" width="76" height="10" rx="4" class="tev-eq-pad" />
          <rect x="102" y="128" width="7" height="36" class="tev-eq-frame" />
          <rect x="152" y="128" width="7" height="36" class="tev-eq-frame" />
        ` : ""}

        <!-- Picioare fixe -->
        <path d="M78 108 L88 134 L79 137 L69 112 Z" class="tev-body" />
        <path d="M80 134 L86 162 L76 162 L72 135 Z" class="tev-body" />
        <ellipse cx="83" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Trunchi aplecat la 45° -->
        <path d="M68 106 L116 66 L127 78 L80 117 Z" class="tev-body" />
        <ellipse cx="131" cy="64" rx="9" ry="9.5" class="tev-body" />
        <!-- Dorsal & Spate Mediu (ROȘU APRINS) -->
        <path d="M84 94 C94 82, 108 73, 118 71 C116 83, 106 94, 92 103 Z" class="tev-red" />
        <path d="M66 105 L82 102 L87 118 L70 120 Z" class="tev-shorts" />

        <!-- Braț trăgând bara / gantera în sus spre șold -->
        <g transform="translate(115, 76)">
          <g class="a-bor-ua">
            <rect x="-5" y="0" width="10" height="30" rx="5" class="tev-body" />
            <g transform="translate(0, 28)">
              <g class="a-bor-fa">
                <rect x="-4" y="0" width="8" height="28" rx="4" class="tev-red-sec" />
                ${m === "db" ? `
                  <!-- Ganteră -->
                  <rect x="-12" y="22" width="24" height="10" rx="3" class="tev-eq-plate" />
                  <rect x="-4" y="25" width="8" height="4" class="tev-accent" />
                ` : `
                  <!-- Disc bară olimpică -->
                  <circle cx="0" cy="27" r="14" class="tev-eq-plate" />
                  <circle cx="0" cy="27" r="4" class="tev-accent" />
                `}
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 5. BENCH PRESS (ÎMPINS DIN CULCAT — PIEPT SAU PRIZĂ ÎNGUSTĂ TRICEPS)
    else if (s === "bench_press") {
      content = `
        <!-- Rack + Bancă plată -->
        <rect x="60" y="54" width="7" height="110" rx="2" class="tev-eq-frame" />
        <rect x="52" y="114" width="104" height="11" rx="4" class="tev-eq-pad" />
        <rect x="68" y="125" width="8" height="39" class="tev-eq-frame" />
        <rect x="136" y="125" width="8" height="39" class="tev-eq-frame" />

        <!-- Atlet culcat pe bancă -->
        <ellipse cx="64" cy="105" rx="9" ry="8.5" class="tev-body" />
        <path d="M74 100 L122 102 L122 114 L74 114 Z" class="tev-body" />
        <!-- Piept (ROȘU principal la Bench, secundar la priză îngustă) -->
        <path d="M78 98 C86 94, 98 95, 104 102 L100 110 L78 108 Z" class="${isTri ? "tev-red-sec" : "tev-red"}" />
        <rect x="118" y="102" width="24" height="13" rx="4" class="tev-shorts" />
        <!-- Picioare pe sol -->
        <path d="M138 106 L168 122 L163 132 L134 116 Z" class="tev-body" />
        <path d="M161 124 L165 162 L155 162 L152 126 Z" class="tev-body" />
        <ellipse cx="163" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț care împinge bara în sus -->
        <g transform="translate(86, 106)">
          <g class="a-bp-ua">
            <rect x="-5" y="-26" width="10" height="28" rx="5" class="${isTri ? "tev-red" : "tev-red-sec"}" />
            <g transform="translate(0, -24)">
              <g class="a-bp-fa">
                <rect x="-4" y="-26" width="8" height="28" rx="4" class="tev-body" />
              </g>
            </g>
          </g>
        </g>

        <!-- Bară + Disc olimpic urcând și coborând -->
        <g class="a-bp-bar">
          <circle cx="88" cy="78" r="15" class="tev-eq-plate" />
          <circle cx="88" cy="78" r="4.5" class="tev-accent" />
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 6. ÎMPINS ÎNCLINAT 30° (APARAT SAU GANTERE — PIEPT SUPERIOR ROȘU)
    else if (s === "incline_press") {
      content = `
        <!-- Bancă înclinată la 35° -->
        <path d="M62 72 L114 122 L106 130 L54 80 Z" class="tev-eq-pad" />
        <rect x="108" y="120" width="34" height="10" rx="4" class="tev-eq-pad" />
        <rect x="74" y="106" width="8" height="58" class="tev-eq-frame" />
        <rect x="128" y="130" width="8" height="34" class="tev-eq-frame" />
        ${m === "machine" ? `<rect x="46" y="42" width="10" height="122" rx="2" class="tev-eq-frame" />` : ""}

        <!-- Atlet înclinat -->
        <ellipse cx="73" cy="64" rx="9" ry="9.5" class="tev-body" />
        <path d="M74 74 L112 110 L102 120 L66 84 Z" class="tev-body" />
        <!-- PIEPT SUPERIOR ROȘU APRINS -->
        <path d="M78 76 C86 76, 95 82, 99 90 L91 98 L74 84 Z" class="tev-red" />
        <path d="M104 108 L130 109 L130 121 L102 121 Z" class="tev-shorts" />
        <path d="M126 112 L156 124 L152 134 L122 122 Z" class="tev-body" />
        <path d="M149 126 L154 162 L144 162 L140 128 Z" class="tev-body" />
        <ellipse cx="152" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț care împinge în sus -->
        <g transform="translate(86, 86)">
          <g class="a-inc-ua">
            <rect x="-5" y="-26" width="10" height="28" rx="5" class="tev-red-sec" />
            <g transform="translate(0, -24)">
              <g class="a-inc-fa">
                <rect x="-4" y="-26" width="8" height="28" rx="4" class="tev-body" />
                ${m === "db" ? `
                  <rect x="-11" y="-31" width="22" height="9" rx="3" class="tev-eq-plate" />
                  <rect x="-3" y="-28" width="6" height="3" class="tev-accent" />
                ` : `
                  <rect x="-8" y="-30" width="16" height="8" rx="3" class="tev-accent" />
                `}
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 7. APARAT CHEST PRESS DIN ȘEZUT
    else if (s === "chest_press_machine") {
      content = `
        <!-- Cadru aparat Chest Press -->
        <rect x="52" y="28" width="10" height="136" rx="2" class="tev-eq-frame" />
        <rect x="66" y="64" width="11" height="58" rx="4" class="tev-eq-pad" />
        <rect x="74" y="118" width="40" height="10" rx="4" class="tev-eq-pad" />
        <rect x="88" y="128" width="8" height="36" class="tev-eq-frame" />

        <!-- Atlet din șezut -->
        <ellipse cx="86" cy="54" rx="9" ry="10" class="tev-body" />
        <rect x="78" y="66" width="18" height="48" rx="7" class="tev-body" />
        <!-- Piept Mediu ROȘU -->
        <path d="M88 70 C97 72, 102 80, 99 90 L88 90 Z" class="tev-red" />
        <rect x="78" y="108" width="32" height="12" rx="4" class="tev-shorts" />
        <path d="M106 112 L134 122 L130 132 L102 122 Z" class="tev-body" />
        <rect x="124" y="124" width="10" height="38" rx="4" class="tev-body" />
        <ellipse cx="132" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț împingând mânerul înainte -->
        <g transform="translate(88, 78)">
          <g class="a-cpm-ua">
            <rect x="-5" y="0" width="10" height="28" rx="5" class="tev-red-sec" />
            <g transform="translate(0, 26)">
              <g class="a-cpm-fa">
                <rect x="-4" y="0" width="30" height="8" rx="4" class="tev-body" />
                <rect x="26" y="-8" width="7" height="22" rx="3" class="tev-accent" />
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 8. FLUTURĂRI LA CABLURI (HIGH-TO-LOW / CROSSOVER / PEC DECK)
    else if (s === "cable_fly") {
      const pulleyY = m === "high" ? 24 : 74;
      content = `
        <!-- Cadru dublu scripete sau Pec Deck -->
        <rect x="26" y="16" width="8" height="148" rx="2" class="tev-eq-frame" />
        <rect x="186" y="16" width="8" height="148" rx="2" class="tev-eq-frame" />
        <line x1="26" y1="20" x2="194" y2="20" class="tev-eq-frame" stroke-width="5" />
        ${m !== "pecdeck" ? `
          <circle cx="35" cy="${pulleyY}" r="5" class="tev-eq-plate" />
          <circle cx="185" cy="${pulleyY}" r="5" class="tev-eq-plate" />
        ` : `<rect x="92" y="54" width="36" height="58" rx="6" class="tev-eq-pad" />`}

        <!-- Corp față centrat -->
        <ellipse cx="110" cy="48" rx="9" ry="10.5" class="tev-body" />
        <path d="M90 64 C98 59, 122 59, 130 64 L125 112 L95 112 Z" class="tev-body" />
        <!-- Piept (Inferior sau Mediu ROȘU APRINS) -->
        <path d="M93 69 C100 67, 108 69, 109 74 L109 88 C100 89, 93 85, 92 78 Z" class="tev-red" />
        <path d="M127 69 C120 67, 112 69, 111 74 L111 88 C120 89, 127 85, 128 78 Z" class="tev-red" />
        <path d="M94 110 L126 110 L129 128 L112 128 L110 120 L108 128 L91 128 Z" class="tev-shorts" />
        <rect x="93" y="128" width="12" height="34" rx="5" class="tev-body" />
        <rect x="115" y="128" width="12" height="34" rx="5" class="tev-body" />

        <!-- Braț stâng cu cablu/mâner -->
        <g transform="translate(88, 69)">
          <g class="a-fly-l">
            <rect x="-4.5" y="0" width="9" height="44" rx="4.5" class="tev-body" />
            <circle cx="0" cy="44" r="4" class="tev-accent" />
            ${m !== "pecdeck" ? `<line x1="0" y1="44" x2="-48" y2="${pulleyY - 90}" class="tev-eq-cable" />` : ""}
          </g>
        </g>

        <!-- Braț drept cu cablu/mâner -->
        <g transform="translate(132, 69)">
          <g class="a-fly-r">
            <rect x="-4.5" y="0" width="9" height="44" rx="4.5" class="tev-body" />
            <circle cx="0" cy="44" r="4" class="tev-accent" />
            ${m !== "pecdeck" ? `<line x1="0" y1="44" x2="48" y2="${pulleyY - 90}" class="tev-eq-cable" />` : ""}
          </g>
        </g>
        <line x1="20" y1="164" x2="200" y2="164" class="tev-eq-floor" />
      `;
    }

    // 9. FLOTĂRI PE PODEA (PUSH-UPS)
    else if (s === "pushups") {
      content = `
        <g transform="translate(46, 158)">
          <g class="a-push-body">
            <!-- Picioare & Pantaloni scurți -->
            <rect x="0" y="-12" width="46" height="10" rx="5" class="tev-body" />
            <rect x="40" y="-15" width="24" height="14" rx="4" class="tev-shorts" />
            <!-- Trunchi plank -->
            <rect x="62" y="-17" width="48" height="16" rx="7" class="tev-body" />
            <!-- Piept ROȘU -->
            <ellipse cx="96" cy="-5" rx="12" ry="6" class="tev-red" />
            <!-- Cap -->
            <ellipse cx="122" cy="-12" rx="9" ry="8.5" class="tev-body" />
            <!-- Braț care împinge -->
            <g transform="translate(102, -8)">
              <g class="a-push-ua">
                <rect x="-4.5" y="0" width="9" height="32" rx="4.5" class="tev-red-sec" />
              </g>
            </g>
          </g>
        </g>
        <line x1="24" y1="164" x2="196" y2="164" class="tev-eq-floor" />
      `;
    }

    // 10. PARALELE (DIPS — PIEPT SAU TRICEPS)
    else if (s === "dips") {
      const lean = m === "chest" ? 14 : 2;
      content = `
        <!-- Bare paralele -->
        <rect x="64" y="88" width="8" height="76" class="tev-eq-frame" />
        <rect x="148" y="88" width="8" height="76" class="tev-eq-frame" />
        <line x1="58" y1="90" x2="162" y2="90" class="tev-eq-bar" />

        <!-- Corp care coboară și urcă -->
        <g class="a-dip-body">
          <g transform="translate(110, 74) rotate(${lean})">
            <ellipse cx="0" cy="-34" rx="9" ry="10" class="tev-body" />
            <rect x="-10" y="-22" width="20" height="44" rx="8" class="tev-body" />
            <path d="M2 -16 C12 -14, 15 -4, 10 4 L2 4 Z" class="${isTri ? "tev-red-sec" : "tev-red"}" />
            <rect x="-11" y="18" width="22" height="16" rx="4" class="tev-shorts" />
            <rect x="-9" y="34" width="11" height="28" rx="5" class="tev-body" />
            <path d="M-7 60 L-18 76 L-10 80 L1 64 Z" class="tev-body-back" />
            <!-- Braț articulat -->
            <g transform="translate(-2, -14)">
              <g class="a-dip-ua">
                <rect x="-5" y="0" width="10" height="24" rx="5" class="${isTri ? "tev-red" : "tev-red-sec"}" />
                <g transform="translate(0, 22)">
                  <g class="a-dip-fa">
                    <rect x="-4" y="0" width="8" height="24" rx="4" class="tev-body" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 11. GENUFLEXIUNI CU BARA (SQUAT)
    else if (s === "squat") {
      content = `
        <!-- Rack în fundal -->
        <rect x="64" y="20" width="7" height="144" rx="2" class="tev-eq-frame" opacity="0.55" />

        <!-- Corp animat în genuflexiune -->
        <g transform="translate(112, 158)">
          <!-- Picior / Gambă pivotată pe gleznă -->
          <g class="a-sq-shin">
            <rect x="-5.5" y="-36" width="11" height="36" rx="5" class="tev-body" />
          </g>
        </g>

        <g class="a-sq-torso">
          <!-- Coapsă + Cvadriceps ROȘU -->
          <g transform="translate(106, 98)">
            <g class="a-sq-thigh">
              <rect x="-7" y="0" width="14" height="36" rx="6" class="tev-body" />
              <path d="M1 3 C8 8, 9 22, 6 32 L0 30 Z" class="tev-red" />
            </g>
          </g>
          <!-- Fesieri & Shorts -->
          <rect x="95" y="88" width="22" height="18" rx="6" class="tev-shorts" />
          <ellipse cx="97" cy="96" rx="6" ry="7" class="tev-red-sec" />
          <!-- Trunchi + Cap -->
          <rect x="97" y="44" width="18" height="46" rx="8" class="tev-body" />
          <ellipse cx="108" cy="32" rx="9" ry="10" class="tev-body" />
          <!-- Braț ținând bara pe spate -->
          <path d="M104 52 L92 64 L100 46" stroke="#94A3B8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          <!-- Disc bară olimpică pe umeri -->
          <circle cx="98" cy="45" r="14" class="tev-eq-plate" />
          <circle cx="98" cy="45" r="4" class="tev-accent" />
        </g>

        <ellipse cx="115" cy="162" rx="11" ry="4" class="tev-shoe" />
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 12A. HACK SQUAT 45°
    else if (s === "hack_squat") {
      content = `
        <!-- Șine Hack Squat la 45° + Platformă picioare -->
        <line x1="56" y1="158" x2="148" y2="48" stroke="#475569" stroke-width="8" stroke-linecap="round" />
        <path d="M120 162 L152 132 L158 138 L128 164 Z" class="tev-eq-frame" />

        <!-- Sanie culisantă + Corp atlet -->
        <g class="a-hack-sled">
          <path d="M98 62 L134 98 L126 106 L90 70 Z" class="tev-eq-pad" />
          <circle cx="102" cy="84" r="13" class="tev-eq-plate" />
          <circle cx="102" cy="84" r="4" class="tev-accent" />
          <!-- Cap & Trunchi pe spătar -->
          <ellipse cx="118" cy="54" rx="8.5" ry="9" class="tev-body" />
          <path d="M112 64 L136 90 L124 102 L100 76 Z" class="tev-body" />
          <path d="M122 88 L142 104 L132 116 L114 98 Z" class="tev-shorts" />
          <!-- Cvadriceps ROȘU -->
          <path d="M134 102 L152 124 L140 132 L122 110 Z" class="tev-red" />
          <path d="M148 124 L142 146 L132 144 L138 122 Z" class="tev-body" />
        </g>
        <line x1="26" y1="164" x2="194" y2="164" class="tev-eq-floor" />
      `;
    }

    // 12B. LEG PRESS 45°
    else if (s === "leg_press") {
      content = `
        <!-- Cadru Presă 45° -->
        <line x1="108" y1="126" x2="176" y2="48" stroke="#475569" stroke-width="7" stroke-linecap="round" />
        <path d="M48 92 L82 136 L72 142 L40 98 Z" class="tev-eq-pad" />
        <rect x="74" y="132" width="38" height="10" rx="4" class="tev-eq-pad" />
        <rect x="64" y="142" width="8" height="22" class="tev-eq-frame" />

        <!-- Atlet culcat pe scaun -->
        <ellipse cx="56" cy="86" rx="8.5" ry="9" class="tev-body" />
        <path d="M58 96 L84 128 L72 136 L48 104 Z" class="tev-body" />
        <rect x="74" y="122" width="24" height="14" rx="5" class="tev-shorts" />

        <!-- Picior care împinge platforma -->
        <g transform="translate(94, 126)">
          <g class="a-lp-thigh">
            <rect x="0" y="-7" width="38" height="14" rx="6" class="tev-body" />
            <path d="M4 -7 C16 -10, 28 -8, 35 -3 L32 2 L6 1 Z" class="tev-red" />
            <g transform="translate(36, 0)">
              <g class="a-lp-shin">
                <rect x="0" y="-5.5" width="36" height="11" rx="5" class="tev-body" />
              </g>
            </g>
          </g>
        </g>

        <!-- Sania cu discuri care urcă/coboară pe șina de 45° -->
        <g class="a-lp-sled">
          <path d="M148 56 L172 82 L166 88 L142 62 Z" class="tev-eq-frame" />
          <circle cx="164" cy="66" r="14" class="tev-eq-plate" />
          <circle cx="164" cy="66" r="4" class="tev-accent" />
        </g>
        <line x1="26" y1="164" x2="194" y2="164" class="tev-eq-floor" />
      `;
    }

    // 13A. EXTENSII PICIOARE (LEG EXTENSION)
    else if (s === "leg_extension") {
      content = `
        <!-- Scaun aparat extensii -->
        <rect x="64" y="58" width="11" height="58" rx="4" class="tev-eq-pad" />
        <rect x="70" y="110" width="52" height="11" rx="4" class="tev-eq-pad" />
        <rect x="86" y="121" width="10" height="43" class="tev-eq-frame" />

        <!-- Atlet așezat -->
        <ellipse cx="82" cy="48" rx="9" ry="9.5" class="tev-body" />
        <rect x="75" y="60" width="18" height="48" rx="7" class="tev-body" />
        <rect x="76" y="100" width="28" height="13" rx="4" class="tev-shorts" />
        <!-- Coapsă + CVADRICEPS ROȘU -->
        <rect x="96" y="99" width="34" height="14" rx="6" class="tev-body" />
        <path d="M98 98 C108 94, 120 95, 128 100 L126 107 L98 106 Z" class="tev-red" />

        <!-- Gambă + braț mobil al aparatului -->
        <g transform="translate(124, 108)">
          <g class="a-leg-ext">
            <rect x="-5" y="0" width="11" height="40" rx="5" class="tev-body" />
            <circle cx="8" cy="34" r="6" class="tev-accent" />
            <line x1="0" y1="0" x2="8" y2="34" class="tev-eq-bar" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 13B. FLEXII FEMURALE DIN ȘEZUT
    else if (s === "seated_leg_curl") {
      content = `
        <rect x="64" y="58" width="11" height="58" rx="4" class="tev-eq-pad" />
        <rect x="70" y="110" width="52" height="11" rx="4" class="tev-eq-pad" />
        <rect x="86" y="121" width="10" height="43" class="tev-eq-frame" />
        <!-- Pernă fixare coapsă -->
        <circle cx="114" cy="94" r="6.5" class="tev-eq-pad" />

        <ellipse cx="82" cy="48" rx="9" ry="9.5" class="tev-body" />
        <rect x="75" y="60" width="18" height="48" rx="7" class="tev-body" />
        <rect x="76" y="100" width="28" height="13" rx="4" class="tev-shorts" />
        <!-- Coapsă + BICEPS FEMURAL (dedesubt ROȘU) -->
        <rect x="96" y="99" width="34" height="14" rx="6" class="tev-body" />
        <path d="M98 108 C108 114, 120 113, 128 109 L126 105 L98 105 Z" class="tev-red" />

        <!-- Gambă care trage perna sub scaun -->
        <g transform="translate(124, 108)">
          <g class="a-leg-curl-s">
            <rect x="-5" y="0" width="11" height="40" rx="5" class="tev-body" />
            <circle cx="-7" cy="34" r="6" class="tev-accent" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 13C. FLEXII FEMURALE DIN CULCAT
    else if (s === "lying_leg_curl") {
      content = `
        <rect x="46" y="114" width="114" height="12" rx="5" class="tev-eq-pad" />
        <rect x="64" y="126" width="8" height="38" class="tev-eq-frame" />
        <rect x="136" y="126" width="8" height="38" class="tev-eq-frame" />

        <!-- Atlet culcat pe burtă -->
        <ellipse cx="56" cy="102" rx="9" ry="8.5" class="tev-body" />
        <rect x="66" y="100" width="44" height="14" rx="6" class="tev-body" />
        <rect x="106" y="100" width="24" height="14" rx="4" class="tev-shorts" />
        <!-- Coapsă + FEMURALI ROȘU -->
        <rect x="124" y="101" width="32" height="13" rx="6" class="tev-body" />
        <path d="M126 100 C135 96, 147 97, 154 102 L152 108 L126 107 Z" class="tev-red" />

        <!-- Gambă care urcă perna spre fesieri -->
        <g transform="translate(152, 107)">
          <g class="a-leg-curl-l">
            <rect x="0" y="-5" width="34" height="10" rx="5" class="tev-body" />
            <circle cx="28" cy="-8" r="6" class="tev-accent" />
          </g>
        </g>
        <line x1="26" y1="164" x2="194" y2="164" class="tev-eq-floor" />
      `;
    }

    // 13D. APARAT ADUCTORI / ABDUCTORI (VEDERE FAȚĂ DIN ȘEZUT)
    else if (s === "adductor_machine") {
      content = `
        <rect x="86" y="48" width="48" height="58" rx="8" class="tev-eq-pad" />
        <rect x="82" y="102" width="56" height="12" rx="4" class="tev-eq-pad" />
        <rect x="105" y="114" width="10" height="50" class="tev-eq-frame" />

        <ellipse cx="110" cy="38" rx="9" ry="10" class="tev-body" />
        <path d="M92 54 L128 54 L124 98 L96 98 Z" class="tev-body" />
        <rect x="92" y="94" width="36" height="16" rx="5" class="tev-shorts" />

        <!-- Picior stâng cu pernă + ADUCTOR ROȘU -->
        <g transform="translate(99, 106)">
          <g class="a-add-l">
            <rect x="-7" y="0" width="14" height="44" rx="6" class="tev-body" />
            <path d="M1 4 C6 12, 7 24, 5 34 L0 32 Z" class="tev-red" />
            <rect x="-13" y="24" width="7" height="16" rx="3" class="tev-accent" />
          </g>
        </g>
        <!-- Picior drept cu pernă + ADUCTOR ROȘU -->
        <g transform="translate(121, 106)">
          <g class="a-add-r">
            <rect x="-7" y="0" width="14" height="44" rx="6" class="tev-body" />
            <path d="M-1 4 C-6 12, -7 24, -5 34 L0 32 Z" class="tev-red" />
            <rect x="6" y="24" width="7" height="16" rx="3" class="tev-accent" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 13E. GAMBE DIN STÂND (CALF RAISES)
    else if (s === "calf_raise") {
      content = `
        <!-- Treaptă + cadru aparat gambe -->
        <rect x="74" y="152" width="54" height="12" rx="3" class="tev-eq-frame" />
        <rect x="138" y="24" width="9" height="140" rx="2" class="tev-eq-frame" />

        <g class="a-calf-body">
          <!-- Pernă pe umeri -->
          <rect x="94" y="42" width="44" height="9" rx="4" class="tev-eq-pad" />
          <ellipse cx="106" cy="30" rx="9" ry="9.5" class="tev-body" />
          <rect x="96" y="44" width="18" height="46" rx="7" class="tev-body" />
          <rect x="95" y="86" width="20" height="18" rx="4" class="tev-shorts" />
          <rect x="97" y="102" width="16" height="26" rx="6" class="tev-body" />
          <!-- GAMBĂ ROȘU APRINS -->
          <rect x="99" y="126" width="12" height="24" rx="5" class="tev-body" />
          <path d="M99 126 C92 132, 92 142, 99 148 L104 146 L104 128 Z" class="tev-red" />
          <ellipse cx="108" cy="151" rx="10" ry="4" class="tev-shoe" />
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 14A. ÎNDREPTĂRI (DEADLIFT / RDL)
    else if (s === "deadlift") {
      const isRdl = m === "rdl";
      content = `
        <!-- Picioare fixe -->
        <path d="M92 104 L106 104 L104 134 L90 134 Z" class="tev-body" />
        <!-- Femurali ROȘU -->
        <path d="M91 106 C86 114, 86 126, 91 133 L97 132 L97 107 Z" class="tev-red" />
        <rect x="93" y="132" width="11" height="30" rx="4" class="tev-body" />
        <ellipse cx="101" cy="162" rx="10" ry="4" class="tev-shoe" />

        <!-- Trunchi care face hip-hinge cu bara -->
        <g transform="translate(98, 102)">
          <g class="a-hinge-torso">
            <rect x="-10" y="-12" width="22" height="18" rx="6" class="tev-shorts" />
            <ellipse cx="-8" cy="-4" rx="6.5" ry="7.5" class="${isRdl ? "tev-red" : "tev-red-sec"}" />
            <rect x="-9" y="-56" width="18" height="46" rx="7" class="tev-body" />
            <!-- Lombari ROȘU -->
            <path d="M-9 -34 C-13 -24, -12 -14, -7 -10 L-2 -14 L-3 -34 Z" class="${isRdl ? "tev-red-sec" : "tev-red"}" />
            <ellipse cx="2" cy="-68" rx="9" ry="9.5" class="tev-body" />
            <!-- Braț atârnând vertical spre bară -->
            <g transform="translate(2, -46)">
              <g class="a-hinge-arm">
                <rect x="-4" y="0" width="8" height="52" rx="4" class="tev-body" />
                <circle cx="0" cy="54" r="15" class="tev-eq-plate" />
                <circle cx="0" cy="54" r="4.5" class="tev-accent" />
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 14B. EXTENSII LOMBARE (HYPEREXTENSIONS 45°)
    else if (s === "hyperextension") {
      content = `
        <!-- Bancă lombari 45° -->
        <line x1="66" y1="162" x2="122" y2="98" stroke="#475569" stroke-width="8" stroke-linecap="round" />
        <rect x="98" y="96" width="24" height="12" rx="5" class="tev-eq-pad" />
        <rect x="60" y="148" width="18" height="8" rx="3" class="tev-eq-pad" />

        <!-- Picioare fixate pe bancă -->
        <path d="M68 148 L104 106 L114 114 L78 156 Z" class="tev-body" />
        <path d="M98 100 L118 92 L124 106 L104 114 Z" class="tev-shorts" />

        <!-- Trunchi care se ridică și coboară -->
        <g transform="translate(114, 98)">
          <g class="a-hyper-torso">
            <rect x="0" y="-9" width="44" height="17" rx="7" class="tev-body" />
            <!-- Lombari ROȘU APRINS -->
            <path d="M4 -9 C14 -13, 24 -12, 30 -7 L28 0 L4 -1 Z" class="tev-red" />
            <ellipse cx="55" cy="-2" rx="9" ry="8.5" class="tev-body" />
            <path d="M36 4 L22 14 L32 -4" stroke="#94A3B8" stroke-width="6" stroke-linecap="round" fill="none" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 14C. TRAGERI CU BRAȚELE DREPTE (STRAIGHT-ARM PULLDOWN)
    else if (s === "straight_arm_pulldown") {
      content = `
        <rect x="166" y="16" width="11" height="148" rx="2" class="tev-eq-frame" />
        <circle cx="164" cy="28" r="6" class="tev-eq-plate" />

        <!-- Atlet aplecat ușor spre scripete -->
        <ellipse cx="86" cy="48" rx="9" ry="9.5" class="tev-body" />
        <path d="M74 60 L92 64 L84 110 L66 106 Z" class="tev-body" />
        <!-- Marele Dorsal ROȘU -->
        <path d="M72 68 C67 80, 67 96, 73 104 C80 100, 82 88, 80 74 Z" class="tev-red" />
        <rect x="65" y="104" width="22" height="16" rx="5" class="tev-shorts" />
        <rect x="68" y="118" width="14" height="44" rx="5" class="tev-body" />
        <ellipse cx="78" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț drept care trage bara în arc de sus spre bazin -->
        <g transform="translate(84, 68)">
          <g class="a-sap-arm">
            <rect x="-4" y="0" width="8" height="50" rx="4" class="tev-red-sec" />
            <rect x="-5" y="47" width="12" height="5" rx="2" class="tev-accent" />
            <line x1="2" y1="49" x2="80" y2="-40" class="tev-eq-cable" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 15A. ÎMPINS DEASUPRA CAPULUI (OHP / SHOULDER PRESS / GANTERE)
    else if (s === "overhead_press") {
      content = `
        ${m !== "barbell" ? `
          <rect x="92" y="60" width="36" height="54" rx="6" class="tev-eq-pad" />
          <rect x="86" y="114" width="48" height="10" rx="4" class="tev-eq-pad" />
        ` : ""}

        <ellipse cx="110" cy="54" rx="9" ry="10" class="tev-body" />
        <path d="M90 70 C98 65, 122 65, 130 70 L125 114 L95 114 Z" class="tev-body" />
        <!-- Umeri (Deltoizi ROȘU APRINS) -->
        <ellipse cx="89" cy="74" rx="8" ry="7" class="tev-red" />
        <ellipse cx="131" cy="74" rx="8" ry="7" class="tev-red" />
        <rect x="93" y="112" width="34" height="16" rx="4" class="tev-shorts" />
        <rect x="95" y="128" width="12" height="34" rx="5" class="tev-body" />
        <rect x="113" y="128" width="12" height="34" rx="5" class="tev-body" />

        <!-- Brațe împingând în sus -->
        <g transform="translate(88, 74)">
          <g class="a-ohp-ua-l">
            <rect x="-4.5" y="0" width="9" height="24" rx="4.5" class="tev-red-sec" />
            <g transform="translate(0, 22)">
              <g class="a-ohp-fa-l">
                <rect x="-4" y="0" width="8" height="24" rx="4" class="tev-body" />
              </g>
            </g>
          </g>
        </g>
        <g transform="translate(132, 74)">
          <g class="a-ohp-ua-r">
            <rect x="-4.5" y="0" width="9" height="24" rx="4.5" class="tev-red-sec" />
            <g transform="translate(0, 22)">
              <g class="a-ohp-fa-r">
                <rect x="-4" y="0" width="8" height="24" rx="4" class="tev-body" />
              </g>
            </g>
          </g>
        </g>

        <!-- Bară sau Gantere care urcă/coboară -->
        <g class="a-ohp-bar">
          ${m === "db" ? `
            <rect x="54" y="48" width="22" height="8" rx="3" class="tev-eq-plate" />
            <rect x="144" y="48" width="22" height="8" rx="3" class="tev-eq-plate" />
            <rect x="62" y="50" width="6" height="4" class="tev-accent" />
            <rect x="152" y="50" width="6" height="4" class="tev-accent" />
          ` : `
            <line x1="48" y1="52" x2="172" y2="52" class="tev-eq-bar" />
            <rect x="50" y="42" width="7" height="20" rx="2" class="tev-eq-plate" />
            <rect x="163" y="42" width="7" height="20" rx="2" class="tev-eq-plate" />
            <rect x="58" y="47" width="3" height="10" class="tev-accent" />
            <rect x="159" y="47" width="3" height="10" class="tev-accent" />
          `}
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 15B. RIDICĂRI LATERALE (GANTERE SAU CABLU DE JOS)
    else if (s === "lateral_raise") {
      content = `
        ${m === "cable" ? `
          <rect x="30" y="20" width="10" height="144" rx="2" class="tev-eq-frame" />
          <circle cx="42" cy="146" r="5.5" class="tev-eq-plate" />
        ` : ""}

        <ellipse cx="110" cy="46" rx="9" ry="10" class="tev-body" />
        <path d="M90 62 C98 57, 122 57, 130 62 L125 108 L95 108 Z" class="tev-body" />
        <!-- Deltoizi laterali ROȘU APRINS -->
        <ellipse cx="88" cy="67" rx="8" ry="7.5" class="tev-red" />
        <ellipse cx="132" cy="67" rx="8" ry="7.5" class="tev-red" />
        <path d="M94 106 L126 106 L128 124 L112 124 L110 116 L108 124 L92 124 Z" class="tev-shorts" />
        <rect x="94" y="124" width="12" height="38" rx="5" class="tev-body" />
        <rect x="114" y="124" width="12" height="38" rx="5" class="tev-body" />

        <!-- Braț stâng -->
        <g transform="translate(87, 67)">
          <g class="${m === "cable" ? "" : "a-latr-l"}">
            <rect x="-4" y="0" width="8" height="44" rx="4" class="tev-body" />
            ${m !== "cable" ? `<rect x="-8" y="42" width="16" height="7" rx="2.5" class="tev-eq-plate" />` : ""}
          </g>
        </g>

        <!-- Braț drept (la cablu sau gantere) -->
        <g transform="translate(133, 67)">
          <g class="a-latr-r">
            <rect x="-4" y="0" width="8" height="44" rx="4" class="tev-body" />
            ${m === "cable" ? `
              <circle cx="0" cy="44" r="4" class="tev-accent" />
              <line x1="0" y1="44" x2="-90" y2="78" class="tev-eq-cable" />
            ` : `
              <rect x="-8" y="42" width="16" height="7" rx="2.5" class="tev-eq-plate" />
            `}
          </g>
        </g>
        <line x1="24" y1="164" x2="196" y2="164" class="tev-eq-floor" />
      `;
    }

    // 15C. RIDICĂRI FRONTALE
    else if (s === "front_raise") {
      content = `
        <ellipse cx="94" cy="42" rx="9" ry="9.5" class="tev-body" />
        <rect x="85" y="54" width="18" height="48" rx="7" class="tev-body" />
        <!-- Deltoid anterior ROȘU -->
        <ellipse cx="99" cy="61" rx="8" ry="7.5" class="tev-red" />
        <rect x="84" y="98" width="20" height="18" rx="5" class="tev-shorts" />
        <rect x="87" y="114" width="14" height="48" rx="5" class="tev-body" />
        <ellipse cx="97" cy="162" rx="9" ry="4" class="tev-shoe" />

        <g transform="translate(96, 62)">
          <g class="a-front-arm">
            <rect x="-4" y="0" width="8.5" height="48" rx="4" class="tev-body" />
            <circle cx="0" cy="50" r="8" class="tev-eq-plate" />
            <circle cx="0" cy="50" r="2.5" class="tev-accent" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 15D. FACE PULLS & REAR DELT FLY
    else if (s === "face_pull" || s === "rear_delt_fly") {
      content = `
        <rect x="166" y="18" width="11" height="146" rx="2" class="tev-eq-frame" />
        <circle cx="164" cy="62" r="5.5" class="tev-eq-plate" />

        <ellipse cx="82" cy="46" rx="9" ry="9.5" class="tev-body" />
        <rect x="73" y="58" width="18" height="48" rx="7" class="tev-body" />
        <!-- Deltoid posterior ROȘU -->
        <ellipse cx="76" cy="65" rx="8" ry="7" class="tev-red" />
        <rect x="72" y="102" width="20" height="18" rx="5" class="tev-shorts" />
        <rect x="75" y="118" width="14" height="44" rx="5" class="tev-body" />
        <ellipse cx="85" cy="162" rx="9" ry="4" class="tev-shoe" />

        <g transform="translate(84, 65)">
          <g class="a-face-ua">
            <rect x="-4.5" y="0" width="9" height="28" rx="4.5" class="tev-body" />
            <g transform="translate(0, 26)">
              <g class="a-face-fa">
                <rect x="-4" y="0" width="28" height="8" rx="4" class="tev-red-sec" />
                <circle cx="26" cy="4" r="4" class="tev-accent" />
                <line x1="28" y1="4" x2="82" y2="-4" class="tev-eq-cable" />
              </g>
            </g>
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 16A. FLEXII BICEPS (BARĂ Z / CIOCAN)
    else if (s === "bicep_curl") {
      content = `
        <ellipse cx="96" cy="42" rx="9" ry="9.5" class="tev-body" />
        <rect x="87" y="54" width="18" height="48" rx="7" class="tev-body" />
        <rect x="86" y="98" width="20" height="18" rx="5" class="tev-shorts" />
        <rect x="89" y="114" width="14" height="48" rx="5" class="tev-body" />
        <ellipse cx="99" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț superior lipit de trunchi cu BICEPS ROȘU -->
        <rect x="92" y="60" width="11" height="28" rx="5" class="tev-body" />
        <path d="M98 64 C105 68, 106 79, 101 86 L96 84 L96 65 Z" class="tev-red" />

        <!-- Antebraț care flexează bara/gantera -->
        <g transform="translate(98, 86)">
          <g class="a-curl-fa">
            <rect x="-4" y="0" width="8.5" height="28" rx="4" class="${isFore ? "tev-red" : "tev-red-sec"}" />
            ${m === "hammer" ? `
              <rect x="-7" y="23" width="14" height="10" rx="3" class="tev-eq-plate" />
              <rect x="-2" y="26" width="4" height="4" class="tev-accent" />
            ` : `
              <circle cx="0" cy="28" r="10" class="tev-eq-plate" />
              <circle cx="0" cy="28" r="3" class="tev-accent" />
            `}
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 16B. PREACHER CURL / BANCA SCOTT
    else if (s === "preacher_curl") {
      content = `
        <!-- Bancă Scott / Aparat Preacher -->
        <rect x="64" y="116" width="34" height="10" rx="4" class="tev-eq-pad" />
        <rect x="76" y="126" width="8" height="38" class="tev-eq-frame" />
        <path d="M104 72 L134 108 L125 115 L95 79 Z" class="tev-eq-pad" />
        <rect x="116" y="106" width="8" height="58" class="tev-eq-frame" />

        <!-- Atlet așezat -->
        <ellipse cx="86" cy="54" rx="9" ry="9.5" class="tev-body" />
        <path d="M74 66 L94 66 L96 112 L74 112 Z" class="tev-body" />
        <rect x="74" y="104" width="26" height="14" rx="4" class="tev-shorts" />
        <rect x="90" y="114" width="12" height="48" rx="5" class="tev-body" />
        <ellipse cx="98" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț sprijinit pe perna înclinată + BICEPS ROȘU -->
        <path d="M92 68 L118 90 L111 98 L85 76 Z" class="tev-body" />
        <path d="M97 70 C106 72, 114 78, 116 86 L108 90 L94 78 Z" class="tev-red" />

        <g transform="translate(115, 92)">
          <g class="a-preach-fa">
            <rect x="-4" y="0" width="8" height="28" rx="4" class="tev-red-sec" />
            <circle cx="0" cy="28" r="9" class="tev-eq-plate" />
            <circle cx="0" cy="28" r="3" class="tev-accent" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 16C. TRICEPS PUSHDOWN (SCRIPETE SUS)
    else if (s === "tricep_pushdown") {
      content = `
        <rect x="158" y="16" width="11" height="148" rx="2" class="tev-eq-frame" />
        <circle cx="156" cy="28" r="5.5" class="tev-eq-plate" />

        <ellipse cx="90" cy="44" rx="9" ry="9.5" class="tev-body" />
        <rect x="81" y="56" width="18" height="48" rx="7" class="tev-body" />
        <rect x="80" y="100" width="20" height="18" rx="5" class="tev-shorts" />
        <rect x="83" y="116" width="14" height="46" rx="5" class="tev-body" />
        <ellipse cx="93" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț superior fix + TRICEPS ROȘU APRINS -->
        <rect x="87" y="62" width="11" height="28" rx="5" class="tev-body" />
        <path d="M87 65 C81 70, 81 81, 86 87 L92 86 L92 66 Z" class="tev-red" />

        <!-- Antebraț împingând sfoara/bara în jos -->
        <g transform="translate(93, 88)">
          <g class="a-tri-down">
            <rect x="-4" y="0" width="8" height="28" rx="4" class="tev-body" />
            <circle cx="0" cy="28" r="4" class="tev-accent" />
            <line x1="0" y1="28" x2="62" y2="-60" class="tev-eq-cable" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 16D. EXTENSII TRICEPS DEASUPRA CAPULUI LA CABLU
    else if (s === "overhead_tricep_ext") {
      content = `
        <rect x="44" y="18" width="11" height="146" rx="2" class="tev-eq-frame" />
        <circle cx="57" cy="64" r="5.5" class="tev-eq-plate" />

        <ellipse cx="118" cy="50" rx="9" ry="9.5" class="tev-body" />
        <path d="M104 62 L122 66 L112 110 L94 106 Z" class="tev-body" />
        <rect x="93" y="104" width="22" height="16" rx="5" class="tev-shorts" />
        <rect x="96" y="118" width="14" height="44" rx="5" class="tev-body" />
        <ellipse cx="106" cy="162" rx="9" ry="4" class="tev-shoe" />

        <!-- Braț ridicat pe lângă cap + TRICEPS CAP LUNG ROȘU -->
        <path d="M106 66 L124 38 L133 44 L115 72 Z" class="tev-body" />
        <path d="M106 64 C104 54, 110 44, 119 40 L124 46 L112 66 Z" class="tev-red" />

        <g transform="translate(126, 42)">
          <g class="a-tri-over">
            <rect x="-4" y="-28" width="8" height="28" rx="4" class="tev-body" />
            <circle cx="0" cy="-28" r="4" class="tev-accent" />
            <line x1="0" y1="-28" x2="-68" y2="22" class="tev-eq-cable" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    // 16E. SKULLCRUSHERS (EXTENSII DIN CULCAT CU BARA Z)
    else {
      content = `
        <rect x="52" y="114" width="104" height="11" rx="4" class="tev-eq-pad" />
        <rect x="68" y="125" width="8" height="39" class="tev-eq-frame" />
        <rect x="136" y="125" width="8" height="39" class="tev-eq-frame" />

        <ellipse cx="64" cy="105" rx="9" ry="8.5" class="tev-body" />
        <path d="M74 100 L122 102 L122 114 L74 114 Z" class="tev-body" />
        <rect x="118" y="102" width="24" height="13" rx="4" class="tev-shorts" />
        <path d="M138 106 L168 122 L163 132 L134 116 Z" class="tev-body" />
        <path d="M161 124 L165 162 L155 162 L152 126 Z" class="tev-body" />

        <!-- Braț vertical + TRICEPS ROȘU -->
        <rect x="82" y="74" width="11" height="30" rx="5" class="tev-body" />
        <path d="M82 77 C76 82, 76 93, 81 100 L87 98 L87 78 Z" class="tev-red" />

        <!-- Antebraț coborând bara spre frunte și extinzând sus -->
        <g transform="translate(88, 76)">
          <g class="a-skull-fa">
            <rect x="-4" y="-28" width="8" height="28" rx="4" class="tev-body" />
            <circle cx="0" cy="-29" r="9" class="tev-eq-plate" />
            <circle cx="0" cy="-29" r="3" class="tev-accent" />
          </g>
        </g>
        <line x1="28" y1="164" x2="192" y2="164" class="tev-eq-floor" />
      `;
    }

    return `<svg class="tev-scene-svg" viewBox="0 0 220 176" role="img" aria-label="${spec.label || "Execuție exercițiu"}">${content}</svg>`;
  }

  // --------------------------------------------------------------------------
  // 6. HARTA ANATOMICĂ COMPLETĂ (FAȚĂ + SPATE) PENTRU COMUTATORUL DIN DETALII
  // --------------------------------------------------------------------------
  const SIL = `M 100 13 C 110 13,116 21,116 32 C 116 42,111 49,107 53 L 108 63 C 118 67,132 71,145 76 C 156 81,161 93,160 109 C 163 126,166 144,166 158 C 172 175,177 195,180 214 C 184 224,185 235,180 242 C 175 246,170 242,168 234 L 166 220 C 160 202,153 182,148 164 C 145 150,143 135,139 120 C 138 136,132 156,128 176 C 127 186,133 196,135 212 C 139 236,137 268,131 298 C 130 305,131 312,133 322 C 136 338,133 360,126 382 C 126 390,132 398,133 404 C 133 409,123 411,114 409 C 109 408,108 402,110 392 L 112 380 C 108 358,107 334,110 310 C 108 296,105 266,102 224 C 101 218,99 218,98 224 C 95 266,92 296,90 310 C 93 334,92 358,88 380 L 90 392 C 92 402,91 408,86 409 C 77 411,67 409,67 404 C 68 398,74 390,74 382 C 67 360,64 338,67 322 C 69 312,70 305,69 298 C 63 268,61 236,65 212 C 67 196,73 186,72 176 C 68 156,62 136,61 120 C 57 135,55 150,52 164 C 47 182,40 202,34 220 L 32 234 C 30 242,25 246,20 242 C 15 235,16 224,20 214 C 23 195,28 175,34 158 C 34 144,37 126,40 109 C 39 93,44 81,55 76 C 68 71,82 67,92 63 L 93 53 C 89 49,84 42,84 32 C 84 21,90 13,100 13 Z`;

  function buildFullAnatomyDualHTML(anatomy) {
    const pSet = new Set(anatomy?.primary || []);
    const sSet = new Set(anatomy?.secondary || []);
    const mc = (id) => pSet.has(id) ? "tev-muscle is-primary" : sSet.has(id) ? "tev-muscle is-secondary" : "tev-muscle";

    return `
      <div class="tev-figures-dual">
        <div class="tev-fig-col">
          <svg class="tev-svg-map" viewBox="0 0 200 420">
            <path class="tev-silhouette" d="${SIL}" />
            <path class="${mc("delt_side")}" d="M55 77 C46 82,41 93,41 107 C41 114,44 119,49 120 C50 111,51 96,56 83 Z" />
            <path class="${mc("delt_side")}" d="M145 77 C154 82,159 93,159 107 C159 114,156 119,151 120 C150 111,149 96,144 83 Z" />
            <path class="${mc("delt_front")}" d="M65 78 C58 79,54 84,51 96 C49 107,49 116,53 120 C60 115,64 103,66 89 Z" />
            <path class="${mc("delt_front")}" d="M135 78 C142 79,146 84,149 96 C151 107,151 116,147 120 C140 115,136 103,134 89 Z" />
            <path class="${mc("chest_upper")}" d="M98 83 C87 82,74 84,66 91 C66 95,68 98,72 99 C82 97,92 95,98 94 Z" />
            <path class="${mc("chest_upper")}" d="M102 83 C113 82,126 84,134 91 C134 95,132 98,128 99 C118 97,108 95,102 94 Z" />
            <path class="${mc("chest_mid")}" d="M98 95 C88 96,76 98,66 100 C65 106,66 112,69 115 C79 115,90 114,98 111 Z" />
            <path class="${mc("chest_mid")}" d="M102 95 C112 96,124 98,134 100 C135 106,134 112,131 115 C121 115,110 114,102 111 Z" />
            <path class="${mc("chest_lower")}" d="M98 112 C89 115,78 116,69 116 C72 122,81 125,91 124 C95 123,98 120,98 117 Z" />
            <path class="${mc("chest_lower")}" d="M102 112 C111 115,122 116,131 116 C128 122,119 125,109 124 C105 123,102 120,102 117 Z" />
            <path class="${mc("biceps")}" d="M52 121 C45 123,40 134,40 148 C40 157,44 162,50 161 C55 155,58 142,58 128 Z" />
            <path class="${mc("biceps")}" d="M148 121 C155 123,160 134,160 148 C160 157,156 162,150 161 C145 155,142 142,142 128 Z" />
            <path class="${mc("forearms_front")}" d="M47 164 C39 166,33 178,27 199 C25 208,26 214,31 216 C36 211,42 197,48 178 Z" />
            <path class="${mc("forearms_front")}" d="M153 164 C161 166,167 178,173 199 C175 208,174 214,169 216 C164 211,158 197,152 178 Z" />
            <rect x="88" y="129" width="24" height="54" rx="7" class="${mc("abs")}" />
            <path class="${mc("adductors")}" d="M96 210 C92 215,89 232,91 255 C94 252,97 236,98 216 Z" />
            <path class="${mc("adductors")}" d="M104 210 C108 215,111 232,109 255 C106 252,103 236,102 216 Z" />
            <path class="${mc("quads")}" d="M70 210 C64 232,64 260,70 288 C74 295,84 296,89 289 C94 272,96 244,94 218 Z" />
            <path class="${mc("quads")}" d="M130 210 C136 232,136 260,130 288 C126 295,116 296,111 289 C106 272,104 244,106 218 Z" />
            <path class="${mc("calves_front")}" d="M71 316 C67 332,69 356,76 376 C81 378,86 374,87 362 C89 344,88 326,84 316 Z" />
            <path class="${mc("calves_front")}" d="M129 316 C133 332,131 356,124 376 C119 378,114 374,113 362 C111 344,112 326,116 316 Z" />
          </svg>
          <span class="tev-view-caption">Față</span>
        </div>
        <div class="tev-fig-col">
          <svg class="tev-svg-map" viewBox="0 0 200 420">
            <path class="tev-silhouette" d="${SIL}" />
            <path class="${mc("traps_upper")}" d="M93 62 C84 68,74 73,66 78 C74 84,86 88,100 90 C114 88,126 84,134 78 C126 73,116 68,107 62 Z" />
            <path class="${mc("traps_mid")}" d="M74 86 C82 90,92 92,100 92 C108 92,118 90,126 86 C122 104,112 122,100 138 C88 122,78 104,74 86 Z" />
            <path class="${mc("delt_rear")}" d="M68 80 C60 82,54 89,51 101 C49 110,51 117,56 119 C63 113,68 101,70 88 Z" />
            <path class="${mc("delt_rear")}" d="M132 80 C140 82,146 89,149 101 C151 110,149 117,144 119 C137 113,132 101,130 88 Z" />
            <path class="${mc("lats")}" d="M68 97 C62 114,64 139,73 162 C81 165,91 157,98 142 C89 127,79 111,68 97 Z" />
            <path class="${mc("lats")}" d="M132 97 C138 114,136 139,127 162 C119 165,109 157,102 142 C111 127,121 111,132 97 Z" />
            <path class="${mc("lower_back")}" d="M98 148 C91 158,83 167,78 175 C79 187,86 194,98 195 Z" />
            <path class="${mc("lower_back")}" d="M102 148 C109 158,117 167,122 175 C121 187,114 194,102 195 Z" />
            <path class="${mc("triceps")}" d="M53 121 C45 123,40 135,40 150 C40 158,45 162,51 161 C57 154,59 140,58 126 Z" />
            <path class="${mc("triceps")}" d="M147 121 C155 123,160 135,160 150 C160 158,155 162,149 161 C143 154,141 140,142 126 Z" />
            <path class="${mc("forearms_back")}" d="M47 164 C39 166,33 178,27 199 C25 208,26 214,31 216 C36 211,42 197,48 178 Z" />
            <path class="${mc("forearms_back")}" d="M153 164 C161 166,167 178,173 199 C175 208,174 214,169 216 C164 211,158 197,152 178 Z" />
            <path class="${mc("glutes")}" d="M73 197 C66 208,65 225,71 237 C81 243,93 240,98 231 L98 201 Z" />
            <path class="${mc("glutes")}" d="M127 197 C134 208,135 225,129 237 C119 243,107 240,102 231 L102 201 Z" />
            <path class="${mc("hamstrings")}" d="M70 241 C66 258,67 278,72 296 C78 300,86 299,90 293 C94 276,95 256,94 240 Z" />
            <path class="${mc("hamstrings")}" d="M130 241 C134 258,133 278,128 296 C122 300,114 299,110 293 C106 276,105 256,106 240 Z" />
            <path class="${mc("calves")}" d="M71 315 C66 328,67 347,74 363 C77 368,82 368,85 362 C90 347,91 330,86 316 Z" />
            <path class="${mc("calves")}" d="M129 315 C134 328,133 347,126 363 C123 368,118 368,115 362 C110 347,109 330,114 316 Z" />
          </svg>
          <span class="tev-view-caption">Spate</span>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 7. ASAMBLARE WIDGET & ÎNLOCUIRE AUTOMATĂ ÎN TOATĂ APLICAȚIA
  // --------------------------------------------------------------------------
  function buildVisualWidget(ex, variant) {
    const spec = getExerciseSpec(ex);
    const realUrl = getCustomRealMediaUrl(ex);

    const wrap = document.createElement("div");
    wrap.className = `tev-stage tev-${variant}-stage`;
    wrap.dataset.tevUpgraded = "true";

    if (variant === "thumb") {
      if (realUrl) {
        wrap.innerHTML = `<img class="tev-real-media" src="${realUrl}" alt="${ex?.name || ""}" />`;
      } else {
        wrap.innerHTML = buildExerciseSceneSVG(spec);
      }
      return wrap;
    }

    if (variant === "detail") {
      let viewMode = realUrl ? "real" : "scene"; // "scene" | "anatomy" | "real"
      let paused = false;

      const renderDetail = () => {
        wrap.classList.toggle("tev-paused", paused);
        if (viewMode === "real" && realUrl) {
          wrap.innerHTML = `
            <button type="button" class="tev-mode-switch" data-tev-toggle="true">🔴 Harta Mușchilor</button>
            <img class="tev-real-media" src="${realUrl}" alt="${ex?.name || ""}" />
          `;
        } else if (viewMode === "anatomy") {
          wrap.innerHTML = `
            <button type="button" class="tev-mode-switch" data-tev-toggle="true">▶ Execuție Aparat</button>
            ${buildFullAnatomyDualHTML(spec.anatomy)}
            <span class="tev-target-tag"><span class="tev-target-dot"></span>${spec.label}</span>
          `;
        } else {
          wrap.innerHTML = `
            <button type="button" class="tev-mode-switch" data-tev-toggle="true">🔴 Harta Mușchilor</button>
            ${buildExerciseSceneSVG(spec)}
            <span class="tev-target-tag"><span class="tev-target-dot"></span>${spec.label}</span>
            <button type="button" class="tev-pause-btn" data-tev-pause="true" title="Pauză / Redare">${paused ? "▶" : "||"}</button>
          `;
        }

        const toggleBtn = wrap.querySelector('[data-tev-toggle="true"]');
        if (toggleBtn) {
          toggleBtn.onclick = (e) => {
            e.stopPropagation();
            if (viewMode === "anatomy") viewMode = realUrl ? "real" : "scene";
            else viewMode = "anatomy";
            renderDetail();
          };
        }

        const pauseBtn = wrap.querySelector('[data-tev-pause="true"]');
        if (pauseBtn) {
          pauseBtn.onclick = (e) => {
            e.stopPropagation();
            paused = !paused;
            renderDetail();
          };
        }
      };

      renderDetail();
      return wrap;
    }

    // Card din Biblioteca Exerciții sau Modal Picker
    if (realUrl) {
      wrap.innerHTML = `<img class="tev-real-media" src="${realUrl}" alt="${ex?.name || ""}" loading="lazy" />`;
      return wrap;
    }

    wrap.innerHTML = `
      ${buildExerciseSceneSVG(spec)}
      ${variant === "card" ? `
        <span class="tev-target-tag"><span class="tev-target-dot"></span>${spec.label}</span>
        <button type="button" class="tev-pause-btn" data-tev-pause="true" title="Pauză / Redare">||</button>
      ` : ""}
    `;

    const pauseBtn = wrap.querySelector('[data-tev-pause="true"]');
    if (pauseBtn) {
      pauseBtn.onclick = (e) => {
        e.stopPropagation();
        const isPaused = wrap.classList.toggle("tev-paused");
        pauseBtn.textContent = isPaused ? "▶" : "||";
      };
    }

    return wrap;
  }

  function detectVariantForImg(img) {
    if (img.closest(".swap-alt-thumb") || img.closest(".w-12.h-12")) return "thumb";
    if (img.closest("#modal-root")) {
      return img.classList.contains("exercise-image") ? "detail" : "picker";
    }
    if (img.classList.contains("exercise-image") || img.closest(".exercise-card")) return "card";
    return null;
  }

  function upgradeAllExerciseVisuals() {
    ensureSharedSvgDefs();
    injectStyles();

    const imgs = document.querySelectorAll("img");
    for (const img of imgs) {
      if (img.closest(".tev-stage") || img.closest(".tc-brand-logo-box") || img.closest(".tc-modal-brand-logo")) {
        continue;
      }
      const variant = detectVariantForImg(img);
      if (!variant) continue;
      const ex = findExerciseByAlt(img.getAttribute("alt") || "");
      if (!ex) continue;
      img.replaceWith(buildVisualWidget(ex, variant));
    }
  }

  function installHooks() {
    ["renderApp", "renderModal", "openSwapExerciseModal"].forEach((name) => {
      if (typeof window[name] === "function" && !window[name].__tevWrapped) {
        const orig = window[name];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          upgradeAllExerciseVisuals();
          return res;
        };
        wrapped.__tevWrapped = true;
        window[name] = wrapped;
      }
    });
  }

  function boot() {
    installHooks();
    upgradeAllExerciseVisuals();
    let raf = 0;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        upgradeAllExerciseVisuals();
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();