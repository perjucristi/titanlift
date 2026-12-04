// ============================================================================
// TITANLIFT — EXOTIC LOW-LEVEL ENGINE (titan-wasm.js)
// 1. Hand-Assembled WebAssembly (WASM) Binary Kernel (\0asm v1, f64 Stack VM)
//    - Official IPF DOTS 4th-Order Polynomial (Horner's Scheme, Male & Female)
//    - Multi-Formula 1RM Ensemble (Epley + Brzycki + O'Conner) in WASM f64
//    - Mechanical Tension Stimulus Index in WASM f64
// 2. Real-Time GLSL 3D Raymarching Signed Distance Field (SDF) Liquid Core
// 3. Zero-Clutter Integration: Compact DOTS Pill in Hero -> Full Kernel Modal
// ============================================================================
(() => {
  const GROUPS = ["Piept", "Spate", "Picioare", "Umeri", "Brațe"];

  // --------------------------------------------------------------------------
  // 1. MICRO-ASAMBLOR WEBASSEMBLY (EMITE BYTECODE BINAR VALID \0asm v1)
  // --------------------------------------------------------------------------
  function uleb(n) {
    const out = [];
    let v = n >>> 0;
    do {
      let b = v & 0x7f;
      v >>>= 7;
      if (v !== 0) b |= 0x80;
      out.push(b);
    } while (v !== 0);
    return out;
  }

  function f64Const(val) {
    const buf = new ArrayBuffer(8);
    new DataView(buf).setFloat64(0, Number(val), true); // Little-endian IEEE-754
    return [0x44, ...new Uint8Array(buf)];
  }

  function strVec(str) {
    const bytes = Array.from(str).map((ch) => ch.charCodeAt(0) & 0x7f);
    return [...uleb(bytes.length), ...bytes];
  }

  function wasmSection(id, entries) {
    const payload = [...uleb(entries.length), ...entries.flat()];
    return [id, ...uleb(payload.length), ...payload];
  }

  function wasmFuncBody(extraF64Locals, opcodes) {
    const localsDecl = extraF64Locals > 0 ? [0x01, ...uleb(extraF64Locals), 0x7c] : [0x00];
    const body = [...localsDecl, ...opcodes, 0x0b];
    return [...uleb(body.length), ...body];
  }

  // Opcode-uri WebAssembly Stack Machine (Specificația oficială W3C)
  const OP = {
    LOCAL_GET: (i) => [0x20, ...uleb(i)],
    LOCAL_SET: (i) => [0x21, ...uleb(i)],
    SELECT:    [0x1b],
    F64_LE:    [0x65],
    F64_SQRT:  [0x9f],
    F64_ADD:   [0xa0],
    F64_SUB:   [0xa1],
    F64_MUL:   [0xa2],
    F64_DIV:   [0xa3],
    F64_MIN:   [0xa4],
    F64_MAX:   [0xa5]
  };

  function buildHornerDotsOpcodes(a, b, c, d, e, minBw, maxBw) {
    // Param 0 = bw (f64), Param 1 = totalKg (f64), Local 2 = bwClamped (f64)
    return [
      ...OP.LOCAL_GET(0), ...f64Const(minBw), ...OP.F64_MAX, ...f64Const(maxBw), ...OP.F64_MIN, ...OP.LOCAL_SET(2),
      // Numărător: totalKg * 500.0
      ...OP.LOCAL_GET(1), ...f64Const(500.0), ...OP.F64_MUL,
      // Numitor prin schema lui Horner: (((a*bw + b)*bw + c)*bw + d)*bw + e
      ...f64Const(a), ...OP.LOCAL_GET(2), ...OP.F64_MUL, ...f64Const(b), ...OP.F64_ADD,
      ...OP.LOCAL_GET(2), ...OP.F64_MUL, ...f64Const(c), ...OP.F64_ADD,
      ...OP.LOCAL_GET(2), ...OP.F64_MUL, ...f64Const(d), ...OP.F64_ADD,
      ...OP.LOCAL_GET(2), ...OP.F64_MUL, ...f64Const(e), ...OP.F64_ADD,
      ...OP.F64_DIV
    ];
  }

  function buildEnsemble1RMOpcodes() {
    // Param 0 = weight (f64), Param 1 = reps (f64), Local 2 = clampedReps (f64)
    return [
      ...OP.LOCAL_GET(1), ...f64Const(1.0), ...OP.F64_MAX, ...f64Const(20.0), ...OP.F64_MIN, ...OP.LOCAL_SET(2),
      // val1 = weight (pentru cazul reps <= 1)
      ...OP.LOCAL_GET(0),
      // val2 = (Epley + Brzycki + O'Conner) / 3.0
      ...OP.LOCAL_GET(0), ...f64Const(1.0), ...OP.LOCAL_GET(2), ...f64Const(30.0), ...OP.F64_DIV, ...OP.F64_ADD, ...OP.F64_MUL,
      ...OP.LOCAL_GET(0), ...f64Const(36.0), ...OP.F64_MUL, ...f64Const(37.0), ...OP.LOCAL_GET(2), ...OP.F64_SUB, ...OP.F64_DIV,
      ...OP.LOCAL_GET(0), ...f64Const(1.0), ...OP.LOCAL_GET(2), ...f64Const(0.025), ...OP.F64_MUL, ...OP.F64_ADD, ...OP.F64_MUL,
      ...OP.F64_ADD, ...OP.F64_ADD, ...f64Const(3.0), ...OP.F64_DIV,
      // cond = (reps <= 1.0) -> select
      ...OP.LOCAL_GET(1), ...f64Const(1.0), ...OP.F64_LE,
      ...OP.SELECT
    ];
  }

  function buildStimulusOpcodes() {
    // Param 0 = weight, Param 1 = reps, Param 2 = sets -> sqrt(max(1, w*r)) * sets * 0.85
    return [
      ...OP.LOCAL_GET(0), ...OP.LOCAL_GET(1), ...OP.F64_MUL, ...f64Const(1.0), ...OP.F64_MAX,
      ...OP.F64_SQRT, ...OP.LOCAL_GET(2), ...OP.F64_MUL, ...f64Const(0.85), ...OP.F64_MUL
    ];
  }

  const WAT_SOURCE_DISPLAY = `(module ;; TitanLift Native WebAssembly Kernel (WAT)
  (func (export "dots_male") (param $bw f64) (param $tot f64) (result f64)
    (local $x f64)
    (local.set $x (f64.min (f64.const 210.0) (f64.max (f64.const 40.0) (local.get $bw))))
    (f64.div
      (f64.mul (local.get $tot) (f64.const 500.0))
      (f64.add (f64.const -307.75076)
        (f64.mul (local.get $x) (f64.add (f64.const 24.0900756)
          (f64.mul (local.get $x) (f64.add (f64.const -0.1918759221)
            (f64.mul (local.get $x) (f64.add (f64.const 0.0007391293)
              (f64.mul (local.get $x) (f64.const -0.0000010930)))))))))))

  (func (export "ensemble_1rm") (param $w f64) (param $r f64) (result f64)
    ;; Media Epley + Brzycki + O'Conner executată direct în registre f64
    (select (local.get $w)
      (f64.div (f64.add (f64.add $epley $brzycki) $oconner) (f64.const 3.0))
      (f64.le (local.get $r) (f64.const 1.0))))
)`;

  let wasmKernel = null;
  let wasmHexPreview = "";
  let wasmByteLength = 0;

  function bootWasmKernel() {
    if (wasmKernel) return wasmKernel;
    try {
      const types = [
        [0x60, 0x02, 0x7c, 0x7c, 0x01, 0x7c],       // type 0: (f64, f64) -> f64
        [0x60, 0x03, 0x7c, 0x7c, 0x7c, 0x01, 0x7c]  // type 1: (f64, f64, f64) -> f64
      ];
      const funcs = [[0], [0], [0], [1]];
      const exports = [
        [...strVec("ensemble_1rm"), 0x00, 0x00],
        [...strVec("dots_male"),    0x00, 0x01],
        [...strVec("dots_female"),  0x00, 0x02],
        [...strVec("stimulus_idx"), 0x00, 0x03]
      ];
      const bodies = [
        wasmFuncBody(1, buildEnsemble1RMOpcodes()),
        wasmFuncBody(1, buildHornerDotsOpcodes(-0.0000010930, 0.0007391293, -0.1918759221, 24.0900756, -307.75076, 40.0, 210.0)),
        wasmFuncBody(1, buildHornerDotsOpcodes(-0.0000010706, 0.0005158568, -0.1126655495, 13.6175032, -57.96288, 40.0, 150.0)),
        wasmFuncBody(0, buildStimulusOpcodes())
      ];

      const binary = new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, // Magic "\0asm" + Version 1
        ...wasmSection(1, types),
        ...wasmSection(3, funcs),
        ...wasmSection(7, exports),
        ...wasmSection(10, bodies)
      ]);

      wasmByteLength = binary.length;
      wasmHexPreview = Array.from(binary.slice(0, 48))
        .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
        .join(" ");

      const mod = new WebAssembly.Module(binary);
      const inst = new WebAssembly.Instance(mod);
      wasmKernel = inst.exports;
      window.__titanWasmKernel = wasmKernel;
      return wasmKernel;
    } catch (err) {
      console.warn("TitanLift WASM fallback activ:", err);
      return null;
    }
  }

  // --------------------------------------------------------------------------
  // 2. CALCUL BIOMECHANIC ÎN WEBASSEMBLY VM (SCOR IPF DOTS + BENCHMARK µs)
  // --------------------------------------------------------------------------
  function computeLiveWasmAnalytics() {
    const k = bootWasmKernel();
    const bw = Math.max(40, Number(typeof state !== "undefined" && state.profile?.bodyWeightKg) || 80);
    const isFemale = typeof state !== "undefined" && state.profile?.sex === "female";

    const analyses =
      typeof analyzeMuscleStrength === "function"
        ? GROUPS.map((m) => analyzeMuscleStrength(m, 8))
        : [];

    const byGroup = {};
    analyses.forEach((a) => {
      byGroup[a.muscle] = Math.max(0, Number(a.currentRaw1RM) || 0);
    });

    // Big-3 echivalent: Piept (Bench) + Picioare (Squat/Hack) + Spate (Deadlift/Row)
    const bench = byGroup["Piept"] || 0;
    const squat = byGroup["Picioare"] || 0;
    const pull = byGroup["Spate"] || 0;
    const total3 = Math.round((bench + squat + pull) * 10) / 10;

    // Benchmark real pe WebAssembly VM
    const t0 = performance.now();
    let dotsScore = 0;
    let avgEnsembleRatio = 0;
    let weeklyStimulus = 0;

    if (k) {
      dotsScore = isFemale ? k.dots_female(bw, total3) : k.dots_male(bw, total3);
      if (bench > 0) avgEnsembleRatio = k.ensemble_1rm(bench, 1) / bw;
      weeklyStimulus =
        k.stimulus_idx(bench || 40, 8, 3) +
        k.stimulus_idx(squat || 60, 8, 3) +
        k.stimulus_idx(pull || 50, 8, 3);
    }
    const execMs = Math.max(0.001, performance.now() - t0);

    const roundedDots = Math.round(dotsScore * 10) / 10;
    let rankLabel = "Inițiere";
    let rankColor = "#94A3B8";
    if (roundedDots >= 450) { rankLabel = "Elită Internațională"; rankColor = "#FF4D00"; }
    else if (roundedDots >= 360) { rankLabel = "Avansat Competitiv"; rankColor = "#F59E0B"; }
    else if (roundedDots >= 280) { rankLabel = "Intermediar Puternic"; rankColor = "#22C55E"; }
    else if (roundedDots >= 180) { rankLabel = "Atlet Activ"; rankColor = "#38BDF8"; }

    return {
      isWasmActive: Boolean(k),
      bw,
      isFemale,
      bench,
      squat,
      pull,
      total3,
      dots: roundedDots,
      strengthRatio: bw > 0 ? Math.round((total3 / bw) * 100) / 100 : 0,
      weeklyStimulus: Math.round(weeklyStimulus),
      rankLabel,
      rankColor,
      execUs: Math.max(1, Math.round(execMs * 1000)),
      wasmBytes: wasmByteLength,
      benchBwRatio: Math.round(avgEnsembleRatio * 100) / 100
    };
  }

  // --------------------------------------------------------------------------
  // 3. GLSL 3D RAYMARCHING SDF CORE (0 POLIGOANE — DOAR ECUAȚII 3D PE GPU)
  // --------------------------------------------------------------------------
  const SDF_VERT = `
    attribute vec2 a_p;
    varying vec2 v_uv;
    void main() { v_uv = a_p * 0.5 + 0.5; gl_Position = vec4(a_p, 0.0, 1.0); }
  `;

  const SDF_FRAG = `
    precision highp float;
    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec3 u_accent;
    uniform float u_power;

    mat2 rot(float a) {
      float s = sin(a), c = cos(a);
      return mat2(c, -s, s, c);
    }

    // Polynomial Smooth-Minimum (topește 2 obiecte 3D ca metalul lichid)
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdTorus(vec3 p, vec2 t) {
      vec2 q = vec2(length(p.xz) - t.x, p.y);
      return length(q) - t.y;
    }

    // Scena 3D pur matematică (Signed Distance Field)
    float mapSDF(vec3 p) {
      vec3 q = p;
      q.xz *= rot(u_time * 0.55);
      q.xy *= rot(u_time * 0.32);

      // Inel giroscopic dublu + nucleu energetic
      float t1 = sdTorus(q, vec2(0.92, 0.14));
      vec3 q2 = p;
      q2.yz *= rot(u_time * 0.72 + 1.1);
      q2.xz *= rot(-u_time * 0.45);
      float t2 = sdTorus(q2, vec2(0.68, 0.11));

      float pulse = 0.42 + 0.045 * sin(u_time * (2.2 + u_power * 1.4));
      float core = length(p) - pulse;

      // Sferă satelit care orbitează și se topește organic în nucleu
      vec3 satPos = vec3(cos(u_time * 1.3) * 0.72, sin(u_time * 1.7) * 0.52, sin(u_time * 1.3) * 0.72);
      float sat = length(p - satPos) - 0.18;

      float d = smin(t1, t2, 0.24);
      d = smin(d, core, 0.28);
      d = smin(d, sat, 0.22);
      return d;
    }

    vec3 calcNormal(vec3 p) {
      vec2 e = vec2(0.002, 0.0);
      return normalize(vec3(
        mapSDF(p + e.xyy) - mapSDF(p - e.xyy),
        mapSDF(p + e.yxy) - mapSDF(p - e.yxy),
        mapSDF(p + e.yyx) - mapSDF(p - e.yyx)
      ));
    }

    void main() {
      vec2 uv = (v_uv - 0.5) * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
      vec3 ro = vec3(0.0, 0.0, 3.15);
      vec3 rd = normalize(vec3(uv, -1.45));

      float t = 0.0;
      float glow = 0.0;
      bool hit = false;
      for (int i = 0; i < 64; i++) {
        vec3 p = ro + rd * t;
        float d = mapSDF(p);
        glow += exp(-abs(d) * 7.5) * 0.032;
        if (d < 0.0025) { hit = true; break; }
        if (t > 6.5) break;
        t += d;
      }

      vec3 col = vec3(0.035, 0.038, 0.052) + u_accent * glow * 0.75;

      if (hit) {
        vec3 p = ro + rd * t;
        vec3 n = calcNormal(p);
        vec3 v = normalize(ro - p);
        vec3 l1 = normalize(vec3(2.2, 3.0, 2.5));
        vec3 l2 = normalize(vec3(-2.5, -1.2, 1.8));

        float diff1 = max(dot(n, l1), 0.0);
        float diff2 = max(dot(n, l2), 0.0);
        float spec = pow(max(dot(reflect(-l1, n), v), 0.0), 36.0);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);

        vec3 baseMetal = vec3(0.09, 0.1, 0.13);
        col = baseMetal * (0.45 + 0.85 * diff1)
            + u_accent * (diff2 * 0.55 + fresnel * 1.15)
            + vec3(1.0, 0.94, 0.88) * spec * 0.9
            + u_accent * glow * 0.35;
      }

      // Vignette fină
      col *= 1.0 - dot(uv, uv) * 0.32;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  let sdfEngine = null;

  function stopSdfEngine() {
    if (!sdfEngine) return;
    cancelAnimationFrame(sdfEngine.rafId);
    sdfEngine = null;
  }

  function startSdfRaymarcher(canvas, powerNorm) {
    stopSdfEngine();
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    if (!gl) return;

    const mk = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = mk(gl.VERTEX_SHADER, SDF_VERT);
    const fs = mk(gl.FRAGMENT_SHADER, SDF_FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uAccent = gl.getUniformLocation(prog, "u_accent");
    const uPower = gl.getUniformLocation(prog, "u_power");

    let rgb = [1.0, 0.302, 0.0];
    try {
      const raw = getComputedStyle(document.documentElement).getPropertyValue("--tp-accent-rgb").trim();
      const parts = raw.split(",").map((x) => parseFloat(x.trim()));
      if (parts.length === 3 && parts.every(Number.isFinite)) rgb = parts.map((x) => x / 255);
    } catch {}

    canvas.width = 460;
    canvas.height = 240;
    gl.viewport(0, 0, canvas.width, canvas.height);

    const start = performance.now();
    sdfEngine = { rafId: 0 };

    const loop = (now) => {
      if (!sdfEngine || !canvas.isConnected) {
        stopSdfEngine();
        return;
      }
      sdfEngine.rafId = requestAnimationFrame(loop);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform3f(uAccent, rgb[0], rgb[1], rgb[2]);
      gl.uniform1f(uPower, powerNorm);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    sdfEngine.rafId = requestAnimationFrame(loop);
  }

  // --------------------------------------------------------------------------
  // 4. STILURI & INTERFAȚĂ ZERO-CLUTTER (PASTILĂ COMPACTĂ + MODAL KERNEL)
  // --------------------------------------------------------------------------
  function injectWasmStyles() {
    if (document.getElementById("twasm-styles")) return;
    const style = document.createElement("style");
    style.id = "twasm-styles";
    style.textContent = `
      .twasm-hero-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.12);
        border: 1px solid rgba(var(--tp-accent-rgb, 255, 77, 0), 0.36);
        color: #F5F5F7;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.04em;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
        transition: transform 130ms ease, border-color 150ms ease, background-color 150ms ease;
      }
      .twasm-hero-pill:hover {
        background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.22);
        border-color: var(--tp-accent-bright, #FF6B24);
      }
      .twasm-hero-pill:active { transform: scale(0.96); }
      .twasm-chip-tag {
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.1em;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        color: var(--tp-accent-soft, #FF8A4C);
        text-transform: uppercase;
      }

      #twasm-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 10018;
        background: rgba(4, 4, 7, 0.86);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      .twasm-dialog {
        width: 100%;
        max-width: 500px;
        max-height: 90dvh;
        overflow-y: auto;
        background: rgba(14, 15, 21, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.11);
        border-top-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.4);
        border-radius: 26px;
        padding: 20px;
        box-shadow: 0 32px 80px rgba(0, 0, 0, 0.94);
        display: flex;
        flex-direction: column;
        gap: 14px;
        color: #F5F5F7;
      }
      .twasm-sdf-wrap {
        position: relative;
        width: 100%;
        height: 185px;
        border-radius: 18px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: #07080C;
      }
      .twasm-sdf-wrap canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .twasm-sdf-overlay {
        position: absolute;
        inset: 0;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        pointer-events: none;
      }
      .twasm-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .twasm-cell {
        background: rgba(10, 11, 15, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 14px;
        padding: 10px;
      }
      .twasm-code {
        background: #07080C;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 14px;
        padding: 11px 12px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 10.5px;
        line-height: 1.5;
        color: #CBD5E1;
        overflow-x: auto;
        white-space: pre;
      }
    `;
    document.head.appendChild(style);
  }

  function closeWasmModal() {
    stopSdfEngine();
    const el = document.getElementById("twasm-modal-backdrop");
    if (el) el.remove();
  }

  function openWasmKernelModal() {
    closeWasmModal();
    const stats = computeLiveWasmAnalytics();

    const backdrop = document.createElement("div");
    backdrop.id = "twasm-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.onclick = (e) => { if (e.target === backdrop) closeWasmModal(); };

    backdrop.innerHTML = `
      <div class="twasm-dialog">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:var(--tp-accent-bright,#FF6B24);">
              WebAssembly VM + GLSL Raymarching SDF
            </div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:800;">TitanLift Native Kernel</h3>
          </div>
          <button type="button" id="twasm-close" style="width:34px;height:34px;border-radius:11px;background:#18181E;border:1px solid rgba(255,255,255,0.1);color:#A1A1AA;font-size:18px;cursor:pointer;">×</button>
        </div>

        <!-- Scena 3D Raymarching SDF (0 poligoane, doar ecuații pe GPU) -->
        <div class="twasm-sdf-wrap">
          <canvas id="twasm-sdf-canvas"></canvas>
          <div class="twasm-sdf-overlay">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:9.5px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#A1A1AA;">GLSL Raymarcher • 0 Triunghiuri</span>
              <span style="font-size:10px;font-weight:800;color:#4ADE80;">WASM ${stats.execUs} µs</span>
            </div>
            <div style="display:flex;align-items:flex-end;justify-content:space-between;">
              <div>
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#94A3B8;">Scor Oficial IPF DOTS</div>
                <div style="font-family:'Barlow Condensed',sans-serif;font-size:44px;font-weight:800;line-height:0.95;color:#FFFFFF;font-variant-numeric:tabular-nums;">
                  ${stats.dots.toFixed(1)}
                </div>
              </div>
              <span style="padding:4px 10px;border-radius:999px;background:rgba(0,0,0,0.65);border:1px solid ${stats.rankColor};color:${stats.rankColor};font-size:11px;font-weight:800;">
                ${stats.rankLabel}
              </span>
            </div>
          </div>
        </div>

        <div class="twasm-grid-3">
          <div class="twasm-cell">
            <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;color:#8E8E93;">Total Compus (3)</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:800;color:#FFFFFF;margin-top:2px;">${stats.total3} <span style="font-size:12px;color:#8E8E93;">kg</span></div>
          </div>
          <div class="twasm-cell">
            <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;color:#8E8E93;">Forță / Greutate</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:800;color:var(--tp-accent-bright,#FF6B24);margin-top:2px;">${stats.strengthRatio}× <span style="font-size:12px;color:#8E8E93;">BW</span></div>
          </div>
          <div class="twasm-cell">
            <div style="font-size:9.5px;font-weight:700;text-transform:uppercase;color:#8E8E93;">Binar WASM</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:800;color:#4ADE80;margin-top:2px;">${stats.wasmBytes} <span style="font-size:12px;color:#8E8E93;">bytes</span></div>
          </div>
        </div>

        <div style="font-size:11.5px;color:#94A3B8;line-height:1.48;">
          Calculat pe <strong style="color:#F5F5F7;">${stats.bw} kg</strong> (${stats.isFemale ? "Feminin" : "Masculin"}) din cele 3 axe compuse:
          Piept <strong style="color:#F5F5F7;">${stats.bench} kg</strong> + Picioare <strong style="color:#F5F5F7;">${stats.squat} kg</strong> + Spate <strong style="color:#F5F5F7;">${stats.pull} kg</strong>.
        </div>

        <details style="cursor:pointer;">
          <summary style="font-size:11.5px;font-weight:800;color:var(--tp-accent-soft,#FF8A4C);user-select:none;">
            Inspectează Codul WAT Assembly & Bytecode Hex (\0asm)
          </summary>
          <div style="margin-top:8px;display:flex;flex-direction:column;gap:8px;">
            <div class="twasm-code">${WAT_SOURCE_DISPLAY.replace(/</g, "&lt;")}</div>
            <div class="twasm-code" style="color:#4ADE80;">HEX: ${wasmHexPreview} ... (${stats.wasmBytes} bytes)</div>
          </div>
        </details>
      </div>
    `;

    document.body.appendChild(backdrop);
    backdrop.querySelector("#twasm-close").onclick = closeWasmModal;

    const sdfCanvas = backdrop.querySelector("#twasm-sdf-canvas");
    if (sdfCanvas) {
      startSdfRaymarcher(sdfCanvas, Math.min(1, stats.dots / 450));
    }
  }

  function injectHeroDotsPill() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    const hero = document.querySelector("section.hero-radial-card");
    if (!hero) return;

    const stats = computeLiveWasmAnalytics();
    let pill = document.getElementById("twasm-hero-dots-pill");
    if (!pill) {
      pill = document.createElement("button");
      pill.id = "twasm-hero-dots-pill";
      pill.type = "button";
      pill.className = "twasm-hero-pill";
      pill.onclick = openWasmKernelModal;

      const titleCol = hero.querySelector("h2")?.parentElement;
      if (titleCol) titleCol.appendChild(pill);
      else hero.appendChild(pill);
    }

    pill.innerHTML = `
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="var(--tp-accent-bright,#FF6B24)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>
      <span>IPF DOTS <strong style="color:var(--tp-accent-bright,#FF6B24);">${stats.dots.toFixed(1)}</strong></span>
      <span class="twasm-chip-tag">WASM • 3D SDF</span>
    `;
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("twasm-modal-backdrop")) closeWasmModal();
  });

  function bootWasmUI() {
    bootWasmKernel();
    injectWasmStyles();
    injectHeroDotsPill();

    if (typeof window.renderApp === "function" && !window.renderApp.__twasmWrapped) {
      const orig = window.renderApp;
      const wrapped = function (...args) {
        const res = orig.apply(this, args);
        injectHeroDotsPill();
        return res;
      };
      wrapped.__twasmWrapped = true;
      window.renderApp = wrapped;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootWasmUI);
  else bootWasmUI();
})();