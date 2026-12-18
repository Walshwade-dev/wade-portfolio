export type ReliefFinish = "obsidian" | "paper";
export type ReliefMode = "fullstack" | "network";

export const LOGICAL_W = 920;
export const LOGICAL_H = 388;

const WADE_OX = 89;
const WADE_OY = 54;
const WADE_W = 742;
const WADE_H = 200;

const WALSH_Y = 296;
const WALSH_H = 40;
const WALSH_BAND_Y = 278;
const WALSH_BAND_H = 78;

const STRATA_COUNT = 16;

type Pt = readonly [number, number];

/**
 * Adds a closed polygon with consistent architectural corner fillets.
 */
function addRoundedPolygon(path: Path2D, pts: readonly Pt[], radius: number): void {
  const n = pts.length;
  if (n < 3) return;

  const startX = (pts[n - 1][0] + pts[0][0]) * 0.5;
  const startY = (pts[n - 1][1] + pts[0][1]) * 0.5;
  path.moveTo(startX, startY);

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const lenPrev = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    const lenNext = Math.hypot(next[0] - curr[0], next[1] - curr[1]);
    const r = Math.min(radius, 0.45 * lenPrev, 0.45 * lenNext);

    path.arcTo(curr[0], curr[1], next[0], next[1], r);
  }
  path.closePath();
}

function offsetPts(pts: readonly Pt[], ox: number, oy: number): Pt[] {
  return pts.map(([x, y]) => [x + ox, y + oy] as const);
}

/**
 * Builds the carved WADE stencil cavity path in logical canvas coordinates.
 * Uses evenodd winding so D's raised inner counter island stays uncut on the top sheet.
 */
function buildWadeCavityPath(): Path2D {
  const p = new Path2D();
  const ox = WADE_OX;
  const oy = WADE_OY;

  // W (x: 0..236)
  addRoundedPolygon(
    p,
    offsetPts(
      [
        [0, 0],
        [48, 0],
        [76, 124],
        [104, 58],
        [132, 58],
        [160, 124],
        [188, 0],
        [236, 0],
        [186, 200],
        [144, 200],
        [118, 134],
        [92, 200],
        [50, 200],
      ],
      ox,
      oy
    ),
    9
  );

  // A (x: 208..362) — crossbar-less chevron parallel to W's right leg
  addRoundedPolygon(
    p,
    offsetPts(
      [
        [208, 200],
        [258, 0],
        [312, 0],
        [362, 200],
        [316, 200],
        [289, 76],
        [281, 76],
        [254, 200],
      ],
      ox,
      oy
    ),
    9
  );

  // Upper auxiliary inverted wedge between A and D (parallel to A's right leg)
  addRoundedPolygon(
    p,
    offsetPts(
      [
        [334, 0],
        [362, 0],
        [362, 112],
      ],
      ox,
      oy
    ),
    7
  );

  // D outer silhouette (x: 384..554)
  p.moveTo(ox + 384, oy + 9);
  p.arcTo(ox + 384, oy + 0, ox + 393, oy + 0, 9);
  p.lineTo(ox + 462, oy + 0);
  p.bezierCurveTo(ox + 526, oy + 0, ox + 554, oy + 40, ox + 554, oy + 100);
  p.bezierCurveTo(ox + 554, oy + 160, ox + 526, oy + 200, ox + 462, oy + 200);
  p.lineTo(ox + 393, oy + 200);
  p.arcTo(ox + 384, oy + 200, ox + 384, oy + 191, 9);
  p.closePath();

  // D inner raised counter island (x: 430..508, y: 45..155) — subtracted via evenodd
  p.moveTo(ox + 430, oy + 52);
  p.arcTo(ox + 430, oy + 45, ox + 437, oy + 45, 7);
  p.lineTo(ox + 460, oy + 45);
  p.bezierCurveTo(ox + 492, oy + 45, ox + 508, oy + 68, ox + 508, oy + 100);
  p.bezierCurveTo(ox + 508, oy + 132, ox + 492, oy + 155, ox + 460, oy + 155);
  p.lineTo(ox + 437, oy + 155);
  p.arcTo(ox + 430, oy + 155, ox + 430, oy + 148, 7);
  p.closePath();

  // E (x: 576..742)
  addRoundedPolygon(
    p,
    offsetPts(
      [
        [576, 0],
        [742, 0],
        [742, 45],
        [622, 45],
        [622, 77.5],
        [722, 77.5],
        [722, 122.5],
        [622, 122.5],
        [622, 155],
        [742, 155],
        [742, 200],
        [576, 200],
      ],
      ox,
      oy
    ),
    8
  );

  return p;
}

function buildTopSheetPath(wadeCavity: Path2D): Path2D {
  const sheet = new Path2D();
  sheet.rect(-40, -40, LOGICAL_W + 80, LOGICAL_H + 80);
  sheet.addPath(wadeCavity);
  return sheet;
}

/**
 * Builds crisp skeleton strokes for the shallow-debossed W A L S H subtitle,
 * spanning x = 89..831 (flush with WADE) in local band coordinates (y offset by WALSH_BAND_Y).
 */
function buildWalshStrokePath(): Path2D {
  const p = new Path2D();
  const top = WALSH_Y - WALSH_BAND_Y;
  const bot = top + WALSH_H;
  const mid = top + WALSH_H * 0.5;

  // W (89..141, width 52)
  p.moveTo(89, top);
  p.lineTo(100, bot);
  p.lineTo(115, top + 14);
  p.lineTo(130, bot);
  p.lineTo(141, top);

  // A (273.5..317.5, width 44) — crossbar-less chevron matching reference HADID
  p.moveTo(273.5, bot);
  p.lineTo(295.5, top + 1);
  p.lineTo(317.5, bot);

  // L (450..486, width 36)
  p.moveTo(450, top);
  p.lineTo(450, bot);
  p.lineTo(486, bot);

  // S (618.5..656.5, width 38)
  p.moveTo(654, top + 6);
  p.bezierCurveTo(649, top, 623, top - 1, 620, top + 10);
  p.bezierCurveTo(617, mid - 1, 657, mid - 1, 655, bot - 9);
  p.bezierCurveTo(653, bot + 1, 625, bot + 1, 619, bot - 5);

  // H (789..831, width 42)
  p.moveTo(789, top);
  p.lineTo(789, bot);
  p.moveTo(831, top);
  p.lineTo(831, bot);
  p.moveTo(789, mid);
  p.lineTo(831, mid);

  return p;
}

// --- Deterministic 2D gradient noise & domain-warped fBm ---

function hash2(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 1442695041;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return lerp(lerp(a, b, fx), lerp(c, d, fx), fy) * 2 - 1;
}

function fbm(x: number, y: number): number {
  let sum = 0;
  let amp = 0.56;
  let freq = 1;
  for (let i = 0; i < 3; i++) {
    sum += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.48;
  }
  return sum;
}

function sampleTopography(u: number, v: number): number {
  // Sweeping diagonal + organic ridges echoing Zaha Hadid parametric contours
  const px = u * 3.1 + v * 0.45;
  const py = v * 1.45 - u * 0.55;

  const qx = fbm(px + 1.7, py + 9.2);
  const qy = fbm(px + 8.3, py + 2.8);
  const warped = fbm(px + 1.15 * qx, py + 1.15 * qy);

  // Combine directional terrain wave with warped fBm for continuous strata across letters
  const ridge = Math.sin(u * 6.8 + v * 2.2 + warped * 3.4) * 0.22;
  const raw = 0.5 + warped * 0.52 + ridge;
  return Math.max(0.02, Math.min(0.98, raw));
}

// --- Marching Squares contour extraction & Chaikin smoothing ---

type Seg = [Pt, Pt];

function interpEdge(
  x1: number,
  y1: number,
  v1: number,
  x2: number,
  y2: number,
  v2: number,
  iso: number
): Pt {
  const denom = v2 - v1;
  const t = Math.abs(denom) < 1e-6 ? 0.5 : (iso - v1) / denom;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}

function extractIsoSegments(
  field: Float32Array,
  cols: number,
  rows: number,
  iso: number,
  cellW: number,
  cellH: number,
  ox: number,
  oy: number
): Seg[] {
  const segs: Seg[] = [];

  for (let y = 0; y < rows - 1; y++) {
    const row0 = y * cols;
    const row1 = (y + 1) * cols;
    const py0 = oy + y * cellH;
    const py1 = oy + (y + 1) * cellH;

    for (let x = 0; x < cols - 1; x++) {
      const v0 = field[row0 + x]; // top-left
      const v1 = field[row0 + x + 1]; // top-right
      const v2 = field[row1 + x + 1]; // bottom-right
      const v3 = field[row1 + x]; // bottom-left

      let mask = 0;
      if (v0 >= iso) mask |= 8;
      if (v1 >= iso) mask |= 4;
      if (v2 >= iso) mask |= 2;
      if (v3 >= iso) mask |= 1;

      if (mask === 0 || mask === 15) continue;

      const px0 = ox + x * cellW;
      const px1 = ox + (x + 1) * cellW;

      const top = () => interpEdge(px0, py0, v0, px1, py0, v1, iso);
      const right = () => interpEdge(px1, py0, v1, px1, py1, v2, iso);
      const bottom = () => interpEdge(px1, py1, v2, px0, py1, v3, iso);
      const left = () => interpEdge(px0, py1, v3, px0, py0, v0, iso);

      switch (mask) {
        case 1:
        case 14:
          segs.push([left(), bottom()]);
          break;
        case 2:
        case 13:
          segs.push([bottom(), right()]);
          break;
        case 3:
        case 12:
          segs.push([left(), right()]);
          break;
        case 4:
        case 11:
          segs.push([top(), right()]);
          break;
        case 5: {
          const avg = (v0 + v1 + v2 + v3) * 0.25;
          if (avg >= iso) {
            segs.push([top(), left()]);
            segs.push([bottom(), right()]);
          } else {
            segs.push([top(), right()]);
            segs.push([bottom(), left()]);
          }
          break;
        }
        case 6:
        case 9:
          segs.push([top(), bottom()]);
          break;
        case 7:
        case 8:
          segs.push([top(), left()]);
          break;
        case 10: {
          const avg = (v0 + v1 + v2 + v3) * 0.25;
          if (avg >= iso) {
            segs.push([top(), right()]);
            segs.push([bottom(), left()]);
          } else {
            segs.push([top(), left()]);
            segs.push([bottom(), right()]);
          }
          break;
        }
      }
    }
  }

  return segs;
}

function stitchLoops(segs: Seg[]): Pt[][] {
  if (segs.length === 0) return [];
  const keyOf = (p: Pt) => `${Math.round(p[0] * 100)},${Math.round(p[1] * 100)}`;

  const adj = new Map<string, number[]>();
  for (let i = 0; i < segs.length; i++) {
    const k0 = keyOf(segs[i][0]);
    const k1 = keyOf(segs[i][1]);
    let a0 = adj.get(k0);
    if (!a0) {
      a0 = [];
      adj.set(k0, a0);
    }
    a0.push(i);

    let a1 = adj.get(k1);
    if (!a1) {
      a1 = [];
      adj.set(k1, a1);
    }
    a1.push(i);
  }

  const used = new Uint8Array(segs.length);
  const loops: Pt[][] = [];

  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;

    const poly: Pt[] = [segs[i][0], segs[i][1]];
    let endKey = keyOf(segs[i][1]);

    while (true) {
      const neighbors = adj.get(endKey);
      if (!neighbors) break;

      let nextIdx = -1;
      for (const candidate of neighbors) {
        if (!used[candidate]) {
          nextIdx = candidate;
          break;
        }
      }
      if (nextIdx === -1) break;

      used[nextIdx] = 1;
      const s = segs[nextIdx];
      const nextPt = keyOf(s[0]) === endKey ? s[1] : s[0];
      poly.push(nextPt);
      endKey = keyOf(nextPt);
    }

    if (poly.length >= 4) {
      loops.push(poly);
    }
  }

  return loops;
}

function chaikinClosed(pts: Pt[]): Pt[] {
  const n = pts.length;
  const out: Pt[] = new Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    out[i * 2] = [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25];
    out[i * 2 + 1] = [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75];
  }
  return out;
}

function loopsToPath(loops: Pt[][]): Path2D {
  const path = new Path2D();
  for (const raw of loops) {
    const smoothed = chaikinClosed(raw);
    if (smoothed.length < 3) continue;
    path.moveTo(smoothed[0][0], smoothed[0][1]);
    for (let i = 1; i < smoothed.length; i++) {
      path.lineTo(smoothed[i][0], smoothed[i][1]);
    }
    path.closePath();
  }
  return path;
}

// --- Cached geometry & grain ---

interface CachedGeometry {
  wadeCavity: Path2D;
  topSheet: Path2D;
  walshStroke: Path2D;
  strata: Path2D[];
  walshStrata: Path2D[];
}

let cachedGeometry: CachedGeometry | null = null;
let cachedGrain: HTMLCanvasElement | null = null;

function getGeometry(): CachedGeometry {
  if (cachedGeometry) return cachedGeometry;

  const cols = 196;
  const rows = 58;
  const pad = 28;
  const fieldW = WADE_W + pad * 2;
  const fieldH = WADE_H + pad * 2;
  const ox = WADE_OX - pad;
  const oy = WADE_OY - pad;
  const cellW = fieldW / (cols - 1);
  const cellH = fieldH / (rows - 1);

  const field = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) {
        // Clamp border below lowest iso level so all strata close cleanly
        field[y * cols + x] = -1;
      } else {
        const u = x / (cols - 1);
        const v = y / (rows - 1);
        field[y * cols + x] = sampleTopography(u, v);
      }
    }
  }

  const strata: Path2D[] = [];
  for (let i = 0; i < STRATA_COUNT; i++) {
    const iso = 0.14 + (i / (STRATA_COUNT - 1)) * 0.72;
    const segs = extractIsoSegments(field, cols, rows, iso, cellW, cellH, ox, oy);
    const loops = stitchLoops(segs);
    strata.push(loopsToPath(loops));
  }

  // Dedicated finer topographic strata across the W A L S H subtitle band (local band coords)
  const wCols = 176;
  const wRows = 26;
  const wOx = 72;
  const wOy = 4;
  const wFieldW = 776;
  const wFieldH = WALSH_BAND_H - 8;
  const wCellW = wFieldW / (wCols - 1);
  const wCellH = wFieldH / (wRows - 1);
  const wField = new Float32Array(wCols * wRows);

  for (let y = 0; y < wRows; y++) {
    for (let x = 0; x < wCols; x++) {
      if (x === 0 || y === 0 || x === wCols - 1 || y === wRows - 1) {
        wField[y * wCols + x] = -1;
      } else {
        const u = x / (wCols - 1);
        const v = y / (wRows - 1);
        // Slightly tighter contour cadence so multiple glowing ribbons cross each WALSH stroke
        wField[y * wCols + x] = sampleTopography(u * 1.45 + 0.18, v * 0.85 + 0.52);
      }
    }
  }

  const WALSH_STRATA_COUNT = 10;
  const walshStrata: Path2D[] = [];
  for (let i = 0; i < WALSH_STRATA_COUNT; i++) {
    const iso = 0.18 + (i / (WALSH_STRATA_COUNT - 1)) * 0.66;
    const segs = extractIsoSegments(wField, wCols, wRows, iso, wCellW, wCellH, wOx, wOy);
    const loops = stitchLoops(segs);
    walshStrata.push(loopsToPath(loops));
  }

  const wadeCavity = buildWadeCavityPath();
  cachedGeometry = {
    wadeCavity,
    topSheet: buildTopSheetPath(wadeCavity),
    walshStroke: buildWalshStrokePath(),
    strata,
    walshStrata,
  };
  return cachedGeometry;
}

function getGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (typeof document === "undefined") return null;
  if (!cachedGrain) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const gctx = c.getContext("2d");
    if (!gctx) return null;

    const img = gctx.createImageData(size, size);
    const data = img.data;
    let seed = 0x9e3779b9;
    for (let i = 0; i < data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const v = (seed >>> 24) & 0xff;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);
    cachedGrain = c;
  }
  return ctx.createPattern(cachedGrain, "repeat");
}

// --- Material Palettes ---

interface Palette {
  topStart: string;
  topEnd: string;
  valleyFloor: string;
  valleyGlow: string;
  strataFrom: readonly [number, number, number];
  strataTo: readonly [number, number, number];
  strataAmbientShadow: string;
  strataContactShadow: string;
  strataRim: string;
  strataGlow: string;
  strataCoreHighlight: string;
  cavityBloom: string;
  topOverhangShadow: string;
  topContactShadow: string;
  topRim: string;
  debossFloor: string;
  debossShadow: string;
  debossRim: string;
  grainAlpha: number;
  vignetteEdge: string;
}

const PALETTES: Record<ReliefFinish, Palette> = {
  obsidian: {
    topStart: "#182a3b",
    topEnd: "#0d1925",
    valleyFloor: "#051424",
    valleyGlow: "rgba(0, 196, 255, 0.34)",
    strataFrom: [10, 48, 84],
    strataTo: [28, 178, 242],
    strataAmbientShadow: "rgba(2, 8, 18, 0.64)",
    strataContactShadow: "rgba(1, 5, 12, 0.82)",
    strataRim: "rgba(136, 236, 255, 0.92)",
    strataGlow: "rgba(0, 194, 255, 0.88)",
    strataCoreHighlight: "rgba(232, 252, 255, 0.88)",
    cavityBloom: "rgba(0, 192, 255, 0.58)",
    topOverhangShadow: "rgba(2, 6, 14, 0.72)",
    topContactShadow: "rgba(1, 4, 10, 0.86)",
    topRim: "rgba(154, 238, 255, 0.90)",
    debossFloor: "#091827",
    debossShadow: "rgba(1, 5, 12, 0.92)",
    debossRim: "rgba(130, 232, 255, 0.82)",
    grainAlpha: 0.034,
    vignetteEdge: "rgba(2, 6, 12, 0.24)",
  },
  paper: {
    topStart: "#f4f9fd",
    topEnd: "#e3eff8",
    valleyFloor: "#4f9ad1",
    valleyGlow: "rgba(0, 180, 240, 0.30)",
    strataFrom: [112, 186, 236],
    strataTo: [228, 246, 255],
    strataAmbientShadow: "rgba(14, 58, 98, 0.24)",
    strataContactShadow: "rgba(10, 44, 78, 0.34)",
    strataRim: "rgba(0, 180, 240, 0.78)",
    strataGlow: "rgba(0, 180, 240, 0.56)",
    strataCoreHighlight: "rgba(255, 255, 255, 0.92)",
    cavityBloom: "rgba(0, 180, 240, 0.34)",
    topOverhangShadow: "rgba(16, 52, 86, 0.30)",
    topContactShadow: "rgba(10, 38, 68, 0.40)",
    topRim: "rgba(255, 255, 255, 0.96)",
    debossFloor: "#cde3f4",
    debossShadow: "rgba(14, 52, 88, 0.38)",
    debossRim: "rgba(255, 255, 255, 0.95)",
    grainAlpha: 0.028,
    vignetteEdge: "rgba(38, 92, 138, 0.14)",
  },
};

function strataFill(pal: Palette, index: number): string {
  const t = index / (STRATA_COUNT - 1);
  const r = Math.round(lerp(pal.strataFrom[0], pal.strataTo[0], t));
  const g = Math.round(lerp(pal.strataFrom[1], pal.strataTo[1], t));
  const b = Math.round(lerp(pal.strataFrom[2], pal.strataTo[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

// Reusable scratch canvases for crisp interior-only shallow deboss shadows
interface DebossScratch {
  w: number;
  h: number;
  mask: HTMLCanvasElement;
  invShadow: HTMLCanvasElement;
  invRim: HTMLCanvasElement;
  composite: HTMLCanvasElement;
}

let scratch: DebossScratch | null = null;

function getDebossScratch(
  w: number,
  h: number,
  dpr: number,
  walshStroke: Path2D,
  pal: Palette
): DebossScratch {
  const pw = Math.max(1, Math.round(w * dpr));
  const ph = Math.max(1, Math.round(h * dpr));

  if (!scratch || scratch.w !== pw || scratch.h !== ph) {
    const make = () => {
      const c = document.createElement("canvas");
      c.width = pw;
      c.height = ph;
      return c;
    };
    scratch = {
      w: pw,
      h: ph,
      mask: make(),
      invShadow: make(),
      invRim: make(),
      composite: make(),
    };
  }

  // Paint glyph mask (slightly fuller architectural channel so glowing bluish contours shine cleanly inside WALSH)
  const mctx = scratch.mask.getContext("2d")!;
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  mctx.clearRect(0, 0, w, h);
  mctx.strokeStyle = "#ffffff";
  mctx.lineWidth = 10.6;
  mctx.lineCap = "round";
  mctx.lineJoin = "round";
  mctx.stroke(walshStroke);

  // Inverse mask tinted in debossShadow (opaque outside letters, transparent inside)
  const sctx = scratch.invShadow.getContext("2d")!;
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.globalCompositeOperation = "source-over";
  sctx.clearRect(0, 0, pw, ph);
  sctx.fillStyle = pal.debossShadow;
  sctx.fillRect(0, 0, pw, ph);
  sctx.globalCompositeOperation = "destination-out";
  sctx.drawImage(scratch.mask, 0, 0);

  // Inverse mask tinted in debossRim for bottom-right catchlight
  const rctx = scratch.invRim.getContext("2d")!;
  rctx.setTransform(1, 0, 0, 1, 0, 0);
  rctx.globalCompositeOperation = "source-over";
  rctx.clearRect(0, 0, pw, ph);
  rctx.fillStyle = pal.debossRim;
  rctx.fillRect(0, 0, pw, ph);
  rctx.globalCompositeOperation = "destination-out";
  rctx.drawImage(scratch.mask, 0, 0);

  return scratch;
}

export interface RenderReliefOptions {
  ctx: CanvasRenderingContext2D;
  pixelWidth: number;
  pixelHeight: number;
  finish: ReliefFinish;
  mode: ReliefMode;
  lightX: number;
  lightY: number;
  parallaxX: number;
  parallaxY: number;
}

/**
 * Renders the multi-layer physical cardstock relief wordmark onto a 2D canvas.
 */
export function renderRelief({
  ctx,
  pixelWidth,
  pixelHeight,
  finish,
  mode,
  lightX,
  lightY,
  parallaxX,
  parallaxY,
}: RenderReliefOptions): void {
  const geom = getGeometry();
  const pal = PALETTES[finish];

  const scaleX = pixelWidth / LOGICAL_W;
  const scaleY = pixelHeight / LOGICAL_H;
  const scale = Math.min(scaleX, scaleY);

  ctx.save();
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  // 1. Valley floor inside WADE bounding box with subtle backlit azure glow
  ctx.fillStyle = pal.valleyFloor;
  ctx.fillRect(WADE_OX - 6, WADE_OY - 6, WADE_W + 12, WADE_H + 12);

  const valleyCenterGlow = ctx.createRadialGradient(
    WADE_OX + WADE_W * 0.5,
    WADE_OY + WADE_H * 0.5,
    24,
    WADE_OX + WADE_W * 0.5,
    WADE_OY + WADE_H * 0.5,
    WADE_W * 0.58
  );
  valleyCenterGlow.addColorStop(0, pal.valleyGlow);
  valleyCenterGlow.addColorStop(1, "transparent");
  ctx.fillStyle = valleyCenterGlow;
  ctx.fillRect(WADE_OX - 6, WADE_OY - 6, WADE_W + 12, WADE_H + 12);

  // 2. Stacked topographic strata clipped cleanly inside WADE cavities
  ctx.save();
  ctx.clip(geom.wadeCavity, "evenodd");

  for (let i = 0; i < geom.strata.length; i++) {
    const t = i / (STRATA_COUNT - 1);
    const depthFactor = 1 - t;
    const px = -parallaxX * depthFactor * 2.2;
    const py = -parallaxY * depthFactor * 2.2;

    ctx.save();
    ctx.translate(px, py);

    // Ambient soft shadow cast downward-right onto lower strata
    ctx.shadowColor = pal.strataAmbientShadow;
    ctx.shadowBlur = 4.5 * scale;
    ctx.shadowOffsetX = lightX * 2.6 * scale;
    ctx.shadowOffsetY = lightY * 2.6 * scale;
    ctx.fillStyle = strataFill(pal, i);
    ctx.fill(geom.strata[i]);

    // Crisp near-field contact shadow along contour step
    ctx.shadowColor = pal.strataContactShadow;
    ctx.shadowBlur = 1.2 * scale;
    ctx.shadowOffsetX = lightX * 1.1 * scale;
    ctx.shadowOffsetY = lightY * 1.1 * scale;
    ctx.fill(geom.strata[i]);

    // Luminous bluish contour glow radiating off each ridge
    ctx.save();
    if (finish === "obsidian") {
      ctx.globalCompositeOperation = "screen";
    }
    ctx.shadowColor = pal.strataGlow;
    ctx.shadowBlur = (6.5 + t * 8.5) * scale;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = pal.strataRim;
    ctx.lineWidth = 1.05 + t * 0.65;
    ctx.stroke(geom.strata[i]);

    // Crisp bright filament core on mid-to-upper ridges for an uplifting luminous depth
    if (i >= 4) {
      ctx.shadowBlur = (3.2 + t * 3.5) * scale;
      ctx.strokeStyle = pal.strataCoreHighlight;
      ctx.lineWidth = 0.75;
      ctx.stroke(geom.strata[i]);
    }
    ctx.restore();

    ctx.restore();
  }
  ctx.restore();

  // 3. Top uncut cardstock sheet with deep cavity overhang & contact shadows
  const topGrad = ctx.createLinearGradient(0, 0, LOGICAL_W * 0.85, LOGICAL_H);
  topGrad.addColorStop(0, pal.topStart);
  topGrad.addColorStop(1, pal.topEnd);

  ctx.save();
  ctx.shadowColor = pal.topOverhangShadow;
  ctx.shadowBlur = 11 * scale;
  ctx.shadowOffsetX = lightX * 6.5 * scale;
  ctx.shadowOffsetY = lightY * 6.5 * scale;
  ctx.fillStyle = topGrad;
  ctx.fill(geom.topSheet, "evenodd");

  // Tight inner wall contact shadow
  ctx.shadowColor = pal.topContactShadow;
  ctx.shadowBlur = 2.4 * scale;
  ctx.shadowOffsetX = lightX * 2.1 * scale;
  ctx.shadowOffsetY = lightY * 2.1 * scale;
  ctx.fill(geom.topSheet, "evenodd");
  ctx.restore();

  // 4. Crisp bottom-right sunlit catchlight rim along the WADE cut wall
  ctx.save();
  ctx.clip(geom.wadeCavity, "evenodd");
  ctx.translate(-lightX * 0.75, -lightY * 0.75);
  ctx.strokeStyle = pal.topRim;
  ctx.lineWidth = 1.45;
  ctx.stroke(geom.wadeCavity);
  ctx.restore();

  // 4b. Soft bluish uplight aura spilling gently off the carved WADE contours onto the top sheet bevel
  ctx.save();
  if (finish === "obsidian") {
    ctx.globalCompositeOperation = "screen";
  }
  ctx.shadowColor = pal.cavityBloom;
  ctx.shadowBlur = 18 * scale;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle =
    finish === "obsidian"
      ? "rgba(0, 196, 255, 0.52)"
      : "rgba(0, 180, 240, 0.34)";
  ctx.lineWidth = 1.45;
  ctx.stroke(geom.wadeCavity);
  ctx.restore();

  // 5. Recessed W A L S H subtitle with glowing bluish topographic contours & interior relief shadows
  if (typeof document !== "undefined") {
    const compScale = Math.min(2.2, Math.max(1.25, scale));
    const buf = getDebossScratch(
      LOGICAL_W,
      WALSH_BAND_H,
      compScale,
      geom.walshStroke,
      pal
    );
    const cctx = buf.composite.getContext("2d")!;

    cctx.setTransform(compScale, 0, 0, compScale, 0, 0);
    cctx.globalCompositeOperation = "source-over";
    cctx.clearRect(0, 0, LOGICAL_W, WALSH_BAND_H);

    // 5a. Valley floor & backlit azure glow inside the WALSH band
    cctx.fillStyle = pal.valleyFloor;
    cctx.fillRect(0, 0, LOGICAL_W, WALSH_BAND_H);

    const walshGlow = cctx.createRadialGradient(
      LOGICAL_W * 0.5,
      WALSH_BAND_H * 0.5,
      16,
      LOGICAL_W * 0.5,
      WALSH_BAND_H * 0.5,
      LOGICAL_W * 0.48
    );
    walshGlow.addColorStop(0, pal.valleyGlow);
    walshGlow.addColorStop(1, "transparent");
    cctx.fillStyle = walshGlow;
    cctx.fillRect(0, 0, LOGICAL_W, WALSH_BAND_H);

    // 5b. Layered bluish topographic contours flowing continuously across W A L S H
    const wCount = geom.walshStrata.length;
    for (let i = 0; i < wCount; i++) {
      const t = i / Math.max(1, wCount - 1);
      const depthFactor = 1 - t;
      const px = -parallaxX * depthFactor * 1.4;
      const py = -parallaxY * depthFactor * 1.4;
      const palIndex = Math.round(t * (STRATA_COUNT - 1));

      cctx.save();
      cctx.translate(px, py);

      cctx.shadowColor = pal.strataAmbientShadow;
      cctx.shadowBlur = 2.6 * compScale;
      cctx.shadowOffsetX = lightX * 1.5 * compScale;
      cctx.shadowOffsetY = lightY * 1.5 * compScale;
      cctx.fillStyle = strataFill(pal, palIndex);
      cctx.fill(geom.walshStrata[i]);

      // Luminous bluish contour edge glow
      cctx.save();
      if (finish === "obsidian") {
        cctx.globalCompositeOperation = "screen";
      }
      cctx.shadowColor = pal.strataGlow;
      cctx.shadowBlur = (4.0 + t * 5.0) * compScale;
      cctx.shadowOffsetX = 0;
      cctx.shadowOffsetY = 0;
      cctx.strokeStyle = pal.strataRim;
      cctx.lineWidth = 0.9 + t * 0.45;
      cctx.stroke(geom.walshStrata[i]);

      if (i >= 3) {
        cctx.shadowBlur = (2.0 + t * 2.2) * compScale;
        cctx.strokeStyle = pal.strataCoreHighlight;
        cctx.lineWidth = 0.6;
        cctx.stroke(geom.walshStrata[i]);
      }
      cctx.restore();

      cctx.restore();
    }

    // 5c. Clip the bluish topographic relief strictly inside the W A L S H letter cavities
    cctx.setTransform(1, 0, 0, 1, 0, 0);
    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(buf.mask, 0, 0);

    // 5d. Top-left carved overhang shadow cast strictly inside the glyphs
    cctx.globalCompositeOperation = "source-atop";
    cctx.shadowColor = pal.debossShadow;
    cctx.shadowBlur = 2.8 * compScale;
    cctx.shadowOffsetX = lightX * 2.0 * compScale;
    cctx.shadowOffsetY = lightY * 2.0 * compScale;
    cctx.drawImage(buf.invShadow, 0, 0);

    // 5e. Bottom-right sunlit cyan-blue rim catchlight inside lower-right lip
    cctx.shadowColor = pal.debossRim;
    cctx.shadowBlur = 1.0 * compScale;
    cctx.shadowOffsetX = -lightX * 1.1 * compScale;
    cctx.shadowOffsetY = -lightY * 1.1 * compScale;
    cctx.drawImage(buf.invRim, 0, 0);

    cctx.shadowColor = "transparent";
    ctx.drawImage(buf.composite, 0, WALSH_BAND_Y, LOGICAL_W, WALSH_BAND_H);

    // 5f. Soft bluish uplight aura spilling gently off the carved W A L S H contours
    ctx.save();
    ctx.translate(0, WALSH_BAND_Y);
    if (finish === "obsidian") {
      ctx.globalCompositeOperation = "screen";
    }
    ctx.shadowColor = pal.cavityBloom;
    ctx.shadowBlur = 12 * scale;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle =
      finish === "obsidian"
        ? "rgba(0, 196, 255, 0.36)"
        : "rgba(0, 180, 240, 0.24)";
    ctx.lineWidth = 10.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.42;
    ctx.stroke(geom.walshStroke);
    ctx.restore();
  }

  // 6. Mode-aware uplifting azure-cyan specular sheen & matte cardstock fiber grain
  const accent =
    mode === "fullstack"
      ? finish === "obsidian"
        ? "rgba(0, 180, 240, 0.11)"
        : "rgba(0, 180, 240, 0.08)"
      : finish === "obsidian"
        ? "rgba(56, 189, 248, 0.12)"
        : "rgba(14, 165, 233, 0.085)";

  const lightCenterX = LOGICAL_W * (0.34 + (0.72 - lightX) * 0.45);
  const lightCenterY = LOGICAL_H * (0.28 + (0.72 - lightY) * 0.45);
  const sheen = ctx.createRadialGradient(
    lightCenterX,
    lightCenterY,
    20,
    lightCenterX,
    lightCenterY,
    LOGICAL_W * 0.72
  );
  sheen.addColorStop(0, accent);
  sheen.addColorStop(1, "transparent");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Subtle studio vignette
  const vignette = ctx.createRadialGradient(
    LOGICAL_W * 0.5,
    LOGICAL_H * 0.46,
    LOGICAL_W * 0.24,
    LOGICAL_W * 0.5,
    LOGICAL_H * 0.5,
    LOGICAL_W * 0.68
  );
  vignette.addColorStop(0, "transparent");
  vignette.addColorStop(1, pal.vignetteEdge);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Fine matte cardstock fiber texture
  const grain = getGrainPattern(ctx);
  if (grain) {
    ctx.save();
    ctx.globalAlpha = pal.grainAlpha;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.restore();
  }

  ctx.restore();
}
