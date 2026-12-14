// ============================================================================
// TITANLIFT — EXERCISE VISUALS 4.0 (REAL 3D GYM MACHINES + CABLES & ROPES)
// - Sportiv 3D sculptat (V-taper + fibre musculare striate care pulsează)
// - Aparate 3D reale pentru toate cele 46 exerciții: turnuri de scripete cu
//   stivă de greutăți mobilă, roți rotative, cablu de oțel dinamic, funie 3D
//   împletită, Pec Deck, aparate cu pârghii, Hack Squat, Leg Press 45°,
//   Leg Extension/Curl cu role mobile, Power Rack, Bară Olimpică & Bară EZ.
// - Fix poziție badge 3D pe cardurile din Bibliotecă (zero suprapunere cu PR).
// ============================================================================
(() => {
  const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm"; // aceeași instanță ca în anatomy-3d.js (o singură descărcare, o singură copie în memorie)
  let threePromise = null;
  let THREE_REF = null;
  let activeDetail3D = null;

  const CUSTOM_EXERCISE_MEDIA = {};

  function loadThree() {
    if (THREE_REF) return Promise.resolve(THREE_REF);
    if (!threePromise) {
      threePromise = import(THREE_CDN)
        .then((mod) => { THREE_REF = mod; return mod; })
        .catch(() => { threePromise = null; return null; });
    }
    return threePromise;
  }

  // --------------------------------------------------------------------------
  // 1. MAPAREA CELOR 46 DE EXERCIȚII -> SCENĂ 3D + APARAT + ANATOMIE
  // --------------------------------------------------------------------------
  const EXERCISE_SCENE_MAP = {
    // PIEPT
    "chest-incline-machine": { scene: "incline_press", mode: "machine", label: "Piept Superior", anatomy: { primary: ["chest_upper"], secondary: ["chest_mid", "delt_front", "triceps"] } },
    "chest-machine-press":   { scene: "chest_press_machine", mode: "machine", label: "Piept Mediu", anatomy: { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["delt_front", "triceps"] } },
    "chest-high-cable-fly":  { scene: "cable_fly", mode: "high", label: "Piept Inferior", anatomy: { primary: ["chest_lower", "chest_mid"], secondary: ["delt_front"] } },
    "chest-barbell-bench":   { scene: "bench_press", mode: "barbell", label: "Piept Mediu", anatomy: { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["triceps", "delt_front"] } },
    "chest-incline-db":      { scene: "incline_press", mode: "db", label: "Piept Superior", anatomy: { primary: ["chest_upper"], secondary: ["chest_mid", "delt_front", "triceps"] } },
    "chest-dips":            { scene: "dips", mode: "chest", label: "Piept Inferior", anatomy: { primary: ["chest_lower", "chest_mid"], secondary: ["triceps", "delt_front"] } },
    "chest-cable-fly":       { scene: "cable_fly", mode: "mid", label: "Piept Intern", anatomy: { primary: ["chest_mid", "chest_lower"], secondary: ["delt_front"] } },
    "chest-pushups":         { scene: "pushups", mode: "floor", label: "Piept & Core", anatomy: { primary: ["chest_mid", "chest_lower"], secondary: ["triceps", "delt_front", "abs"] } },
    "chest-pec-deck":        { scene: "cable_fly", mode: "pecdeck", label: "Piept Mediu", anatomy: { primary: ["chest_mid", "chest_upper", "chest_lower"], secondary: ["delt_front"] } },

    // SPATE
    "back-assisted-pullups":      { scene: "pullup", mode: "assisted", label: "Marele Dorsal", anatomy: { primary: ["lats"], secondary: ["traps_mid", "biceps", "forearms_front"] } },
    "back-deadlift":              { scene: "deadlift", mode: "conventional", label: "Lanț Posterior", anatomy: { primary: ["lower_back", "glutes", "hamstrings"], secondary: ["traps_upper", "lats", "quads"] } },
    "back-straight-arm-pulldown": { scene: "straight_arm_pulldown", mode: "rope", label: "Dorsal Inferior", anatomy: { primary: ["lats"], secondary: ["triceps", "abs"] } },
    "back-chest-supported-row":   { scene: "bent_over_row", mode: "supported", label: "Spate Mediu", anatomy: { primary: ["traps_mid", "lats"], secondary: ["delt_rear", "biceps"] } },
    "back-pullups":               { scene: "pullup", mode: "free", label: "Marele Dorsal", anatomy: { primary: ["lats"], secondary: ["traps_mid", "delt_rear", "biceps", "forearms_front"] } },
    "back-barbell-row":           { scene: "bent_over_row", mode: "barbell", label: "Spate & Dorsal", anatomy: { primary: ["lats", "traps_mid"], secondary: ["traps_upper", "lower_back", "biceps"] } },
    "back-lat-pulldown":          { scene: "lat_pulldown", mode: "cable", label: "Marele Dorsal", anatomy: { primary: ["lats"], secondary: ["traps_mid", "biceps", "forearms_front"] } },
    "back-db-row":                { scene: "bent_over_row", mode: "db", label: "Dorsal Unilateral", anatomy: { primary: ["lats", "traps_mid"], secondary: ["delt_rear", "biceps"] } },
    "back-seated-cable-row":      { scene: "seated_cable_row", mode: "cable", label: "Spate Mediu", anatomy: { primary: ["traps_mid", "lats"], secondary: ["delt_rear", "biceps"] } },
    "back-hyperextensions":       { scene: "hyperextension", mode: "bench", label: "Lombari", anatomy: { primary: ["lower_back"], secondary: ["glutes", "hamstrings"] } },

    // PICIOARE
    "legs-hack-squat":       { scene: "hack_squat", mode: "machine", label: "Cvadriceps", anatomy: { primary: ["quads"], secondary: ["glutes", "calves"] } },
    "legs-seated-curls":     { scene: "seated_leg_curl", mode: "machine", label: "Biceps Femural", anatomy: { primary: ["hamstrings"], secondary: ["calves"] } },
    "legs-adductor-machine": { scene: "adductor_machine", mode: "machine", label: "Aductori Coapsă", anatomy: { primary: ["adductors"], secondary: ["glutes"] } },
    "legs-barbell-squat":    { scene: "squat", mode: "barbell", label: "Cvadriceps & Fesieri", anatomy: { primary: ["quads", "glutes"], secondary: ["hamstrings", "lower_back", "abs"] } },
    "legs-leg-press":        { scene: "leg_press", mode: "machine", label: "Cvadriceps & Fesieri", anatomy: { primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors"] } },
    "legs-rdl":              { scene: "deadlift", mode: "rdl", label: "Femurali & Fesieri", anatomy: { primary: ["hamstrings", "glutes"], secondary: ["lower_back", "traps_upper"] } },
    "legs-extensions":       { scene: "leg_extension", mode: "machine", label: "Cvadriceps", anatomy: { primary: ["quads"], secondary: [] } },
    "legs-lying-curls":      { scene: "lying_leg_curl", mode: "machine", label: "Biceps Femural", anatomy: { primary: ["hamstrings"], secondary: ["calves"] } },
    "legs-calf-raises":      { scene: "calf_raise", mode: "machine", label: "Gambe", anatomy: { primary: ["calves", "calves_front"], secondary: [] } },

    // UMERI
    "shoulders-cable-lateral-raise": { scene: "lateral_raise", mode: "cable", label: "Deltoid Lateral", anatomy: { primary: ["delt_side", "delt_side_back"], secondary: ["traps_upper"] } },
    "shoulders-machine-press":       { scene: "overhead_press", mode: "machine", label: "Deltoizi", anatomy: { primary: ["delt_front", "delt_side"], secondary: ["triceps", "chest_upper"] } },
    "shoulders-ohp":                 { scene: "overhead_press", mode: "barbell", label: "Deltoid Anterior", anatomy: { primary: ["delt_front", "delt_side"], secondary: ["triceps", "chest_upper"] } },
    "shoulders-seated-db":           { scene: "overhead_press", mode: "db", label: "Deltoid Anterior", anatomy: { primary: ["delt_front", "delt_side"], secondary: ["triceps"] } },
    "shoulders-lateral-raise":       { scene: "lateral_raise", mode: "db", label: "Deltoid Lateral", anatomy: { primary: ["delt_side", "delt_side_back"], secondary: ["traps_upper"] } },
    "shoulders-front-raise":         { scene: "front_raise", mode: "db", label: "Deltoid Anterior", anatomy: { primary: ["delt_front"], secondary: ["chest_upper"] } },
    "shoulders-rear-delt":           { scene: "rear_delt_fly", mode: "machine", label: "Deltoid Posterior", anatomy: { primary: ["delt_rear"], secondary: ["traps_mid", "delt_side_back"] } },
    "shoulders-face-pulls":          { scene: "face_pull", mode: "rope", label: "Deltoid Posterior", anatomy: { primary: ["delt_rear", "traps_mid"], secondary: ["traps_upper", "biceps"] } },

    // BRAȚE
    "arms-overhead-cable-ext":   { scene: "overhead_tricep_ext", mode: "rope", label: "Triceps Cap Lung", anatomy: { primary: ["triceps"], secondary: ["forearms_back"] } },
    "arms-tricep-dips":          { scene: "dips", mode: "triceps", label: "Triceps", anatomy: { primary: ["triceps"], secondary: ["chest_lower", "delt_front"] } },
    "arms-machine-preacher-curl":{ scene: "preacher_curl", mode: "machine", label: "Biceps", anatomy: { primary: ["biceps"], secondary: ["forearms_front"] } },
    "arms-seated-machine-curl":  { scene: "preacher_curl", mode: "machine", label: "Biceps", anatomy: { primary: ["biceps"], secondary: ["forearms_front"] } },
    "arms-ez-curl":              { scene: "bicep_curl", mode: "ez", label: "Biceps Brahial", anatomy: { primary: ["biceps"], secondary: ["forearms_front"] } },
    "arms-hammer-curl":          { scene: "bicep_curl", mode: "hammer", label: "Biceps & Antebraț", anatomy: { primary: ["biceps", "forearms_front", "forearms_back"], secondary: [] } },
    "arms-tricep-pushdown":      { scene: "tricep_pushdown", mode: "rope", label: "Triceps", anatomy: { primary: ["triceps"], secondary: ["forearms_back"] } },
    "arms-close-grip":           { scene: "bench_press", mode: "close_grip", label: "Triceps & Piept", anatomy: { primary: ["triceps"], secondary: ["chest_mid", "delt_front"] } },
    "arms-preacher-curl":        { scene: "preacher_curl", mode: "ez", label: "Biceps", anatomy: { primary: ["biceps"], secondary: ["forearms_front"] } },
    "arms-skullcrushers":        { scene: "skullcrusher", mode: "ez", label: "Triceps", anatomy: { primary: ["triceps"], secondary: ["forearms_back"] } },

    // ABDOMEN
    "abs-cable-crunch":      { scene: "cable_crunch", mode: "rope", label: "Abdomen", anatomy: { primary: ["abs"], secondary: ["obliques"] } },
    "abs-hanging-leg-raise": { scene: "hanging_leg_raise", mode: "bar", label: "Abdomen Inferior", anatomy: { primary: ["abs"], secondary: ["forearms_front", "quads"] } },
    "abs-crunch-machine":    { scene: "ab_crunch_machine", mode: "machine", label: "Abdomen", anatomy: { primary: ["abs"], secondary: ["obliques"] } },
    "abs-plank":             { scene: "plank", mode: "floor", label: "Core", anatomy: { primary: ["abs"], secondary: ["delt_front", "glutes", "lower_back"] } },
    "abs-ab-wheel":          { scene: "ab_wheel", mode: "wheel", label: "Abdomen & Core", anatomy: { primary: ["abs"], secondary: ["lats", "delt_front"] } }
  };

  function normStr(s) {
    return String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function getCatalog() {
    if (typeof state !== "undefined" && Array.isArray(state.exercises) && state.exercises.length) return state.exercises;
    if (typeof INITIAL_EXERCISES !== "undefined" && Array.isArray(INITIAL_EXERCISES)) return INITIAL_EXERCISES;
    return [];
  }

  function findExerciseByAltOrId(text) {
    const target = normStr(text);
    if (!target) return null;
    const cat = getCatalog();
    return cat.find((e) => normStr(e.id) === target) || cat.find((e) => normStr(e.name) === target) || null;
  }

  function getExerciseSpec(ex) {
    if (!ex) return EXERCISE_SCENE_MAP["chest-barbell-bench"];
    if (ex.id && EXERCISE_SCENE_MAP[ex.id]) return EXERCISE_SCENE_MAP[ex.id];
    const txt = normStr(`${ex.name || ""} ${ex.subGroup || ""} ${ex.primaryMuscle || ""} ${ex.equipment || ""}`);
    if (txt.includes("abdomen") || txt.includes("crunch") || txt.includes("plank") || txt.includes("abs ")) return EXERCISE_SCENE_MAP["abs-cable-crunch"];
    if (txt.includes("bratele drepte") || txt.includes("straight-arm") || txt.includes("straight arm")) return EXERCISE_SCENE_MAP["back-straight-arm-pulldown"];
    if (txt.includes("tractiun") && (txt.includes("helcometru") || txt.includes("pulldown"))) return EXERCISE_SCENE_MAP["back-lat-pulldown"];
    if (txt.includes("tractiun") || txt.includes("pull-up") || txt.includes("pullup")) return EXERCISE_SCENE_MAP["back-pullups"];
    if (txt.includes("ramat") && txt.includes("cablu")) return EXERCISE_SCENE_MAP["back-seated-cable-row"];
    if (txt.includes("ramat") || txt.includes("row")) return EXERCISE_SCENE_MAP["back-barbell-row"];
    if (txt.includes("inclinat") && (txt.includes("piept") || txt.includes("chest"))) return txt.includes("aparat") ? EXERCISE_SCENE_MAP["chest-incline-machine"] : EXERCISE_SCENE_MAP["chest-incline-db"];
    if (txt.includes("pec deck")) return EXERCISE_SCENE_MAP["chest-pec-deck"];
    if (txt.includes("fluturari") && (txt.includes("piept") || txt.includes("scripete") || txt.includes("cable"))) return EXERCISE_SCENE_MAP["chest-cable-fly"];
    if (txt.includes("paralele") || txt.includes("dips")) return txt.includes("triceps") ? EXERCISE_SCENE_MAP["arms-tricep-dips"] : EXERCISE_SCENE_MAP["chest-dips"];
    if (txt.includes("flotari")) return EXERCISE_SCENE_MAP["chest-pushups"];
    if (txt.includes("piept") || txt.includes("bench")) return txt.includes("aparat") ? EXERCISE_SCENE_MAP["chest-machine-press"] : EXERCISE_SCENE_MAP["chest-barbell-bench"];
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
    if (txt.includes("lateral")) return txt.includes("cablu") || txt.includes("scripete") ? EXERCISE_SCENE_MAP["shoulders-cable-lateral-raise"] : EXERCISE_SCENE_MAP["shoulders-lateral-raise"];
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
  // 2. TEXTURI PROCEDURALE 3D (FIBRE MUSCULARE STRIAȚII + FUNIE ÎMPLETITĂ)
  // --------------------------------------------------------------------------
  function destroyDetail3D() {
    if (!activeDetail3D) return;
    cancelAnimationFrame(activeDetail3D.rafId);
    try {
      if (activeDetail3D.envRT) activeDetail3D.envRT.dispose();
      activeDetail3D.renderer.dispose();
      activeDetail3D.renderer.forceContextLoss && activeDetail3D.renderer.forceContextLoss(); // iOS limitează contextele WebGL active
    } catch {}
    activeDetail3D = null;
  }

  function makeMuscleFiberTexture(THREE, isPrimary) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = isPrimary ? "#E61E2A" : "#B94635";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? (isPrimary ? "#880812" : "#6F1D14") : (isPrimary ? "#FF7562" : "#E07D68");
      ctx.globalAlpha = i % 8 === 0 ? 0.56 : 0.34;
      ctx.fillRect(0, i, 256, 1.8);
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 3);
    return tex;
  }

  function makeBraidedRopeTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#181A22";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    for (let i = -128; i < 256; i += 14) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
      ctx.strokeStyle = "#292E3B";
      ctx.beginPath(); ctx.moveTo(i + 7, 128); ctx.lineTo(i + 135, 0); ctx.stroke();
      ctx.strokeStyle = "#475569";
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 5);
    return tex;
  }

  function buildStudioEnv(THREE, renderer) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const s = new THREE.Scene();
      s.background = new THREE.Color(0x090b10);
      const addP = (w, h, col, x, y, z, rx = 0) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        if (rx) m.rotation.x = rx; else m.lookAt(0, 0, 0);
        s.add(m);
      };
      addP(14, 7, 0xffffff, 0, 7, 2, Math.PI / 2);
      addP(10, 5, 0xdbeafe, 0, 2, 8);
      addP(8, 6, 0xff4d00, -7, 2, -2);
      addP(8, 6, 0x94a3b8, 7, 0, 2);
      const rt = pmrem.fromScene(s, 0.04);
      pmrem.dispose();
      return rt;
    } catch { return null; }
  }

  // --------------------------------------------------------------------------
  // 3. STUDIO 3D REAL CU APARATE COMPLETE, SCRIPETE, CABLURI & FUNIE LIVE
  // --------------------------------------------------------------------------
  async function mountReal3DExerciseStudio(container, spec) {
    destroyDetail3D();
    const THREE = await loadThree();
    if (!THREE || !container.isConnected) return false;

    const canvasSlot = container.querySelector(".tev-3d-slot");
    if (!canvasSlot) return false;
    canvasSlot.innerHTML = "";

    const w = canvasSlot.clientWidth || 360;
    const h = canvasSlot.clientHeight || 310;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0, 1.48, 4.75);
    if (spec.scene === "plank" || spec.scene === "ab_wheel") camera.position.set(0, 1.3, 6.3);
    camera.lookAt(0, spec.scene === "plank" || spec.scene === "ab_wheel" ? 0.55 : 1.04, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "default" });
    } catch (err) { return false; } // fără WebGL liber -> fallback automat la Atlas 2D
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    canvasSlot.appendChild(renderer.domElement);

    const envRT = buildStudioEnv(THREE, renderer);
    if (envRT) scene.environment = envRT.texture;

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.55));
    const keyL = new THREE.DirectionalLight(0xffffff, 2.0); keyL.position.set(3.5, 6.5, 5); scene.add(keyL);
    const rimL = new THREE.PointLight(0xff4d00, 16, 14); rimL.position.set(-3.5, 2.5, -2.5); scene.add(rimL);
    const fillL = new THREE.DirectionalLight(0x93c5fd, 0.8); fillL.position.set(-3.5, 1.8, 3.5); scene.add(fillL);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Platformă de sală circulară obsidian-crom
    const discFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(1.68, 1.74, 0.06, 60),
      new THREE.MeshStandardMaterial({ color: 0x0c0e15, metalness: 0.78, roughness: 0.34, envMapIntensity: 1.2 })
    );
    discFloor.position.y = -0.03;
    stageGroup.add(discFloor);

    const glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.68, 0.013, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xff4d00, transparent: true, opacity: 0.52 })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.005;
    stageGroup.add(glowRing);

    // Materiale PBR (Sportiv + Aparate + Funie + Cablu)
    const pSet = new Set(spec.anatomy?.primary || []);
    const sSet = new Set(spec.anatomy?.secondary || []);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xb98462, metalness: 0.04, roughness: 0.5, envMapIntensity: 0.55 });
    const darkSkinMat = new THREE.MeshStandardMaterial({ color: 0x5e3b29, metalness: 0.02, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, metalness: 0.1, roughness: 0.55 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: 0x11131a, metalness: 0.16, roughness: 0.74 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x222632, metalness: 0.76, roughness: 0.32, envMapIntensity: 1.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.14, envMapIntensity: 1.65 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x181a22, metalness: 0.12, roughness: 0.62 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x121318, metalness: 0.1, roughness: 0.85 });
    const stackPlateMat = new THREE.MeshStandardMaterial({ color: 0x1e222d, metalness: 0.62, roughness: 0.38 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xff4d00, metalness: 0.55, roughness: 0.28, emissive: new THREE.Color(0x882200), emissiveIntensity: 0.35 });
    const plateRedMat = new THREE.MeshStandardMaterial({ color: 0xd92632, metalness: 0.22, roughness: 0.36 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 });
    const ropeTex = makeBraidedRopeTexture(THREE);
    const ropeMat = new THREE.MeshStandardMaterial({ map: ropeTex, bumpMap: ropeTex, bumpScale: 0.014, color: 0x383e4d, roughness: 0.88, metalness: 0.05 });

    const primTex = makeMuscleFiberTexture(THREE, true);
    const secTex = makeMuscleFiberTexture(THREE, false);
    const primaryMuscleMat = new THREE.MeshStandardMaterial({
      map: primTex, bumpMap: primTex, bumpScale: 0.014, color: 0xff3b2f,
      emissive: new THREE.Color(0xff1e14), emissiveIntensity: 0.35, metalness: 0.22, roughness: 0.34
    });
    const secondaryMuscleMat = new THREE.MeshStandardMaterial({
      map: secTex, color: 0xd95843, emissive: new THREE.Color(0xa82a16),
      emissiveIntensity: 0.15, metalness: 0.22, roughness: 0.44
    });

    const matFor = (...zones) => {
      if (zones.some((z) => pSet.has(z))) return primaryMuscleMat;
      if (zones.some((z) => sSet.has(z))) return secondaryMuscleMat;
      return skinMat;
    };

    const addPart = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.rotation.set(rx, ry, rz);
      parent.add(m);
      return m;
    };

    const sph = new THREE.SphereGeometry(1, 24, 18);
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 22);
    const box = new THREE.BoxGeometry(1, 1, 1);

    // Helper dinamic pentru cabluri, funii și pârghii între 2 puncte 3D
    const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
    const upAxis = new THREE.Vector3(0, 1, 0);
    const tmpDir = new THREE.Vector3();

    function createDynamicLink(radius, mat) {
      const m = new THREE.Mesh(unitCylGeo, mat);
      m.userData.radius = radius;
      stageGroup.add(m);
      return m;
    }

    function updateDynamicLink(mesh, pA, pB) {
      tmpDir.subVectors(pB, pA);
      const dist = tmpDir.length();
      if (dist < 0.002) { mesh.visible = false; return; }
      mesh.visible = true;
      mesh.position.copy(pA).addScaledVector(tmpDir, 0.5);
      const r = mesh.userData.radius || 0.008;
      mesh.scale.set(r, dist, r);
      mesh.quaternion.setFromUnitVectors(upAxis, tmpDir.normalize());
    }

    function getStagePos(obj, outVec) {
      obj.getWorldPosition(outVec);
      stageGroup.worldToLocal(outVec);
      return outVec;
    }

    // ------------------------------------------------------------------------
    // A. SPORTIV ATLETIC (constructor comun cu scannerul: body-builder.js)
    // ------------------------------------------------------------------------
    let bodyMod;
    try { bodyMod = await import("./body-builder.js"); } catch (err) { renderer.dispose(); return false; }
    const { athlete, pelvis, torso, head, leftArm, rightArm, leftLeg, rightLeg } = bodyMod.createAthlete(THREE, { matFor, skinMat, shortsMat, darkSkinMat, hairMat });
    stageGroup.add(athlete);

    // ------------------------------------------------------------------------
    // B. CONSTRUCTOR DE APARATE 3D REALE (TURNURI DE SCRIPETE, STIVE, RACK-URI)
    // ------------------------------------------------------------------------
    const equipGroup = new THREE.Group();
    stageGroup.add(equipGroup);

    const animatedTowers = [];
    const dynamicUpdaters = [];

    // Turn complet de scripete (Cadru oțel + Stivă mobilă + Pin portocaliu + Roată scripete)
    function buildCableTower(x, z, pulleyY, faceDirZ = -1, boomToZ = null) {
      const tg = new THREE.Group();
      equipGroup.add(tg);

      // Bază solidă & piloni verticali
      addPart(tg, box, frameMat, x, 0.03, z, 0.44, 0.06, 0.42);
      addPart(tg, box, frameMat, x - 0.19, 1.12, z, 0.055, 2.24, 0.065);
      addPart(tg, box, frameMat, x + 0.19, 1.12, z, 0.055, 2.24, 0.065);
      addPart(tg, box, frameMat, x, 2.24, z, 0.46, 0.07, 0.12);

      // Bare cromate de ghidaj pentru stiva de greutăți
      addPart(tg, cyl, chromeMat, x - 0.1, 1.12, z, 0.009, 2.16, 0.009);
      addPart(tg, cyl, chromeMat, x + 0.1, 1.12, z, 0.009, 2.16, 0.009);

      // Plăci fixe jos (baza stivei)
      for (let i = 0; i < 4; i++) {
        addPart(tg, box, stackPlateMat, x, 0.11 + i * 0.062, z, 0.28, 0.046, 0.15);
      }

      // Stivă MOBILĂ de greutăți (urcă și coboară live la fiecare repetare!)
      const movingStack = new THREE.Group();
      const stackBaseY = 0.38;
      movingStack.position.set(x, stackBaseY, z);
      tg.add(movingStack);
      for (let i = 0; i < 7; i++) {
        addPart(movingStack, box, stackPlateMat, 0, i * 0.062, 0, 0.28, 0.046, 0.15);
      }
      // Pin portocaliu selector greutate
      addPart(movingStack, cyl, accentMat, 0, 0.18, faceDirZ * 0.095, 0.018, 0.08, 0.018, Math.PI / 2, 0, 0);

      // Braț superior (opțional, ex. pentru Lat Pulldown)
      let pZ = z + faceDirZ * 0.17;
      if (boomToZ !== null) {
        const boomLen = Math.abs(boomToZ - z);
        addPart(tg, box, frameMat, x, 2.24, (z + boomToZ) / 2, 0.07, 0.07, boomLen + 0.1);
        pZ = boomToZ;
      }

      // Carcasă scripete & Roată rotativă
      addPart(tg, box, frameMat, x, pulleyY, pZ - faceDirZ * 0.05, 0.05, 0.14, 0.14);
      const pulleyWheel = new THREE.Group();
      pulleyWheel.position.set(x, pulleyY, pZ);
      tg.add(pulleyWheel);
      addPart(pulleyWheel, new THREE.TorusGeometry(0.068, 0.016, 12, 28), chromeMat, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2, 0);
      addPart(pulleyWheel, cyl, accentMat, 0, 0, 0, 0.022, 0.048, 0.022, 0, 0, Math.PI / 2);

      // Cablu vertical intern spre stiva mobilă
      const stackCable = createDynamicLink(0.0055, cableMat);
      const pulleyPos = new THREE.Vector3(x, pulleyY, pZ);
      const topAnchor = new THREE.Vector3(x, 2.18, z);

      const towerObj = { tg, movingStack, stackBaseY, pulleyWheel, pulleyPos, topAnchor, stackCable };
      animatedTowers.push(towerObj);
      return towerObj;
    }

    // Atașează cablu + FUNIE 3D ÎMPLETITĂ din scripete direct în ambele mâini!
    function attachRopeSystemToTower(tower) {
      const mainCable = createDynamicLink(0.006, cableMat);
      const ropeL = createDynamicLink(0.016, ropeMat);
      const ropeR = createDynamicLink(0.016, ropeMat);

      const carabiner = addPart(stageGroup, sph, chromeMat, 0, 0, 0, 0.026, 0.026, 0.026);
      const knobL = addPart(stageGroup, cyl, gripMat, 0, 0, 0, 0.028, 0.045, 0.028);
      const knobR = addPart(stageGroup, cyl, gripMat, 0, 0, 0, 0.028, 0.045, 0.028);

      const posL = new THREE.Vector3();
      const posR = new THREE.Vector3();
      const mid = new THREE.Vector3();
      const knot = new THREE.Vector3();

      dynamicUpdaters.push(() => {
        getStagePos(leftArm.hand, posL);
        getStagePos(rightArm.hand, posR);
        mid.lerpVectors(posL, posR, 0.5);
        knot.lerpVectors(mid, tower.pulleyPos, 0.24);
        // Păstrăm o lungime realistă de funie (~0.18-0.28m)
        tmpDir.subVectors(tower.pulleyPos, mid);
        if (tmpDir.length() > 0.24) {
          knot.copy(mid).addScaledVector(tmpDir.normalize(), 0.22);
        }
        carabiner.position.copy(knot);
        knobL.position.copy(posL);
        knobR.position.copy(posR);

        updateDynamicLink(mainCable, tower.pulleyPos, knot);
        updateDynamicLink(ropeL, knot, posL);
        updateDynamicLink(ropeR, knot, posR);
      });
    }

    // Atașează un singur cablu dintr-un scripete la o mână (sau mâner D)
    function attachSingleCableToHand(tower, handObj) {
      const cable = createDynamicLink(0.006, cableMat);
      const handle = addPart(stageGroup, box, gripMat, 0, 0, 0, 0.032, 0.11, 0.032);
      const posH = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(handObj, posH);
        handle.position.copy(posH);
        updateDynamicLink(cable, tower.pulleyPos, posH);
      });
    }

    // Construiește o bară 3D (Olimpică / Lat Bar / Bară EZ W-shaped)
    function build3DBar(styleType = "olympic", plateR = 0.21) {
      const g = new THREE.Group();
      if (styleType === "ez") {
        // Bară EZ reală în formă de W!
        addPart(g, cyl, chromeMat, -0.34, 0, 0, 0.016, 0.26, 0.016, 0, 0, Math.PI / 2);
        addPart(g, cyl, chromeMat, -0.14, 0.025, 0, 0.016, 0.2, 0.016, 0, 0, Math.PI / 2 - 0.34);
        addPart(g, cyl, chromeMat,  0.14, 0.025, 0, 0.016, 0.2, 0.016, 0, 0, Math.PI / 2 + 0.34);
        addPart(g, cyl, chromeMat,  0.34, 0, 0, 0.016, 0.26, 0.016, 0, 0, Math.PI / 2);
        [-1, 1].forEach((d) => {
          addPart(g, cyl, plateRedMat, d * 0.44, 0, 0, 0.125, 0.048, 0.125, 0, 0, Math.PI / 2);
        });
      } else if (styleType === "lat") {
        addPart(g, cyl, chromeMat, 0, 0, 0, 0.016, 0.86, 0.016, 0, 0, Math.PI / 2);
        addPart(g, cyl, gripMat, -0.52, -0.055, 0, 0.02, 0.24, 0.02, 0, 0, Math.PI / 2 + 0.45);
        addPart(g, cyl, gripMat,  0.52, -0.055, 0, 0.02, 0.24, 0.02, 0, 0, Math.PI / 2 - 0.45);
      } else {
        addPart(g, cyl, chromeMat, 0, 0, 0, 0.017, 1.56, 0.017, 0, 0, Math.PI / 2);
        [-1, 1].forEach((d) => {
          addPart(g, cyl, plateRedMat, d * 0.62, 0, 0, plateR, 0.055, plateR, 0, 0, Math.PI / 2);
          addPart(g, cyl, accentMat, d * 0.68, 0, 0, 0.042, 0.04, 0.042, 0, 0, Math.PI / 2);
        });
      }
      return g;
    }

    function build3DDumbbell() {
      const g = new THREE.Group();
      addPart(g, cyl, chromeMat, 0, 0, 0, 0.015, 0.17, 0.015, 0, 0, Math.PI / 2);
      [-1, 1].forEach((d) => {
        addPart(g, cyl, plateRedMat, d * 0.088, 0, 0, 0.068, 0.052, 0.068, 0, 0, Math.PI / 2);
      });
      return g;
    }

    // ------------------------------------------------------------------------
    // C. MONTAREA APARATULUI 3D EXACT PENTRU EXERCIȚIUL CURENT
    // ------------------------------------------------------------------------
    const sc = spec.scene;
    const mode = spec.mode;
    let handLockedBar = null;
    let customSled = null;
    let assistPad = null;
    let abWheel = null;

    if (sc === "straight_arm_pulldown" || sc === "tricep_pushdown") {
      // Turn scripete în față cu roată sus + FUNIE 3D împletită!
      const tower = buildCableTower(0, 0.92, 2.04, -1);
      attachRopeSystemToTower(tower);
    } else if (sc === "face_pull") {
      const tower = buildCableTower(0, 0.94, 1.56, -1);
      attachRopeSystemToTower(tower);
    } else if (sc === "overhead_tricep_ext") {
      const tower = buildCableTower(0, -0.82, 1.44, 1);
      attachRopeSystemToTower(tower);
    } else if (sc === "lat_pulldown") {
      const tower = buildCableTower(0, 0.78, 2.16, -1, 0.06);
      // Bancă + suport genunchi
      addPart(equipGroup, box, padMat, 0, 0.48, -0.06, 0.36, 0.08, 0.44);
      addPart(equipGroup, box, frameMat, 0, 0.24, -0.06, 0.08, 0.48, 0.08);
      addPart(equipGroup, cyl, padMat, 0, 0.72, 0.24, 0.055, 0.44, 0.055, 0, 0, Math.PI / 2);
      addPart(equipGroup, box, frameMat, 0, 0.48, 0.24, 0.06, 0.48, 0.06);

      handLockedBar = build3DBar("lat");
      stageGroup.add(handLockedBar);
      const latCable = createDynamicLink(0.006, cableMat);
      const midV = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        midV.copy(handLockedBar.position);
        updateDynamicLink(latCable, tower.pulleyPos, midV);
      });
    } else if (sc === "seated_cable_row") {
      const tower = buildCableTower(0, 1.04, 0.9, -1);
      // Bancă lungă + suport picioare înclinat
      addPart(equipGroup, box, padMat, 0, 0.48, -0.26, 0.36, 0.09, 0.76);
      addPart(equipGroup, box, frameMat, 0, 0.24, -0.45, 0.08, 0.48, 0.08);
      addPart(equipGroup, box, frameMat, 0, 0.24, 0.04, 0.08, 0.48, 0.08);
      addPart(equipGroup, box, frameMat, 0, 0.04, 0.42, 0.14, 0.06, 1.25);
      addPart(equipGroup, box, chromeMat, -0.14, 0.48, 0.56, 0.13, 0.28, 0.03, -0.32);
      addPart(equipGroup, box, chromeMat,  0.14, 0.48, 0.56, 0.13, 0.28, 0.03, -0.32);

      // Mâner V + Cablu dinamic
      const rowCable = createDynamicLink(0.006, cableMat);
      const vBar = addPart(stageGroup, box, chromeMat, 0, 0, 0, 0.22, 0.12, 0.04);
      const pL = new THREE.Vector3(), pR = new THREE.Vector3(), mid = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(leftArm.hand, pL);
        getStagePos(rightArm.hand, pR);
        mid.lerpVectors(pL, pR, 0.5);
        vBar.position.copy(mid);
        updateDynamicLink(rowCable, tower.pulleyPos, mid);
      });
    } else if (sc === "cable_fly") {
      if (mode === "pecdeck") {
        // Aparat Pec Deck complet cu pârghii articulate!
        buildCableTower(0, -0.68, 1.95, 1);
        addPart(equipGroup, box, padMat, 0, 0.48, -0.02, 0.38, 0.08, 0.42);
        addPart(equipGroup, box, padMat, 0, 0.96, -0.18, 0.3, 0.68, 0.08);
        addPart(equipGroup, box, frameMat, 0, 0.24, -0.04, 0.09, 0.48, 0.09);
        const pivotL = new THREE.Vector3(-0.34, 1.82, -0.18);
        const pivotR = new THREE.Vector3( 0.34, 1.82, -0.18);
        addPart(equipGroup, box, frameMat, 0, 1.84, -0.26, 0.78, 0.08, 0.45);
        const armL = createDynamicLink(0.022, frameMat);
        const armR = createDynamicLink(0.022, frameMat);
        const gripL = addPart(stageGroup, cyl, gripMat, 0, 0, 0, 0.026, 0.24, 0.026);
        const gripR = addPart(stageGroup, cyl, gripMat, 0, 0, 0, 0.026, 0.24, 0.026);
        const pL = new THREE.Vector3(), pR = new THREE.Vector3();
        dynamicUpdaters.push(() => {
          getStagePos(leftArm.hand, pL);
          getStagePos(rightArm.hand, pR);
          gripL.position.copy(pL); gripR.position.copy(pR);
          updateDynamicLink(armL, pivotL, pL);
          updateDynamicLink(armR, pivotR, pR);
        });
      } else {
        // Dual Cable Crossover (2 turnuri stânga + dreapta cu cabluri vii!)
        const pY = mode === "high" ? 2.02 : 1.38;
        const tL = buildCableTower(-1.12, -0.05, pY, 1);
        const tR = buildCableTower( 1.12, -0.05, pY, 1);
        addPart(equipGroup, box, frameMat, 0, 2.24, -0.05, 2.35, 0.07, 0.09);
        attachSingleCableToHand(tL, leftArm.hand);
        attachSingleCableToHand(tR, rightArm.hand);
      }
    } else if (sc === "chest_press_machine" || (sc === "incline_press" && mode === "machine") || (sc === "overhead_press" && mode === "machine")) {
      // Aparat complet de Împins (Turn greutăți + Scaun + Spătar + Brațe metalice articulate)
      buildCableTower(0, -0.78, 1.85, 1);
      addPart(equipGroup, box, padMat, 0, 0.46, 0.1, 0.38, 0.09, 0.44);
      addPart(equipGroup, box, frameMat, 0, 0.23, 0.1, 0.09, 0.46, 0.09);
      const backTilt = sc === "incline_press" ? 0.55 : 0.1;
      addPart(equipGroup, box, padMat, 0, 0.88, -0.14, 0.34, 0.68, 0.08, backTilt);
      const pivotL = new THREE.Vector3(-0.36, 1.62, -0.42);
      const pivotR = new THREE.Vector3( 0.36, 1.62, -0.42);
      addPart(equipGroup, box, frameMat, 0, 1.64, -0.46, 0.82, 0.08, 0.12);
      const leverL = createDynamicLink(0.024, frameMat);
      const leverR = createDynamicLink(0.024, frameMat);
      const gL = addPart(stageGroup, cyl, accentMat, 0, 0, 0, 0.025, 0.18, 0.025, 0, 0, Math.PI / 2);
      const gR = addPart(stageGroup, cyl, accentMat, 0, 0, 0, 0.025, 0.18, 0.025, 0, 0, Math.PI / 2);
      const pL = new THREE.Vector3(), pR = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(leftArm.hand, pL);
        getStagePos(rightArm.hand, pR);
        gL.position.copy(pL); gR.position.copy(pR);
        updateDynamicLink(leverL, pivotL, pL);
        updateDynamicLink(leverR, pivotR, pR);
      });
    } else if (sc === "rear_delt_fly") {
      buildCableTower(0, 0.72, 1.85, -1);
      addPart(equipGroup, box, padMat, 0, 0.48, -0.02, 0.36, 0.08, 0.42);
      addPart(equipGroup, box, padMat, 0, 0.96, 0.18, 0.28, 0.62, 0.08);
      addPart(equipGroup, box, frameMat, 0, 0.24, -0.02, 0.08, 0.48, 0.08);
      const pivotL = new THREE.Vector3(-0.32, 1.78, 0.22);
      const pivotR = new THREE.Vector3( 0.32, 1.78, 0.22);
      const armL = createDynamicLink(0.022, frameMat);
      const armR = createDynamicLink(0.022, frameMat);
      const pL = new THREE.Vector3(), pR = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(leftArm.hand, pL); getStagePos(rightArm.hand, pR);
        updateDynamicLink(armL, pivotL, pL); updateDynamicLink(armR, pivotR, pR);
      });
    } else if (sc === "lateral_raise" && mode === "cable") {
      const tower = buildCableTower(-0.98, 0, 0.36, 1);
      attachSingleCableToHand(tower, rightArm.hand);
    } else if (sc === "bench_press" || sc === "skullcrusher") {
      // Bancă plată + Cadru olimpic cu suporturi
      addPart(equipGroup, box, padMat, 0, 0.46, 0.04, 0.34, 0.08, 1.24);
      addPart(equipGroup, box, frameMat, 0, 0.23, -0.44, 0.08, 0.46, 0.08);
      addPart(equipGroup, box, frameMat, 0, 0.23,  0.46, 0.08, 0.46, 0.08);
      if (sc === "bench_press") {
        addPart(equipGroup, box, frameMat, -0.52, 0.66, -0.52, 0.06, 1.32, 0.06);
        addPart(equipGroup, box, frameMat,  0.52, 0.66, -0.52, 0.06, 1.32, 0.06);
        addPart(equipGroup, box, frameMat, 0, 0.04, -0.52, 1.12, 0.06, 0.14);
      }
      handLockedBar = build3DBar(sc === "skullcrusher" ? "ez" : "olympic", 0.21);
      stageGroup.add(handLockedBar);
    } else if (sc === "incline_press") {
      addPart(equipGroup, box, padMat, 0, 0.68, -0.18, 0.34, 0.08, 0.72, 0.62);
      addPart(equipGroup, box, padMat, 0, 0.44,  0.22, 0.34, 0.08, 0.38);
      addPart(equipGroup, box, frameMat, 0, 0.22, 0.12, 0.08, 0.44, 0.08);
      leftArm.hand.add(build3DDumbbell());
      rightArm.hand.add(build3DDumbbell());
    } else if (sc === "pullup" || sc === "hanging_leg_raise") {
      // Power Tower complet + Perna de asistare mobilă dacă e Assisted
      addPart(equipGroup, box, frameMat, -0.68, 1.14, 0, 0.065, 2.28, 0.065);
      addPart(equipGroup, box, frameMat,  0.68, 1.14, 0, 0.065, 2.28, 0.065);
      addPart(equipGroup, box, frameMat, -0.68, 0.03, 0, 0.08, 0.06, 0.85);
      addPart(equipGroup, box, frameMat,  0.68, 0.03, 0, 0.08, 0.06, 0.85);
      addPart(equipGroup, cyl, chromeMat, 0, 2.26, 0, 0.022, 1.46, 0.022, 0, 0, Math.PI / 2);
      if (mode === "assisted") {
        buildCableTower(0, -0.68, 1.95, 1);
        assistPad = addPart(equipGroup, box, padMat, 0, 0.56, 0.08, 0.44, 0.07, 0.32);
      }
    } else if (sc === "dips") {
      addPart(equipGroup, box, frameMat, -0.36, 0.58, 0, 0.055, 1.16, 0.055);
      addPart(equipGroup, box, frameMat,  0.36, 0.58, 0, 0.055, 1.16, 0.055);
      addPart(equipGroup, box, frameMat, 0, 0.03, -0.22, 0.86, 0.06, 0.65);
      addPart(equipGroup, cyl, chromeMat, -0.36, 1.16, 0.05, 0.024, 0.72, 0.024, Math.PI / 2, 0, 0);
      addPart(equipGroup, cyl, chromeMat,  0.36, 1.16, 0.05, 0.024, 0.72, 0.024, Math.PI / 2, 0, 0);
    } else if (sc === "squat") {
      // Squat Rack cu stâlpi & bare de siguranță + Bară pe umeri
      addPart(equipGroup, box, frameMat, -0.62, 1.05, -0.18, 0.065, 2.1, 0.065);
      addPart(equipGroup, box, frameMat,  0.62, 1.05, -0.18, 0.065, 2.1, 0.065);
      addPart(equipGroup, box, frameMat, -0.62, 0.68,  0.14, 0.05, 0.05, 0.64);
      addPart(equipGroup, box, frameMat,  0.62, 0.68,  0.14, 0.05, 0.05, 0.64);
      const squatBar = build3DBar("olympic", 0.22);
      squatBar.position.set(0, 0.47, -0.11);
      torso.add(squatBar);
    } else if (sc === "hack_squat") {
      // Hack Squat: cadru pe șine, spătar înclinat, perne de umăr, mânere și discuri pe coarnele saniei
      const A = 0.6; // înclinarea șinelor față de verticală
      const rails = new THREE.Group(); rails.position.set(0, 0.98, -0.5); rails.rotation.x = -A; equipGroup.add(rails);
      [-1, 1].forEach((d) => {
        addPart(rails, box, frameMat, d * 0.38, 0, -0.1, 0.08, 2.2, 0.1);
        addPart(rails, cyl, chromeMat, d * 0.27, 0, -0.04, 0.02, 2.1, 0.02);
        addPart(equipGroup, box, frameMat, d * 0.42, 0.04, -0.2, 0.1, 0.08, 1.7);
        addPart(equipGroup, box, accentMat, d * 0.34, 0.34, 0.12, 0.05, 0.05, 0.22, 0.6);
      });
      addPart(rails, box, frameMat, 0, 1.08, -0.1, 0.84, 0.08, 0.12);
      addPart(equipGroup, box, frameMat, 0, 0.04, 0.55, 0.92, 0.08, 0.14);
      addPart(equipGroup, box, padMat, 0, 0.26, 0.5, 0.64, 0.05, 0.6, -0.42);
      addPart(equipGroup, box, chromeMat, 0, 0.36, 0.74, 0.6, 0.015, 0.015);
      customSled = new THREE.Group(); customSled.rotation.x = -A; equipGroup.add(customSled);
      addPart(customSled, box, padMat, 0, 0, 0, 0.44, 0.86, 0.09);
      [-1, 1].forEach((d) => {
        addPart(customSled, box, padMat, d * 0.215, 0.38, 0.12, 0.16, 0.22, 0.1);
        addPart(customSled, cyl, chromeMat, d * 0.3, 0.08, 0.1, 0.014, 0.2, 0.014, Math.PI / 2, 0, 0);
        addPart(customSled, cyl, chromeMat, d * 0.48, -0.16, -0.16, 0.02, 0.5, 0.02, 0, 0, Math.PI / 2);
        [0, 1, 2].forEach((k) => addPart(customSled, cyl, k === 2 ? stackPlateMat : plateRedMat, d * (0.4 + k * 0.058), -0.16, -0.16, 0.19 - k * 0.012, 0.05, 0.19 - k * 0.012, 0, 0, Math.PI / 2));
      });
    } else if (sc === "leg_press") {
      // Presă 45°: sanie pe șine aliniată cu șoldurile atletului (IK în applyPose), spătar+șezut, coarne cu discuri
      const R = Math.PI / 4, H = { y: 0.493, z: -0.171 }; // poziția șoldului (pelvis la y .52, z -.2, înclinat -0.82)
      const inc = new THREE.Group(); inc.position.set(0, H.y + 0.389, H.z + 0.389); inc.rotation.x = -R; equipGroup.add(inc);
      [-1, 1].forEach((d) => {
        addPart(inc, box, frameMat, d * 0.4, 0, 0, 0.1, 0.12, 2.1);
        addPart(inc, cyl, chromeMat, d * 0.4, 0.075, 0, 0.02, 2.05, 0.02, Math.PI / 2, 0, 0);
        addPart(equipGroup, box, frameMat, d * 0.4, 0.04, 0.0, 0.1, 0.08, 2.1);
        addPart(equipGroup, box, frameMat, d * 0.4, 0.34, 0.95, 0.07, 0.64, 0.08);
        addPart(equipGroup, box, accentMat, d * 0.4, 0.52, -0.2, 0.05, 0.05, 0.2, -R);
        addPart(equipGroup, box, gripMat, d * 0.3, 0.6, -0.5, 0.04, 0.04, 0.3);
      });
      addPart(equipGroup, box, frameMat, 0, 0.04, 0.95, 0.9, 0.08, 0.14);
      addPart(equipGroup, box, frameMat, 0, 0.04, -0.6, 0.9, 0.08, 0.14);
      addPart(equipGroup, box, padMat, 0, 0.645, -0.466, 0.46, 0.7, 0.1, -0.82);        // spătar (aliniat cu trunchiul)
      addPart(equipGroup, box, padMat, 0, 0.36, -0.12, 0.46, 0.08, 0.42);                // șezut
      addPart(equipGroup, box, frameMat, 0, 0.18, -0.2, 0.5, 0.32, 0.6);                 // bloc scaun
      addPart(equipGroup, box, frameMat, 0, 0.2, -0.55, 0.3, 0.3, 0.2);
      customSled = new THREE.Group(); customSled.rotation.x = -R; equipGroup.add(customSled);
      addPart(customSled, box, chromeMat, 0, 0, 0, 0.8, 0.54, 0.045);
      addPart(customSled, box, gripMat, 0, 0, -0.026, 0.78, 0.5, 0.012);
      [-1, 1].forEach((d) => {
        addPart(customSled, box, frameMat, d * 0.4, 0, 0.0, 0.14, 0.24, 0.16);
        addPart(customSled, cyl, chromeMat, d * 0.4, 0.2, 0.3, 0.022, 0.56, 0.022, Math.PI / 2, 0, 0);
        [0, 1, 2, 3].forEach((k) => addPart(customSled, cyl, k === 3 ? stackPlateMat : plateRedMat, d * 0.4, 0.2, 0.12 + k * 0.1, 0.22 - k * 0.012, 0.06, 0.22 - k * 0.012, Math.PI / 2, 0, 0));
      });
    } else if (sc === "leg_extension" || sc === "seated_leg_curl") {
      // Aparat Extensii / Flexii picioare cu stivă de greutăți + rolă mobilă la glezne!
      buildCableTower(-0.74, -0.05, 1.55, 1);
      addPart(equipGroup, box, padMat, 0, 0.48, -0.04, 0.4, 0.09, 0.48);
      addPart(equipGroup, box, padMat, 0, 0.92, -0.26, 0.36, 0.64, 0.08, 0.12);
      addPart(equipGroup, box, frameMat, 0, 0.24, -0.06, 0.1, 0.48, 0.1);
      if (sc === "seated_leg_curl") {
        addPart(equipGroup, cyl, padMat, 0, 0.68, 0.14, 0.058, 0.42, 0.058, 0, 0, Math.PI / 2);
      }
      const pivotKnee = new THREE.Vector3(-0.22, 0.5, 0.32);
      const leverArm = createDynamicLink(0.02, frameMat);
      const shinRoller = addPart(stageGroup, cyl, accentMat, 0, 0, 0, 0.052, 0.44, 0.052, 0, 0, Math.PI / 2);
      const aL = new THREE.Vector3(), aR = new THREE.Vector3(), midA = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(leftLeg.ankle, aL); getStagePos(rightLeg.ankle, aR);
        midA.lerpVectors(aL, aR, 0.5);
        midA.z += sc === "leg_extension" ? 0.07 : -0.07;
        shinRoller.position.copy(midA);
        updateDynamicLink(leverArm, pivotKnee, midA);
      });
    } else if (sc === "lying_leg_curl") {
      buildCableTower(-0.78, 0.1, 1.45, 1);
      addPart(equipGroup, box, padMat, 0, 0.46, 0, 0.38, 0.09, 1.38);
      addPart(equipGroup, box, frameMat, 0, 0.23, -0.42, 0.09, 0.46, 0.09);
      addPart(equipGroup, box, frameMat, 0, 0.23,  0.42, 0.09, 0.46, 0.09);
      const pivot = new THREE.Vector3(-0.22, 0.48, 0.45);
      const lever = createDynamicLink(0.02, frameMat);
      const roller = addPart(stageGroup, cyl, accentMat, 0, 0, 0, 0.05, 0.42, 0.05, 0, 0, Math.PI / 2);
      const aL = new THREE.Vector3(), aR = new THREE.Vector3(), midA = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(leftLeg.ankle, aL); getStagePos(rightLeg.ankle, aR);
        midA.lerpVectors(aL, aR, 0.5); midA.y += 0.07;
        roller.position.copy(midA);
        updateDynamicLink(lever, pivot, midA);
      });
    } else if (sc === "adductor_machine") {
      buildCableTower(0, -0.78, 1.65, 1);
      addPart(equipGroup, box, padMat, 0, 0.48, -0.04, 0.4, 0.09, 0.46);
      addPart(equipGroup, box, padMat, 0, 0.9, -0.25, 0.36, 0.62, 0.08, 0.12);
      addPart(equipGroup, box, frameMat, 0, 0.24, -0.06, 0.1, 0.48, 0.1);
      const padL = addPart(stageGroup, box, accentMat, 0, 0, 0, 0.06, 0.16, 0.22);
      const padR = addPart(stageGroup, box, accentMat, 0, 0, 0, 0.06, 0.16, 0.22);
      const kL = new THREE.Vector3(), kR = new THREE.Vector3();
      dynamicUpdaters.push(() => {
        getStagePos(leftLeg.knee, kL); getStagePos(rightLeg.knee, kR);
        padL.position.set(kL.x + 0.06, kL.y, kL.z);
        padR.position.set(kR.x - 0.06, kR.y, kR.z);
      });
    } else if (sc === "calf_raise") {
      buildCableTower(0, -0.68, 1.85, 1);
      addPart(equipGroup, box, frameMat, 0, 0.06, 0.08, 0.46, 0.12, 0.26);
      customSled = new THREE.Group();
      equipGroup.add(customSled);
      addPart(customSled, box, padMat, -0.17, 0, 0, 0.12, 0.08, 0.28);
      addPart(customSled, box, padMat,  0.17, 0, 0, 0.12, 0.08, 0.28);
      addPart(customSled, box, frameMat, 0, 0.05, -0.26, 0.46, 0.06, 0.46);
    } else if (sc === "hyperextension") {
      // Bancă Roman Chair 45° reală
      addPart(equipGroup, box, frameMat, 0, 0.56, -0.15, 0.1, 1.18, 0.08, 0.68);
      addPart(equipGroup, box, padMat, 0, 0.94, 0.08, 0.42, 0.12, 0.24, 0.45);
      addPart(equipGroup, cyl, padMat, 0, 0.24, -0.44, 0.05, 0.44, 0.05, 0, 0, Math.PI / 2);
      addPart(equipGroup, box, frameMat, 0, 0.03, -0.12, 0.56, 0.06, 0.95);
    } else if (sc === "deadlift" || sc === "bent_over_row" || sc === "overhead_press") {
      if (mode === "supported") {
        addPart(equipGroup, box, padMat, 0, 0.88, 0.24, 0.34, 0.56, 0.08, -0.62);
        addPart(equipGroup, box, frameMat, 0, 0.44, 0.34, 0.09, 0.88, 0.09);
      } else if (mode === "db" && sc === "bent_over_row") {
        addPart(equipGroup, box, padMat, 0, 0.48, 0.34, 0.34, 0.08, 0.86);
        addPart(equipGroup, box, frameMat, 0, 0.24, 0.34, 0.08, 0.48, 0.08);
      }
      if (mode === "db") {
        if (sc === "overhead_press") {
          addPart(equipGroup, box, padMat, 0, 0.48, -0.02, 0.36, 0.08, 0.44);
          addPart(equipGroup, box, padMat, 0, 0.88, -0.22, 0.32, 0.62, 0.08, 0.08);
        }
        leftArm.hand.add(build3DDumbbell());
        rightArm.hand.add(build3DDumbbell());
      } else {
        handLockedBar = build3DBar("olympic", sc === "overhead_press" ? 0.16 : 0.22);
        stageGroup.add(handLockedBar);
      }
    } else if (sc === "preacher_curl") {
      // Bancă Preacher / Aparat Scott
      if (mode === "machine") buildCableTower(0, 0.78, 1.35, -1);
      addPart(equipGroup, box, padMat, 0, 0.48, -0.18, 0.36, 0.08, 0.38);
      addPart(equipGroup, box, padMat, 0, 0.94, 0.26, 0.48, 0.34, 0.07, -0.58);
      addPart(equipGroup, box, frameMat, 0, 0.48, 0.28, 0.09, 0.92, 0.09);
      addPart(equipGroup, box, frameMat, 0, 0.24, -0.18, 0.09, 0.48, 0.09);
      handLockedBar = build3DBar("ez");
      stageGroup.add(handLockedBar);
    } else if (sc === "bicep_curl") {
      if (mode === "ez") {
        handLockedBar = build3DBar("ez");
        stageGroup.add(handLockedBar);
      } else {
        leftArm.hand.add(build3DDumbbell());
        rightArm.hand.add(build3DDumbbell());
      }
    } else if (sc === "lateral_raise" || sc === "front_raise") {
      leftArm.hand.add(build3DDumbbell());
      rightArm.hand.add(build3DDumbbell());
    } else if (sc === "pushups") {
      addPart(equipGroup, box, padMat, 0, 0.02, 0, 0.85, 0.03, 1.55);
    } else if (sc === "cable_crunch") {
      const tower = buildCableTower(0, 0.95, 2.04, -1);
      attachRopeSystemToTower(tower);
      addPart(equipGroup, box, padMat, 0, 0.015, -0.55, 0.55, 0.03, 1.1);
    } else if (sc === "ab_crunch_machine") {
      buildCableTower(0, -0.8, 1.45, 1);
      addPart(equipGroup, box, padMat, 0, 0.46, 0.0, 0.4, 0.09, 0.46);
      addPart(equipGroup, box, padMat, 0, 0.84, -0.28, 0.34, 0.56, 0.08, 0.06);
      addPart(equipGroup, box, frameMat, 0, 0.23, -0.02, 0.1, 0.46, 0.1);
      addPart(equipGroup, box, frameMat, 0, 1.12, -0.34, 0.84, 0.06, 0.1);
      addPart(torso, box, padMat, 0, 0.36, 0.17, 0.32, 0.24, 0.08);
      [-1, 1].forEach((d) => addPart(torso, cyl, gripMat, d * 0.2, 0.3, 0.19, 0.016, 0.1, 0.016, Math.PI / 2, 0, 0));
    } else if (sc === "plank") {
      addPart(equipGroup, box, accentMat, 0, 0.012, 0.0, 0.7, 0.024, 2.0);
      addPart(equipGroup, box, padMat, 0, 0.026, 0, 0.66, 0.004, 1.96);
    } else if (sc === "ab_wheel") {
      addPart(equipGroup, box, accentMat, 0, 0.012, 0.2, 0.7, 0.024, 2.2);
      abWheel = new THREE.Group(); stageGroup.add(abWheel);
      addPart(abWheel, cyl, frameMat, 0, 0.09, 0, 0.09, 0.09, 0.09, 0, 0, Math.PI / 2);
      addPart(abWheel, cyl, chromeMat, 0, 0.09, 0, 0.02, 0.22, 0.02, 0, 0, Math.PI / 2);
      abWheel.position.set(0, 0, 0.35);
    }

    // ------------------------------------------------------------------------
    // D. CINEMATICĂ 3D PRECIZATĂ (CU ROTAȚII LATERALE CORECTE STÂNGA / DREAPTA)
    // ------------------------------------------------------------------------
    function applyPose(p) {
      athlete.position.set(0, 0, 0);
      athlete.rotation.set(0, 0, 0);
      pelvis.position.set(0, 0.96, 0);
      pelvis.rotation.set(0, 0, 0);
      torso.rotation.set(0, 0, 0);
      leftArm.shoulder.rotation.set(0, 0, -0.1);
      rightArm.shoulder.rotation.set(0, 0, 0.1);
      leftArm.elbow.rotation.set(-0.15, 0, 0);
      rightArm.elbow.rotation.set(-0.15, 0, 0);
      leftLeg.hip.rotation.set(0, 0, 0);
      rightLeg.hip.rotation.set(0, 0, 0);
      leftLeg.knee.rotation.set(0, 0, 0);
      rightLeg.knee.rotation.set(0, 0, 0);

      if (sc === "straight_arm_pulldown") {
        athlete.position.set(0, 0, -0.22);
        torso.rotation.x = 0.28;
        leftArm.shoulder.rotation.set(-2.22 + p * 1.85, 0, -0.06);
        rightArm.shoulder.rotation.set(-2.22 + p * 1.85, 0,  0.06);
        leftArm.elbow.rotation.x = -0.14; rightArm.elbow.rotation.x = -0.14;
      } else if (sc === "tricep_pushdown") {
        athlete.position.set(0, 0, -0.18);
        torso.rotation.x = 0.14;
        leftArm.shoulder.rotation.set(-0.12, 0, -0.08);
        rightArm.shoulder.rotation.set(-0.12, 0,  0.08);
        leftArm.elbow.rotation.set(-1.95 + p * 1.78, 0, -p * 0.14);
        rightArm.elbow.rotation.set(-1.95 + p * 1.78, 0,  p * 0.14);
      } else if (sc === "face_pull") {
        athlete.position.set(0, 0, -0.24);
        torso.rotation.x = -0.06;
        leftArm.shoulder.rotation.set(-1.55 + p * 0.15, 0, -0.12 - p * 1.05);
        rightArm.shoulder.rotation.set(-1.55 + p * 0.15, 0,  0.12 + p * 1.05);
        leftArm.elbow.rotation.x = -0.12 - p * 1.55;
        rightArm.elbow.rotation.x = -0.12 - p * 1.55;
      } else if (sc === "overhead_tricep_ext") {
        athlete.position.set(0, 0, 0.24);
        torso.rotation.x = 0.24;
        leftArm.shoulder.rotation.set(-2.42, 0, -0.1);
        rightArm.shoulder.rotation.set(-2.42, 0,  0.1);
        leftArm.elbow.rotation.x = -1.78 + p * 1.62;
        rightArm.elbow.rotation.x = -1.78 + p * 1.62;
      } else if (sc === "lat_pulldown") {
        pelvis.position.set(0, 0.56, -0.05);
        leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
        leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        leftArm.shoulder.rotation.set(-2.95 + p * 1.45, 0, -0.35 - p * 0.5);
        rightArm.shoulder.rotation.set(-2.95 + p * 1.45, 0,  0.35 + p * 0.5);
        leftArm.elbow.rotation.x = -0.12 - p * 1.68;
        rightArm.elbow.rotation.x = -0.12 - p * 1.68;
      } else if (sc === "seated_cable_row") {
        pelvis.position.set(0, 0.56, -0.32);
        torso.rotation.x = 0.12 - p * 0.16;
        leftLeg.hip.rotation.x = -1.35; rightLeg.hip.rotation.x = -1.35;
        leftLeg.knee.rotation.x = 0.45; rightLeg.knee.rotation.x = 0.45;
        leftArm.shoulder.rotation.set(-1.38 + p * 1.68, 0, -0.1);
        rightArm.shoulder.rotation.set(-1.38 + p * 1.68, 0,  0.1);
        leftArm.elbow.rotation.x = -0.12 - p * 1.52;
        rightArm.elbow.rotation.x = -0.12 - p * 1.52;
      } else if (sc === "cable_fly") {
        if (mode === "pecdeck") {
          pelvis.position.set(0, 0.56, -0.02);
          leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
          leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        } else {
          athlete.position.set(0, 0, 0.18);
          torso.rotation.x = mode === "high" ? 0.24 : 0.12;
        }
        const spread = 1.22 - p * 1.1;
        const pitch = mode === "high" ? -1.15 : -1.5;
        leftArm.shoulder.rotation.set(pitch, 0, -spread);
        rightArm.shoulder.rotation.set(pitch, 0,  spread);
        leftArm.elbow.rotation.x = -0.32; rightArm.elbow.rotation.x = -0.32;
      } else if (sc === "rear_delt_fly") {
        pelvis.position.set(0, 0.56, -0.02);
        leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
        leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        const spread = 0.18 + p * 1.2;
        leftArm.shoulder.rotation.set(-1.5, 0, -spread);
        rightArm.shoulder.rotation.set(-1.5, 0,  spread);
      } else if (sc === "bench_press" || sc === "skullcrusher") {
        athlete.position.set(0, 0.58, -0.04);
        athlete.rotation.x = -Math.PI / 2;
        leftLeg.hip.rotation.x = 1.15; rightLeg.hip.rotation.x = 1.15;
        leftLeg.knee.rotation.x = 1.35; rightLeg.knee.rotation.x = 1.35;
        if (sc === "bench_press") {
          const flare = mode === "close_grip" ? 0.22 : 0.72;
          leftArm.shoulder.rotation.set(-0.98 - p * 0.58, 0, -(flare - p * (flare - 0.12)));
          rightArm.shoulder.rotation.set(-0.98 - p * 0.58, 0,  (flare - p * (flare - 0.12)));
          leftArm.elbow.rotation.x = -1.28 + p * 1.12;
          rightArm.elbow.rotation.x = -1.28 + p * 1.12;
        } else {
          leftArm.shoulder.rotation.set(-1.62, 0, -0.08);
          rightArm.shoulder.rotation.set(-1.62, 0,  0.08);
          leftArm.elbow.rotation.x = -1.78 + p * 1.56;
          rightArm.elbow.rotation.x = -1.78 + p * 1.56;
        }
      } else if (sc === "incline_press") {
        pelvis.position.set(0, 0.54, 0.14);
        torso.rotation.x = -0.52;
        leftLeg.hip.rotation.x = -1.35; rightLeg.hip.rotation.x = -1.35;
        leftLeg.knee.rotation.x = 1.35; rightLeg.knee.rotation.x = 1.35;
        leftArm.shoulder.rotation.set(-1.25 - p * 0.72, 0, -(0.62 - p * 0.45));
        rightArm.shoulder.rotation.set(-1.25 - p * 0.72, 0,  (0.62 - p * 0.45));
        leftArm.elbow.rotation.x = -1.38 + p * 1.18;
        rightArm.elbow.rotation.x = -1.38 + p * 1.18;
      } else if (sc === "chest_press_machine") {
        pelvis.position.set(0, 0.55, 0.08);
        torso.rotation.x = -0.1;
        leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
        leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        leftArm.shoulder.rotation.set(-0.72 - p * 0.78, 0, -(0.72 - p * 0.56));
        rightArm.shoulder.rotation.set(-0.72 - p * 0.78, 0,  (0.72 - p * 0.56));
        leftArm.elbow.rotation.x = -1.35 + p * 1.16;
        rightArm.elbow.rotation.x = -1.35 + p * 1.16;
      } else if (sc === "pushups") {
        athlete.position.set(0, 0.34 + p * 0.26, 0.12);
        athlete.rotation.x = Math.PI / 2 - (0.14 + p * 0.14);
        leftArm.shoulder.rotation.set(-1.35 - p * 0.2, 0, -(0.48 - p * 0.24));
        rightArm.shoulder.rotation.set(-1.35 - p * 0.2, 0,  (0.48 - p * 0.24));
        leftArm.elbow.rotation.x = -1.52 + p * 1.32;
        rightArm.elbow.rotation.x = -1.52 + p * 1.32;
      } else if (sc === "dips") {
        pelvis.position.set(0, 0.84 + p * 0.28, 0);
        torso.rotation.x = mode === "chest" ? 0.34 : 0.08;
        leftLeg.knee.rotation.x = 1.15; rightLeg.knee.rotation.x = 1.15;
        leftArm.shoulder.rotation.set(0.62 - p * 0.52, 0, -0.2);
        rightArm.shoulder.rotation.set(0.62 - p * 0.52, 0,  0.2);
        leftArm.elbow.rotation.x = -1.52 + p * 1.32;
        rightArm.elbow.rotation.x = -1.52 + p * 1.32;
      } else if (sc === "pullup") {
        pelvis.position.set(0, 1.06 + p * 0.38, 0);
        leftLeg.knee.rotation.x = 0.92; rightLeg.knee.rotation.x = 0.92;
        leftArm.shoulder.rotation.set(-2.95 + p * 1.4, 0, -0.35 - p * 0.45);
        rightArm.shoulder.rotation.set(-2.95 + p * 1.4, 0,  0.35 + p * 0.45);
        leftArm.elbow.rotation.x = -0.15 - p * 1.72;
        rightArm.elbow.rotation.x = -0.15 - p * 1.72;
        if (assistPad) assistPad.position.y = 0.56 + p * 0.38;
      } else if (sc === "bent_over_row") {
        torso.rotation.x = 0.72;
        leftLeg.hip.rotation.x = -0.24; rightLeg.hip.rotation.x = -0.24;
        leftLeg.knee.rotation.x = 0.24; rightLeg.knee.rotation.x = 0.24;
        leftArm.shoulder.rotation.set(-0.72 + p * 1.18, 0, -0.12);
        rightArm.shoulder.rotation.set(-0.72 + p * 1.18, 0,  0.12);
        leftArm.elbow.rotation.x = -0.12 - p * 1.56;
        rightArm.elbow.rotation.x = -0.12 - p * 1.56;
      } else if (sc === "squat") {
        pelvis.position.set(0, 0.96 - p * 0.36, -p * 0.12);
        torso.rotation.x = 0.12 + p * 0.26;
        leftLeg.hip.rotation.x = -p * 1.36; rightLeg.hip.rotation.x = -p * 1.36;
        leftLeg.knee.rotation.x = p * 1.82; rightLeg.knee.rotation.x = p * 1.82;
        leftArm.shoulder.rotation.set(-0.75, 0, -1.05); rightArm.shoulder.rotation.set(-0.75, 0, 1.05);
        leftArm.elbow.rotation.x = -1.72; rightArm.elbow.rotation.x = -1.72;
      } else if (sc === "hack_squat") {
        const A = 0.6, sl = p * 0.62;
        athlete.position.set(0, 0, 0);
        pelvis.position.set(0, 0.97 - sl * Math.cos(A), -0.1 + sl * Math.sin(A));
        torso.rotation.x = -A;
        leftLeg.hip.rotation.x = -0.1 - p * 1.35; rightLeg.hip.rotation.x = -0.1 - p * 1.35;
        leftLeg.knee.rotation.x = 0.1 + p * 1.65; rightLeg.knee.rotation.x = 0.1 + p * 1.65;
        leftArm.shoulder.rotation.set(-0.35, 0, -0.18); rightArm.shoulder.rotation.set(-0.35, 0, 0.18);
        leftArm.elbow.rotation.x = -0.9; rightArm.elbow.rotation.x = -0.9;
        if (customSled) customSled.position.set(0, 1.3 - sl * Math.cos(A), -0.42 + sl * Math.sin(A));
      } else if (sc === "leg_press") {
        // pelvis = pivot; piciorul se rezolvă prin IK astfel încât tălpile să atingă placa pe șine
        const body = -0.82, a = 0.44, b = 0.46;
        athlete.position.set(0, 0.52, -0.2); athlete.rotation.x = body; pelvis.position.set(0, 0, 0);
        const H = { y: 0.493, z: -0.171 }, D = 0.86 - p * 0.36, dir = 0.7071;
        const T = { y: H.y + dir * (D - 0.03), z: H.z + dir * (D - 0.03) };
        const dy = T.y - H.y, dz = T.z - H.z, d = Math.min(Math.hypot(dy, dz), a + b - 0.004);
        const phi = Math.atan2(dz, -dy);
        const al = Math.acos((a * a + d * d - b * b) / (2 * a * d)), be = Math.acos((b * b + d * d - a * a) / (2 * b * d));
        const th1 = phi + al, th2 = phi - be;
        leftLeg.hip.rotation.x = -th1 - body; rightLeg.hip.rotation.x = -th1 - body;
        leftLeg.knee.rotation.x = th1 - th2; rightLeg.knee.rotation.x = th1 - th2;
        leftArm.shoulder.rotation.set(-0.2, 0, -0.5); rightArm.shoulder.rotation.set(-0.2, 0, 0.5);
        if (customSled) customSled.position.set(0, H.y + dir * D, H.z + dir * D);
      } else if (sc === "cable_crunch") {
        athlete.position.set(0, 0, -0.2);
        pelvis.position.set(0, 0.5, 0);
        leftLeg.knee.rotation.x = 1.55; rightLeg.knee.rotation.x = 1.55;
        torso.rotation.x = 0.1 + p * 1.0;
        leftArm.shoulder.rotation.set(-2.2, 0, -0.3); rightArm.shoulder.rotation.set(-2.2, 0, 0.3);
        leftArm.elbow.rotation.x = -2.3; rightArm.elbow.rotation.x = -2.3;
      } else if (sc === "hanging_leg_raise") {
        pelvis.position.set(0, 1.2, 0);
        pelvis.rotation.x = -p * 0.35;
        leftArm.shoulder.rotation.set(-3.0, 0, -0.3); rightArm.shoulder.rotation.set(-3.0, 0, 0.3);
        leftArm.elbow.rotation.x = -0.05; rightArm.elbow.rotation.x = -0.05;
        leftLeg.hip.rotation.x = -0.08 - p * 1.4; rightLeg.hip.rotation.x = -0.08 - p * 1.4;
        leftLeg.knee.rotation.x = 0.15 + p * 0.5; rightLeg.knee.rotation.x = 0.15 + p * 0.5;
      } else if (sc === "ab_crunch_machine") {
        pelvis.position.set(0, 0.56, -0.02);
        leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
        leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        torso.rotation.x = 0.06 + p * 0.78;
        leftArm.shoulder.rotation.set(-0.75, 0, -0.3); rightArm.shoulder.rotation.set(-0.75, 0, 0.3);
        leftArm.elbow.rotation.x = -2.0; rightArm.elbow.rotation.x = -2.0;
      } else if (sc === "plank") {
        athlete.position.set(0, 0.27 + p * 0.012, 0.1);
        athlete.rotation.x = Math.PI / 2 - 0.2;
        leftArm.shoulder.rotation.set(-1.45, 0, -0.08); rightArm.shoulder.rotation.set(-1.45, 0, 0.08);
        leftArm.elbow.rotation.x = -1.5; rightArm.elbow.rotation.x = -1.5;
      } else if (sc === "ab_wheel") {
        const phi = p * 1.15;
        athlete.position.set(0, 0.06, -0.55);
        athlete.rotation.x = phi;
        pelvis.position.set(0, 0.5, 0);
        leftLeg.knee.rotation.x = 1.57 - phi; rightLeg.knee.rotation.x = 1.57 - phi;
        torso.rotation.x = 0.1 * (1 - p);
        const psi = p * 1.3;
        leftArm.shoulder.rotation.set(-psi - phi, 0, -0.08); rightArm.shoulder.rotation.set(-psi - phi, 0, 0.08);
        leftArm.elbow.rotation.x = -0.05; rightArm.elbow.rotation.x = -0.05;
        if (abWheel) { stageGroup.updateMatrixWorld(true); const hp = new THREE.Vector3(); getStagePos(leftArm.hand, hp); abWheel.position.z = hp.z; }
      } else if (sc === "deadlift") {
        const bend = 1.0 - p;
        pelvis.position.set(0, 0.96 - bend * 0.14, -bend * 0.14);
        torso.rotation.x = bend * 1.02;
        leftLeg.hip.rotation.x = -bend * 0.42; rightLeg.hip.rotation.x = -bend * 0.42;
        leftLeg.knee.rotation.x = bend * 0.52; rightLeg.knee.rotation.x = bend * 0.52;
        leftArm.shoulder.rotation.set(-bend * 0.98, 0, -0.08);
        rightArm.shoulder.rotation.set(-bend * 0.98, 0,  0.08);
      } else if (sc === "hyperextension") {
        pelvis.position.set(0, 0.94, 0.04);
        leftLeg.hip.rotation.x = 0.58; rightLeg.hip.rotation.x = 0.58;
        torso.rotation.x = 1.08 - p * 1.02;
        leftArm.shoulder.rotation.set(-0.65, 0, -0.32); rightArm.shoulder.rotation.set(-0.65, 0, 0.32);
        leftArm.elbow.rotation.x = -1.8; rightArm.elbow.rotation.x = -1.8;
      } else if (sc === "leg_extension") {
        pelvis.position.set(0, 0.56, -0.02);
        leftLeg.hip.rotation.x = -1.48; rightLeg.hip.rotation.x = -1.48;
        leftLeg.knee.rotation.x = 1.48 - p * 1.38; rightLeg.knee.rotation.x = 1.48 - p * 1.38;
      } else if (sc === "seated_leg_curl") {
        pelvis.position.set(0, 0.56, -0.02);
        leftLeg.hip.rotation.x = -1.48; rightLeg.hip.rotation.x = -1.48;
        leftLeg.knee.rotation.x = 0.22 + p * 1.46; rightLeg.knee.rotation.x = 0.22 + p * 1.46;
      } else if (sc === "lying_leg_curl") {
        athlete.position.set(0, 0.58, 0);
        athlete.rotation.x = Math.PI / 2;
        leftLeg.knee.rotation.x = 0.14 + p * 1.62; rightLeg.knee.rotation.x = 0.14 + p * 1.62;
      } else if (sc === "adductor_machine") {
        pelvis.position.set(0, 0.56, -0.02);
        const spread = 0.48 - p * 0.42;
        leftLeg.hip.rotation.set(-1.46, 0, -spread);
        rightLeg.hip.rotation.set(-1.46, 0,  spread);
        leftLeg.knee.rotation.x = 1.46; rightLeg.knee.rotation.x = 1.46;
      } else if (sc === "calf_raise") {
        pelvis.position.set(0, 1.04 + p * 0.14, 0.04);
        if (customSled) customSled.position.set(0, 1.54 + p * 0.14, 0.02);
      } else if (sc === "overhead_press") {
        if (mode !== "barbell") {
          pelvis.position.set(0, 0.56, -0.02);
          leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
          leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        }
        leftArm.shoulder.rotation.set(-1.55 - p * 1.42, 0, -(0.68 - p * 0.44));
        rightArm.shoulder.rotation.set(-1.55 - p * 1.42, 0,  (0.68 - p * 0.44));
        leftArm.elbow.rotation.x = -1.62 + p * 1.46;
        rightArm.elbow.rotation.x = -1.62 + p * 1.46;
      } else if (sc === "lateral_raise") {
        if (mode === "cable") {
          leftArm.shoulder.rotation.set(-0.08, 0, -0.14);
          rightArm.shoulder.rotation.set(-0.08, 0, 0.16 + p * 1.38);
        } else {
          leftArm.shoulder.rotation.set(-0.08, 0, -0.16 - p * 1.38);
          rightArm.shoulder.rotation.set(-0.08, 0,  0.16 + p * 1.38);
        }
      } else if (sc === "front_raise") {
        leftArm.shoulder.rotation.set(-0.12 - p * 1.45, 0, -0.08);
        rightArm.shoulder.rotation.set(-0.12 - p * 1.45, 0,  0.08);
      } else if (sc === "bicep_curl" || sc === "preacher_curl") {
        if (sc === "preacher_curl") {
          pelvis.position.set(0, 0.56, -0.16);
          torso.rotation.x = 0.28;
          leftLeg.hip.rotation.x = -1.45; rightLeg.hip.rotation.x = -1.45;
          leftLeg.knee.rotation.x = 1.45; rightLeg.knee.rotation.x = 1.45;
        }
        const shX = sc === "preacher_curl" ? -0.78 : -0.08;
        leftArm.shoulder.rotation.set(shX, 0, -0.08);
        rightArm.shoulder.rotation.set(shX, 0,  0.08);
        leftArm.elbow.rotation.x = -0.22 - p * 1.88;
        rightArm.elbow.rotation.x = -0.22 - p * 1.88;
      }
    }

    // Unghi optim 3/4 lateral care arată simultan sportivul, mușchii și aparatul!
    const isSideShowcase = ["straight_arm_pulldown", "tricep_pushdown", "face_pull", "overhead_tricep_ext", "seated_cable_row", "bench_press", "incline_press", "chest_press_machine", "hack_squat", "leg_press", "leg_extension", "seated_leg_curl", "lying_leg_curl", "deadlift", "hyperextension", "preacher_curl", "cable_crunch", "hanging_leg_raise", "ab_crunch_machine", "plank", "ab_wheel"].includes(sc);
    const isBackShowcase = ["pullup", "lat_pulldown", "rear_delt_fly"].includes(sc);
    const defaultRotY = isSideShowcase ? -1.08 : isBackShowcase ? 2.5 : -0.52;

    let targetRotY = defaultRotY;
    let targetRotX = 0.1;
    let isDragging = false, prevX = 0, prevY = 0, velY = 0;
    let paused = false, slowMo = false, phase = 0;

    stageGroup.rotation.y = targetRotY;

    ["touchstart", "touchmove", "touchend"].forEach((evt) => {
      canvasSlot.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
    });

    canvasSlot.addEventListener("pointerdown", (e) => {
      canvasSlot.setPointerCapture?.(e.pointerId);
      isDragging = true; prevX = e.clientX; prevY = e.clientY; velY = 0;
    });
    canvasSlot.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX, dy = e.clientY - prevY;
      prevX = e.clientX; prevY = e.clientY;
      velY = dx * 0.011;
      targetRotY += velY;
      targetRotX = Math.max(-0.35, Math.min(0.45, targetRotX + dy * 0.006));
    });
    const endDrag = () => { isDragging = false; };
    canvasSlot.addEventListener("pointerup", endDrag);
    canvasSlot.addEventListener("pointercancel", endDrag);

    const pauseBtn = container.querySelector('[data-tev-3d-pause="true"]');
    if (pauseBtn) {
      pauseBtn.onclick = (e) => { e.stopPropagation(); paused = !paused; pauseBtn.textContent = paused ? "▶" : "||"; };
    }
    const slowBtn = container.querySelector('[data-tev-3d-slow="true"]');
    if (slowBtn) {
      slowBtn.onclick = (e) => { e.stopPropagation(); slowMo = !slowMo; slowBtn.classList.toggle("is-on", slowMo); };
    }
    container.querySelectorAll("[data-tev-cam]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const c = btn.dataset.tevCam; velY = 0;
        if (c === "front") { targetRotY = 0; targetRotX = 0.06; }
        else if (c === "side") { targetRotY = -1.52; targetRotX = 0.08; }
        else if (c === "back") { targetRotY = Math.PI; targetRotX = 0.08; }
        else { targetRotY = defaultRotY; targetRotX = 0.1; }
      };
    });

    const barL = new THREE.Vector3(), barR = new THREE.Vector3(), stackTop = new THREE.Vector3();
    activeDetail3D = { renderer, envRT, rafId: 0 };
    let lastTs = performance.now();

    const animate = (now) => {
      if (!activeDetail3D || !canvasSlot.isConnected) { destroyDetail3D(); return; }
      activeDetail3D.rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (!paused) phase += dt * (slowMo ? 1.15 : 2.35);
      const rep = typeof window.__tevForceRep === "number" ? window.__tevForceRep : (1 - Math.cos(phase)) * 0.5;

      applyPose(rep);
      primaryMuscleMat.emissiveIntensity = 0.22 + rep * 0.54;

      if (!isDragging && Math.abs(velY) > 0.0004) { targetRotY += velY; velY *= 0.93; }
      stageGroup.rotation.y += (targetRotY - stageGroup.rotation.y) * 0.12;
      stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.12;

      // Actualizăm matricele înainte să legăm barele, cablurile și funia exact în mâini!
      stageGroup.updateMatrixWorld(true);

      if (handLockedBar) {
        getStagePos(leftArm.hand, barL);
        getStagePos(rightArm.hand, barR);
        handLockedBar.position.lerpVectors(barL, barR, 0.5);
      }

      // Animăm stivele de greutăți și roțile de scripete live
      for (const tw of animatedTowers) {
        tw.movingStack.position.y = tw.stackBaseY + rep * 0.34;
        tw.pulleyWheel.rotation.x = rep * 4.4;
        stackTop.set(tw.movingStack.position.x, tw.movingStack.position.y + 0.42, tw.movingStack.position.z);
        updateDynamicLink(tw.stackCable, tw.topAnchor, stackTop);
      }

      // Actualizăm toate cablurile dinamice, funia împletită și pârghiile aparatelor
      for (const fn of dynamicUpdaters) fn();

      renderer.render(scene, camera);
    };
    activeDetail3D.rafId = requestAnimationFrame(animate);
    return true;
  }

  // --------------------------------------------------------------------------
  // 4. DEFINIȚII SVG STUDIO & STILURI (FIX SUPRAPUNERE BADGE 3D CU PR!)
  // --------------------------------------------------------------------------
  function ensureSharedSvgDefs() {
    if (document.getElementById("tev-shared-defs-v4")) return;
    ["tev-shared-defs", "tev-shared-defs-v2", "tev-shared-defs-v3"].forEach((id) => { const o = document.getElementById(id); if (o) o.remove(); });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "tev-shared-defs-v4";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:fixed;width:0;height:0;opacity:0;pointer-events:none;";
    svg.innerHTML = `
      <defs>
        <linearGradient id="tev-body-grad" x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stop-color="#5B677D" /><stop offset="50%" stop-color="#343C4C" /><stop offset="100%" stop-color="#1A1F2B" />
        </linearGradient>
        <linearGradient id="tev-muscle-idle" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stop-color="#8A96AD" /><stop offset="52%" stop-color="#5C677B" /><stop offset="100%" stop-color="#373F4E" />
        </linearGradient>
        <pattern id="tev-red-striated" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="4.6" height="4.6" fill="#E61E2A" />
          <line x1="0" y1="0" x2="0" y2="4.6" stroke="#8F0B17" stroke-width="1.35" />
          <line x1="2.3" y1="0" x2="2.3" y2="4.6" stroke="#FF7466" stroke-width="0.85" opacity="0.8" />
        </pattern>
        <pattern id="tev-red-sec-striated" width="4.8" height="4.8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="4.8" height="4.8" fill="#C94636" fill-opacity="0.78" />
          <line x1="0" y1="0" x2="0" y2="4.8" stroke="#7E1F16" stroke-width="1.05" opacity="0.62" />
        </pattern>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  function injectStyles() {
    if (document.getElementById("tev-visual-styles-v4")) return;
    ["tev-visual-styles", "tev-visual-styles-v2", "tev-visual-styles-v3"].forEach((id) => { const o = document.getElementById(id); if (o) o.remove(); });
    const style = document.createElement("style");
    style.id = "tev-visual-styles-v4";
    style.textContent = `
      .bg-white:has(> .tev-stage), .swap-alt-thumb:has(> .tev-stage) {
        background: #0F1016 !important; border-color: rgba(255, 255, 255, 0.06) !important; padding: 0 !important; overflow: hidden !important;
      }
      img.tev-real-media { filter: none !important; width: 100% !important; height: 100% !important; object-fit: contain !important; display: block !important; }

      .tev-stage {
        position: relative; width: 100%; display: flex; align-items: center; justify-content: center;
        background:
          radial-gradient(ellipse 74% 56% at 50% 22%, rgba(255, 255, 255, 0.05) 0%, transparent 65%),
          radial-gradient(ellipse 68% 58% at 50% 62%, rgba(235, 38, 42, 0.11) 0%, #111319 66%, #090A0E 100%);
        overflow: hidden; user-select: none; -webkit-tap-highlight-color: transparent;
      }
      .tev-card-stage { height: 204px; padding: 12px 10px 18px; border-bottom: 1px solid rgba(255, 255, 255, 0.055); }
      .tev-detail-stage { height: 325px; padding: 0; border-bottom: 1px solid rgba(255, 255, 255, 0.075); }
      .tev-picker-stage { height: 100%; min-height: 116px; padding: 6px; border-radius: 12px 12px 0 0; }
      .tev-thumb-stage { width: 100%; height: 100%; padding: 3px; border-radius: inherit; }

      .tev-3d-slot { width: 100%; height: 100%; cursor: grab; touch-action: none; }
      .tev-3d-slot:active { cursor: grabbing; }
      .tev-3d-slot canvas { width: 100% !important; height: 100% !important; display: block; }

      /* Mutat jos-dreapta ca să nu se mai suprapună NICIODATĂ peste badge-ul verde PR din dreapta-sus */
      .tev-3d-badge {
        position: absolute; bottom: 9px; right: 9px; z-index: 6;
        padding: 3px 8px; border-radius: 999px;
        background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.18);
        border: 1px solid rgba(var(--tp-accent-rgb, 255, 77, 0), 0.45);
        color: var(--tp-accent-soft, #FF8A4C);
        font-size: 9px; font-weight: 800; letter-spacing: 0.06em;
        backdrop-filter: blur(8px);
      }

      .tev-target-tag {
        position: absolute; bottom: 9px; left: 9px; z-index: 6;
        display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px;
        background: rgba(9, 10, 15, 0.78); border: 1px solid rgba(255, 55, 65, 0.34);
        color: #E4E4E7; font-size: 9.5px; font-weight: 700; backdrop-filter: blur(8px); pointer-events: none;
      }
      .tev-target-dot { width: 5.5px; height: 5.5px; border-radius: 999px; background: #FF2E3B; box-shadow: 0 0 6px #FF2E3B; }

      .tev-mode-switch {
        position: absolute; top: 10px; left: 10px; z-index: 7;
        display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 10px;
        background: rgba(10, 11, 16, 0.82); border: 1px solid rgba(255, 255, 255, 0.14);
        color: #F5F5F7; font-size: 10.5px; font-weight: 700; cursor: pointer; backdrop-filter: blur(12px);
      }
      .tev-mode-switch:hover { border-color: var(--tp-accent, #FF4D00); }

      .tev-3d-controls { position: absolute; top: 10px; right: 10px; z-index: 7; display: inline-flex; align-items: center; gap: 5px; }
      .tev-ctrl-btn {
        height: 28px; min-width: 28px; padding: 0 8px; border-radius: 9px;
        background: rgba(10, 11, 16, 0.82); border: 1px solid rgba(255, 255, 255, 0.14);
        color: #D4D4D8; font-size: 10px; font-weight: 800; cursor: pointer; backdrop-filter: blur(10px);
      }
      .tev-ctrl-btn.is-on { border-color: var(--tp-accent, #FF4D00); color: #FFF; background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.25); }

      .tev-cam-strip {
        position: absolute; bottom: 9px; right: 9px; z-index: 7;
        display: inline-flex; gap: 3px; padding: 2px; border-radius: 999px;
        background: rgba(10, 11, 16, 0.8); border: 1px solid rgba(255, 255, 255, 0.12); backdrop-filter: blur(10px);
      }
      .tev-cam-pill { border: none; background: transparent; color: #A1A1AA; font-size: 9.5px; font-weight: 700; padding: 3px 7px; border-radius: 999px; cursor: pointer; }
      .tev-cam-pill:hover { color: #FFF; background: rgba(255, 255, 255, 0.08); }

      .tev-figures-dual { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 100%; padding: 8px 6px 14px; }
      .tev-fig-col { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; flex: 1; min-width: 0; }
      .tev-svg-map { height: 100%; width: auto; max-width: 100%; overflow: visible; filter: drop-shadow(0 8px 14px rgba(0,0,0,0.6)); }
      .tev-view-caption { font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.14em; color: #71717A; margin-top: 2px; }
      .tev-silhouette { fill: url(#tev-body-grad); stroke: rgba(226, 232, 240, 0.34); stroke-width: 1.25; }
      .tev-muscle { fill: url(#tev-muscle-idle); stroke: rgba(12, 15, 22, 0.72); stroke-width: 0.85; }
      .tev-muscle.is-primary { fill: url(#tev-red-striated); stroke: #FF9C9E; stroke-width: 1.05; filter: drop-shadow(0 0 6px rgba(255, 38, 38, 0.75)); }
      .tev-muscle.is-secondary { fill: url(#tev-red-sec-striated); stroke: rgba(255, 148, 120, 0.65); stroke-width: 0.85; }
    `;
    document.head.appendChild(style);
  }

  const SIL = `M 100 13 C 110 13,116 21,116 32 C 116 42,111 49,107 53 L 108 63 C 118 67,132 71,145 76 C 156 81,161 93,160 109 C 163 126,166 144,166 158 C 172 175,177 195,180 214 C 184 224,185 235,180 242 C 175 246,170 242,168 234 L 166 220 C 160 202,153 182,148 164 C 145 150,143 135,139 120 C 138 136,132 156,128 176 C 127 186,133 196,135 212 C 139 236,137 268,131 298 C 130 305,131 312,133 322 C 136 338,133 360,126 382 C 126 390,132 398,133 404 C 133 409,123 411,114 409 C 109 408,108 402,110 392 L 112 380 C 108 358,107 334,110 310 C 108 296,105 266,102 224 C 101 218,99 218,98 224 C 95 266,92 296,90 310 C 93 334,92 358,88 380 L 90 392 C 92 402,91 408,86 409 C 77 411,67 409,67 404 C 68 398,74 390,74 382 C 67 360,64 338,67 322 C 69 312,70 305,69 298 C 63 268,61 236,65 212 C 67 196,73 186,72 176 C 68 156,62 136,61 120 C 57 135,55 150,52 164 C 47 182,40 202,34 220 L 32 234 C 30 242,25 246,20 242 C 15 235,16 224,20 214 C 23 195,28 175,34 158 C 34 144,37 126,40 109 C 39 93,44 81,55 76 C 68 71,82 67,92 63 L 93 53 C 89 49,84 42,84 32 C 84 21,90 13,100 13 Z`;

  function buildFullAnatomyDualHTML(anatomy, showLabels = true) {
    const pSet = new Set(anatomy?.primary || []);
    const sSet = new Set(anatomy?.secondary || []);
    const mc = (id) => (pSet.has(id) ? "tev-muscle is-primary" : sSet.has(id) ? "tev-muscle is-secondary" : "tev-muscle");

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
          ${showLabels ? `<span class="tev-view-caption">Față</span>` : ""}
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
          ${showLabels ? `<span class="tev-view-caption">Spate</span>` : ""}
        </div>
      </div>
    `;
  }

  function buildVisualWidget(ex, variant) {
    const spec = getExerciseSpec(ex);
    const realUrl = getCustomRealMediaUrl(ex);

    const wrap = document.createElement("div");
    wrap.className = `tev-stage tev-${variant}-stage`;
    wrap.dataset.tevUpgraded = "true";
    wrap.dataset.tevExId = ex?.id || "";
    wrap.dataset.tevVariant = variant;

    if (realUrl) {
      wrap.innerHTML = `<img class="tev-real-media" src="${realUrl}" alt="${ex?.name || ""}" loading="lazy" />`;
      return wrap;
    }

    if (variant === "detail") {
      let mode = "3d";
      const renderDetail = () => {
        if (mode === "2d") {
          destroyDetail3D();
          wrap.innerHTML = `
            <button type="button" class="tev-mode-switch" data-tev-toggle="true">Studio 3D Live</button>
            ${buildFullAnatomyDualHTML(spec.anatomy, true)}
            <span class="tev-target-tag"><span class="tev-target-dot"></span>${spec.label}</span>
          `;
        } else {
          wrap.innerHTML = `
            <button type="button" class="tev-mode-switch" data-tev-toggle="true">Atlas 2D</button>
            <div class="tev-3d-controls">
              <button type="button" class="tev-ctrl-btn" data-tev-3d-slow="true" title="Încetinitor 0.5x">0.5×</button>
              <button type="button" class="tev-ctrl-btn" data-tev-3d-pause="true" title="Pauză / Redare">||</button>
            </div>
            <div class="tev-3d-slot">
              <div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8E8E93;">Se încarcă aparatul 3D...</div>
            </div>
            <span class="tev-target-tag"><span class="tev-target-dot"></span>${spec.label} • 360°</span>
            <div class="tev-cam-strip">
              <button type="button" class="tev-cam-pill" data-tev-cam="34">3/4</button>
              <button type="button" class="tev-cam-pill" data-tev-cam="front">Față</button>
              <button type="button" class="tev-cam-pill" data-tev-cam="side">Lat</button>
              <button type="button" class="tev-cam-pill" data-tev-cam="back">Spate</button>
            </div>
          `;
          mountReal3DExerciseStudio(wrap, spec).catch(() => false).then((ok) => {
            if (!ok && wrap.isConnected && mode === "3d") { mode = "2d"; renderDetail(); }
          });
        }
        const tgl = wrap.querySelector('[data-tev-toggle="true"]');
        if (tgl) { tgl.onclick = (e) => { e.stopPropagation(); mode = mode === "3d" ? "2d" : "3d"; renderDetail(); }; }
      };
      renderDetail();
      return wrap;
    }

    wrap.innerHTML = `
      ${buildFullAnatomyDualHTML(spec.anatomy, variant === "card")}
      ${variant === "card" ? `<span class="tev-3d-badge">3D Aparat</span><span class="tev-target-tag"><span class="tev-target-dot"></span>${spec.label}</span>` : ""}
    `;
    return wrap;
  }

  function detectVariantForImg(img) {
    if (img.closest(".swap-alt-thumb") || img.closest(".w-12.h-12")) return "thumb";
    if (img.closest("#modal-root")) return img.classList.contains("exercise-image") ? "detail" : "picker";
    if (img.classList.contains("exercise-image") || img.closest(".exercise-card")) return "card";
    return null;
  }

  function upgradeAllExerciseVisuals() {
    ensureSharedSvgDefs();
    injectStyles();
    for (const img of document.querySelectorAll("img")) {
      if (img.closest(".tev-stage") || img.closest(".tc-brand-logo-box") || img.closest(".tc-modal-brand-logo")) continue;
      const variant = detectVariantForImg(img);
      if (!variant) continue;
      const ex = findExerciseByAltOrId(img.getAttribute("alt") || "");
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
      raf = requestAnimationFrame(() => { raf = 0; upgradeAllExerciseVisuals(); });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();