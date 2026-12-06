// "fig. 1": le mie iniziali come nuvola di gaussiane 3D, disegnate con Canvas 2D.
// All'avvio le gaussiane partono da una nuvola casuale e "convergono" verso la forma,
// come durante l'ottimizzazione del Gaussian Splatting. Si ruota trascinando.

interface Splat {
  /** posizione finale */
  x: number;
  y: number;
  z: number;
  /** posizione di partenza (nuvola casuale) */
  x0: number;
  y0: number;
  z0: number;
  /** raggio in unità mondo, rapporto tra gli assi, rotazione sullo schermo */
  r: number;
  aspect: number;
  rot: number;
  alpha: number;
  /** indice dello sprite (colore) */
  c: number;
  /** ritardo di partenza, 0..DELAY */
  d: number;
}

const ITERS = 30000;
const FIT_MS = 2800;
const DELAY = 0.35;
const CAM = 3.4;

function randn(): number {
  // Box-Muller
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.trim().replace('#', '');
  const v = m.length === 3 ? m.split('').map((ch) => ch + ch).join('') : m;
  const n = parseInt(v, 16);
  return Number.isNaN(n) ? [255, 255, 255] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** sprite di una gaussiana isotropa: viene scalato/ruotato per ottenere l'ellisse */
function makeSprite([r, g, b]: [number, number, number]): HTMLCanvasElement {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  // exp(-x²/2σ²) campionata, σ ≈ 0.4 del raggio
  [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((t) => {
    const a = Math.exp(-(t * t) / (2 * 0.4 * 0.4)) * (1 - t * t * 0.15);
    grad.addColorStop(t, `rgba(${r},${g},${b},${t === 1 ? 0 : a.toFixed(3)})`);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);
  return c;
}

/** punti 2D (normalizzati, centrati) dentro le lettere */
async function sampleGlyphs(text: string): Promise<[number, number][]> {
  const font = '900 200px Archivo, "Arial Black", sans-serif';
  try {
    await document.fonts?.load(font);
  } catch {
    /* il fallback va bene lo stesso */
  }
  const W = 560;
  const H = 260;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, W / 2, H / 2 + 10);
  const data = g.getImageData(0, 0, W, H).data;

  const pts: [number, number][] = [];
  let minX = W, maxX = 0, minY = H, maxY = 0;
  const step = 3;
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] > 140) {
        pts.push([x + (Math.random() - 0.5) * step, y + (Math.random() - 0.5) * step]);
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
    }
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const scale = 2 / Math.max(1, maxX - minX); // larghezza = 2 unità
  return pts.map(([x, y]) => [(x - cx) * scale, -(y - cy) * scale]);
}

export async function initSplat(): Promise<void> {
  const canvas = document.getElementById('splat') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const figure = canvas.closest('figure');
  const iterEl = figure?.querySelector<HTMLElement>('[data-splat-iter]');
  const countEl = figure?.querySelector<HTMLElement>('[data-splat-count]');
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  // ---------------------------------------------------------------- colori dal CSS

  // stato condiviso: dichiarato prima perché 'palettechange' può arrivare durante l'await qui sotto
  let w = 0, h = 0, dpr = 1, focal = 1;
  let visible = true;
  let raf = 0;

  const STOPS = 6;
  const GREY = STOPS;
  let sprites: HTMLCanvasElement[] = [];

  /** sprite dall'inchiostro all'accento + uno grigio per i floaters; rifatti se cambia la palette */
  function buildSprites(): void {
    const css = getComputedStyle(document.documentElement);
    const accent = hexToRgb(css.getPropertyValue('--accent') || '#ff6a3d');
    const ink = hexToRgb(css.getPropertyValue('--text') || '#ecebe6');
    const grey = hexToRgb(css.getPropertyValue('--muted') || '#8b8f96');
    sprites = [];
    for (let i = 0; i < STOPS; i++) {
      const t = i / (STOPS - 1);
      sprites.push(makeSprite(ink.map((v, k) => Math.round(v + (accent[k] - v) * t)) as [number, number, number]));
    }
    sprites.push(makeSprite(grey));
  }
  buildSprites();
  document.addEventListener('palettechange', () => {
    buildSprites();
    requestDraw();
  });

  // ---------------------------------------------------------------- nuvola

  const small = window.innerWidth < 720;
  const target = small ? 1200 : 2000;
  const glyphs = await sampleGlyphs('GT');
  for (let i = glyphs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [glyphs[i], glyphs[j]] = [glyphs[j], glyphs[i]];
  }
  const shape = glyphs.slice(0, target);

  const splats: Splat[] = shape.map(([x, y]) => {
    // colore: dall'inchiostro all'accento da sinistra a destra, con un po' di rumore
    const t = Math.min(1, Math.max(0, (x + 1) / 2 + randn() * 0.18));
    return {
      x,
      y,
      z: (Math.random() - 0.5) * 0.32 + randn() * 0.02,
      x0: randn() * 0.9,
      y0: randn() * 0.6,
      z0: randn() * 0.9,
      r: 0.018 + Math.random() * 0.03,
      aspect: 1 + Math.random() * 1.4,
      rot: Math.random() * Math.PI,
      alpha: 0.55 + Math.random() * 0.4,
      c: Math.round(t * (STOPS - 1)),
      d: Math.random() * DELAY,
    };
  });

  // "floaters": i classici artefatti sparsi di una ricostruzione reale
  const floaters = small ? 80 : 150;
  for (let i = 0; i < floaters; i++) {
    const x = (Math.random() - 0.5) * 3.2;
    const y = (Math.random() - 0.5) * 1.8;
    const z = (Math.random() - 0.5) * 2;
    splats.push({
      x, y, z,
      x0: randn() * 1.2, y0: randn() * 0.8, z0: randn() * 1.2,
      r: 0.03 + Math.random() * 0.06,
      aspect: 1 + Math.random() * 2,
      rot: Math.random() * Math.PI,
      alpha: 0.06 + Math.random() * 0.16,
      c: GREY,
      d: Math.random() * DELAY,
    });
  }

  if (countEl) countEl.textContent = splats.length.toLocaleString('en-US');

  // ---------------------------------------------------------------- dimensioni


  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    focal = Math.min(w * 0.36, h * 0.85) * CAM;
    requestDraw();
  }

  // ---------------------------------------------------------------- interazione

  let dragYaw = 0, dragPitch = 0, dragging = false, lastX = 0, lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragYaw += (e.clientX - lastX) * 0.008;
    dragPitch = Math.max(-0.7, Math.min(0.7, dragPitch + (e.clientY - lastY) * 0.006));
    lastX = e.clientX;
    lastY = e.clientY;
    requestDraw();
  });
  const stop = (): void => {
    dragging = false;
    canvas.classList.remove('is-dragging');
  };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  // ---------------------------------------------------------------- disegno

  const order = splats.map((_, i) => i);
  const depth = new Float32Array(splats.length);
  const sx = new Float32Array(splats.length);
  const sy = new Float32Array(splats.length);
  const pr = new Float32Array(splats.length);
  const pa = new Float32Array(splats.length);

  let start = -1;
  let fit = reduced ? 1 : 0;
  let lastIter = -1;

  function draw(now: number): void {
    if (start < 0) start = now;
    if (!reduced) fit = Math.min(1, (now - start) / FIT_MS);
    const t = now / 1000;

    const yaw = (reduced ? -0.35 : Math.sin(t * 0.35) * 0.55) + dragYaw;
    const pitch = (reduced ? 0.08 : Math.sin(t * 0.27) * 0.12) + dragPitch;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cx = w / 2, cy = h / 2;

    for (let i = 0; i < splats.length; i++) {
      const s = splats[i];
      const k = Math.min(1, Math.max(0, (fit - s.d) / (1 - DELAY)));
      const e = 1 - Math.pow(1 - k, 3);
      const x = s.x0 + (s.x - s.x0) * e;
      const y = s.y0 + (s.y - s.y0) * e;
      const z = s.z0 + (s.z - s.z0) * e;
      // yaw attorno a Y, poi pitch attorno a X
      const x1 = x * cyw + z * syw;
      const z1 = -x * syw + z * cyw;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const dz = CAM + z2;
      depth[i] = dz;
      sx[i] = cx + (x1 / dz) * focal;
      sy[i] = cy - (y2 / dz) * focal;
      pr[i] = ((s.r * (1 + 1.6 * (1 - e))) / dz) * focal;
      pa[i] = s.alpha * (0.3 + 0.7 * e);
    }

    // dal più lontano al più vicino, come nel rasterizzatore del 3DGS
    order.sort((a, b) => depth[b] - depth[a]);

    ctx!.setTransform(1, 0, 0, 1, 0, 0);
    ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
    for (const i of order) {
      const s = splats[i];
      const ry = pr[i];
      const rx = ry * s.aspect;
      const c = Math.cos(s.rot + yaw * 0.5), sn = Math.sin(s.rot + yaw * 0.5);
      ctx!.globalAlpha = pa[i];
      ctx!.setTransform(c * rx * dpr, sn * rx * dpr, -sn * ry * dpr, c * ry * dpr, sx[i] * dpr, sy[i] * dpr);
      ctx!.drawImage(sprites[s.c], -1, -1, 2, 2);
    }
    ctx!.globalAlpha = 1;

    if (iterEl) {
      const iter = Math.round((fit * ITERS) / 100) * 100;
      if (iter !== lastIter) {
        lastIter = iter;
        iterEl.textContent = `iter ${iter.toLocaleString('en-US')} / ${ITERS.toLocaleString('en-US')}`;
      }
      iterEl.classList.toggle('is-done', fit >= 1);
    }
  }

  // ---------------------------------------------------------------- loop


  function frame(now: number): void {
    raf = 0;
    draw(now);
    // con reduced motion si ridisegna solo quando serve (resize, trascinamento)
    if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function requestDraw(): void {
    if (!raf && w > 0) raf = requestAnimationFrame(frame);
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestDraw();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) requestDraw();
  });

  resize();
  figure?.classList.add('is-ready');
}
