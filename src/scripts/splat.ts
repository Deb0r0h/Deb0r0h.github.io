// "fig. 1": un braccio robotico come nuvola di gaussiane 3D, disegnato con Canvas 2D.
// All'avvio le gaussiane partono da una nuvola casuale e "convergono" verso la forma,
// come durante l'ottimizzazione del Gaussian Splatting. Il braccio si muove piano
// (cinematica diretta sui giunti) e si ruota trascinando.

interface Splat {
  /** segmento del braccio a cui appartiene (-1 = fisso nello spazio, es. floaters) */
  link: number;
  /** posizione finale, nel sistema di riferimento del segmento */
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
const UNIT = 0.34;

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

// ---------------------------------------------------------------- braccio robotico

type Vec3 = [number, number, number];
/** trasformazione rigida 3×4, per righe: [r00 r01 r02 tx, r10 r11 r12 ty, r20 r21 r22 tz] */
type Mat = number[];

function mul(a: Mat, b: Mat): Mat {
  const m: Mat = new Array(12);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      m[r * 4 + c] =
        a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0);
    }
  }
  return m;
}
const trans = (x: number, y: number, z: number): Mat => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
const rotY = (a: number): Mat => [Math.cos(a), 0, Math.sin(a), 0, 0, 1, 0, 0, -Math.sin(a), 0, Math.cos(a), 0];
const rotZ = (a: number): Mat => [Math.cos(a), -Math.sin(a), 0, 0, Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0];

/** segmenti della catena cinematica, dalla base alla pinza */
enum Link {
  Base,
  Turret,
  Upper,
  Fore,
  Hand,
  FingerA,
  FingerB,
}
/** posizione lungo la catena (0 = base, 1 = pinza): usata per sfumare il colore */
const LINK_T = [0, 0.12, 0.35, 0.62, 0.85, 1, 1];

const SHOULDER_Y = -0.42;
const UPPER_LEN = 0.75;
const FORE_LEN = 0.6;
const HAND_LEN = 0.22;
/** scala e centratura globali: il braccio in posa sta in un cerchio di raggio ~0.9 */
const ARM_SCALE = 1.45;
const ARM_OFFSET: Vec3 = [0, 0.25, 0];

interface Primitive {
  link: Link;
  area: number;
  sample(): Vec3;
}

/** cilindro (superficie laterale + tappi) con asse 'y' o 'z' */
function cylinder(link: Link, axis: 'y' | 'z', r: number, len: number, [cx, cy, cz]: Vec3): Primitive {
  const side = 2 * Math.PI * r * len;
  const cap = Math.PI * r * r;
  return {
    link,
    area: side + 2 * cap,
    sample() {
      const a = Math.random() * 2 * Math.PI;
      let u: number, v: number, h: number;
      if (Math.random() * (side + 2 * cap) < side) {
        u = Math.cos(a) * r;
        v = Math.sin(a) * r;
        h = (Math.random() - 0.5) * len;
      } else {
        const rr = r * Math.sqrt(Math.random());
        u = Math.cos(a) * rr;
        v = Math.sin(a) * rr;
        h = (Math.random() < 0.5 ? -0.5 : 0.5) * len;
      }
      return axis === 'y' ? [cx + u, cy + h, cz + v] : [cx + u, cy + v, cz + h];
    },
  };
}

/** superficie di un parallelepipedo */
function box(link: Link, [sx, sy, sz]: Vec3, [cx, cy, cz]: Vec3): Primitive {
  const faces = [sy * sz, sx * sz, sx * sy]; // facce perpendicolari a x, y, z
  const area = 2 * (faces[0] + faces[1] + faces[2]);
  return {
    link,
    area,
    sample() {
      const p: Vec3 = [(Math.random() - 0.5) * sx, (Math.random() - 0.5) * sy, (Math.random() - 0.5) * sz];
      let f = Math.random() * (area / 2);
      const axis = f < faces[0] ? 0 : (f -= faces[0]) < faces[1] ? 1 : 2;
      p[axis] = (Math.random() < 0.5 ? -0.5 : 0.5) * [sx, sy, sz][axis];
      return [cx + p[0], cy + p[1], cz + p[2]];
    },
  };
}

function sphere(link: Link, r: number, [cx, cy, cz]: Vec3): Primitive {
  return {
    link,
    area: 4 * Math.PI * r * r,
    sample() {
      const z = Math.random() * 2 - 1;
      const a = Math.random() * 2 * Math.PI;
      const q = Math.sqrt(1 - z * z);
      return [cx + r * q * Math.cos(a), cy + r * z, cz + r * q * Math.sin(a)];
    },
  };
}

/** la geometria: ogni pezzo è nel sistema di riferimento del proprio segmento */
const ARM: Primitive[] = [
  // base fissa
  cylinder(Link.Base, 'y', 0.36, 0.1, [0, -0.85, 0]),
  cylinder(Link.Base, 'y', 0.26, 0.06, [0, -0.77, 0]),
  // torretta (ruota attorno all'asse verticale) e alloggiamento della spalla
  cylinder(Link.Turret, 'y', 0.2, 0.24, [0, -0.62, 0]),
  cylinder(Link.Turret, 'z', 0.17, 0.4, [0, SHOULDER_Y, 0]),
  // braccio e gomito
  box(Link.Upper, [0.2, 0.6, 0.22], [0, 0.37, 0]),
  cylinder(Link.Upper, 'z', 0.14, 0.32, [0, UPPER_LEN, 0]),
  // avambraccio e polso
  box(Link.Fore, [0.15, 0.46, 0.17], [0, 0.3, 0]),
  sphere(Link.Fore, 0.1, [0, FORE_LEN, 0]),
  // mano: attacco e barra della pinza
  box(Link.Hand, [0.12, 0.12, 0.13], [0, 0.1, 0]),
  box(Link.Hand, [0.32, 0.06, 0.13], [0, 0.19, 0]),
  // dita
  box(Link.FingerA, [0.05, 0.2, 0.1], [0, 0.1, 0]),
  box(Link.FingerB, [0.05, 0.2, 0.1], [0, 0.1, 0]),
];

/** punti sulla superficie del braccio, distribuiti in proporzione all'area */
function sampleArm(n: number): { link: Link; p: Vec3 }[] {
  const total = ARM.reduce((sum, prim) => sum + prim.area, 0);
  const out: { link: Link; p: Vec3 }[] = [];
  for (let i = 0; i < n; i++) {
    let f = Math.random() * total;
    let prim = ARM[ARM.length - 1];
    for (const candidate of ARM) {
      if ((f -= candidate.area) < 0) {
        prim = candidate;
        break;
      }
    }
    const [x, y, z] = prim.sample();
    // un filo di rumore: una ricostruzione non è mai perfettamente liscia
    out.push({ link: prim.link, p: [x + randn() * 0.006, y + randn() * 0.006, z + randn() * 0.006] });
  }
  return out;
}

/** cinematica diretta: pose dei segmenti per gli angoli dei giunti al tempo t (secondi) */
function armPose(t: number, still: boolean): Mat[] {
  const k = still ? 0 : 1;
  const q0 = 0.5 * Math.sin(t * 0.3) * k; // torretta
  const q1 = -0.55 + 0.12 * Math.sin(t * 0.45) * k; // spalla
  const q2 = 2.15 + 0.18 * Math.sin(t * 0.45 + 1.2) * k; // gomito
  const q3 = 1.2 + 0.25 * Math.sin(t * 0.6 + 0.4) * k; // polso
  const open = 0.1 + 0.04 * Math.sin(t * 1.1) * k; // apertura della pinza

  const world = mul(trans(ARM_OFFSET[0] * ARM_SCALE, ARM_OFFSET[1] * ARM_SCALE, 0), [
    ARM_SCALE, 0, 0, 0, 0, ARM_SCALE, 0, 0, 0, 0, ARM_SCALE, 0,
  ]);
  const base = world;
  const turret = mul(base, rotY(q0));
  const upper = mul(turret, mul(trans(0, SHOULDER_Y, 0), rotZ(q1)));
  const fore = mul(upper, mul(trans(0, UPPER_LEN, 0), rotZ(q2)));
  const hand = mul(fore, mul(trans(0, FORE_LEN, 0), rotZ(q3)));
  const fingerA = mul(hand, trans(open, HAND_LEN, 0));
  const fingerB = mul(hand, trans(-open, HAND_LEN, 0));
  return [base, turret, upper, fore, hand, fingerA, fingerB];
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

  let w = 0, h = 0, dpr = 1, focal = 1;
  let visible = true;
  let raf = 0;

  const STOPS = 6;
  const GREY = STOPS;
  let sprites: HTMLCanvasElement[] = [];

  /** sprite dall'inchiostro all'accento + uno grigio per i floaters */
  function buildSprites(): void {
    const css = getComputedStyle(document.documentElement);
    const accent = hexToRgb(css.getPropertyValue('--accent') || '#4c7dff');
    const ink = hexToRgb(css.getPropertyValue('--text') || '#e9ebf0');
    const grey = hexToRgb(css.getPropertyValue('--muted') || '#8b8f96');
    sprites = [];
    for (let i = 0; i < STOPS; i++) {
      const t = i / (STOPS - 1);
      sprites.push(makeSprite(ink.map((v, k) => Math.round(v + (accent[k] - v) * t)) as [number, number, number]));
    }
    sprites.push(makeSprite(grey));
  }
  buildSprites();

  // ---------------------------------------------------------------- nuvola

  const small = window.innerWidth < 720;
  const target = small ? 1600 : 2200;
  const shape = sampleArm(target);

  const splats: Splat[] = shape.map(({ link, p: [x, y, z] }) => {
    // colore: dall'inchiostro (base) all'accento (pinza), con un po' di rumore
    const t = Math.min(1, Math.max(0, LINK_T[link] + randn() * 0.12));
    return {
      link,
      x,
      y,
      z,
      x0: randn() * 0.9,
      y0: randn() * 0.7,
      z0: randn() * 0.9,
      r: 0.016 + Math.random() * 0.026,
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
      link: -1,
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
    // 1 unità mondo = UNIT × il lato corto: il braccio resta dentro la maschera circolare del canvas
    focal = Math.min(w, h) * UNIT * CAM;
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
    const pose = armPose(t, reduced);

    for (let i = 0; i < splats.length; i++) {
      const s = splats[i];
      const k = Math.min(1, Math.max(0, (fit - s.d) / (1 - DELAY)));
      const e = 1 - Math.pow(1 - k, 3);
      // posizione nel mondo: il punto locale trasformato dalla posa del suo segmento
      let tx = s.x, ty = s.y, tz = s.z;
      if (s.link >= 0) {
        const m = pose[s.link];
        tx = m[0] * s.x + m[1] * s.y + m[2] * s.z + m[3];
        ty = m[4] * s.x + m[5] * s.y + m[6] * s.z + m[7];
        tz = m[8] * s.x + m[9] * s.y + m[10] * s.z + m[11];
      }
      const x = s.x0 + (tx - s.x0) * e;
      const y = s.y0 + (ty - s.y0) * e;
      const z = s.z0 + (tz - s.z0) * e;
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
