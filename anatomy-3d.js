/* TITANLIFT — Scanner Anatomic 3D (Three.js + corp atletic procedural din body-builder.js)
 * Strat peste scannerul 2D existent: dacă modelul sau WebGL nu se încarcă,
 * scannerul SVG rămâne neatins și funcțional (fallback automat).
 * Culorile vin din zonele SVG (.anatomy-muscle-zone), deci nivelurile 1RM,
 * modul Recuperare și grupa activă rămân controlate de index.html.
 */
(function () {
  "use strict";
  if (/[?&]no3d(=|&|$)/.test(location.search)) return; // diagnostic: adaugă ?no3d=1 la adresă
  // Scannerul rămâne doar 2D (cerut de utilizator: se vede mai clar). Pentru a reactiva 3D: ?anatomy3d=1
  if (!/[?&]anatomy3d=1(&|$)/.test(location.search)) return;

  const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
  const BODY_URL = "./body-builder.js";
  // zonele anatomice din constructorul de corp -> cele 7 grupe din aplicație
  const ZONE_GROUP = {
    chest_upper: "Piept", chest_mid: "Piept", chest_lower: "Piept",
    abs: "Abdomen", obliques: "Abdomen",
    traps_upper: "Spate", traps_front: "Spate", traps_mid: "Spate", lats: "Spate", lower_back: "Spate",
    delt_front: "Umeri", delt_side: "Umeri", delt_side_back: "Umeri", delt_rear: "Umeri",
    biceps: "Biceps", forearms_front: "Biceps", triceps: "Triceps", forearms_back: "Triceps",
    glutes: "Picioare", quads: "Picioare", hamstrings: "Picioare", adductors: "Picioare", calves: "Picioare", calves_front: "Picioare"
  };
  const GROUP_NAMES = ["Piept", "Spate", "Picioare", "Umeri", "Biceps", "Triceps", "Abdomen"];
  const BASE_COLOR = "#16161b";
  const DEFAULT_FILL = "#2A3347";

  const MODE_KEY = "titan_anatomy_mode"; // "2d" | "3d" (cheie nouă, nu atinge datele existente)
  const wants2D = () => { try { return localStorage.getItem(MODE_KEY) === "2d"; } catch (_) { return false; } };
  const setMode = (m) => { try { localStorage.setItem(MODE_KEY, m); } catch (_) {} };
  let T = null;            // modulul three
  let st = null;           // starea persistentă (renderer, scenă, model)
  let loading = null;      // promisiunea de inițializare
  let failed = false;

  function injectCSS() {
    if (document.getElementById("anatomy-3d-css")) return;
    const s = document.createElement("style");
    s.id = "anatomy-3d-css";
    s.textContent = `
      .anatomy-3d-host{position:relative;width:100%;height:min(62vw,360px);min-height:300px;touch-action:pan-y;
        border-radius:14px;overflow:hidden;background:#050507;display:none}
      .anatomy-card.anatomy-3d-on .anatomy-3d-host{display:block}
      .anatomy-card.anatomy-3d-on .anatomy-figure-wrap{display:none!important}
      .anatomy-3d-host canvas{display:block;width:100%;height:100%;outline:none}
      .anatomy-mode-btn{position:absolute;top:8px;right:8px;z-index:3;border:0;border-radius:10px;padding:7px 12px;min-height:34px;
        background:rgba(30,30,34,.92);color:#F5F5F7;font:600 12px/1 system-ui,-apple-system,sans-serif;cursor:pointer;touch-action:manipulation}
      .anatomy-mode-btn-2d{position:static;display:block;margin:0 0 8px auto}
      .anatomy-3d-hint{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:11px;
        color:#8E8E93;pointer-events:none;letter-spacing:.02em}
      @media (min-width:700px){.anatomy-3d-host{height:420px}}
    `;
    document.head.appendChild(s);
  }

  async function init() {
    if (st) return st;
    if (failed) return null;
    if (loading) return loading;
    loading = (async () => {
      try {
        const [three, bodyMod] = await Promise.all([import(THREE_URL), import(BODY_URL)]);
        T = three;

        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(28, 1, 0.1, 50);
        camera.position.set(0, 0.95, 4.6);
        camera.lookAt(0, 0.9, 0);

        // lumină puternică și uniformă: față + spate se văd clar
        scene.add(new T.HemisphereLight(0xffffff, 0x4a4f60, 2.3));
        const key = new T.DirectionalLight(0xffffff, 3.4); key.position.set(2.5, 4, 4); scene.add(key);
        const fill = new T.DirectionalLight(0xffffff, 1.9); fill.position.set(-3, 1.5, 4); scene.add(fill);
        const back = new T.DirectionalLight(0xffffff, 2.2); back.position.set(0, 2.5, -4.5); scene.add(back);
        const rim = new T.DirectionalLight(0xff6a2a, 0.9); rim.position.set(-3, 2, -3); scene.add(rim);

        const mats = {};
        GROUP_NAMES.forEach((g) => {
          mats[g] = new T.MeshStandardMaterial({ color: new T.Color(DEFAULT_FILL), roughness: 0.5, metalness: 0.15, emissive: new T.Color(0x000000) });
          mats[g].userData.group = g;
        });
        const base = new T.MeshStandardMaterial({ color: new T.Color(0x5a6178), roughness: 0.7, metalness: 0.08 });
        const baseDark = new T.MeshStandardMaterial({ color: new T.Color(0x1b1c23), roughness: 0.8, metalness: 0.05 });
        const matFor = (...zones) => { const g = ZONE_GROUP[zones[0]]; return g ? mats[g] : base; };

        const body = bodyMod.createAthlete(T, { matFor, skinMat: base, shortsMat: baseDark, darkSkinMat: baseDark, hairMat: baseDark });
        // poziție de scanare: brațe ușor depărtate ca să se vadă biceps/triceps, palmele spre corp
        body.leftArm.shoulder.rotation.set(0, 0, -0.26); body.rightArm.shoulder.rotation.set(0, 0, 0.26);
        body.leftArm.elbow.rotation.x = -0.18; body.rightArm.elbow.rotation.x = -0.18;
        body.leftLeg.hip.rotation.z = -0.05; body.rightLeg.hip.rotation.z = 0.05;

        const pivot = new T.Group();
        pivot.add(body.athlete);
        scene.add(pivot);
        const meshes = [];
        body.athlete.traverse((o) => {
          if (!o.isMesh) return;
          const g = o.material && o.material.userData && o.material.userData.group;
          if (g) { o.userData.group = g; meshes.push(o); }
        });

        st = { renderer: null, scene, camera, pivot, meshes, mats, rotY: 0, targetY: 0, host: null, raf: 0,
               active: null, drag: null, ro: null };
        return st;
      } catch (e) {
        failed = true;
        console.warn("[anatomy-3d] indisponibil, rămâne scannerul 2D:", e && e.message);
        return null;
      }
    })();
    return loading;
  }

  // Contextul WebGL există doar cât scannerul e vizibil (iOS limitează contextele active)
  function ensureRenderer(s) {
    if (s.renderer) return;
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "default" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    r.outputColorSpace = T.SRGBColorSpace;
    r.domElement.style.touchAction = "pan-y";
    s.renderer = r;
    bindPointer(s);
  }

  let teardownTimer = 0;
  function cancelTeardown() { if (teardownTimer) { clearTimeout(teardownTimer); teardownTimer = 0; } }
  function scheduleTeardown() {
    if (teardownTimer || !st || !st.renderer) return;
    teardownTimer = setTimeout(() => {
      teardownTimer = 0;
      const s = st;
      if (!s || !s.renderer) return;
      const card = document.querySelector(".anatomy-card");
      if (card && card.getClientRects().length > 0 && s.host && s.host.isConnected) return; // încă vizibil
      if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
      if (s.ro) { s.ro.disconnect(); s.ro = null; }
      const r = s.renderer;
      s.renderer = null; s.host = null;
      try { r.domElement.remove(); r.dispose(); r.forceContextLoss(); } catch (_) {}
      // cardul revine la scannerul 2D; se remontează când redevine vizibil
      const c = document.querySelector(".anatomy-card");
      if (c) { const h = c.querySelector(".anatomy-3d-host"); if (h) h.remove(); c.classList.remove("anatomy-3d-on"); c.__a3dWatch = false; }
      schedule();
    }, 1500);
  }

  function bindPointer(s) {
    const el = s.renderer.domElement;
    const ray = new T.Raycaster();
    const ndc = new T.Vector2();

    el.addEventListener("pointerdown", (e) => {
      s.drag = { x: e.clientX, y: e.clientY, lastX: e.clientX, moved: 0, id: e.pointerId, rot: false };
    });
    el.addEventListener("pointermove", (e) => {
      const d = s.drag;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.lastX;
      d.moved += Math.abs(dx) + Math.abs(e.clientY - d.y) * 0; // doar orizontal contează
      if (Math.abs(e.clientX - d.x) > 6 && !d.rot) { d.rot = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} }
      if (d.rot) {
        s.rotY += dx * 0.012;
        s.targetY = s.rotY;
        d.lastX = e.clientX;
        wake(s);
      }
    });
    const end = (e) => {
      const d = s.drag;
      s.drag = null;
      if (!d) return;
      if (!d.rot && e.type === "pointerup") pick(e);
      else if (d.rot) snapToView(s);
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", () => { s.drag = null; });

    function pick(e) {
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, s.camera);
      const hits = ray.intersectObjects(s.meshes, false);
      const g = hits[0] && hits[0].object.userData.group;
      if (g && typeof window.selectAnatomyMuscleTap === "function") window.selectAnatomyMuscleTap(g);
    }
  }

  // după drag, se așază pe cea mai apropiată vedere (față / spate)
  function snapToView(s) {
    const turn = Math.PI * 2;
    const base = Math.round(s.rotY / Math.PI) * Math.PI;
    s.targetY = base;
    window.__anatomyMobileView = Math.abs(((base % turn) + turn) % turn - Math.PI) < 0.01 ? "back" : "front";
    syncViewButtons();
    wake(s);
  }

  function syncViewButtons() {
    const f = document.getElementById("anatomy-btn-front");
    const b = document.getElementById("anatomy-btn-back");
    if (f && b) {
      f.classList.toggle("active", window.__anatomyMobileView !== "back");
      b.classList.toggle("active", window.__anatomyMobileView === "back");
    }
  }

  function viewAngle() { return window.__anatomyMobileView === "back" ? Math.PI : 0; }

  function setTargetFromView(s) {
    // alege cea mai apropiată reprezentare a unghiului (evită rotații complete)
    const want = viewAngle();
    const k = Math.round((s.rotY - want) / (Math.PI * 2));
    s.targetY = want + k * Math.PI * 2;
  }

  function wake(s) {
    if (s.raf) return;
    s.last = performance.now();
    const tick = (now) => {
      s.raf = 0;
      if (!s.renderer || !s.host || !s.host.isConnected) return;
      const dt = Math.min(Math.max((now - s.last) / 1000, 0.001), 0.5);
      s.last = now;
      const diff = s.targetY - s.rotY;
      const dragging = s.drag && s.drag.rot;
      if (!dragging) {
        if (Math.abs(diff) > 0.002) s.rotY += diff * (1 - Math.exp(-dt * 14));
        else s.rotY = s.targetY;
      }
      s.pivot.rotation.y = s.rotY;
      s.renderer.render(s.scene, s.camera);
      if (dragging || Math.abs(s.targetY - s.rotY) > 0.002) s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }

  function readColors(card) {
    const out = {};
    let active = null;
    card.querySelectorAll(".anatomy-muscle-zone[data-muscle]").forEach((z) => {
      const name = z.getAttribute("data-muscle");
      if (out[name]) return;
      const p = z.querySelector("path");
      let c = p ? getComputedStyle(p).fill : "";
      if (!c || c === "none") c = DEFAULT_FILL;
      out[name] = c;
      if (z.classList.contains("is-active")) active = name;
    });
    return { colors: out, active };
  }

  function applyColors(s, card) {
    const { colors, active } = readColors(card);
    Object.entries(s.mats).forEach(([name, mat]) => {
      const col = new T.Color(colors[name] || DEFAULT_FILL);
      mat.color.copy(col);
      const isAct = name === active;
      mat.emissive.copy(col).multiplyScalar(isAct ? 0.6 : 0.26);
      mat.roughness = isAct ? 0.35 : 0.5;
    });
    s.active = active;
  }

  function fit(s) {
    if (!s.host || !s.renderer) return;
    const w = s.host.clientWidth || 320;
    const h = s.host.clientHeight || 320;
    s.renderer.setSize(w, h, false);
    s.camera.aspect = w / h;
    // păstrează tot corpul în cadru și pe ecrane înguste
    const fov = (s.camera.fov * Math.PI) / 180;
    const needH = 1.86 / (2 * Math.tan(fov / 2));
    const needW = 1.05 / (2 * Math.tan(fov / 2) * s.camera.aspect);
    s.camera.position.z = Math.max(needH, needW);
    s.camera.updateProjectionMatrix();
    wake(s);
  }

  async function mount(card) {
    const stage = card.querySelector(".anatomy-stage");
    if (!stage || card.querySelector(".anatomy-3d-host")) return;
    injectCSS();
    const host = document.createElement("div");
    host.className = "anatomy-3d-host";
    host.setAttribute("role", "img");
    host.setAttribute("aria-label", "Model anatomic 3D. Atinge o grupă musculară, trage ca să rotești.");
    host.innerHTML = '<div class="anatomy-3d-hint">Trage ca să rotești • atinge un mușchi</div><button type="button" class="anatomy-mode-btn">Vezi 2D</button>';
    host.querySelector(".anatomy-mode-btn").addEventListener("click", (e) => {
      e.stopPropagation(); setMode("2d");
      const s0 = st;
      if (s0 && s0.renderer) {
        if (s0.raf) { cancelAnimationFrame(s0.raf); s0.raf = 0; }
        if (s0.ro) { s0.ro.disconnect(); s0.ro = null; }
        const r = s0.renderer; s0.renderer = null; s0.host = null;
        try { r.domElement.remove(); r.dispose(); r.forceContextLoss(); } catch (_) {}
      }
      host.remove(); card.classList.remove("anatomy-3d-on"); card.__a3dWatch = false;
      schedule();
    });
    stage.parentNode.insertBefore(host, stage);

    const s = await init();
    if (!s || !host.isConnected) { if (!s) host.remove(); return; }

    cancelTeardown();
    try { ensureRenderer(s); }
    catch (e) { failed = true; host.remove(); console.warn("[anatomy-3d] WebGL indisponibil, rămâne scannerul 2D"); return; }
    if (s.ro) s.ro.disconnect();
    s.host = host;
    host.insertBefore(s.renderer.domElement, host.firstChild);
    s.ro = new ResizeObserver(() => fit(s));
    s.ro.observe(host);
    card.classList.add("anatomy-3d-on");
    applyColors(s, card);
    setTargetFromView(s);
    fit(s);
  }

  let pending = 0;
  function scan() {
    pending = 0;
    if (failed) return;
    const card = document.querySelector(".anatomy-card");
    if (!card) { scheduleTeardown(); return; }
    if (wants2D()) {
      if (!card.querySelector(".anatomy-mode-btn-2d")) {
        const stage2 = card.querySelector(".anatomy-stage");
        if (stage2) {
          const b = document.createElement("button");
          b.type = "button"; b.className = "anatomy-mode-btn anatomy-mode-btn-2d"; b.textContent = "Vezi 3D";
          b.addEventListener("click", () => { setMode("3d"); b.remove(); card.__a3dWatch = false; schedule(); });
          injectCSS();
          stage2.parentNode.insertBefore(b, stage2);
        }
      }
      return;
    }
    if (card.querySelector(".anatomy-mode-btn-2d")) card.querySelector(".anatomy-mode-btn-2d").remove();
    if (card.querySelector(".anatomy-3d-host")) {
      // re-randare parțială (mod/selecție schimbate): doar actualizează culorile
      if (st && st.renderer && st.host && card.contains(st.host)) {
        const sig = Array.from(card.querySelectorAll(".anatomy-muscle-zone[data-muscle]")).map((z) => z.getAttribute("class")).join("|") + (window.__anatomyMobileView || "");
        if (sig !== st.sig) { st.sig = sig; applyColors(st, card); setTargetFromView(st); wake(st); }
      }
      return;
    }
    if (card.getClientRects().length === 0) scheduleTeardown(); // ascuns (ex. Dashboard „Esențial")
    // se încarcă/montează abia când cardul e vizibil și aproape de ecran
    if (card.__a3dWatch) return;
    card.__a3dWatch = true;
    if (!("IntersectionObserver" in window)) { mount(card); return; }
    const io = new IntersectionObserver((es) => {
      if (!card.isConnected) { io.disconnect(); return; }
      if (es.some((e) => e.isIntersecting) && card.getClientRects().length > 0) { io.disconnect(); mount(card); }
    }, { rootMargin: "300px" });
    io.observe(card);
  }
  function schedule() { if (!pending) pending = requestAnimationFrame(scan); }

  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  schedule();

  // Butoanele Față/Spate rotesc modelul 3D, păstrând comportamentul existent
  const origView = window.setAnatomyMobileView;
  window.setAnatomyMobileView = function (view) {
    if (typeof origView === "function") origView.apply(this, arguments);
    if (st && st.renderer && st.host) { setTargetFromView(st); wake(st); }
  };
})();
