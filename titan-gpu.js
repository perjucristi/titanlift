// ============================================================================
// TITANLIFT — GPU SHADER ENGINE 2.0 (MOBILE-SAFE & ZERO-LAG)
// - Pe Desktop: 60 FPS fluid + Spring Physics + reflexie Anodized Glass
// - Pe Telefon (implicit "eco"): randează textura volumetrică GLSL direct pe
//   GPU fără să blocheze scroll-ul/swipe-ul (poți trece pe Ultra oricând)
// ============================================================================
(() => {
  const GPU_MODE_KEY = "titanlift_gpu_mode_v2";
  const isMobileDevice = () =>
    Boolean(window.matchMedia && window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches);

  const VERTEX_SHADER_GLSL = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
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

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float valueNoise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
                 mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float sum = 0.0, amp = 0.5;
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

      float topMask = smoothstep(0.08, 0.98, uv.y);
      float sideSoft = 1.0 - smoothstep(0.35, 1.25, abs(p.x));
      vec2 ptr = (u_ptr - 0.5) * vec2(aspect, 1.0);
      float ptrField = exp(-length(p - ptr) * 2.45);

      vec2 warpPos = p * 1.35 + vec2(0.0, u_scroll * 0.2);
      vec2 q = vec2(fbm(warpPos + vec2(t * 0.65, -t * 0.42)), fbm(warpPos + vec2(5.2, 1.3) + vec2(-t * 0.52, t * 0.36)));
      vec2 r = vec2(fbm(warpPos + 2.0 * q + vec2(1.7, 9.2) + vec2(t * 0.24, -t * 0.18)), fbm(warpPos + 2.0 * q + vec2(8.3, 2.8) + vec2(-t * 0.22, t * 0.26)));
      float field = fbm(warpPos + 1.6 * r + ptrField * 0.25);

      float silkRidge = smoothstep(0.46, 0.88, field) * smoothstep(0.28, 0.92, q.x);
      float rimHighlight = pow(max(0.0, field * r.y), 2.1) * 0.95;

      vec3 oledBlack = vec3(0.0196, 0.0196, 0.0275);
      vec3 obsidianMetal = vec3(0.065, 0.072, 0.105);
      vec3 moltenSilk = mix(u_accent, vec3(1.0, 0.88, 0.76), 0.38);

      vec3 col = oledBlack;
      col = mix(col, obsidianMetal, smoothstep(0.22, 0.82, field) * topMask * 0.55);
      col += (u_accent * 0.58) * silkRidge * topMask * (0.42 + 0.25 * sideSoft) * u_energy;
      col += moltenSilk * rimHighlight * topMask * 0.28 * u_energy;
      col += u_accent * ptrField * (0.08 + 0.07 * silkRidge) * u_energy;

      float dither = (hash21(gl_FragCoord.xy + fract(u_time * 13.7)) - 0.5) / 255.0;
      gl_FragColor = vec4(max(oledBlack, col + dither), 1.0);
    }
  `;

  class SpringValue {
    constructor(initial = 0, stiffness = 80, damping = 15) {
      this.value = initial; this.target = initial; this.velocity = 0;
      this.stiffness = stiffness; this.damping = damping;
    }
    step(dt) {
      const cDt = Math.min(0.033, Math.max(0.001, dt));
      this.velocity += (-this.stiffness * (this.value - this.target) - this.damping * this.velocity) * cDt;
      this.value += this.velocity * cDt;
      return this.value;
    }
  }

  function getGpuMode() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
    try {
      const saved = window.localStorage.getItem(GPU_MODE_KEY);
      if (saved === "ultra" || saved === "eco" || saved === "off") return saved;
    } catch {}
    // Pe telefon pornim implicit pe Eco (randat pe GPU fără consum continuu); pe desktop pe Ultra 60 FPS
    return isMobileDevice() ? "eco" : "ultra";
  }

  function setGpuMode(mode) {
    try { window.localStorage.setItem(GPU_MODE_KEY, mode); } catch {}
    applyGpuModeState();
    renderGpuControlPanel();
  }

  function readActiveAccentRgb01() {
    try {
      const raw = getComputedStyle(document.documentElement).getPropertyValue("--tp-accent-rgb").trim();
      const parts = raw.split(",").map((n) => parseFloat(n.trim()));
      if (parts.length === 3 && parts.every(Number.isFinite)) return parts.map((x) => x / 255);
    } catch {}
    return [1.0, 0.302, 0.0];
  }

  function injectGpuStyles() {
    if (document.getElementById("tgpu-styles-v2")) return;
    const old = document.getElementById("tgpu-styles");
    if (old) old.remove();
    const style = document.createElement("style");
    style.id = "tgpu-styles-v2";
    style.textContent = `
      #tgpu-canvas {
        position: fixed; inset: 0; width: 100vw; height: 100vh; height: 100dvh;
        z-index: 0; pointer-events: none; display: block; opacity: 0; transition: opacity 420ms ease;
      }
      html.tgpu-active #tgpu-canvas { opacity: 1; }
      html.tgpu-active #tsui-ambient-glow { opacity: 0 !important; }

      /* Blur translucid DOAR pe Desktop — pe mobil păstrăm 60/120 FPS fără blur peste WebGL */
      @media (min-width: 1024px) and (hover: hover) {
        html.tgpu-active .card-clean, html.tgpu-active .surface-card, html.tgpu-active .anatomy-card,
        html.tgpu-active .thc-vol-card, html.tgpu-active .twt-card, html.tgpu-active .tpro-command-card,
        html.tgpu-active .tpro-section-card, html.tgpu-active .smart-prop-section {
          background-color: rgba(13, 14, 19, 0.74) !important;
          backdrop-filter: blur(20px) saturate(135%) !important;
          -webkit-backdrop-filter: blur(20px) saturate(135%) !important;
        }
        .tgpu-lit-card { position: relative; }
        .tgpu-lit-card::after {
          content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
          opacity: var(--tgpu-lit, 0); transition: opacity 260ms ease; z-index: 1;
          background: radial-gradient(340px circle at var(--tgpu-cx, 50%) var(--tgpu-cy, 20%), rgba(var(--tp-accent-rgb, 255, 77, 0), 0.11) 0%, rgba(255, 255, 255, 0.035) 32%, transparent 68%);
        }
      }

      .tgpu-control-bar {
        margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(255, 255, 255, 0.065);
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;
      }
      .tgpu-seg { display: inline-flex; background: rgba(9, 10, 14, 0.9); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 11px; padding: 3px; gap: 3px; }
      .tgpu-seg-btn { border: none; background: transparent; color: #8E8E93; font-size: 11px; font-weight: 700; padding: 5px 11px; border-radius: 8px; cursor: pointer; }
      .tgpu-seg-btn.active { background: linear-gradient(180deg, var(--tp-accent-bright, #FF641F) 0%, var(--tp-accent-deep, #E04000) 100%); color: #FFF; }
    `;
    document.head.appendChild(style);
  }

  let glState = null;

  function initGpuShaderEngine() {
    if (glState) return true;
    let canvas = document.getElementById("tgpu-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "tgpu-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);
    }
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) { canvas.remove(); return false; }

    const compile = (type, src) => {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER_GLSL);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_GLSL);
    if (!vs || !fs) { canvas.remove(); return false; }

    const program = gl.createProgram();
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.remove(); return false; }
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const rgb = readActiveAccentRgb01();
    glState = {
      canvas, gl,
      uniforms: {
        res: gl.getUniformLocation(program, "u_res"),
        time: gl.getUniformLocation(program, "u_time"),
        ptr: gl.getUniformLocation(program, "u_ptr"),
        scroll: gl.getUniformLocation(program, "u_scroll"),
        accent: gl.getUniformLocation(program, "u_accent"),
        energy: gl.getUniformLocation(program, "u_energy")
      },
      running: false, rafId: 0, lastTs: 0, elapsed: 4.2, cachedMaxScroll: 1,
      springs: {
        ptrX: new SpringValue(0.55, 55, 13), ptrY: new SpringValue(0.82, 55, 13),
        scroll: new SpringValue(0, 70, 16),
        r: new SpringValue(rgb[0], 45, 12), g: new SpringValue(rgb[1], 45, 12), b: new SpringValue(rgb[2], 45, 12),
        energy: new SpringValue(1.0, 40, 12)
      }
    };

    const resize = () => {
      if (!glState) return;
      const scale = isMobileDevice() ? 0.3 : 0.5;
      const w = Math.max(140, Math.round(window.innerWidth * scale));
      const h = Math.max(140, Math.round(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
      }
      glState.cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    glState.resize = resize;
    resize();
    window.addEventListener("resize", resize, { passive: true });
    return true;
  }

  function renderSingleGpuFrame(t, px, py, sc, r, g, b, en) {
    if (!glState) return;
    const { gl, uniforms, canvas } = glState;
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, t);
    gl.uniform2f(uniforms.ptr, px, py);
    gl.uniform1f(uniforms.scroll, sc);
    gl.uniform3f(uniforms.accent, r, g, b);
    gl.uniform1f(uniforms.energy, en);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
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
      if (document.hidden) { glState.lastTs = now; return; }

      const dt = Math.min(0.05, (now - glState.lastTs) / 1000);
      // Pe mobil, chiar și pe Ultra limităm la ~24 FPS ca să nu afecteze touch-ul
      if (isMobileDevice() && dt < 0.04) return;
      glState.lastTs = now;
      glState.elapsed = (glState.elapsed + dt) % 1200.0;

      const rgb = readActiveAccentRgb01();
      glState.springs.r.target = rgb[0]; glState.springs.g.target = rgb[1]; glState.springs.b.target = rgb[2];
      glState.springs.scroll.target = Math.min(1, Math.max(0, (window.scrollY || 0) / glState.cachedMaxScroll));

      renderSingleGpuFrame(
        glState.elapsed,
        glState.springs.ptrX.step(dt),
        glState.springs.ptrY.step(dt),
        glState.springs.scroll.step(dt),
        glState.springs.r.step(dt),
        glState.springs.g.step(dt),
        glState.springs.b.step(dt),
        glState.springs.energy.step(dt)
      );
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
    if (!ok || !glState) return;
    glState.resize();
    document.documentElement.classList.add("tgpu-active");

    if (mode === "eco") {
      // Randare unică pe GPU (aspect identic de studio + ZERO lag / ZERO baterie consumată)
      stopGpuLoop();
      const rgb = readActiveAccentRgb01();
      renderSingleGpuFrame(glState.elapsed, 0.55, 0.82, 0, rgb[0], rgb[1], rgb[2], 0.95);
    } else {
      startGpuLoop();
    }
  }

  let activeLitCard = null;
  function bindInteractiveLighting() {
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (glState && glState.running) {
        glState.springs.ptrX.target = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
        glState.springs.ptrY.target = Math.min(1, Math.max(0, 1 - e.clientY / Math.max(1, window.innerHeight)));
      }
      const card = e.target?.closest?.(".hero-radial-card, .tpro-command-card, .card-clean, .exercise-card");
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
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (!glState) return;
      if (document.hidden) stopGpuLoop();
      else if (getGpuMode() === "ultra") startGpuLoop();
    });
  }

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
        <div style="font-size:10.5px;color:#8E8E93;margin-top:1px;">Eco = fundal GPU rapid, fără lag pe telefon</div>
      </div>
      <div class="tgpu-seg" role="tablist">
        <button type="button" class="tgpu-seg-btn ${mode === "ultra" ? "active" : ""}" data-tgpu-m="ultra">Ultra</button>
        <button type="button" class="tgpu-seg-btn ${mode === "eco" ? "active" : ""}" data-tgpu-m="eco">Eco</button>
        <button type="button" class="tgpu-seg-btn ${mode === "off" ? "active" : ""}" data-tgpu-m="off">Off</button>
      </div>
    `;

    bar.querySelectorAll("[data-tgpu-m]").forEach((btn) => {
      btn.onclick = () => {
        setGpuMode(btn.dataset.tgpuM);
        if (typeof showToast === "function") {
          const labels = { ultra: "GPU Shader: Ultra (Animat)", eco: "GPU Shader: Eco (Fluid pe mobil)", off: "GPU Shader oprit" };
          showToast(labels[btn.dataset.tgpuM] || "Mod GPU actualizat");
        }
      };
    });
  }

  function bootGpuEngine() {
    injectGpuStyles();
    bindInteractiveLighting();
    applyGpuModeState();
    renderGpuControlPanel();

    if (typeof window.renderApp === "function" && !window.renderApp.__tgpuWrapped) {
      const orig = window.renderApp;
      const wrapped = function (...args) {
        const res = orig.apply(this, args);
        if (glState) glState.cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (getGpuMode() === "eco" && glState) {
          const rgb = readActiveAccentRgb01();
          renderSingleGpuFrame(glState.elapsed, 0.55, 0.82, 0, rgb[0], rgb[1], rgb[2], 0.95);
        }
        requestAnimationFrame(renderGpuControlPanel);
        return res;
      };
      wrapped.__tgpuWrapped = true;
      window.renderApp = wrapped;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootGpuEngine);
  else bootGpuEngine();
})();