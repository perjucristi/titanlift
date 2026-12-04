// ============================================================================
// TITANLIFT — REAL-TIME GPU SHADER ENGINE (GLSL) + SPRING PHYSICS (titan-gpu.js)
// - Cod nativ GLSL (C-like) compilat direct pe GPU (WebGL)
// - Domain-Warped fBM Volumetric Molten Obsidian Lighting + OLED Dithering
// - Fizică reală cu Oscilator Armonic Amortizat (F = -k*x - c*v)
// - Reflexie Anodized Glass pe carduri & Comutator GPU (Ultra | Eco | Off)
// ============================================================================
(() => {
  const GPU_MODE_KEY = "titanlift_gpu_mode_v1";

  // --------------------------------------------------------------------------
  // 1. CODUL NATIV GLSL (SE COMPILEAZĂ DIRECT PE PLACA VIDEO — GPU)
  // --------------------------------------------------------------------------
  const VERTEX_SHADER_GLSL = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SHADER_GLSL = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    varying vec2 v_uv;
    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_ptr;
    uniform float u_scroll;
    uniform vec3 u_accent;
    uniform float u_energy;

    // Hash rapid fără artefacte periodice
    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    // Zgomot neted cubic 2D
    float valueNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    // Fractional Brownian Motion (4 octave cu rotație de matrice pentru fluiditate organică)
    float fbm(vec2 p) {
      float sum = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        sum += amp * valueNoise(p);
        p = rot * p * 2.03 + vec2(1.7, 9.2);
        amp *= 0.5;
      }
      return sum;
    }

    void main() {
      vec2 uv = v_uv;
      float aspect = u_res.x / max(u_res.y, 1.0);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      float t = u_time * 0.16;

      // Mască volumetrică: concentrată elegant în partea superioară, se topește curat în OLED negru jos
      float topMask = smoothstep(0.08, 0.98, uv.y);
      float sideSoft = 1.0 - smoothstep(0.35, 1.25, abs(p.x));

      // Coordonate pointer/touch normalizate cu aspect
      vec2 ptr = (u_ptr - 0.5) * vec2(aspect, 1.0);
      float dPtr = length(p - ptr);
      float ptrField = exp(-dPtr * 2.45);

      // Domain Warping (distorsionarea câmpului de zgomot pe 2 straturi -> aspect de metal lichid / auroră)
      vec2 warpPos = p * 1.35 + vec2(0.0, u_scroll * 0.22);
      vec2 q = vec2(
        fbm(warpPos + vec2(t * 0.65, -t * 0.42)),
        fbm(warpPos + vec2(5.2, 1.3) + vec2(-t * 0.52, t * 0.36))
      );

      vec2 r = vec2(
        fbm(warpPos + 2.1 * q + vec2(1.7, 9.2) + vec2(t * 0.25, -t * 0.18)),
        fbm(warpPos + 2.1 * q + vec2(8.3, 2.8) + vec2(-t * 0.22, t * 0.28))
      );

      float field = fbm(warpPos + 1.65 * r + ptrField * 0.28);

      // Creste fine de lumină speculară (caustics)
      float silkRidge = smoothstep(0.46, 0.88, field) * smoothstep(0.28, 0.92, q.x);
      float rimHighlight = pow(max(0.0, field * r.y), 2.1) * 0.95;

      // Paletă calibrată pentru Stealth OLED (nu orbește, păstrează contrast maxim pe text alb)
      vec3 oledBlack = vec3(0.0196, 0.0196, 0.0275); // #050507 exact
      vec3 obsidianMetal = vec3(0.065, 0.072, 0.105);
      vec3 emberCore = u_accent * 0.58;
      vec3 moltenSilk = mix(u_accent, vec3(1.0, 0.88, 0.76), 0.38);

      vec3 col = oledBlack;
      col = mix(col, obsidianMetal, smoothstep(0.22, 0.82, field) * topMask * 0.55);
      col += emberCore * silkRidge * topMask * (0.42 + 0.25 * sideSoft) * u_energy;
      col += moltenSilk * rimHighlight * topMask * 0.28 * u_energy;

      // Halo subtil care urmărește pointerul/degetul cu inerție fizică
      col += u_accent * ptrField * (0.085 + 0.08 * silkRidge) * u_energy;

      // Dithering per pixel (elimină treptele de gradient pe ecrane AMOLED/OLED)
      float dither = (hash21(gl_FragCoord.xy + fract(u_time * 13.7)) - 0.5) / 255.0;
      col = max(oledBlack, col + dither);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // --------------------------------------------------------------------------
  // 2. SOLVER DE FIZICĂ CU OSCILATOR ARMONIC AMORTIZAT (F = -k*x - c*v)
  // --------------------------------------------------------------------------
  class SpringValue {
    constructor(initial = 0, stiffness = 90, damping = 16) {
      this.value = initial;
      this.target = initial;
      this.velocity = 0;
      this.stiffness = stiffness;
      this.damping = damping;
    }
    step(dt) {
      const clampedDt = Math.min(0.033, Math.max(0.001, dt));
      const force = -this.stiffness * (this.value - this.target);
      const damper = -this.damping * this.velocity;
      this.velocity += (force + damper) * clampedDt;
      this.value += this.velocity * clampedDt;
      return this.value;
    }
  }

  // --------------------------------------------------------------------------
  // 3. GESTIONARE MOD GPU (ULTRA | ECO | OFF) & CITIRE CULOARE TEMĂ ACTIVĂ
  // --------------------------------------------------------------------------
  function getGpuMode() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return "off";
    }
    try {
      const saved = window.localStorage.getItem(GPU_MODE_KEY);
      if (saved === "ultra" || saved === "eco" || saved === "off") return saved;
    } catch {}
    return "ultra";
  }

  function setGpuMode(mode) {
    try {
      window.localStorage.setItem(GPU_MODE_KEY, mode);
    } catch {}
    applyGpuModeState();
    renderGpuControlPanel();
  }

  function readActiveAccentRgb01() {
    try {
      const raw = getComputedStyle(document.documentElement).getPropertyValue("--tp-accent-rgb").trim();
      if (raw) {
        const parts = raw.split(",").map((n) => parseFloat(n.trim()));
        if (parts.length === 3 && parts.every(Number.isFinite)) {
          return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
        }
      }
    } catch {}
    return [1.0, 0.302, 0.0]; // #FF4D00
  }

  // --------------------------------------------------------------------------
  // 4. STILURI GLASS ARCHITECTURAL (ZERO CLUTTER, LUMINĂ GPU PRIN STICLĂ)
  // --------------------------------------------------------------------------
  function injectGpuStyles() {
    if (document.getElementById("tgpu-styles")) return;
    const style = document.createElement("style");
    style.id = "tgpu-styles";
    style.textContent = `
      #tgpu-canvas {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        z-index: 0;
        pointer-events: none;
        display: block;
        opacity: 0;
        transition: opacity 550ms ease;
      }
      html.tgpu-active #tgpu-canvas {
        opacity: 1;
      }
      /* Când GPU Shader-ul e activ, înlocuiește glow-ul static CSS și grain-ul separat */
      html.tgpu-active #tsui-ambient-glow,
      html.tgpu-active #tsui-oled-grain {
        opacity: 0 !important;
      }

      /* Sticlă fumurie mai curată și aerisită ca să respire lumina volumetrică GPU */
      html.tgpu-active .card-clean,
      html.tgpu-active .surface-card,
      html.tgpu-active .anatomy-card,
      html.tgpu-active .thc-vol-card,
      html.tgpu-active .twt-card,
      html.tgpu-active .tpro-command-card,
      html.tgpu-active .tpro-section-card,
      html.tgpu-active .smart-prop-section {
        background-color: rgba(13, 14, 19, 0.74) !important;
        backdrop-filter: blur(22px) saturate(135%) !important;
        -webkit-backdrop-filter: blur(22px) saturate(135%) !important;
      }

      html.tgpu-active .hero-radial-card {
        background:
          radial-gradient(ellipse 84% 70% at 95% -5%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16) 0%, transparent 66%),
          linear-gradient(180deg, rgba(22, 23, 31, 0.76) 0%, rgba(11, 12, 17, 0.82) 100%) !important;
        backdrop-filter: blur(26px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(26px) saturate(145%) !important;
      }

      /* Reflexie fină speculară pe cardul aflat sub cursor (Anodized Glass) */
      .tgpu-lit-card {
        position: relative;
      }
      .tgpu-lit-card::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        opacity: var(--tgpu-lit, 0);
        transition: opacity 280ms ease;
        background: radial-gradient(
          340px circle at var(--tgpu-cx, 50%) var(--tgpu-cy, 20%),
          rgba(var(--tp-accent-rgb, 255, 77, 0), 0.11) 0%,
          rgba(255, 255, 255, 0.035) 32%,
          transparent 68%
        );
        z-index: 1;
      }

      /* Mini-control discret pentru Motor GPU în Profil */
      .tgpu-control-bar {
        margin-top: 14px;
        padding-top: 14px;
        border-top: 1px solid rgba(255, 255, 255, 0.065);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
      }
      .tgpu-seg {
        display: inline-flex;
        background: rgba(9, 10, 14, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 11px;
        padding: 3px;
        gap: 3px;
      }
      .tgpu-seg-btn {
        border: none;
        background: transparent;
        color: #8E8E93;
        font-size: 11px;
        font-weight: 700;
        padding: 5px 11px;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
      }
      .tgpu-seg-btn.active {
        background: linear-gradient(180deg, var(--tp-accent-bright, #FF641F) 0%, var(--tp-accent-deep, #E04000) 100%);
        color: #FFFFFF;
        box-shadow: 0 4px 12px -4px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.7);
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 5. COMPILARE & RULARE MOTOR WEBGL / GLSL PE GPU
  // --------------------------------------------------------------------------
  let glState = null;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn("TitanLift GLSL compile warning:", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function initGpuShaderEngine() {
    if (glState) return true;

    let canvas = document.getElementById("tgpu-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "tgpu-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false
    });

    if (!gl) {
      canvas.remove();
      return false;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_GLSL);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_GLSL);
    if (!vs || !fs) {
      canvas.remove();
      return false;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("TitanLift GLSL link warning:", gl.getProgramInfoLog(program));
      canvas.remove();
      return false;
    }

    gl.useProgram(program);

    // Quad full-screen (2 triunghiuri)
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      ptr: gl.getUniformLocation(program, "u_ptr"),
      scroll: gl.getUniformLocation(program, "u_scroll"),
      accent: gl.getUniformLocation(program, "u_accent"),
      energy: gl.getUniformLocation(program, "u_energy")
    };

    const initRgb = readActiveAccentRgb01();

    glState = {
      canvas,
      gl,
      program,
      uniforms,
      running: false,
      rafId: 0,
      lastTs: 0,
      elapsed: 0,
      springs: {
        ptrX: new SpringValue(0.55, 55, 13),
        ptrY: new SpringValue(0.82, 55, 13),
        scroll: new SpringValue(0, 70, 16),
        r: new SpringValue(initRgb[0], 45, 12),
        g: new SpringValue(initRgb[1], 45, 12),
        b: new SpringValue(initRgb[2], 45, 12),
        energy: new SpringValue(1.0, 40, 12)
      }
    };

    const resize = () => {
      if (!glState) return;
      const mode = getGpuMode();
      // Scalare internă inteligentă: 0.55x în Ultra / 0.35x în Eco -> ultra-catifelat & consum minim GPU
      const scale = mode === "eco" ? 0.35 : 0.55;
      const w = Math.max(160, Math.round(window.innerWidth * scale));
      const h = Math.max(160, Math.round(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    glState.resize = resize;
    resize();
    window.addEventListener("resize", resize, { passive: true });

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      stopGpuLoop();
      document.documentElement.classList.remove("tgpu-active");
    });

    return true;
  }

  function stopGpuLoop() {
    if (!glState) return;
    glState.running = false;
    cancelAnimationFrame(glState.rafId);
  }

  function startGpuLoop() {
    if (!glState || glState.running) return;
    glState.running = true;
    glState.lastTs = performance.now();

    const frame = (now) => {
      if (!glState || !glState.running) return;
      glState.rafId = requestAnimationFrame(frame);

      if (document.hidden) {
        glState.lastTs = now;
        return;
      }

      const mode = getGpuMode();
      const dt = Math.min(0.05, (now - glState.lastTs) / 1000);
      // În modul Eco limităm la ~24 FPS (super fluid pentru fundal lent, baterie excelentă)
      if (mode === "eco" && dt < 0.04) return;
      glState.lastTs = now;
      glState.elapsed = (glState.elapsed + dt) % 1200.0;

      // Sincronizare culoare cu Tema activă + nivel energie pe tab
      const targetRgb = readActiveAccentRgb01();
      glState.springs.r.target = targetRgb[0];
      glState.springs.g.target = targetRgb[1];
      glState.springs.b.target = targetRgb[2];

      const activeTab = (typeof state !== "undefined" && state.activeTab) || "dashboard";
      glState.springs.energy.target = activeTab === "tracker" ? 0.72 : activeTab === "studio" ? 0.85 : 1.0;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      glState.springs.scroll.target = Math.min(1, Math.max(0, (window.scrollY || 0) / maxScroll));

      const px = glState.springs.ptrX.step(dt);
      const py = glState.springs.ptrY.step(dt);
      const sc = glState.springs.scroll.step(dt);
      const r = glState.springs.r.step(dt);
      const g = glState.springs.g.step(dt);
      const b = glState.springs.b.step(dt);
      const en = glState.springs.energy.step(dt);

      const { gl, uniforms, canvas } = glState;
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, glState.elapsed);
      gl.uniform2f(uniforms.ptr, px, py);
      gl.uniform1f(uniforms.scroll, sc);
      gl.uniform3f(uniforms.accent, r, g, b);
      gl.uniform1f(uniforms.energy, en);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    glState.rafId = requestAnimationFrame(frame);
  }

  function applyGpuModeState() {
    const mode = getGpuMode();
    if (mode === "off") {
      stopGpuLoop();
      document.documentElement.classList.remove("tgpu-active");
      return;
    }
    const ok = initGpuShaderEngine();
    if (ok && glState) {
      glState.resize();
      document.documentElement.classList.add("tgpu-active");
      startGpuLoop();
    }
  }

  // --------------------------------------------------------------------------
  // 6. INTERACȚIUNE POINTER & REFLEXIE ANODIZED GLASS PE CARDURI
  // --------------------------------------------------------------------------
  let activeLitCard = null;

  function bindInteractiveLighting() {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (glState && glState.running) {
          glState.springs.ptrX.target = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
          // În WebGL Y=1 este sus, Y=0 este jos
          glState.springs.ptrY.target = Math.min(1, Math.max(0, 1 - e.clientY / Math.max(1, window.innerHeight)));
        }

        // Reflexie fină pe card (doar pe desktop/mouse ca să nu interfereze cu scroll-ul pe mobil)
        if (e.pointerType !== "mouse") return;
        const card = e.target && e.target.closest
          ? e.target.closest(".hero-radial-card, .tpro-command-card, .card-clean, .exercise-card")
          : null;

        if (activeLitCard && activeLitCard !== card) {
          activeLitCard.style.setProperty("--tgpu-lit", "0");
          activeLitCard = null;
        }
        if (card) {
          card.classList.add("tgpu-lit-card");
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--tgpu-cx", `${Math.round(e.clientX - rect.left)}px`);
          card.style.setProperty("--tgpu-cy", `${Math.round(e.clientY - rect.top)}px`);
          card.style.setProperty("--tgpu-lit", "1");
          activeLitCard = card;
        }
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      if (!glState) return;
      if (document.hidden) stopGpuLoop();
      else if (getGpuMode() !== "off") startGpuLoop();
    });
  }

  // --------------------------------------------------------------------------
  // 7. CONTROL DISCRET „MOTOR GPU GLSL” ÎN PROFIL (ULTRA | ECO | OFF)
  // --------------------------------------------------------------------------
  function renderGpuControlPanel() {
    if (typeof state === "undefined" || state.activeTab !== "studio") return;
    const hostCard = document.getElementById("tpro-themes-card") || document.querySelector("main section.card-clean");
    if (!hostCard) return;

    const mode = getGpuMode();
    let bar = document.getElementById("tgpu-control-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "tgpu-control-bar";
      bar.className = "tgpu-control-bar";
      hostCard.appendChild(bar);
    }

    bar.innerHTML = `
      <div>
        <div style="font-size:12px;font-weight:800;color:#F5F5F7;">Motor Grafic GPU (GLSL Shader)</div>
        <div style="font-size:10.5px;color:#8E8E93;margin-top:1px;">Lumină volumetrică randată live pe placa video</div>
      </div>
      <div class="tgpu-seg" role="tablist" aria-label="Mod motor GPU">
        <button type="button" class="tgpu-seg-btn ${mode === "ultra" ? "active" : ""}" data-tgpu-m="ultra">Ultra</button>
        <button type="button" class="tgpu-seg-btn ${mode === "eco" ? "active" : ""}" data-tgpu-m="eco">Eco</button>
        <button type="button" class="tgpu-seg-btn ${mode === "off" ? "active" : ""}" data-tgpu-m="off">Off</button>
      </div>
    `;

    bar.querySelectorAll("[data-tgpu-m]").forEach((btn) => {
      btn.onclick = () => {
        setGpuMode(btn.dataset.tgpuM);
        if (typeof showToast === "function") {
          const labels = { ultra: "GPU Shader: Ultra (60 FPS)", eco: "GPU Shader: Mod Eco", off: "GPU Shader oprit" };
          showToast(labels[btn.dataset.tgpuM] || "Mod GPU actualizat");
        }
      };
    });
  }

  // --------------------------------------------------------------------------
  // 8. BOOT & HOOK PE RANDARE
  // --------------------------------------------------------------------------
  function bootGpuEngine() {
    injectGpuStyles();
    bindInteractiveLighting();
    applyGpuModeState();
    renderGpuControlPanel();

    if (typeof window.renderApp === "function" && !window.renderApp.__tgpuWrapped) {
      const orig = window.renderApp;
      const wrapped = function (...args) {
        const res = orig.apply(this, args);
        requestAnimationFrame(renderGpuControlPanel);
        return res;
      };
      wrapped.__tgpuWrapped = true;
      window.renderApp = wrapped;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootGpuEngine);
  } else {
    bootGpuEngine();
  }
})();