// ============================================================================
// TITANLIFT — REAL 3D STUDIO 2.0 + MECHANICAL AUDIO + GYROSCOPE (titan-3d.js)
// ============================================================================
(() => {
  const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
  const SFX_STORAGE_KEY = "titanlift_sfx_v1";

  let threePromise = null;
  let THREE_REF = null;

  let barbellViewMode = "3d";
  let barbellCamPreset = "persp";
  let barbellEngine = null;
  let medalModalEngine = null;
  let activeVolumeIdx = -1;
  let athleteCardFlipped = false;
  let gyroEnabled = false;
  let gyroListenerBound = false;
  let audioCtx = null;

  function loadThree() {
    if (THREE_REF) return Promise.resolve(THREE_REF);
    if (!threePromise) {
      threePromise = import(THREE_CDN)
        .then((mod) => { THREE_REF = mod; return mod; })
        .catch((err) => {
          console.warn("TitanLift 3D: Three.js indisponibil (offline), fallback 2D.", err);
          threePromise = null;
          return null;
        });
    }
    return threePromise;
  }

  function esc(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function getAccentHex() {
    try {
      const val = getComputedStyle(document.documentElement).getPropertyValue("--tp-accent").trim();
      if (val && /^#[0-9a-fA-F]{6}$/.test(val)) return val;
    } catch {}
    return "#FF4D00";
  }

  function blockSwipePropagation(el) {
    if (!el || el.dataset.t3dSwipeBlocked === "true") return;
    el.dataset.t3dSwipeBlocked = "true";
    ["touchstart", "touchmove", "touchend"].forEach((evt) => {
      el.addEventListener(evt, (e) => e.stopPropagation(), { passive: true });
    });
  }

  // --------------------------------------------------------------------------
  // 1. MOTOR AUDIO MECANIC SINTETIZAT (WEBAUDIO — 0 FIȘIERE MP3)
  // --------------------------------------------------------------------------
  function isSfxEnabled() {
    try { if (window.localStorage.getItem(SFX_STORAGE_KEY) === "false") return false; } catch {}
    return true;
  }

  function setSfxEnabled(val) {
    try { window.localStorage.setItem(SFX_STORAGE_KEY, val ? "true" : "false"); } catch {}
  }

  function getAudioCtx() {
    if (!isSfxEnabled()) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch { return null; }
  }

  function playPlateClankSfx() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator(), osc2 = ctx.createOscillator(), gain = ctx.createGain();
      osc1.type = "triangle"; osc2.type = "sine";
      osc1.frequency.setValueAtTime(175, now); osc1.frequency.exponentialRampToValueAtTime(92, now + 0.085);
      osc2.frequency.setValueAtTime(520, now); osc2.frequency.exponentialRampToValueAtTime(310, now + 0.06);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
      osc1.start(now); osc2.start(now); osc1.stop(now + 0.14); osc2.stop(now + 0.14);
    } catch {}
  }

  function playTactileCheckSfx() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.095);
    } catch {}
  }

  function playMetallicFlipSfx() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now); osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.14);
    } catch {}
  }

  function injectHeaderSfxButton() {
    if (typeof state === "undefined" || !state.profile) return;
    const header = document.querySelector("header.ios-glass-header");
    if (!header) return;
    const startBtn = header.querySelector('button[onclick="startNewWorkout()"]');
    if (!startBtn || !startBtn.parentElement) return;

    let btn = document.getElementById("t3d-sfx-btn");
    const enabled = isSfxEnabled();
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "t3d-sfx-btn";
      btn.type = "button";
      btn.className = "t3d-sfx-toggle";
      btn.onclick = () => {
        const next = !isSfxEnabled();
        setSfxEnabled(next);
        injectHeaderSfxButton();
        if (next) playTactileCheckSfx();
        if (typeof showToast === "function") showToast(next ? "Sunete tactile 3D activate." : "Sunete tactile 3D oprite.");
      };
      startBtn.parentElement.insertBefore(btn, startBtn);
    }

    btn.title = enabled ? "Sunete tactile 3D: Pornite" : "Sunete tactile 3D: Oprite";
    btn.classList.toggle("is-muted", !enabled);
    btn.innerHTML = enabled
      ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`
      : `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
  }

  // --------------------------------------------------------------------------
  // 2. STUDIO SOFTBOX ENVIRONMENT MAP (PMREMGenerator — CROM & AUR REAL)
  // --------------------------------------------------------------------------
  function buildStudioEnvironmentMap(THREE, renderer, accentHex) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x090a0f);

      const addPanel = (w, h, col, x, y, z, rx = 0) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
        );
        m.position.set(x, y, z);
        if (rx) m.rotation.x = rx;
        else m.lookAt(0, 0, 0);
        envScene.add(m);
      };

      addPanel(14, 6, 0xffffff, 0, 6.5, 1.5, Math.PI / 2);
      addPanel(10, 4, 0xdbeafe, 0, 1.5, 7.5);
      addPanel(7, 5, new THREE.Color(accentHex), -7, 2, -2);
      addPanel(6, 5, 0x94a3b8, 7.5, -1, 2);

      const envRT = pmrem.fromScene(envScene, 0.035);
      pmrem.dispose();
      return envRT;
    } catch { return null; }
  }

  // --------------------------------------------------------------------------
  // 3. STILURI 3D STUDIO 2.0
  // --------------------------------------------------------------------------
  function inject3DStyles() {
    if (document.getElementById("t3d-styles-v2")) return;
    const old = document.getElementById("t3d-styles");
    if (old) old.remove();

    const style = document.createElement("style");
    style.id = "t3d-styles-v2";
    style.textContent = `
      .t3d-sfx-toggle {
        display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 11px;
        background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.085);
        color: var(--tp-accent-bright, #FF6B24); cursor: pointer; flex-shrink: 0; transition: border-color 150ms ease, color 150ms ease, transform 120ms ease;
      }
      .t3d-sfx-toggle.is-muted { color: #636366; }
      .t3d-sfx-toggle:hover { border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.5); }
      .t3d-sfx-toggle:active { transform: scale(0.94); }

      /* A. 3D BARBELL STUDIO */
      .t3d-barbell-shell {
        position: relative; border-radius: 24px; overflow: hidden; margin-bottom: 16px;
        background: radial-gradient(ellipse 72% 55% at 50% 18%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.14) 0%, #090A0F 66%, #050507 100%);
        border: 1px solid rgba(255, 255, 255, 0.085); border-top-color: rgba(255, 255, 255, 0.16);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 22px 48px -24px rgba(0, 0, 0, 0.96);
      }
      .t3d-barbell-topbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding: 13px 15px 4px; position: relative; z-index: 4; }
      .t3d-badge-3d {
        display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px;
        background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.14); border: 1px solid rgba(var(--tp-accent-rgb, 255, 77, 0), 0.42);
        color: var(--tp-accent-bright, #FF6B24); font-size: 10px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
      }
      .t3d-mode-pills { display: inline-flex; background: rgba(16, 17, 23, 0.92); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 2px; gap: 2px; }
      .t3d-mode-pill { border: none; background: transparent; color: #8E8E93; font-size: 10.5px; font-weight: 700; padding: 4px 9px; border-radius: 8px; cursor: pointer; }
      .t3d-mode-pill.active { background: var(--tp-accent, #FF4D00); color: #FFF; }
      .t3d-canvas-wrap { position: relative; width: 100%; height: 256px; cursor: grab; touch-action: none; }
      @media (min-width: 640px) { .t3d-canvas-wrap { height: 296px; } }
      .t3d-canvas-wrap:active { cursor: grabbing; }
      .t3d-canvas-wrap canvas { width: 100% !important; height: 100% !important; display: block; }
      .t3d-cam-bar {
        position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); z-index: 5;
        display: inline-flex; align-items: center; gap: 3px; padding: 3px; border-radius: 999px;
        background: rgba(10, 11, 16, 0.78); border: 1px solid rgba(255, 255, 255, 0.11);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      }
      .t3d-cam-btn { border: none; background: transparent; color: #94A3B8; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 999px; cursor: pointer; white-space: nowrap; }
      .t3d-cam-btn.active { background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.22); color: #FFF; }
      .t3d-barbell-hud { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding: 10px 15px 13px; border-top: 1px solid rgba(255, 255, 255, 0.055); font-size: 11.5px; color: #94A3B8; }
      .t3d-hud-plates { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
      #plate-visual-root.t3d-hide-2d-stage .barbell-stage { display: none !important; }

      /* B. 3D FLIPPABLE TITANIUM CARD + GYRO */
      .t3d-pass-section { display: flex; flex-direction: column; gap: 10px; }
      .t3d-pass-perspective { perspective: 1200px; width: 100%; max-width: 440px; margin: 0 auto; }
      .t3d-pass-tilt { transform-style: preserve-3d; transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1); will-change: transform; }
      .t3d-pass-tilt.is-tracking { transition: transform 65ms linear; }
      .t3d-pass-flipper { position: relative; width: 100%; aspect-ratio: 1.62 / 1; min-height: 215px; transform-style: preserve-3d; transition: transform 680ms cubic-bezier(0.22, 1, 0.36, 1); cursor: pointer; -webkit-tap-highlight-color: transparent; }
      .t3d-pass-flipper.is-flipped { transform: rotateY(180deg); }
      .t3d-pass-face {
        position: absolute; inset: 0; border-radius: 26px; backface-visibility: hidden; -webkit-backface-visibility: hidden; overflow: hidden;
        padding: 20px 22px; display: flex; flex-direction: column; justify-content: space-between;
        border: 1px solid rgba(255, 255, 255, 0.14); border-top-color: rgba(255, 255, 255, 0.28);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -18px 34px rgba(0, 0, 0, 0.55), 0 28px 58px -18px rgba(0, 0, 0, 0.95), 0 0 38px -18px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.36);
      }
      .t3d-pass-front {
        background: radial-gradient(ellipse 75% 65% at 92% 6%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.28) 0%, transparent 62%),
          repeating-linear-gradient(115deg, rgba(255, 255, 255, 0.022) 0px, rgba(255, 255, 255, 0.022) 1px, transparent 1px, transparent 4px),
          linear-gradient(135deg, #222430 0%, #111218 48%, #08090D 100%);
      }
      .t3d-pass-back {
        transform: rotateY(180deg);
        background: radial-gradient(ellipse 70% 60% at 10% 100%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.22) 0%, transparent 64%), linear-gradient(135deg, #171822 0%, #0D0E14 56%, #07070A 100%);
      }
      .t3d-pass-sheen {
        position: absolute; inset: -20%; pointer-events: none; mix-blend-mode: screen; opacity: 0.82;
        background: radial-gradient(260px circle at var(--px, 50%) var(--py, 35%), rgba(255, 255, 255, 0.18) 0%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.13) 34%, transparent 68%);
      }
      .t3d-chip-metal {
        width: 38px; height: 28px; border-radius: 7px; position: relative; overflow: hidden;
        background: linear-gradient(135deg, #F1F5F9 0%, #94A3B8 45%, #475569 100%);
        border: 1px solid rgba(255, 255, 255, 0.45); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.65), 0 3px 8px rgba(0, 0, 0, 0.5);
      }
      .t3d-chip-metal::before, .t3d-chip-metal::after { content: ""; position: absolute; background: rgba(15, 23, 42, 0.35); }
      .t3d-chip-metal::before { left: 0; right: 0; top: 50%; height: 1px; }
      .t3d-chip-metal::after  { top: 0; bottom: 0; left: 50%; width: 1px; }
      .t3d-pass-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; }
      .t3d-pass-brand { font-family: "Barlow Condensed", sans-serif; font-size: 20px; font-weight: 800; letter-spacing: 0.14em; color: #F5F5F7; }
      .t3d-pass-brand span { color: var(--tp-accent-bright, #FF6B24); }
      .t3d-pass-tier { font-size: 9.5px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; padding: 4px 9px; border-radius: 999px; background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16); border: 1px solid rgba(var(--tp-accent-rgb, 255, 77, 0), 0.45); color: var(--tp-accent-soft, #FF8A4C); }
      .t3d-pass-mid { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .t3d-pass-name { font-family: "Barlow Condensed", sans-serif; font-size: 29px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: #FFF; line-height: 1; text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65); }
      .t3d-pass-bottom { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.09); }
      .t3d-pass-stat-lbl { font-size: 8.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #8E8E93; display: block; }
      .t3d-pass-stat-val { font-family: "Barlow Condensed", sans-serif; font-size: 19px; font-weight: 800; color: #F5F5F7; font-variant-numeric: tabular-nums; }
      .t3d-back-strip { position: absolute; top: 18px; left: 0; right: 0; height: 28px; background: linear-gradient(90deg, #07070A 0%, #1F222D 50%, #07070A 100%); border-top: 1px solid rgba(255, 255, 255, 0.06); border-bottom: 1px solid rgba(255, 255, 255, 0.06); }
      .t3d-back-grid { position: relative; z-index: 2; margin-top: 38px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; }
      .t3d-back-cell { background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.07); border-radius: 10px; padding: 7px 3px; text-align: center; }
      .t3d-pass-footer-controls { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 10px; font-size: 10.5px; color: #71717A; font-weight: 600; }
      .t3d-gyro-btn { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: #CBD5E1; font-size: 10.5px; font-weight: 700; cursor: pointer; }
      .t3d-gyro-btn.is-on { background: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16); border-color: rgba(var(--tp-accent-rgb, 255, 77, 0), 0.5); color: #FFF; }

      /* C. 3D EXTRUDED VOLUME TOWERS */
      .t3d-vol-stage {
        position: relative; padding: 16px 8px 10px; border-radius: 18px;
        background: radial-gradient(ellipse 80% 55% at 50% 100%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.14) 0%, rgba(10, 10, 14, 0.85) 72%);
        border: 1px solid rgba(255, 255, 255, 0.06); box-shadow: inset 0 1px 6px rgba(0, 0, 0, 0.55);
      }
      .t3d-vol-readout { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 12px; margin-bottom: 14px; border-radius: 12px; background: rgba(255, 255, 255, 0.035); border: 1px solid rgba(255, 255, 255, 0.06); font-size: 12px; font-variant-numeric: tabular-nums; }
      .t3d-vol-grid { display: flex; align-items: flex-end; justify-content: space-around; gap: 8px; height: 174px; padding: 16px 6px 4px; perspective: 720px; }
      .t3d-tower-col { flex: 1; max-width: 58px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 9px; cursor: pointer; border: none; background: transparent; padding: 0; -webkit-tap-highlight-color: transparent; }
      .t3d-tower-val { font-family: "Barlow Condensed", sans-serif; font-size: 12px; font-weight: 800; color: #A1A1AA; font-variant-numeric: tabular-nums; transition: color 160ms ease, transform 160ms ease; }
      .t3d-tower-col.is-active .t3d-tower-val { color: #FFF; transform: translateY(-3px); }
      .t3d-prism { position: relative; width: 26px; min-height: 18px; transform-style: preserve-3d; transform: rotateX(-12deg) rotateY(-24deg); transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms ease; }
      @media (min-width: 640px) { .t3d-prism { width: 32px; } }
      .t3d-tower-col:hover .t3d-prism, .t3d-tower-col.is-active .t3d-prism { transform: rotateX(-10deg) rotateY(-18deg) translateY(-4px) scale(1.04); filter: drop-shadow(0 12px 18px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.45)); }
      .t3d-prism-front { position: absolute; inset: 0; border-radius: 3px 3px 2px 2px; background: linear-gradient(180deg, var(--tp-accent-bright, #FF6B24) 0%, var(--tp-accent-deep, #B83300) 65%, #3B1205 100%); border: 1px solid rgba(255, 185, 145, 0.25); transform: translateZ(10px); }
      .t3d-prism-side { position: absolute; top: 0; bottom: 0; right: -10px; width: 20px; background: linear-gradient(180deg, #9A2B00 0%, #3E1204 75%, #160703 100%); transform: rotateY(90deg); border-radius: 2px; }
      .t3d-prism-top { position: absolute; top: -10px; left: 0; right: 0; height: 20px; background: linear-gradient(135deg, #FFD2B3 0%, var(--tp-accent-bright, #FF6B24) 65%); transform: rotateX(90deg); border-radius: 2px; box-shadow: 0 0 14px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.65); }
      .t3d-tower-col:not(.is-active) .t3d-prism { opacity: 0.78; }
      .t3d-tower-date { font-size: 10px; font-weight: 700; color: #71717A; font-variant-numeric: tabular-nums; }
      .t3d-tower-col.is-active .t3d-tower-date { color: var(--tp-accent-bright, #FF6B24); }

      /* D. 3D SPINNING METALLIC MEDAL MODAL */
      .t3d-inspect-btn {
        display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 10px;
        background: linear-gradient(180deg, var(--tp-accent-bright, #FF6B24) 0%, var(--tp-accent-deep, #E04000) 100%);
        color: #FFF; border: none; font-size: 11.5px; font-weight: 800; cursor: pointer;
        box-shadow: 0 6px 18px -6px rgba(var(--tp-accent-rgb, 255, 77, 0), 0.75);
      }
      .t3d-inspect-btn:active { transform: scale(0.96); }

      #t3d-medal-backdrop {
        position: fixed; inset: 0; z-index: 10012;
        background: radial-gradient(ellipse 75% 55% at 50% 42%, rgba(var(--tp-accent-rgb, 255, 77, 0), 0.16) 0%, rgba(4, 4, 7, 0.94) 68%);
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        display: flex; align-items: center; justify-content: center; padding: 18px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      }
      .t3d-medal-dialog {
        width: 100%; max-width: 420px; background: rgba(15, 16, 22, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.11); border-top-color: rgba(255, 255, 255, 0.22);
        border-radius: 28px; padding: 20px; box-shadow: 0 30px 70px rgba(0, 0, 0, 0.92);
        display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center;
      }
      .t3d-medal-canvas-box { width: 100%; height: 280px; border-radius: 20px; background: radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.05) 0%, #07070B 72%); border: 1px solid rgba(255, 255, 255, 0.06); cursor: grab; touch-action: none; overflow: hidden; }
      .t3d-medal-canvas-box:active { cursor: grabbing; }
      .t3d-medal-canvas-box canvas { width: 100% !important; height: 100% !important; display: block; }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 4. BARA OLIMPICĂ 3D & DISCURI ELEIKO CU REFLEXII DE STUDIO PBR
  // --------------------------------------------------------------------------
  function makePlateDecalTexture(THREE, weightLabel, plateHex, isDarkText) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = plateHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = isDarkText ? "rgba(15,23,42,0.22)" : "rgba(255,255,255,0.22)";
    ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(128, 128, 66, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = isDarkText ? "#111116" : "#FFFFFF";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = '800 34px "Barlow Condensed", sans-serif';
    ctx.fillText(`${weightLabel} KG`, 128, 42);

    ctx.save(); ctx.translate(128, 214); ctx.rotate(Math.PI);
    ctx.font = '800 22px "Barlow Condensed", sans-serif';
    ctx.fillText("TITANLIFT", 0, 0); ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeKnurlingTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#888888"; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#3A3A3A"; ctx.lineWidth = 1.4;
    for (let i = -128; i < 256; i += 6) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 128); ctx.lineTo(i + 128, 0); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 4);
    return tex;
  }

  function destroyBarbellEngine() {
    if (!barbellEngine) return;
    cancelAnimationFrame(barbellEngine.rafId);
    window.removeEventListener("resize", barbellEngine.onResize);
    try {
      if (barbellEngine.envRT) barbellEngine.envRT.dispose();
      barbellEngine.renderer.dispose();
    } catch {}
    barbellEngine = null;
  }

  function getCurrentBarbellLoad() {
    if (typeof state === "undefined") return { total: 100, bar: 20, plates: [] };
    const target = state.platePreviewWeight !== null ? state.platePreviewWeight : state.plateTargetWeight;
    const bar = Number(state.selectedBarWeight) || 20;
    const calc = typeof calculatePlatesPerSide === "function" ? calculatePlatesPerSide(target, bar) : { plates: [], validTotal: bar };
    return { total: calc.validTotal, bar, plates: calc.plates || [] };
  }

  function getPlate3DSpecs(weight) {
    const map = {
      25: { radius: 0.72, thick: 0.13, color: "#C81E2B", dark: false },
      20: { radius: 0.72, thick: 0.115, color: "#1D4ED8", dark: false },
      15: { radius: 0.65, thick: 0.105, color: "#CA8A04", dark: false },
      10: { radius: 0.58, thick: 0.095, color: "#15803D", dark: false },
      5: { radius: 0.48, thick: 0.08, color: "#E4E4E7", dark: true },
      2.5: { radius: 0.40, thick: 0.07, color: "#27272E", dark: false },
      1.25: { radius: 0.34, thick: 0.06, color: "#CBD5E1", dark: true }
    };
    return map[weight] || { radius: 0.48, thick: 0.08, color: "#52525B", dark: false };
  }

  function updateBarbell3DPlates(withSound = false) {
    if (!barbellEngine || !THREE_REF) return;
    const THREE = THREE_REF;
    const { plates, total, bar } = getCurrentBarbellLoad();

    const hudVal = document.getElementById("t3d-barbell-hud-val");
    if (hudVal) {
      const perSide = Math.round(((total - bar) / 2) * 100) / 100;
      hudVal.innerHTML = `Bară <strong style="color:#F5F5F7;">${bar} kg</strong> + <strong style="color:var(--tp-accent-bright,#FF6B24);">${perSide} kg / parte</strong> = <strong style="color:#FFFFFF;">${total} kg</strong>`;
    }

    const hudChips = document.getElementById("t3d-barbell-hud-chips");
    if (hudChips) {
      hudChips.innerHTML = plates.length === 0
        ? `<span style="font-size:10.5px;color:#71717A;">Doar bara goală</span>`
        : plates.map((p) => `<span style="background:${p.color};border:1px solid ${p.border};color:${p.darkText ? "#111114" : "#F5F5F7"};padding:1px 7px;border-radius:6px;font-size:10.5px;font-weight:800;">${p.weight}</span>`).join("");
    }

    const sig = `${bar}|${plates.map((p) => p.weight).join(",")}`;
    if (barbellEngine.lastSig === sig) return;
    const hadPrevious = Boolean(barbellEngine.lastSig);
    barbellEngine.lastSig = sig;
    if (withSound && hadPrevious && plates.length > 0) playPlateClankSfx();

    while (barbellEngine.platesGroup.children.length > 0) {
      barbellEngine.platesGroup.remove(barbellEngine.platesGroup.children[0]);
    }
    barbellEngine.animatedPlates = [];

    const chromeHubMat = new THREE.MeshStandardMaterial({ color: 0xe4e4ec, metalness: 0.96, roughness: 0.14, envMapIntensity: 1.5 });
    let cursor = 1.68;

    plates.forEach((pl, idx) => {
      const spec = getPlate3DSpecs(pl.weight);
      const texKey = String(pl.weight);
      if (!barbellEngine.plateTexCache[texKey]) {
        barbellEngine.plateTexCache[texKey] = makePlateDecalTexture(THREE, pl.label || pl.weight, spec.color, spec.dark);
      }

      const sideMat = new THREE.MeshStandardMaterial({
        color: spec.color, metalness: pl.weight === 1.25 ? 0.86 : 0.16,
        roughness: pl.weight === 1.25 ? 0.2 : 0.38, envMapIntensity: pl.weight === 1.25 ? 1.4 : 0.85
      });
      const faceMat = new THREE.MeshStandardMaterial({
        map: barbellEngine.plateTexCache[texKey], metalness: pl.weight === 1.25 ? 0.82 : 0.12,
        roughness: 0.34, envMapIntensity: 0.9
      });

      const targetDist = cursor + spec.thick / 2;
      cursor += spec.thick + 0.018;

      [-1, 1].forEach((dir) => {
        const holder = new THREE.Group();
        const cylMesh = new THREE.Mesh(new THREE.CylinderGeometry(spec.radius, spec.radius, spec.thick, 48), [sideMat, faceMat, faceMat]);
        cylMesh.rotation.z = Math.PI / 2;
        holder.add(cylMesh);

        const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(spec.radius - 0.02, 0.026, 14, 48), sideMat);
        rimMesh.rotation.y = Math.PI / 2;
        rimMesh.position.x = dir * (spec.thick / 2 - 0.008);
        holder.add(rimMesh);

        const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, spec.thick + 0.014, 24), chromeHubMat);
        hubMesh.rotation.z = Math.PI / 2;
        holder.add(hubMesh);

        const targetX = dir * targetDist;
        holder.position.x = targetX + dir * (0.45 + idx * 0.06);
        barbellEngine.platesGroup.add(holder);
        barbellEngine.animatedPlates.push({ mesh: holder, targetX });
      });
    });

    if (plates.length > 0) {
      const clampMat = new THREE.MeshStandardMaterial({ color: getAccentHex(), metalness: 0.65, roughness: 0.22, envMapIntensity: 1.35 });
      const clampX = cursor + 0.055;
      [-1, 1].forEach((dir) => {
        const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 28), clampMat);
        clamp.rotation.z = Math.PI / 2;
        clamp.position.x = dir * (clampX + 0.35);
        barbellEngine.platesGroup.add(clamp);
        barbellEngine.animatedPlates.push({ mesh: clamp, targetX: dir * clampX });
      });
    }
  }

  async function mountOrSyncBarbell3D() {
    if (typeof state === "undefined" || state.activeTab !== "plates") {
      destroyBarbellEngine();
      return;
    }

    const plateVisualRoot = document.getElementById("plate-visual-root");
    if (!plateVisualRoot || !plateVisualRoot.parentElement) return;

    let shell = document.getElementById("t3d-barbell-shell");
    if (!shell) {
      shell = document.createElement("div");
      shell.id = "t3d-barbell-shell";
      shell.className = "t3d-barbell-shell";
      plateVisualRoot.parentElement.insertBefore(shell, plateVisualRoot);
    }

    plateVisualRoot.classList.toggle("t3d-hide-2d-stage", barbellViewMode === "3d");

    if (barbellViewMode === "2d") {
      destroyBarbellEngine();
      shell.innerHTML = `
        <div class="t3d-barbell-topbar" style="padding-bottom:10px;">
          <span class="t3d-badge-3d">Studio 3D Dezactivat</span>
          <div class="t3d-mode-pills">
            <button type="button" class="t3d-mode-pill" data-t3d-bmode="3d">3D Interactiv</button>
            <button type="button" class="t3d-mode-pill active" data-t3d-bmode="2d">2D Clasic</button>
          </div>
        </div>
      `;
      shell.querySelectorAll("[data-t3d-bmode]").forEach((btn) => {
        btn.onclick = () => { barbellViewMode = btn.dataset.t3dBmode; mountOrSyncBarbell3D(); };
      });
      return;
    }

    if (barbellEngine && shell.contains(barbellEngine.container)) {
      updateBarbell3DPlates(false);
      return;
    }

    shell.innerHTML = `
      <div class="t3d-barbell-topbar">
        <span class="t3d-badge-3d">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
          3D Eleiko Studio PBR
        </span>
        <div class="t3d-mode-pills">
          <button type="button" class="t3d-mode-pill active" data-t3d-bmode="3d">3D Interactiv</button>
          <button type="button" class="t3d-mode-pill" data-t3d-bmode="2d">2D Clasic</button>
        </div>
      </div>
      <div class="t3d-canvas-wrap" id="t3d-barbell-canvas-wrap">
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8E8E93;" id="t3d-barbell-loader">Se încarcă studioul 3D PBR...</div>
        <div class="t3d-cam-bar" id="t3d-cam-bar">
          <button type="button" class="t3d-cam-btn active" data-cam="persp">Perspectivă</button>
          <button type="button" class="t3d-cam-btn" data-cam="side">Profil Discuri</button>
          <button type="button" class="t3d-cam-btn" data-cam="top">De Sus</button>
        </div>
      </div>
      <div class="t3d-barbell-hud">
        <span id="t3d-barbell-hud-val"></span>
        <div class="t3d-hud-plates" id="t3d-barbell-hud-chips"></div>
      </div>
    `;

    shell.querySelectorAll("[data-t3d-bmode]").forEach((btn) => {
      btn.onclick = () => { barbellViewMode = btn.dataset.t3dBmode; mountOrSyncBarbell3D(); };
    });

    const container = shell.querySelector("#t3d-barbell-canvas-wrap");
    blockSwipePropagation(container);

    const THREE = await loadThree();
    if (!THREE || !container.isConnected) {
      barbellViewMode = "2d";
      plateVisualRoot.classList.remove("t3d-hide-2d-stage");
      shell.remove();
      return;
    }

    const loaderEl = container.querySelector("#t3d-barbell-loader");
    if (loaderEl) loaderEl.remove();

    const width = container.clientWidth || 340, height = container.clientHeight || 270;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.82, 5.85);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.insertBefore(renderer.domElement, container.firstChild);

    const accentHex = getAccentHex();
    const envRT = buildStudioEnvironmentMap(THREE, renderer, accentHex);
    if (envRT) scene.environment = envRT.texture;

    const accentColor = new THREE.Color(accentHex);
    scene.add(new THREE.AmbientLight(0xe2e8f0, 0.45));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9); keyLight.position.set(3.5, 5.5, 5); scene.add(keyLight);
    const rimLight = new THREE.PointLight(accentColor, 16, 13); rimLight.position.set(-3.4, 1.8, -2.5); scene.add(rimLight);

    const rootGroup = new THREE.Group();
    rootGroup.rotation.y = -0.34; rootGroup.rotation.x = 0.14;
    scene.add(rootGroup);

    const knurlTex = makeKnurlingTexture(THREE);
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.22, bumpMap: knurlTex, bumpScale: 0.009, envMapIntensity: 1.5 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.97, roughness: 0.12, envMapIntensity: 1.65 });

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 3.16, 32), shaftMat);
    shaft.rotation.z = Math.PI / 2;
    rootGroup.add(shaft);

    [-1, 1].forEach((dir) => {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.12, 32), sleeveMat);
      collar.rotation.z = Math.PI / 2; collar.position.x = dir * 1.62; rootGroup.add(collar);

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 1.38, 32), sleeveMat);
      sleeve.rotation.z = Math.PI / 2; sleeve.position.x = dir * 2.34; rootGroup.add(sleeve);

      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 24), new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.6, roughness: 0.25, envMapIntensity: 1.3 }));
      ring.rotation.z = Math.PI / 2; ring.position.x = dir * 0.85; rootGroup.add(ring);
    });

    const platesGroup = new THREE.Group();
    rootGroup.add(platesGroup);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.8, 56),
      new THREE.MeshStandardMaterial({ color: 0x0b0d14, metalness: 0.82, roughness: 0.36, transparent: true, opacity: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.92;
    scene.add(floor);

    let isDragging = false, prevX = 0, prevY = 0, targetRotY = -0.34, targetRotX = 0.14, velY = 0, lastInteractionAt = 0;

    container.addEventListener("pointerdown", (e) => {
      if (e.target.closest("#t3d-cam-bar")) return;
      container.setPointerCapture?.(e.pointerId);
      isDragging = true; prevX = e.clientX; prevY = e.clientY; velY = 0; lastInteractionAt = Date.now();
    });
    container.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX, dy = e.clientY - prevY;
      prevX = e.clientX; prevY = e.clientY;
      velY = dx * 0.0085; targetRotY += velY;
      targetRotX = Math.max(-0.55, Math.min(1.15, targetRotX + dy * 0.006));
      lastInteractionAt = Date.now();
    });
    const onUp = () => { isDragging = false; };
    container.addEventListener("pointerup", onUp);
    container.addEventListener("pointercancel", onUp);

    shell.querySelectorAll("[data-cam]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        barbellCamPreset = btn.dataset.cam;
        shell.querySelectorAll("[data-cam]").forEach((b) => b.classList.toggle("active", b === btn));
        velY = 0; lastInteractionAt = Date.now();
        if (barbellCamPreset === "side") { targetRotY = -1.28; targetRotX = 0.08; }
        else if (barbellCamPreset === "top") { targetRotY = 0; targetRotX = 1.05; }
        else { targetRotY = -0.34; targetRotX = 0.14; }
      };
    });

    const onResize = () => {
      if (!container.isConnected) return;
      const w = container.clientWidth || 340, h = container.clientHeight || 270;
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    barbellEngine = { container, renderer, scene, camera, rootGroup, platesGroup, envRT, plateTexCache: {}, animatedPlates: [], lastSig: "", rafId: 0, onResize };
    updateBarbell3DPlates(false);

    const animate = () => {
      if (!barbellEngine || !container.isConnected) { destroyBarbellEngine(); return; }
      barbellEngine.rafId = requestAnimationFrame(animate);
      if (!isDragging) {
        if (Math.abs(velY) > 0.0004) { targetRotY += velY; velY *= 0.93; }
        else if (barbellCamPreset === "persp" && Date.now() - lastInteractionAt > 3000) { targetRotY += 0.0022; }
      }
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.12;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.12;
      for (const item of barbellEngine.animatedPlates) item.mesh.position.x += (item.targetX - item.mesh.position.x) * 0.16;
      renderer.render(scene, camera);
    };
    animate();
  }

  // --------------------------------------------------------------------------
  // 5. CARD 3D TITANIUM + GIROSCOP PE TELEFON (PROFIL)
  // --------------------------------------------------------------------------
  function handleDeviceOrientation(e) {
    if (!gyroEnabled) return;
    const tiltEl = document.getElementById("t3d-pass-tilt");
    if (!tiltEl || !tiltEl.isConnected) return;
    const beta = typeof e.beta === "number" ? e.beta : 45;
    const gamma = typeof e.gamma === "number" ? e.gamma : 0;
    const rx = Math.max(-16, Math.min(16, (42 - beta) * 0.45));
    const ry = Math.max(-18, Math.min(18, gamma * 0.55));
    const px = Math.max(10, Math.min(90, 50 + gamma * 1.4));
    const py = Math.max(10, Math.min(90, 50 + (beta - 42) * 1.1));
    tiltEl.classList.add("is-tracking");
    tiltEl.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    tiltEl.style.setProperty("--px", `${Math.round(px)}%`);
    tiltEl.style.setProperty("--py", `${Math.round(py)}%`);
  }

  async function toggleGyroscopeForCard() {
    if (gyroEnabled) {
      gyroEnabled = false;
      const tiltEl = document.getElementById("t3d-pass-tilt");
      if (tiltEl) { tiltEl.classList.remove("is-tracking"); tiltEl.style.transform = "rotateX(0deg) rotateY(0deg)"; }
      renderTitaniumAthletePass();
      return;
    }
    if (typeof window.DeviceOrientationEvent === "undefined") {
      if (typeof showToast === "function") showToast("Giroscopul este disponibil pe telefon (iOS / Android).");
      return;
    }
    if (typeof window.DeviceOrientationEvent.requestPermission === "function") {
      try {
        const perm = await window.DeviceOrientationEvent.requestPermission();
        if (perm !== "granted") { if (typeof showToast === "function") showToast("Permisiunea pentru giroscop a fost refuzată."); return; }
      } catch {
        if (typeof showToast === "function") showToast("Giroscopul necesită HTTPS (deschide aplicația de pe GitHub).");
        return;
      }
    }
    gyroEnabled = true;
    if (!gyroListenerBound) {
      window.addEventListener("deviceorientation", handleDeviceOrientation, { passive: true });
      gyroListenerBound = true;
    }
    if (typeof showToast === "function") showToast("Giroscop 3D activ! Înclină telefonul ca să vezi reflexia.");
    renderTitaniumAthletePass();
  }

  function renderTitaniumAthletePass() {
    if (typeof state === "undefined" || state.activeTab !== "studio" || !state.profile) return;
    const mainWrap = document.querySelector("main > .space-y-6");
    if (!mainWrap) return;

    let section = document.getElementById("t3d-athlete-pass-section");
    if (!section) {
      section = document.createElement("section");
      section.id = "t3d-athlete-pass-section";
      section.className = "t3d-pass-section";
      mainWrap.prepend(section);
    }

    const groups = ["Piept", "Spate", "Picioare", "Umeri", "Brațe"];
    const analyses = typeof analyzeMuscleStrength === "function" ? groups.map((m) => analyzeMuscleStrength(m, 8)) : [];
    const overall = typeof getOverallStats === "function" ? getOverallStats(analyses) : { level: 0, label: "Neinițiat", totalVolumeKg: 0, totalWorkouts: 0 };
    const tdee = typeof calculateStepsAndTDEE === "function" ? calculateStepsAndTDEE() : { maintenanceTdeeKcal: 2500, bmi: 22 };
    const bestOverall1RM = Math.max(0, ...analyses.map((a) => Number(a.currentRaw1RM) || 0));
    const name = (state.profile.name || "TITAN").toUpperCase();
    const serial = `TL-${String(state.profile.age || 20).padStart(2, "0")}${String(Math.round(state.profile.bodyWeightKg || 80)).padStart(3, "0")}-${String(overall.totalWorkouts || 0).padStart(3, "0")}`;

    section.innerHTML = `
      <div class="t3d-pass-perspective">
        <div class="t3d-pass-tilt" id="t3d-pass-tilt">
          <div class="t3d-pass-flipper ${athleteCardFlipped ? "is-flipped" : ""}" id="t3d-pass-flipper" role="button" tabindex="0">
            <div class="t3d-pass-face t3d-pass-front">
              <div class="t3d-pass-sheen"></div>
              <div class="t3d-pass-top">
                <span class="t3d-pass-brand">TITAN<span>LIFT</span></span>
                <span class="t3d-pass-tier">LVL ${overall.level} • ${esc(overall.label)}</span>
              </div>
              <div class="t3d-pass-mid">
                <div>
                  <div class="t3d-pass-name">${esc(name)}</div>
                  <div style="font-size:10.5px;color:#8E8E93;font-weight:700;letter-spacing:0.12em;margin-top:4px;">${esc(serial)} • ${state.profile.bodyWeightKg} KG</div>
                </div>
                <div class="t3d-chip-metal" aria-hidden="true"></div>
              </div>
              <div class="t3d-pass-bottom">
                <div><span class="t3d-pass-stat-lbl">Tonaj Total</span><span class="t3d-pass-stat-val" style="color:var(--tp-accent-bright,#FF6B24);">${Math.round(overall.totalVolumeKg || 0).toLocaleString("ro-RO")} kg</span></div>
                <div><span class="t3d-pass-stat-lbl">Max 1RM</span><span class="t3d-pass-stat-val">${Math.round(bestOverall1RM)} kg</span></div>
                <div style="text-align:right;"><span class="t3d-pass-stat-lbl">Sesiuni</span><span class="t3d-pass-stat-val">${overall.totalWorkouts || 0} <span style="font-size:11px;color:#71717A;">↻</span></span></div>
              </div>
            </div>
            <div class="t3d-pass-face t3d-pass-back">
              <div class="t3d-pass-sheen"></div>
              <div class="t3d-back-strip"></div>
              <div class="t3d-back-grid">
                ${analyses.map((a) => `<div class="t3d-back-cell"><div style="font-size:8.5px;font-weight:700;color:#8E8E93;text-transform:uppercase;">${esc(a.muscle.slice(0, 4))}</div><div style="font-family:'Barlow Condensed',sans-serif;font-size:17px;font-weight:800;color:#F5F5F7;line-height:1.1;margin-top:2px;">${Math.round(a.currentRaw1RM || 0)}</div><div style="font-size:8px;color:var(--tp-accent-soft,#FF8A4C);font-weight:700;">kg</div></div>`).join("")}
              </div>
              <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#8E8E93;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);">
                <span>TDEE: <strong style="color:#F5F5F7;">${tdee.maintenanceTdeeKcal} kcal</strong> • IMC <strong style="color:#F5F5F7;">${tdee.bmi}</strong></span>
                <span style="color:var(--tp-accent-bright,#FF6B24);font-weight:800;">TITAN METAL PASS ↻</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="t3d-pass-footer-controls">
        <span>Atinge cardul pentru rotire 180°</span>
        <button type="button" class="t3d-gyro-btn ${gyroEnabled ? "is-on" : ""}" id="t3d-gyro-toggle">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/></svg>
          <span>${gyroEnabled ? "Giroscop 3D: Activ" : "Activează Giroscop 3D"}</span>
        </button>
      </div>
    `;

    const tiltEl = section.querySelector("#t3d-pass-tilt");
    const flipperEl = section.querySelector("#t3d-pass-flipper");
    flipperEl.onclick = () => {
      athleteCardFlipped = !athleteCardFlipped;
      flipperEl.classList.toggle("is-flipped", athleteCardFlipped);
      playMetallicFlipSfx();
    };
    section.querySelector("#t3d-gyro-toggle").onclick = toggleGyroscopeForCard;

    tiltEl.addEventListener("pointermove", (e) => {
      if (gyroEnabled || (e.pointerType !== "mouse" && e.pressure === 0)) return;
      const rect = tiltEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width, ny = (e.clientY - rect.top) / rect.height;
      tiltEl.classList.add("is-tracking");
      tiltEl.style.transform = `rotateX(${((0.5 - ny) * 16).toFixed(2)}deg) rotateY(${((nx - 0.5) * 18).toFixed(2)}deg)`;
      tiltEl.style.setProperty("--px", `${Math.round(nx * 100)}%`);
      tiltEl.style.setProperty("--py", `${Math.round(ny * 100)}%`);
    });
    tiltEl.addEventListener("pointerleave", () => {
      if (gyroEnabled) return;
      tiltEl.classList.remove("is-tracking");
      tiltEl.style.transform = "rotateX(0deg) rotateY(0deg)";
      tiltEl.style.setProperty("--px", "50%"); tiltEl.style.setProperty("--py", "35%");
    });
  }

  // --------------------------------------------------------------------------
  // 6. PRISME 3D EXTRUDATE PENTRU EVOLUȚIA VOLUMULUI (DASHBOARD)
  // --------------------------------------------------------------------------
  function upgradeVolumeChartTo3DTowers() {
    if (typeof state === "undefined" || state.activeTab !== "dashboard") return;
    const workouts = Array.isArray(state.workouts) ? state.workouts : [];
    if (workouts.length === 0) return;

    for (const sec of document.querySelectorAll("main section.card-clean")) {
      const h3 = sec.querySelector("h3");
      if (!h3 || !(h3.textContent || "").includes("Evoluția Volumului pe Sesiune")) continue;
      const flatGrid = sec.querySelector(".grid.grid-cols-4.sm\\:grid-cols-8");
      if (!flatGrid) continue;

      const bars = [...workouts].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-8).map((w) => {
        let vol = 0, sets = 0;
        (w.exercises || []).forEach((ex) => (ex.sets || []).forEach((s) => {
          if (s && s.completed) { vol += (Number(s.weight) || 0) * (Number(s.reps) || 0); sets += 1; }
        }));
        const d = new Date(w.date);
        const short = Number.isNaN(d.getTime()) ? "—" : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
        return { title: w.title || w.name || "Antrenament", short, vol: Math.round(vol), sets };
      });

      const maxVol = Math.max(...bars.map((b) => b.vol), 1);
      if (activeVolumeIdx < 0 || activeVolumeIdx >= bars.length) activeVolumeIdx = bars.length - 1;

      const stage = document.createElement("div");
      stage.className = "t3d-vol-stage";
      const renderStage = () => {
        const cur = bars[activeVolumeIdx] || bars[bars.length - 1];
        stage.innerHTML = `
          <div class="t3d-vol-readout">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#D4D4D8;"><strong style="color:#FFFFFF;">${esc(cur.title)}</strong> • ${esc(cur.short)} (${cur.sets} serii)</span>
            <strong style="color:var(--tp-accent-bright,#FF6B24);flex-shrink:0;">${cur.vol.toLocaleString("ro-RO")} kg</strong>
          </div>
          <div class="t3d-vol-grid">
            ${bars.map((b, idx) => {
              const hPx = Math.max(22, Math.round((b.vol / maxVol) * 116));
              const shortK = b.vol >= 1000 ? `${(b.vol / 1000).toFixed(1)}t` : `${b.vol}`;
              return `
                <button type="button" class="t3d-tower-col ${idx === activeVolumeIdx ? "is-active" : ""}" data-t3d-vidx="${idx}">
                  <span class="t3d-tower-val">${shortK}</span>
                  <div class="t3d-prism" style="height:${hPx}px;"><div class="t3d-prism-top"></div><div class="t3d-prism-side"></div><div class="t3d-prism-front"></div></div>
                  <span class="t3d-tower-date">${esc(b.short)}</span>
                </button>`;
            }).join("")}
          </div>
        `;
        stage.querySelectorAll("[data-t3d-vidx]").forEach((btn) => {
          btn.onclick = () => { activeVolumeIdx = parseInt(btn.dataset.t3dVidx, 10) || 0; renderStage(); };
        });
      };
      renderStage();
      flatGrid.replaceWith(stage);
      break;
    }
  }

  // --------------------------------------------------------------------------
  // 7. INSPECTOR 3D DE MEDALII METALICE (APPLE FITNESS+ STYLE ÎN PROFIL)
  // --------------------------------------------------------------------------
  function makeMedalFaceTexture(THREE, title, subtitle, isUnlocked, accentHex, isBack = false) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    const bg = ctx.createRadialGradient(200, 170, 26, 256, 256, 256);
    bg.addColorStop(0, isUnlocked ? "#2D303C" : "#3A3F4B");
    bg.addColorStop(1, isUnlocked ? "#0B0C11" : "#14161D");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = isUnlocked ? accentHex : "rgba(255,255,255,0.22)";
    ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(256, 256, 206, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(256, 256, 178, 0, Math.PI * 2); ctx.stroke();

    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (isBack) {
      ctx.fillStyle = isUnlocked ? accentHex : "#8E8E93";
      ctx.font = '800 54px "Barlow Condensed", sans-serif'; ctx.fillText("TITANLIFT", 256, 215);
      ctx.fillStyle = "#E4E4E7"; ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(isUnlocked ? "TROFEU DEBLOCAT" : "ÎN PROGRES", 256, 275);
      ctx.fillStyle = "#8E8E93"; ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subtitle.toUpperCase().slice(0, 24), 256, 325);
    } else {
      ctx.save(); ctx.translate(256, 204);
      ctx.fillStyle = isUnlocked ? accentHex : "#71717A";
      ctx.beginPath(); ctx.moveTo(10, -76); ctx.lineTo(-48, 8); ctx.lineTo(-2, 8);
      ctx.lineTo(-14, 76); ctx.lineTo(48, -12); ctx.lineTo(2, -12); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#FFFFFF"; ctx.font = '800 38px "Barlow Condensed", sans-serif';
      ctx.fillText(title.toUpperCase().slice(0, 20), 256, 332);
      ctx.fillStyle = isUnlocked ? "#4ADE80" : "#A1A1AA"; ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subtitle.slice(0, 22), 256, 378);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function closeMedal3DModal() {
    if (medalModalEngine) {
      cancelAnimationFrame(medalModalEngine.rafId);
      try {
        if (medalModalEngine.envRT) medalModalEngine.envRT.dispose();
        medalModalEngine.renderer.dispose();
      } catch {}
      medalModalEngine = null;
    }
    const el = document.getElementById("t3d-medal-backdrop");
    if (el) el.remove();
  }

  async function openMedal3DModal(badgeInfo) {
    closeMedal3DModal();
    playMetallicFlipSfx();

    const backdrop = document.createElement("div");
    backdrop.id = "t3d-medal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.onclick = (e) => { if (e.target === backdrop) closeMedal3DModal(); };

    backdrop.innerHTML = `
      <div class="t3d-medal-dialog">
        <div style="width:100%;display:flex;align-items:center;justify-content:space-between;">
          <span class="t3d-badge-3d">${badgeInfo.unlocked ? "Trofeu 3D Deblocat" : "Previzualizare 3D"}</span>
          <button type="button" id="t3d-medal-close" style="width:34px;height:34px;border-radius:11px;background:#18181E;border:1px solid rgba(255,255,255,0.1);color:#A1A1AA;font-size:18px;cursor:pointer;">×</button>
        </div>
        <div class="t3d-medal-canvas-box" id="t3d-medal-canvas-box">
          <div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8E8E93;">Se randează medalia 3D PBR...</div>
        </div>
        <div>
          <h3 style="margin:0;font-family:'Barlow Condensed',sans-serif;font-size:28px;font-weight:800;letter-spacing:0.04em;color:#FFFFFF;text-transform:uppercase;">${esc(badgeInfo.name)}</h3>
          <p style="margin:5px 0 0;font-size:12.5px;color:#A1A1AA;line-height:1.45;">${esc(badgeInfo.desc)}</p>
          <div style="margin-top:8px;font-size:12px;font-weight:800;color:${badgeInfo.unlocked ? "#4ADE80" : "var(--tp-accent-bright,#FF6B24)"};">${esc(badgeInfo.statusText)}</div>
        </div>
        <div style="font-size:10.5px;color:#71717A;font-weight:600;">Rotește energic cu degetul pentru spin metalic 360°</div>
      </div>
    `;

    document.body.appendChild(backdrop);
    backdrop.querySelector("#t3d-medal-close").onclick = closeMedal3DModal;

    const box = backdrop.querySelector("#t3d-medal-canvas-box");
    blockSwipePropagation(box);

    const THREE = await loadThree();
    if (!THREE || !box.isConnected) {
      box.innerHTML = `<div style="height:100%;display:flex;align-items:center;justify-content:center;padding:20px;font-size:12px;color:#8E8E93;">Modul 3D necesită conexiune activă la prima încărcare.</div>`;
      return;
    }

    box.innerHTML = "";
    const w = box.clientWidth || 340, h = box.clientHeight || 280;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0, 0, 5.05);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    box.appendChild(renderer.domElement);

    const accentHex = getAccentHex();
    const envRT = buildStudioEnvironmentMap(THREE, renderer, accentHex);
    if (envRT) scene.environment = envRT.texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
    const rim1 = new THREE.PointLight(new THREE.Color(accentHex), 18, 12); rim1.position.set(-3, 2, 2); scene.add(rim1);

    const coinGroup = new THREE.Group();
    scene.add(coinGroup);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: badgeInfo.unlocked ? badgeInfo.tierColor : 0x3b3f4c,
      metalness: badgeInfo.unlocked ? 0.96 : 0.65,
      roughness: badgeInfo.unlocked ? 0.14 : 0.45,
      envMapIntensity: badgeInfo.unlocked ? 1.7 : 0.9
    });

    const hexBodyGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.28, 6);
    hexBodyGeo.rotateX(Math.PI / 2);
    coinGroup.add(new THREE.Mesh(hexBodyGeo, edgeMat));

    const bezelGeo = new THREE.TorusGeometry(1.18, 0.06, 16, 6);
    bezelGeo.rotateZ(Math.PI / 6);
    const frontBezel = new THREE.Mesh(bezelGeo, edgeMat); frontBezel.position.z = 0.135; coinGroup.add(frontBezel);
    const backBezel = new THREE.Mesh(bezelGeo, edgeMat); backBezel.position.z = -0.135; coinGroup.add(backBezel);

    const frontTex = makeMedalFaceTexture(THREE, badgeInfo.name, badgeInfo.statusText, badgeInfo.unlocked, accentHex, false);
    const backTex = makeMedalFaceTexture(THREE, badgeInfo.name, badgeInfo.statusText, badgeInfo.unlocked, accentHex, true);
    const discGeo = new THREE.CircleGeometry(1.16, 48);

    const frontFace = new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({ map: frontTex, metalness: 0.68, roughness: 0.22, envMapIntensity: 1.3 }));
    frontFace.position.z = 0.146; coinGroup.add(frontFace);
    const backFace = new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({ map: backTex, metalness: 0.68, roughness: 0.22, envMapIntensity: 1.3 }));
    backFace.rotation.y = Math.PI; backFace.position.z = -0.146; coinGroup.add(backFace);

    let dragging = false, lastX = 0, lastY = 0, rotY = 0.28, rotX = 0.08, spinVelY = 0.036;
    box.addEventListener("pointerdown", (e) => {
      box.setPointerCapture?.(e.pointerId);
      dragging = true; lastX = e.clientX; lastY = e.clientY; spinVelY = 0;
    });
    box.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      spinVelY = dx * 0.015; rotY += spinVelY;
      rotX = Math.max(-0.65, Math.min(0.65, rotX + dy * 0.008));
    });
    const endDrag = () => { dragging = false; };
    box.addEventListener("pointerup", endDrag);
    box.addEventListener("pointercancel", endDrag);

    medalModalEngine = { renderer, envRT, rafId: 0 };
    const tick = (t) => {
      if (!medalModalEngine || !box.isConnected) { closeMedal3DModal(); return; }
      medalModalEngine.rafId = requestAnimationFrame(tick);
      if (!dragging) {
        if (Math.abs(spinVelY) > 0.002) { rotY += spinVelY; spinVelY *= 0.965; }
        else rotY += 0.008;
        rotX += (0.08 - rotX) * 0.04;
      }
      coinGroup.rotation.y = rotY;
      coinGroup.rotation.x = rotX;
      coinGroup.position.y = Math.sin(t * 0.0022) * 0.06;
      renderer.render(scene, camera);
    };
    tick(0);
  }

  function enhanceTrophyShowcaseWith3DButton() {
    if (typeof state === "undefined" || state.activeTab !== "studio") return;
    const trophyCard = document.getElementById("tpro-trophies-card");
    if (!trophyCard) return;
    const detailBar = trophyCard.querySelector(".tpro-badge-detail-bar");
    if (!detailBar || detailBar.querySelector(".t3d-inspect-btn")) return;

    const name = detailBar.querySelector("strong")?.textContent?.trim() || "Trofeu TitanLift";
    const descSpan = detailBar.querySelector("div span")?.textContent?.replace(/^\s*—\s*/, "").trim() || "";
    const statusText = detailBar.querySelector(":scope > span")?.textContent?.trim() || "";
    const unlocked = statusText.includes("Deblocat");

    const tileId = trophyCard.querySelector(".tpro-badge-tile.is-selected")?.dataset.tproBadge || "";
    const goldIds = new Set(["club-100", "session-5t", "streak-7"]);
    const bronzeIds = new Set(["first-spark"]);
    const obsidianIds = new Set(["total-50t", "advanced-tier", "iron-25"]);
    const tierColor = goldIds.has(tileId) ? 0xf59e0b : bronzeIds.has(tileId) ? 0xd97746 : obsidianIds.has(tileId) ? parseInt(getAccentHex().replace("#", ""), 16) : 0xdbeafe;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "t3d-inspect-btn";
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg><span>Rotește în 3D</span>`;
    btn.onclick = () => openMedal3DModal({ name, desc: descSpan, statusText, unlocked, tierColor });
    detailBar.appendChild(btn);
  }

  // --------------------------------------------------------------------------
  // 8. ORCHESTRARE & HOOK-URI
  // --------------------------------------------------------------------------
  function runAll3DUpgrades() {
    inject3DStyles();
    injectHeaderSfxButton();
    mountOrSyncBarbell3D();
    renderTitaniumAthletePass();
    upgradeVolumeChartTo3DTowers();
    enhanceTrophyShowcaseWith3DButton();
  }

  function install3DHooks() {
    ["renderApp", "updatePlateCalculatorDOM", "toggleSetCompleted"].forEach((fnName) => {
      if (typeof window[fnName] === "function" && !window[fnName].__t3dWrapped) {
        const orig = window[fnName];
        const wrapped = function (...args) {
          const res = orig.apply(this, args);
          if (fnName === "updatePlateCalculatorDOM") updateBarbell3DPlates(true);
          else if (fnName === "toggleSetCompleted") playTactileCheckSfx();
          else {
            runAll3DUpgrades();
            requestAnimationFrame(enhanceTrophyShowcaseWith3DButton);
          }
          return res;
        };
        wrapped.__t3dWrapped = true;
        window[fnName] = wrapped;
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("t3d-medal-backdrop")) closeMedal3DModal();
  });

  function boot3D() {
    install3DHooks();
    runAll3DUpgrades();
    let raf = 0;
    const obs = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; enhanceTrophyShowcaseWith3DButton(); });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot3D);
  else boot3D();
})();