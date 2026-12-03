// ============================================================================
// TITANLIFT — PASUL 1: ECRAN DE VICTORIE POST-WORKOUT & CARD PNG DE SHARE
// ============================================================================
(() => {
  // --------------------------------------------------------------------------
  // 1. HELPERI DATE, DURATĂ, COMPARAȚIE TONAJ & DETECTARE MUȘCHI LUCRAȚI
  // --------------------------------------------------------------------------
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

  function getCatalog() {
    if (typeof state !== "undefined" && Array.isArray(state.exercises) && state.exercises.length) {
      return state.exercises;
    }
    if (typeof INITIAL_EXERCISES !== "undefined" && Array.isArray(INITIAL_EXERCISES)) {
      return INITIAL_EXERCISES;
    }
    return [];
  }

  function findCatalogEx(exerciseId, fallbackName) {
    const cat = getCatalog();
    const nId = norm(exerciseId);
    const nName = norm(fallbackName);
    return (
      cat.find((e) => nId && norm(e.id) === nId) ||
      cat.find((e) => nName && norm(e.name) === nName) ||
      null
    );
  }

  function formatDurationLabel(sec) {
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

  function formatWeightVal(val) {
    const n = Math.round((Number(val) || 0) * 10) / 10;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function getTonnageComparison(kg) {
    const v = Math.round(Number(kg) || 0);
    if (v <= 0) return "Sesiune tehnică & mobilitate";
    if (v < 600) return "≈ greutatea unui urs grizzly adult";
    if (v < 1500) return "≈ greutatea unei mașini compacte";
    if (v < 2800) return "≈ greutatea unui SUV de teren";
    if (v < 4500) return "≈ greutatea a 3 mașini de oraș";
    if (v < 6500) return "≈ greutatea unui elefant african adult";
    if (v < 9500) return `≈ greutatea a ${(v / 1400).toFixed(1)} mașini de oraș`;
    if (v < 14000) return "≈ greutatea unui autobuz urban";
    if (v < 20000) return "≈ greutatea unui TIR încărcat";
    return `≈ greutatea a ${(v / 5500).toFixed(1)} elefanți africani`;
  }

  // Mapează fiecare exercițiu la zonele anatomice (pentru silueta Față + Spate)
  function getMuscleZonesForExercise(ex) {
    if (!ex) return { primary: [], secondary: [] };
    const sub = typeof getExerciseSubMuscle === "function" ? norm(getExerciseSubMuscle(ex)) : "";
    const txt = norm(`${ex.id || ""} ${ex.name || ""} ${ex.subGroup || ""} ${ex.primaryMuscle || ""} ${sub}`);

    if (txt.includes("piept superior") || (txt.includes("piept") && txt.includes("inclinat"))) {
      return { primary: ["chest_upper"], secondary: ["chest_mid", "delt_front", "triceps"] };
    }
    if (txt.includes("piept inferior") || (txt.includes("piept") && (txt.includes("dips") || txt.includes("paralele") || txt.includes("sus in jos")))) {
      return { primary: ["chest_lower", "chest_mid"], secondary: ["triceps", "delt_front"] };
    }
    if (txt.includes("piept") || txt.includes("chest") || txt.includes("bench")) {
      return { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["triceps", "delt_front"] };
    }
    if (txt.includes("lombar") || txt.includes("hyperextens") || txt.includes("deadlift") || txt.includes("indreptari clasice")) {
      return { primary: ["lower_back", "glutes", "hamstrings"], secondary: ["traps_upper", "lats"] };
    }
    if (txt.includes("trapez") || txt.includes("shrug")) {
      return { primary: ["traps_upper", "traps_front"], secondary: ["traps_mid"] };
    }
    if (txt.includes("romboizi") || txt.includes("ramat") || txt.includes("row")) {
      return { primary: ["traps_mid", "lats"], secondary: ["delt_rear", "biceps", "forearms_back"] };
    }
    if (txt.includes("spate") || txt.includes("dorsal") || txt.includes("lat") || txt.includes("tractiun") || txt.includes("pull-up")) {
      return { primary: ["lats"], secondary: ["traps_mid", "biceps", "forearms_front", "forearms_back"] };
    }
    if (txt.includes("aductor") || txt.includes("abductor")) {
      return { primary: ["adductors"], secondary: ["glutes"] };
    }
    if (txt.includes("gamb") || txt.includes("calf")) {
      return { primary: ["calves", "calves_front"], secondary: [] };
    }
    if (txt.includes("fesier") || txt.includes("glute") || txt.includes("hip thrust")) {
      return { primary: ["glutes"], secondary: ["hamstrings"] };
    }
    if (txt.includes("rdl") || txt.includes("romanes") || txt.includes("femural") || txt.includes("ischiogamb") || txt.includes("leg curl")) {
      return { primary: ["hamstrings"], secondary: ["glutes", "calves"] };
    }
    if (txt.includes("picioare") || txt.includes("cvadriceps") || txt.includes("squat") || txt.includes("genuflex") || txt.includes("presa") || txt.includes("extensii picioare")) {
      return { primary: ["quads"], secondary: ["glutes", "calves"] };
    }
    if (txt.includes("deltoid posterior") || txt.includes("rear") || txt.includes("face pull")) {
      return { primary: ["delt_rear"], secondary: ["traps_mid", "delt_side_back"] };
    }
    if (txt.includes("deltoid lateral") || txt.includes("laterale")) {
      return { primary: ["delt_side", "delt_side_back"], secondary: ["traps_upper"] };
    }
    if (txt.includes("umeri") || txt.includes("deltoid") || txt.includes("shoulder") || txt.includes("ohp")) {
      return { primary: ["delt_front", "delt_side"], secondary: ["triceps", "chest_upper"] };
    }
    if (txt.includes("triceps") || txt.includes("pushdown") || txt.includes("skull") || txt.includes("priza ingusta") || txt.includes("overhead")) {
      return { primary: ["triceps"], secondary: ["forearms_back"] };
    }
    if (txt.includes("hammer") || txt.includes("ciocan")) {
      return { primary: ["biceps", "forearms_front", "forearms_back"], secondary: [] };
    }
    if (txt.includes("antebrat") || txt.includes("forearm")) {
      return { primary: ["forearms_front", "forearms_back"], secondary: [] };
    }
    if (txt.includes("biceps") || txt.includes("curl") || txt.includes("brate")) {
      return { primary: ["biceps"], secondary: ["forearms_front"] };
    }
    if (txt.includes("abdomen") || txt.includes("core") || txt.includes("plank")) {
      return { primary: ["abs"], secondary: [] };
    }
    return { primary: [], secondary: [] };
  }

  function computeRaw1RM(weight, reps) {
    const w = parseFloat(weight) || 0;
    const r = parseInt(reps, 10) || 0;
    if (w <= 0 || r <= 0) return 0;
    return r === 1 ? w : w * (1 + r / 30);
  }

  function buildWorkoutSummary(workout, preSaveRecordsMap = null) {
    const exercises = Array.isArray(workout?.exercises) ? workout.exercises : [];
    let totalVolumeKg = 0;
    let totalSets = 0;
    let totalReps = 0;
    const primaryZones = new Set();
    const secondaryZones = new Set();
    const groupSetsMap = {};
    const newPRs = [];
    const topExercises = [];

    exercises.forEach((wEx) => {
      if (!wEx) return;
      const catEx = findCatalogEx(wEx.exerciseId || wEx.id, wEx.name || wEx.title);
      const exName = (catEx && catEx.name) || wEx.name || wEx.title || "Exercițiu";
      const exGroup = (catEx && catEx.primaryMuscle) || wEx.primaryMuscle || "";
      const zones = getMuscleZonesForExercise(catEx || wEx);
      zones.primary.forEach((z) => primaryZones.add(z));
      zones.secondary.forEach((z) => secondaryZones.add(z));

      const rawSets = Array.isArray(wEx.sets) ? wEx.sets : [];
      let bestSetInSession = null;
      let exSetsCount = 0;

      rawSets.forEach((s) => {
        if (!s || s.completed === false || s.done === false || s.checked === false) return;
        const reps = parseInt(s.reps, 10) || 0;
        if (reps <= 0) return;
        const weight = Math.max(0, parseFloat(s.weight ?? s.kg ?? 0) || 0);
        const raw1RM = computeRaw1RM(weight, reps);

        totalSets += 1;
        exSetsCount += 1;
        totalReps += reps;
        if (weight > 0) totalVolumeKg += weight * reps;

        const cand = { weight, reps, raw1RM, estimated1RM: Math.round(raw1RM * 10) / 10 };
        if (
          !bestSetInSession ||
          cand.raw1RM > bestSetInSession.raw1RM + 1e-6 ||
          (Math.abs(cand.raw1RM - bestSetInSession.raw1RM) <= 1e-6 &&
            (cand.weight > bestSetInSession.weight || (cand.weight === 0 && cand.reps > bestSetInSession.reps)))
        ) {
          bestSetInSession = cand;
        }
      });

      if (exSetsCount > 0 && exGroup) {
        groupSetsMap[exGroup] = (groupSetsMap[exGroup] || 0) + exSetsCount;
      }

      if (bestSetInSession) {
        topExercises.push({
          name: exName,
          setsCount: exSetsCount,
          bestText:
            bestSetInSession.weight > 0
              ? `${formatWeightVal(bestSetInSession.weight)} kg × ${bestSetInSession.reps}`
              : `BW × ${bestSetInSession.reps} rep`,
          est1RM: bestSetInSession.estimated1RM
        });

        // Comparăm cu recordul anterior (doar când avem snapshot-ul de dinainte de salvare)
        if (preSaveRecordsMap) {
          const exKey = wEx.exerciseId || wEx.id || exName;
          const prevRec = preSaveRecordsMap.get(exKey);
          const beatPrev =
            !prevRec ||
            bestSetInSession.raw1RM > prevRec.raw1RM + 1e-6 ||
            (Math.abs(bestSetInSession.raw1RM - prevRec.raw1RM) <= 1e-6 &&
              ((bestSetInSession.weight === 0 && prevRec.weight === 0 && bestSetInSession.reps > prevRec.reps) ||
                bestSetInSession.weight > prevRec.weight + 1e-6));

          if (beatPrev) {
            newPRs.push({
              name: exName,
              text:
                bestSetInSession.weight > 0
                  ? `${formatWeightVal(bestSetInSession.weight)} kg × ${bestSetInSession.reps} rep`
                  : `BW × ${bestSetInSession.reps} rep`,
              est1RM: bestSetInSession.estimated1RM,
              isFirst: !prevRec
            });
          }
        }
      }
    });

    // Nu dublăm un mușchi ca secundar dacă e deja principal
    primaryZones.forEach((z) => secondaryZones.delete(z));

    const dateObj = workout?.date ? new Date(workout.date) : new Date();
    const dateLabel = Number.isNaN(dateObj.getTime())
      ? "Azi"
      : dateObj.toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });

    const groupBreakdown = Object.entries(groupSetsMap)
      .sort((a, b) => b[1] - a[1])
      .map(([group, sets]) => ({ group, sets }));

    const userName = (typeof state !== "undefined" && state.profile && state.profile.name) || "Titan";
    const totalSessions =
      typeof state !== "undefined" && Array.isArray(state.workouts) ? state.workouts.length : 1;

    return {
      id: workout?.id || "",
      title: workout?.title || workout?.name || "Antrenament Forță",
      dateLabel,
      dateIsoKey: `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`,
      durationLabel: formatDurationLabel(workout?.durationSeconds || 0),
      totalVolumeKg: Math.round(totalVolumeKg),
      tonnageNote: getTonnageComparison(totalVolumeKg),
      totalSets,
      totalReps,
      exercisesCount: exercises.length,
      primaryZones,
      secondaryZones,
      groupBreakdown,
      newPRs,
      topExercises: topExercises.slice(0, 5),
      userName,
      totalSessions
    };
  }

  // --------------------------------------------------------------------------
  // 2. SILUETĂ UMANĂ SELF-CONTAINED SVG (FUNCȚIONEAZĂ IDENTIC ÎN MODAL & PNG)
  // --------------------------------------------------------------------------
  const SILHOUETTE_PATH = `
    M 100 13 C 110 13,116 21,116 32 C 116 42,111 49,107 53 L 108 63
    C 118 67,132 71,145 76 C 156 81,161 93,160 109 C 163 126,166 144,166 158
    C 172 175,177 195,180 214 C 184 224,185 235,180 242 C 175 246,170 242,168 234
    L 166 220 C 160 202,153 182,148 164 C 145 150,143 135,139 120
    C 138 136,132 156,128 176 C 127 186,133 196,135 212 C 139 236,137 268,131 298
    C 130 305,131 312,133 322 C 136 338,133 360,126 382 C 126 390,132 398,133 404
    C 133 409,123 411,114 409 C 109 408,108 402,110 392 L 112 380
    C 108 358,107 334,110 310 C 108 296,105 266,102 224 C 101 218,99 218,98 224
    C 95 266,92 296,90 310 C 93 334,92 358,88 380 L 90 392
    C 92 402,91 408,86 409 C 77 411,67 409,67 404 C 68 398,74 390,74 382
    C 67 360,64 338,67 322 C 69 312,70 305,69 298 C 63 268,61 236,65 212
    C 67 196,73 186,72 176 C 68 156,62 136,61 120 C 57 135,55 150,52 164
    C 47 182,40 202,34 220 L 32 234 C 30 242,25 246,20 242 C 15 235,16 224,20 214
    C 23 195,28 175,34 158 C 34 144,37 126,40 109 C 39 93,44 81,55 76
    C 68 71,82 67,92 63 L 93 53 C 89 49,84 42,84 32 C 84 21,90 13,100 13 Z
  `;

  function buildDualAnatomySVGString(primaryZones, secondaryZones, widthPx = 430, heightPx = 420) {
    const styleFor = (zoneId) => {
      if (primaryZones.has(zoneId)) {
        return `fill="url(#tvc-prim)" stroke="#FFA18C" stroke-width="1.15"`;
      }
      if (secondaryZones.has(zoneId)) {
        return `fill="url(#tvc-sec)" stroke="#FF9B7A" stroke-width="0.9" fill-opacity="0.82"`;
      }
      return `fill="url(#tvc-idle)" stroke="#161820" stroke-width="0.85"`;
    };

    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 430 438">
        <defs>
          <linearGradient id="tvc-body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#3C4454" />
            <stop offset="55%" stop-color="#282E3A" />
            <stop offset="100%" stop-color="#1A1E27" />
          </linearGradient>
          <linearGradient id="tvc-idle" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#5B6577" />
            <stop offset="100%" stop-color="#373E4B" />
          </linearGradient>
          <linearGradient id="tvc-prim" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#FF6B35" />
            <stop offset="48%" stop-color="#FF3B1F" />
            <stop offset="100%" stop-color="#C81422" />
          </linearGradient>
          <linearGradient id="tvc-sec" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#FF9666" />
            <stop offset="100%" stop-color="#C94B2B" />
          </linearGradient>
        </defs>

        <!-- FAȚĂ -->
        <g transform="translate(5, 0)">
          <path d="${SILHOUETTE_PATH}" fill="url(#tvc-body)" stroke="rgba(226,232,240,0.34)" stroke-width="1.35" stroke-linejoin="round" />
          <path ${styleFor("traps_front")} d="M92 63 C85 68,76 72,68 76 C75 78,84 78,93 74 Z" />
          <path ${styleFor("traps_front")} d="M108 63 C115 68,124 72,132 76 C125 78,116 78,107 74 Z" />
          <path ${styleFor("delt_side")} d="M55 77 C46 82,41 93,41 107 C41 114,44 119,49 120 C50 111,51 96,56 83 Z" />
          <path ${styleFor("delt_side")} d="M145 77 C154 82,159 93,159 107 C159 114,156 119,151 120 C150 111,149 96,144 83 Z" />
          <path ${styleFor("delt_front")} d="M65 78 C58 79,54 84,51 96 C49 107,49 116,53 120 C60 115,64 103,66 89 Z" />
          <path ${styleFor("delt_front")} d="M135 78 C142 79,146 84,149 96 C151 107,151 116,147 120 C140 115,136 103,134 89 Z" />
          <path ${styleFor("chest_upper")} d="M98 83 C87 82,74 84,66 91 C66 95,68 98,72 99 C82 97,92 95,98 94 Z" />
          <path ${styleFor("chest_upper")} d="M102 83 C113 82,126 84,134 91 C134 95,132 98,128 99 C118 97,108 95,102 94 Z" />
          <path ${styleFor("chest_mid")} d="M98 95 C88 96,76 98,66 100 C65 106,66 112,69 115 C79 115,90 114,98 111 Z" />
          <path ${styleFor("chest_mid")} d="M102 95 C112 96,124 98,134 100 C135 106,134 112,131 115 C121 115,110 114,102 111 Z" />
          <path ${styleFor("chest_lower")} d="M98 112 C89 115,78 116,69 116 C72 122,81 125,91 124 C95 123,98 120,98 117 Z" />
          <path ${styleFor("chest_lower")} d="M102 112 C111 115,122 116,131 116 C128 122,119 125,109 124 C105 123,102 120,102 117 Z" />
          <path ${styleFor("biceps")} d="M52 121 C45 123,40 134,40 148 C40 157,44 162,50 161 C55 155,58 142,58 128 Z" />
          <path ${styleFor("biceps")} d="M148 121 C155 123,160 134,160 148 C160 157,156 162,150 161 C145 155,142 142,142 128 Z" />
          <path ${styleFor("forearms_front")} d="M47 164 C39 166,33 178,27 199 C25 208,26 214,31 216 C36 211,42 197,48 178 Z" />
          <path ${styleFor("forearms_front")} d="M153 164 C161 166,167 178,173 199 C175 208,174 214,169 216 C164 211,158 197,152 178 Z" />
          <rect x="88" y="129" width="24" height="54" rx="7" ${styleFor("abs")} />
          <path ${styleFor("adductors")} d="M96 210 C92 215,89 232,91 255 C94 252,97 236,98 216 Z" />
          <path ${styleFor("adductors")} d="M104 210 C108 215,111 232,109 255 C106 252,103 236,102 216 Z" />
          <path ${styleFor("quads")} d="M70 210 C64 232,64 260,70 288 C74 295,84 296,89 289 C94 272,96 244,94 218 Z" />
          <path ${styleFor("quads")} d="M130 210 C136 232,136 260,130 288 C126 295,116 296,111 289 C106 272,104 244,106 218 Z" />
          <path ${styleFor("calves_front")} d="M71 316 C67 332,69 356,76 376 C81 378,86 374,87 362 C89 344,88 326,84 316 Z" />
          <path ${styleFor("calves_front")} d="M129 316 C133 332,131 356,124 376 C119 378,114 374,113 362 C111 344,112 326,116 316 Z" />
          <text x="100" y="430" text-anchor="middle" fill="#8E8E93" font-family="sans-serif" font-size="13" font-weight="700" letter-spacing="2">FAȚĂ</text>
        </g>

        <!-- SPATE -->
        <g transform="translate(225, 0)">
          <path d="${SILHOUETTE_PATH}" fill="url(#tvc-body)" stroke="rgba(226,232,240,0.34)" stroke-width="1.35" stroke-linejoin="round" />
          <path ${styleFor("traps_upper")} d="M93 62 C84 68,74 73,66 78 C74 84,86 88,100 90 C114 88,126 84,134 78 C126 73,116 68,107 62 Z" />
          <path ${styleFor("traps_mid")} d="M74 86 C82 90,92 92,100 92 C108 92,118 90,126 86 C122 104,112 122,100 138 C88 122,78 104,74 86 Z" />
          <path ${styleFor("delt_side_back")} d="M55 77 C46 82,41 93,41 107 C41 114,44 119,49 120 C50 110,51 96,55 83 Z" />
          <path ${styleFor("delt_side_back")} d="M145 77 C154 82,159 93,159 107 C159 114,156 119,151 120 C150 110,149 96,145 83 Z" />
          <path ${styleFor("delt_rear")} d="M68 80 C60 82,54 89,51 101 C49 110,51 117,56 119 C63 113,68 101,70 88 Z" />
          <path ${styleFor("delt_rear")} d="M132 80 C140 82,146 89,149 101 C151 110,149 117,144 119 C137 113,132 101,130 88 Z" />
          <path ${styleFor("lats")} d="M68 97 C62 114,64 139,73 162 C81 165,91 157,98 142 C89 127,79 111,68 97 Z" />
          <path ${styleFor("lats")} d="M132 97 C138 114,136 139,127 162 C119 165,109 157,102 142 C111 127,121 111,132 97 Z" />
          <path ${styleFor("lower_back")} d="M98 148 C91 158,83 167,78 175 C79 187,86 194,98 195 Z" />
          <path ${styleFor("lower_back")} d="M102 148 C109 158,117 167,122 175 C121 187,114 194,102 195 Z" />
          <path ${styleFor("triceps")} d="M53 121 C45 123,40 135,40 150 C40 158,45 162,51 161 C57 154,59 140,58 126 Z" />
          <path ${styleFor("triceps")} d="M147 121 C155 123,160 135,160 150 C160 158,155 162,149 161 C143 154,141 140,142 126 Z" />
          <path ${styleFor("forearms_back")} d="M47 164 C39 166,33 178,27 199 C25 208,26 214,31 216 C36 211,42 197,48 178 Z" />
          <path ${styleFor("forearms_back")} d="M153 164 C161 166,167 178,173 199 C175 208,174 214,169 216 C164 211,158 197,152 178 Z" />
          <path ${styleFor("glutes")} d="M73 197 C66 208,65 225,71 237 C81 243,93 240,98 231 L98 201 Z" />
          <path ${styleFor("glutes")} d="M127 197 C134 208,135 225,129 237 C119 243,107 240,102 231 L102 201 Z" />
          <path ${styleFor("hamstrings")} d="M70 241 C66 258,67 278,72 296 C78 300,86 299,90 293 C94 276,95 256,94 240 Z" />
          <path ${styleFor("hamstrings")} d="M130 241 C134 258,133 278,128 296 C122 300,114 299,110 293 C106 276,105 256,106 240 Z" />
          <path ${styleFor("calves")} d="M71 315 C66 328,67 347,74 363 C77 368,82 368,85 362 C90 347,91 330,86 316 Z" />
          <path ${styleFor("calves")} d="M129 315 C134 328,133 347,126 363 C123 368,118 368,115 362 C110 347,109 330,114 316 Z" />
          <text x="100" y="430" text-anchor="middle" fill="#8E8E93" font-family="sans-serif" font-size="13" font-weight="700" letter-spacing="2">SPATE</text>
        </g>
      </svg>
    `;
  }

  // --------------------------------------------------------------------------
  // 3. GENERATOR PNG HD (1080 × 1920 STORY) PE CANVAS
  // --------------------------------------------------------------------------
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadSvgAsImage(svgMarkup) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function loadLogoImageSafe() {
    return new Promise((resolve) => {
      if (window.location.protocol === "file:") {
        resolve(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = "./icons/icon-192x192.png";
    });
  }

  function truncateCanvasText(ctx, text, maxWidth) {
    const str = String(text || "");
    if (ctx.measureText(str).width <= maxWidth) return str;
    let out = str;
    while (out.length > 3 && ctx.measureText(out + "…").width > maxWidth) {
      out = out.slice(0, -1);
    }
    return out + "…";
  }

  async function generateVictoryCardPngBlob(summary) {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Fundal Stealth OLED + Glow Radial Portocaliu
    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, W, H);

    const glowTop = ctx.createRadialGradient(W * 0.5, 220, 40, W * 0.5, 340, 760);
    glowTop.addColorStop(0, "rgba(255, 77, 0, 0.28)");
    glowTop.addColorStop(0.55, "rgba(255, 45, 30, 0.08)");
    glowTop.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, W, H);

    const glowBot = ctx.createRadialGradient(W * 0.5, H - 220, 30, W * 0.5, H - 220, 620);
    glowBot.addColorStop(0, "rgba(255, 77, 0, 0.14)");
    glowBot.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = glowBot;
    ctx.fillRect(0, 0, W, H);

    // Cadru exterior subtil
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 46);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Header: Logo TITANLIFT + Nume & Dată
    const logoImg = await loadLogoImageSafe();
    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, 92, 98, 78, 78, 20);
      ctx.clip();
      ctx.drawImage(logoImg, 92, 98, 78, 78);
      ctx.restore();
      drawRoundedRect(ctx, 92, 98, 78, 78, 20);
      ctx.strokeStyle = "rgba(255, 77, 0, 0.55)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else {
      drawRoundedRect(ctx, 92, 98, 78, 78, 20);
      ctx.fillStyle = "#FF4D00";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '800 38px "Barlow Condensed", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("TL", 131, 150);
    }

    ctx.textAlign = "left";
    ctx.font = '800 46px "Barlow Condensed", sans-serif';
    ctx.fillStyle = "#F5F5F7";
    ctx.fillText("TITAN", 190, 146);
    const titanW = ctx.measureText("TITAN").width;
    ctx.fillStyle = "#FF4D00";
    ctx.fillText("LIFT", 190 + titanW, 146);

    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#8E8E93";
    ctx.fillText(`${summary.userName.toUpperCase()}  •  SESIUNEA #${summary.totalSessions}`, 190, 178);

    ctx.textAlign = "right";
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#FF7A40";
    ctx.fillText(summary.dateLabel.toUpperCase(), W - 92, 148);

    // 3. Badge „ANTRENAMENT FINALIZAT” + Titlu Mare
    ctx.textAlign = "center";
    drawRoundedRect(ctx, W / 2 - 210, 226, 420, 48, 24);
    ctx.fillStyle = "rgba(255, 77, 0, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 77, 0, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#FF6B2B";
    ctx.fillText("ANTRENAMENT FINALIZAT", W / 2, 258);

    ctx.font = '800 74px "Barlow Condensed", sans-serif';
    ctx.fillStyle = "#FFFFFF";
    const fittedTitle = truncateCanvasText(ctx, summary.title.toUpperCase(), W - 160);
    ctx.fillText(fittedTitle, W / 2, 356);

    ctx.font = '600 27px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#A1A1AA";
    ctx.fillText(summary.tonnageNote, W / 2, 404);

    // 4. Grilă 4 Metrici (2 × 2)
    const statsCards = [
      { label: "VOLUM TOTAL", val: `${summary.totalVolumeKg.toLocaleString("ro-RO")} kg`, color: "#FF4D00" },
      { label: "DURATĂ", val: summary.durationLabel, color: "#F5F5F7" },
      { label: "SERII COMPLETE", val: `${summary.totalSets} serii`, color: "#F5F5F7" },
      {
        label: "RECORDURI NOI",
        val: summary.newPRs.length > 0 ? `${summary.newPRs.length} PR 🏆` : `${summary.exercisesCount} exerciții`,
        color: summary.newPRs.length > 0 ? "#22C55E" : "#F5F5F7"
      }
    ];

    const cardW = 434;
    const cardH = 148;
    const gapX = 28;
    const gapY = 24;
    const startX = (W - (cardW * 2 + gapX)) / 2;
    const startY = 448;

    statsCards.forEach((sc, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      drawRoundedRect(ctx, x, y, cardW, cardH, 28);
      ctx.fillStyle = "#111116";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = "#8E8E93";
      ctx.fillText(sc.label, x + 32, y + 48);

      ctx.font = '800 58px "Barlow Condensed", sans-serif';
      ctx.fillStyle = sc.color;
      ctx.fillText(sc.val, x + 32, y + 114);
    });

    // 5. Card Central: Siluetă Anatomică (Față + Spate) cu mușchii lucrați aprinși
    const anaY = 796;
    const anaH = 540;
    drawRoundedRect(ctx, startX, anaY, cardW * 2 + gapX, anaH, 34);
    ctx.fillStyle = "#0E0F14";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 77, 0, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    try {
      const svgMarkup = buildDualAnatomySVGString(summary.primaryZones, summary.secondaryZones, 560, 570);
      const anaImg = await loadSvgAsImage(svgMarkup);
      const drawH = 486;
      const drawW = Math.round((430 / 438) * drawH);
      ctx.drawImage(anaImg, (W - drawW) / 2, anaY + 26, drawW, drawH);
    } catch (err) {
      console.warn("Silueta SVG nu a putut fi randată pe canvas:", err);
    }

    // 6. Card Jos: PR-uri noi sau Top Exerciții din sesiune
    const listY = 1368;
    const listH = 400;
    drawRoundedRect(ctx, startX, listY, cardW * 2 + gapX, listH, 32);
    ctx.fillStyle = "#111116";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const showPRs = summary.newPRs.length > 0;
    const heading = showPRs ? "🏆 RECORDURI PERSONALE DOBORÂTE" : "🔥 TOP EXERCIȚII DIN SESIUNE";

    ctx.textAlign = "left";
    ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = showPRs ? "#22C55E" : "#FF6B2B";
    ctx.fillText(heading, startX + 34, listY + 54);

    const rows = showPRs
      ? summary.newPRs.slice(0, 4).map((pr) => ({ left: pr.name, right: pr.text }))
      : summary.topExercises.slice(0, 4).map((ex) => ({ left: ex.name, right: ex.bestText }));

    rows.forEach((r, idx) => {
      const ry = listY + 114 + idx * 68;
      if (idx > 0) {
        ctx.beginPath();
        ctx.moveTo(startX + 34, ry - 40);
        ctx.lineTo(startX + cardW * 2 + gapX - 34, ry - 40);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.textAlign = "left";
      ctx.font = '700 27px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = "#F5F5F7";
      ctx.fillText(truncateCanvasText(ctx, r.left, 560), startX + 34, ry);

      ctx.textAlign = "right";
      ctx.font = '800 32px "Barlow Condensed", sans-serif';
      ctx.fillStyle = showPRs ? "#22C55E" : "#FF6B2B";
      ctx.fillText(r.right, startX + cardW * 2 + gapX - 34, ry);
    });

    // 7. Footer discret
    ctx.textAlign = "center";
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#636366";
    ctx.fillText("TRACKED WITH TITANLIFT  •  STEALTH PERFORMANCE", W / 2, H - 84);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png", 1.0);
    });
  }

  // --------------------------------------------------------------------------
  // 4. STILURI & INTERFAȚĂ MODAL DE VICTORIE (STEALTH OLED)
  // --------------------------------------------------------------------------
  function injectVictoryStyles() {
    if (document.getElementById("tvc-victory-styles")) return;
    const style = document.createElement("style");
    style.id = "tvc-victory-styles";
    style.textContent = `
      #titan-victory-overlay {
        position: fixed;
        inset: 0;
        z-index: 10003;
        background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 77, 0, 0.2) 0%, #050507 58%);
        color: #F5F5F7;
        overflow-y: auto;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
        animation: tvcSlideIn 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes tvcSlideIn {
        from { opacity: 0; transform: translateY(18px) scale(0.985); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      .tvc-container {
        max-width: 520px;
        margin: 0 auto;
        padding: calc(18px + env(safe-area-inset-top, 0px)) 16px calc(32px + env(safe-area-inset-bottom, 0px));
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .tvc-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tvc-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(255, 77, 0, 0.16);
        border: 1px solid rgba(255, 77, 0, 0.45);
        color: #FF7A40;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .tvc-close-btn {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #A1A1AA;
        font-size: 20px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .tvc-close-btn:hover { color: #FFF; border-color: rgba(255, 77, 0, 0.5); }

      .tvc-hero {
        text-align: center;
        padding: 6px 4px 2px;
      }
      .tvc-title {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 36px;
        font-weight: 800;
        letter-spacing: 0.02em;
        text-transform: uppercase;
        line-height: 1.05;
        margin: 0;
        color: #FFFFFF;
      }
      .tvc-subtitle {
        font-size: 12.5px;
        color: #A1A1AA;
        margin-top: 6px;
        font-weight: 600;
      }

      .tvc-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .tvc-stat-card {
        background: #111115;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px;
        padding: 13px 14px;
      }
      .tvc-stat-label {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #8E8E93;
        display: block;
      }
      .tvc-stat-val {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 30px;
        font-weight: 800;
        line-height: 1.1;
        margin-top: 3px;
        display: block;
        font-variant-numeric: tabular-nums;
      }

      .tvc-anatomy-card {
        background: radial-gradient(circle at 50% 45%, rgba(255, 77, 0, 0.1) 0%, #111115 72%);
        border: 1px solid rgba(255, 77, 0, 0.24);
        border-radius: 22px;
        padding: 14px 12px 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .tvc-anatomy-svg-wrap {
        width: 100%;
        max-width: 270px;
      }
      .tvc-anatomy-svg-wrap svg {
        width: 100%;
        height: auto;
        display: block;
      }
      .tvc-chips {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
      }
      .tvc-chip {
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 77, 0, 0.14);
        border: 1px solid rgba(255, 77, 0, 0.35);
        color: #FF8C5A;
        font-size: 11px;
        font-weight: 700;
      }

      .tvc-pr-card {
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.12) 0%, #111115 70%);
        border: 1px solid rgba(34, 197, 94, 0.35);
        border-radius: 18px;
        padding: 14px 15px;
      }
      .tvc-list-card {
        background: #111115;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px;
        padding: 14px 15px;
      }
      .tvc-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 0;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 12.5px;
      }
      .tvc-row:first-of-type { border-top: none; padding-top: 4px; }
      .tvc-row-name {
        font-weight: 700;
        color: #F5F5F7;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .tvc-row-val {
        font-family: "Barlow Condensed", sans-serif;
        font-size: 17px;
        font-weight: 800;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }

      .tvc-actions {
        display: grid;
        grid-template-columns: 1fr;
        gap: 9px;
        margin-top: 2px;
      }
      .tvc-btn-share {
        width: 100%;
        min-height: 48px;
        border: none;
        border-radius: 14px;
        background: linear-gradient(180deg, #FF5E1A 0%, #E64500 100%);
        color: #FFFFFF;
        font-size: 14px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 10px 26px -6px rgba(255, 77, 0, 0.58);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: transform 140ms ease, opacity 140ms ease;
      }
      .tvc-btn-share:active { transform: scale(0.98); }
      .tvc-btn-share:disabled { opacity: 0.65; cursor: wait; }

      .tvc-btn-done {
        width: 100%;
        min-height: 44px;
        border-radius: 14px;
        background: #18181C;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: #E4E4E7;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }

      /* Buton compact adăugat și pe sesiunile din Streak (Istoric pe zile) */
      .tvc-history-share-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 11px;
        border-radius: 10px;
        background: rgba(255, 77, 0, 0.14);
        border: 1px solid rgba(255, 77, 0, 0.42);
        color: #FF7A40;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 150ms ease, transform 120ms ease;
      }
      .tvc-history-share-btn:hover { background: rgba(255, 77, 0, 0.24); color: #FFF; }
      .tvc-history-share-btn:active { transform: scale(0.96); }
    `;
    document.head.appendChild(style);
  }

  window.closeVictoryScreen = function () {
    const el = document.getElementById("titan-victory-overlay");
    if (el) el.remove();
    if (!document.getElementById("titan-day-detail-overlay")) {
      document.body.style.overflow = "";
    }
  };

  window.openVictoryScreen = function (workout, preSaveRecordsMap = null, celebrate = true) {
    if (!workout) return;
    injectVictoryStyles();
    window.closeVictoryScreen();

    const summary = buildWorkoutSummary(workout, preSaveRecordsMap);

    const prSectionHTML =
      summary.newPRs.length > 0
        ? `
          <div class="tvc-pr-card">
            <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#22C55E;margin-bottom:6px;">
              🏆 Recorduri Noi Doborâte (${summary.newPRs.length})
            </div>
            ${summary.newPRs
              .slice(0, 5)
              .map(
                (pr) => `
              <div class="tvc-row">
                <span class="tvc-row-name">${esc(pr.name)}</span>
                <span class="tvc-row-val" style="color:#22C55E;">${esc(pr.text)}</span>
              </div>`
              )
              .join("")}
          </div>
        `
        : `
          <div class="tvc-list-card">
            <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#FF7A40;margin-bottom:6px;">
              🔥 Rezumat Exerciții (${summary.exercisesCount})
            </div>
            ${summary.topExercises
              .map(
                (ex) => `
              <div class="tvc-row">
                <span class="tvc-row-name">${esc(ex.name)}</span>
                <span class="tvc-row-val" style="color:#FF7A40;">${esc(ex.bestText)}</span>
              </div>`
              )
              .join("")}
          </div>
        `;

    const overlay = document.createElement("div");
    overlay.id = "titan-victory-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Rezumat Victorie Antrenament");

    overlay.innerHTML = `
      <div class="tvc-container">
        <div class="tvc-topbar">
          <span class="tvc-pill">🔥 Sesiune Finalizată</span>
          <button type="button" class="tvc-close-btn" id="tvc-close-x" aria-label="Închide">×</button>
        </div>

        <div class="tvc-hero">
          <h2 class="tvc-title">${esc(summary.title)}</h2>
          <div class="tvc-subtitle">${esc(summary.dateLabel)} • ${esc(summary.tonnageNote)}</div>
        </div>

        <div class="tvc-grid">
          <div class="tvc-stat-card">
            <span class="tvc-stat-label">Volum Total</span>
            <span class="tvc-stat-val" style="color:#FF4D00;">${summary.totalVolumeKg.toLocaleString("ro-RO")} <span style="font-size:15px;color:#8E8E93;">kg</span></span>
          </div>
          <div class="tvc-stat-card">
            <span class="tvc-stat-label">Durată</span>
            <span class="tvc-stat-val">${esc(summary.durationLabel)}</span>
          </div>
          <div class="tvc-stat-card">
            <span class="tvc-stat-label">Serii Complete</span>
            <span class="tvc-stat-val">${summary.totalSets} <span style="font-size:15px;color:#8E8E93;">(${summary.totalReps} rep)</span></span>
          </div>
          <div class="tvc-stat-card">
            <span class="tvc-stat-label">${summary.newPRs.length > 0 ? "Recorduri Noi" : "Exerciții"}</span>
            <span class="tvc-stat-val" style="color:${summary.newPRs.length > 0 ? "#22C55E" : "#F5F5F7"};">
              ${summary.newPRs.length > 0 ? `${summary.newPRs.length} PR 🏆` : summary.exercisesCount}
            </span>
          </div>
        </div>

        <div class="tvc-anatomy-card">
          <div class="tvc-anatomy-svg-wrap">
            ${buildDualAnatomySVGString(summary.primaryZones, summary.secondaryZones, 430, 438)}
          </div>
          ${
            summary.groupBreakdown.length > 0
              ? `<div class="tvc-chips">${summary.groupBreakdown
                  .map((g) => `<span class="tvc-chip">${esc(g.group)} • ${g.sets} ${g.sets === 1 ? "serie" : "serii"}</span>`)
                  .join("")}</div>`
              : ""
          }
        </div>

        ${prSectionHTML}

        <div class="tvc-actions">
          <button type="button" class="tvc-btn-share" id="tvc-share-png">
            📸 Salvează / Trimite Card PNG (Story)
          </button>
          <button type="button" class="tvc-btn-done" id="tvc-done-btn">
            Înapoi în Aplicație
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    overlay.querySelector("#tvc-close-x").onclick = window.closeVictoryScreen;
    overlay.querySelector("#tvc-done-btn").onclick = window.closeVictoryScreen;

    const shareBtn = overlay.querySelector("#tvc-share-png");
    shareBtn.onclick = async () => {
      shareBtn.disabled = true;
      const origText = shareBtn.textContent;
      shareBtn.textContent = "Se generează cardul HD...";
      try {
        const blob = await generateVictoryCardPngBlob(summary);
        if (!blob) throw new Error("Blob gol");
        const filename = `titanlift-${summary.dateIsoKey}.png`;
        const file = new File([blob], filename, { type: "image/png" });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `TitanLift — ${summary.title}`,
              text: `${summary.title} finalizat în ${summary.durationLabel} • ${summary.totalVolumeKg.toLocaleString("ro-RO")} kg ridicate! 🔥`,
              files: [file]
            });
            shareBtn.disabled = false;
            shareBtn.textContent = origText;
            return;
          } catch (shareErr) {
            if (shareErr && shareErr.name === "AbortError") {
              shareBtn.disabled = false;
              shareBtn.textContent = origText;
              return;
            }
          }
        }

        // Fallback descărcare directă PNG
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        if (typeof showToast === "function") {
          showToast("Cardul PNG HD a fost salvat! Gata de trimis pe WhatsApp / Story.");
        }
      } catch (err) {
        console.warn("Eroare generare card PNG:", err);
        if (typeof showToast === "function") {
          showToast("Nu s-a putut genera imaginea. Încearcă din nou.");
        }
      } finally {
        shareBtn.disabled = false;
        shareBtn.textContent = origText;
      }
    };

    if (celebrate && typeof window.confetti === "function") {
      setTimeout(() => {
        window.confetti({
          particleCount: summary.newPRs.length > 0 ? 95 : 55,
          spread: 75,
          startVelocity: 45,
          origin: { x: 0.5, y: 0.45 },
          colors: ["#FF4D00", "#FF8533", "#22C55E", "#F5F5F7"]
        });
      }, 140);
    }
  };

  // --------------------------------------------------------------------------
  // 5. HOOK AUTOMAT LA FINALIZAREA ANTRENAMENTULUI + BUTON PE SESIUNILE TRECUTE
  // --------------------------------------------------------------------------
  function installVictoryHooks() {
    // A. Hook peste saveActiveWorkout (rulează DUPĂ auto-denumire, dar capturează PR-urile ÎNAINTE)
    if (typeof window.saveActiveWorkout === "function" && !window.saveActiveWorkout.__tvcWrapped) {
      const origSave = window.saveActiveWorkout;
      const wrapped = function (...args) {
        const preCount =
          typeof state !== "undefined" && Array.isArray(state.workouts) ? state.workouts.length : 0;
        const preTopId =
          typeof state !== "undefined" && Array.isArray(state.workouts) && state.workouts[0]
            ? state.workouts[0].id
            : null;

        // Snapshot al recordurilor vechi ÎNAINTE să se adauge antrenamentul nou
        const preRecords = new Map();
        if (
          typeof state !== "undefined" &&
          Array.isArray(state.activeExercises) &&
          typeof getExerciseBestSet === "function"
        ) {
          state.activeExercises.forEach((it) => {
            const key = it.exerciseId || it.id;
            if (key && !preRecords.has(key)) {
              preRecords.set(key, getExerciseBestSet(key));
            }
          });
        }

        const res = origSave.apply(this, args);

        setTimeout(() => {
          if (typeof state === "undefined" || !Array.isArray(state.workouts)) return;
          if (state.workouts.length > preCount && state.workouts[0] && state.workouts[0].id !== preTopId) {
            window.openVictoryScreen(state.workouts[0], preRecords, true);
          }
        }, 120);

        return res;
      };
      wrapped.__tvcWrapped = true;
      window.saveActiveWorkout = wrapped;
    }

    // B. Hook peste fereastra de detalii din Streak (adaugă buton „📸 Card Victorie” pe fiecare sesiune)
    if (
      typeof window.openConsistencyDayOverlay === "function" &&
      !window.openConsistencyDayOverlay.__tvcWrapped
    ) {
      const origOverlay = window.openConsistencyDayOverlay;
      const wrappedOverlay = function (workoutsList, dateKey) {
        const res = origOverlay.apply(this, [workoutsList, dateKey]);
        const list = Array.isArray(workoutsList)
          ? workoutsList.filter(Boolean)
          : workoutsList
            ? [workoutsList]
            : [];
        const cards = document.querySelectorAll("#titan-day-detail-overlay .titan-day-session-card");
        cards.forEach((card, idx) => {
          const w = list[idx];
          if (!w || card.querySelector(".tvc-history-share-btn")) return;
          const titleRow = card.querySelector(".titan-day-session-top > div");
          if (!titleRow) return;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "tvc-history-share-btn";
          btn.textContent = "📸 Card Victorie";
          btn.onclick = (e) => {
            e.stopPropagation();
            window.openVictoryScreen(w, null, false);
          };
          titleRow.appendChild(btn);
        });
        return res;
      };
      wrappedOverlay.__tvcWrapped = true;
      window.openConsistencyDayOverlay = wrappedOverlay;
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("titan-victory-overlay")) {
      window.closeVictoryScreen();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installVictoryHooks);
  } else {
    installVictoryHooks();
  }
})();