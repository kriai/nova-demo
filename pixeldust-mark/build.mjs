// Fig 1 · Pixeldust mark: a pick-and-place jig that sets the 4 × 4 logo, tile by tile.
// node build.mjs [--light]  →  pixeldust-mark.html / pixeldust-mark-light.html
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";
const kitScript = () => readFileSync(join(HERE, "kit/iso-kit.mjs"), "utf8").replace(/^export /gm, "");

// ── Truth: the mark itself (XMLID_548.svg), row by row, top-left first ──────────
const W = "#FFFFFF";
const MARK = [
  ["#F47831", "#F47831", "#F16052", "#F04B54"],
  ["#F47831", W, W, "#F05551"],
  ["#F16052", W, "#F05551", "#EE3C6D"],
  ["#F04B54", "#F05551", "#EE3C6D", "#EE3C6D"],
];
const PALETTE = ["#F47831", "#F16052", "#F04B54", "#F05551", "#EE3C6D", W];

// ── World (≈1 px units, z up) ──────────────────────────────────────────────────
const WIDTH = 600;
const HEIGHT = 384;
const AZIMUTH = 50;

const BASE = { x: -122, y: -134, w: 244, d: 246, r: 8 };
const BASE_H = 12;
const FOOT_H = 5;

const TILE = 24;
const TILE_H = 4;
const PITCH = 26;

const TRAY = { x: -59, y: -41, w: 118, d: 118, r: 2 };
const TRAY_TOP = 6;
const RIM_TOP = 8.5;
const cellAt = (r, c) => [-1.5 * PITCH + PITCH * c, TRAY.y + 20 + PITCH * r];

const STACK_Y = -80;
const STACK_X = [-70, -42, -14, 14, 42, 70];
const PED_TOP = 5;

const RAIL_X = 100;
const RAIL_Y = [-118, 54];
const BLOCK_TOP = 12;
const BEAM_Z = [64, 78];
const OFF = 19.3; // pick point sits this far in front of the beam's centre line
const UP = 28; // nozzle tip when lifted
const LIFT_Z = [64, 78]; // z-slide at rest
const PARK = [0, STACK_Y];

// Placement order: far corner first, by true depth, so every new tile lands behind none.
const depth = ([x, y]) => x * Math.cos((AZIMUTH * Math.PI) / 180) + y * Math.sin((AZIMUTH * Math.PI) / 180);
const ORDER = MARK.flatMap((row, r) => row.map((hex, c) => ({ r, c, hex, stack: PALETTE.indexOf(hex), at: cellAt(r, c) })))
  .sort((a, b) => depth(a.at) - depth(b.at));
const COUNTS = PALETTE.map((hex) => ORDER.filter((tile) => tile.hex === hex).length);

const fitPoints = [
  ...k.boxCorners(BASE, -BASE_H - FOOT_H, 0),
  ...[-99.3, 37.7].flatMap((yb) => [[-RAIL_X - 4, yb, 84], [RAIL_X + 4, yb + 10, 84], [0, yb + 6, 94]]),
];
const P = k.fitProjection(fitPoints, WIDTH, HEIGHT, { pad: 26, azimuth: AZIMUTH });

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points.map(at), style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const slab = (plan, z, h, steps = 3, bevel = 0) => k.slabOf(plan, z, h, P, steps, bevel);
const tile = (plan, z, hex) => `<g class="px-c" style="--c:${hex}">${S(slab(plan, z, TILE_H, 3, 0.5), { tone: "hi", className: "px-tile" })}</g>`;
const tilePlan = ([x, y]) => ({ x: x - TILE / 2, y: y - TILE / 2, w: TILE, d: TILE, r: 1.5 });

// ── Base ───────────────────────────────────────────────────────────────────────
function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(BASE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -BASE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -BASE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(BASE, -5, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(BASE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => [x, y, 0]), { size: 0.5 }));

  // Ruler beside the near rail: reads where the bridge stands.
  const strip = { x: 84, y: -114, w: 6, d: 164, r: 1 };
  out.push(S(slab(strip, 0, 0.6), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.y + 3, strip.y + strip.d - 3, 5, 5, strip.x, 0.6, [2, 3.6], P, "y");
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([[strip.x + 4.6, strip.y + 1.6, 0.6], [strip.x + 4.6, strip.y + strip.d - 1.6, 0.6]], { size: 0.45 }));

  // Label plate with the one engraved label.
  const label = { x: -62, y: 84, w: 64, d: 18, r: 1.5 };
  out.push(S(slab(label, 0, 0.8, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.8, P, 4), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([label.x + 6, label.y + 8.4], 0.8, P, "x"), "PXD-16 TILE SETTER", { size: 3.4, tone: "mid" }));
  out.push(L([[label.x + 6, 44], [label.x + 6, 30], [label.x + 6, 22]].map(([x, len], index) => k.lineOnTop([x, label.y + 11.6 + index * 2.6], [x + len, label.y + 11.6 + index * 2.6], 0.8, P)).join(""), { tone: "lo", free: true }));
  out.push(D([[label.x + 3, label.y + 3, 0.8], [label.x + label.w - 3, label.y + label.d - 3, 0.8]], { size: 0.45 }));
  return out.join("");
}

// ── Rails and stops ────────────────────────────────────────────────────────────
function rail(side) {
  const x = side * RAIL_X;
  const out = [];
  const plan = { x: x - 4, y: RAIL_Y[0], w: 8, d: RAIL_Y[1] - RAIL_Y[0], r: 1 };
  out.push(S(slab(plan, 0, 5, 3, 0.4), { tone: "mid" }));
  out.push(L(k.lineOnTop([x, RAIL_Y[0]], [x, RAIL_Y[1]], 5, P), { tone: "faint" }));
  const screws = [];
  for (let y = RAIL_Y[0] + 8; y < RAIL_Y[1]; y += 20) screws.push([x - 2.2, y, 5]);
  out.push(D(screws, { size: 0.4 }));
  for (const y of [RAIL_Y[0] - 6, RAIL_Y[1]]) {
    const stop = { x: x - 6, y, w: 12, d: 6, r: 1.2 };
    out.push(S(slab(stop, 0, 9, 3, 0.5), { tone: "mid" }));
    out.push(D([[x - 3, y + 3, 9], [x + 3, y + 3, 9]], { size: 0.45 }));
  }
  return out.join("");
}

// ── Gantry (built with the bridge at y = 0, carriage at x = 0, head lifted) ─────
function upright(side) {
  const x = side * RAIL_X;
  const out = [];
  const block = { x: x - 8, y: -12, w: 16, d: 24, r: 1.5 };
  out.push(S(slab(block, 5, BLOCK_TOP - 5, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(block, 8, P, 3), { tone: "faint" }) }));
  out.push(D([[x - 5, -8, BLOCK_TOP], [x + 5, -8, BLOCK_TOP], [x - 5, 8, BLOCK_TOP], [x + 5, 8, BLOCK_TOP]], { size: 0.45 }));
  if (side > 0) {
    // Index tab over the ruler.
    out.push(S(slab({ x: 86.6, y: -1.2, w: 5.4, d: 2.4, r: 0.5 }, 7, 1.4, 2), { tone: "hi", crease: "lo" }));
  }
  const plate = { x: x - 4, y: -10, w: 8, d: 20, r: 1 };
  const slot = [[x + 4, -4, 22], [x + 4, 4, 22], [x + 4, 4, 54], [x + 4, -4, 54]];
  const slotLine = side > 0 ? L(k.pathOf(slot.map(at), true), { tone: "lo" }) : "";
  out.push(S(slab(plate, BLOCK_TOP, 82 - BLOCK_TOP, 3, 0.5), { tone: "mid", inner: slotLine }));
  out.push(D([[x, -6, 82], [x, 6, 82]], { size: 0.45 }));
  return out.join("");
}

function beam() {
  const out = [];
  const plan = { x: -RAIL_X + 4, y: -5, w: 2 * RAIL_X - 8, d: 10, r: 1 };
  out.push(S(slab(plan, BEAM_Z[0], BEAM_Z[1] - BEAM_Z[0], 3, 0.5), { tone: "mid" }));
  out.push(L(k.lineOnTop([plan.x, 0], [plan.x + plan.w, 0], BEAM_Z[1], P), { tone: "faint" }));
  out.push(D([-88, -60, -30, 30, 60, 88].map((x) => [x, -2.6, BEAM_Z[1]]), { size: 0.4 }));
  // Linear guide on the front face.
  out.push(S(slab({ x: plan.x, y: 5, w: plan.w, d: 1.5, r: 0.3 }, 68, 4, 2), { tone: "lo", crease: "none" }));
  return out.join("");
}

function carriage() {
  const out = [];
  const plan = { x: -14, y: 6.5, w: 28, d: 8, r: 1 };
  out.push(S(slab(plan, 40, 40, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(plan, 62, P, 3), { tone: "faint" }) }));
  out.push(D([[-11, 14.5, 77], [11, 14.5, 77], [-11, 14.5, 43], [11, 14.5, 43]], { size: 0.45 }));
  // Z guide strip on the carriage face.
  out.push(S(slab({ x: -2.5, y: 14.5, w: 5, d: 0.8, r: 0.2 }, 41, 38, 2), { tone: "lo", crease: "none" }));
  // Stepper for the z-axis on top.
  const motor = { x: -7, y: 6.5, w: 14, d: 8, r: 1 };
  out.push(S(slab(motor, 80, 10, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(motor, 84, P, 3) + k.sideSeam(motor, 86, P, 3), { tone: "faint" }) }));
  out.push(S(k.cylinder(0, 10.5, 2.6, 90, 2, P, 20), { tone: "mid" }));
  out.push(D([[-5, 8.5, 90], [5, 8.5, 90], [-5, 12.5, 90], [5, 12.5, 90]], { size: 0.4 }));
  return out.join("");
}

function head() {
  const out = [];
  out.push(`<g data-part="carried" style="display:none">${tile(tilePlan([0, OFF]), UP - TILE_H, PALETTE[0])}</g>`);
  out.push(S(k.cylinder(0, OFF, 4.2, UP, 2.5, P, 28, 0.4), { tone: "hi", lit: true }));
  out.push(S(k.cylinder(0, OFF, 1.8, UP + 2.5, 61 - UP - 2.5, P, 20), { tone: "hi", crease: "none", lit: true, inner: L([40, 50].map((z) => k.sideArc(0, OFF, 1.8, z, P, 12)).join(""), { tone: "faint" }) }));
  out.push(S(k.cylinder(0, OFF, 3, 61, 3, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(0, OFF, 3, 61, 64, 16, P), { tone: "lo" }));
  const block = { x: -7, y: 15.3, w: 14, d: 8, r: 1 };
  out.push(S(slab(block, LIFT_Z[0], LIFT_Z[1] - LIFT_Z[0], 3, 0.5), { tone: "mid", inner: L(k.sideSeam(block, 67, P, 3), { tone: "faint" }) }));
  out.push(D([[-4.6, 19.3, LIFT_Z[1]], [4.6, 19.3, LIFT_Z[1]]], { size: 0.45 }));
  out.push(`<circle data-part="led" class="px-led" cx="${at([4, 23.3, 74])[0].toFixed(1)}" cy="${at([4, 23.3, 74])[1].toFixed(1)}" r="0.9"/>`);
  return out.join("");
}

// ── Magazines ─────────────────────────────────────────────────────────────────
function magazines() {
  const out = [];
  STACK_X.forEach((x, s) => {
    const fence = { x: x - 12, y: STACK_Y - 17, w: 24, d: 3, r: 0.8 };
    out.push(S(slab(fence, 0, 19, 3, 0.4), { tone: "mid" }));
    out.push(D([[x - 6, fence.y + 1.5, 19], [x + 6, fence.y + 1.5, 19]], { size: 0.4 }));
    const ped = { x: x - 13, y: STACK_Y - 13, w: 26, d: 26, r: 2 };
    out.push(S(slab(ped, 0, PED_TOP, 4, 0.5), { tone: "mid", inner: L(k.sideSeam(ped, 2, P, 4), { tone: "faint" }) }));
    out.push(D([[x + 12.4, STACK_Y + 12.4, PED_TOP], [x - 12.4, STACK_Y + 12.4, PED_TOP], [x + 12.4, STACK_Y - 12.4, PED_TOP]], { size: 0.4 }));
    out.push(L(k.planOutline(tilePlan([x, STACK_Y]), PED_TOP, P, 3), { tone: "faint" }));
    for (let j = 0; j < COUNTS[s]; j++) out.push(`<g data-slot="${s}-${j}">${tile(tilePlan([x, STACK_Y]), PED_TOP + j * TILE_H, PALETTE[s])}</g>`);
    // While the nozzle lifts a tile off (or lowers one onto) this stack, the tile is drawn here,
    // behind the nearer stacks, instead of with the head.
    out.push(`<g data-lift="${s}" style="display:none">${tile(tilePlan([x, STACK_Y]), UP - TILE_H, PALETTE[s])}</g>`);
  });
  return out.join("");
}

// ── Tray ───────────────────────────────────────────────────────────────────────
function tray() {
  const out = [];
  out.push(S(slab(TRAY, 0, TRAY_TOP, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(TRAY, 3, P, 4), { tone: "faint" }) }));
  const inner = k.insetPlan(TRAY, 4);
  const grid = [];
  for (const g of [-1, 0, 1]) {
    const gx = g * PITCH, gy = cellAt(1, 0)[1] + PITCH / 2 + g * PITCH;
    grid.push(k.lineOnTop([gx, inner.y], [gx, inner.y + inner.d], TRAY_TOP, P));
    grid.push(k.lineOnTop([inner.x, gy], [inner.x + inner.w, gy], TRAY_TOP, P));
  }
  const far = [
    { x: TRAY.x, y: TRAY.y, w: TRAY.w, d: 4, r: 0.6 },
    { x: TRAY.x, y: inner.y, w: 4, d: inner.d, r: 0.6 },
  ];
  const near = [
    { x: inner.x + inner.w, y: inner.y, w: 4, d: inner.d, r: 0.6 },
    { x: TRAY.x, y: inner.y + inner.d, w: TRAY.w, d: 4, r: 0.6 },
  ];
  out.push(L(grid.join(""), { tone: "faint" }));
  out.push(D(MARK.flatMap((row, r) => row.map((_, c) => [...cellAt(r, c), TRAY_TOP])), { size: 0.35, tone: "lo" }));
  for (const bar of far) out.push(S(slab(bar, TRAY_TOP, RIM_TOP - TRAY_TOP, 2, 0.3), { tone: "mid" }));
  for (const tile0 of ORDER) {
    const index = ORDER.indexOf(tile0);
    out.push(`<g data-pocket="${index}">${tile(tilePlan(tile0.at), TRAY_TOP, tile0.hex)}</g>`);
  }
  for (const bar of near) out.push(S(slab(bar, TRAY_TOP, RIM_TOP - TRAY_TOP, 2, 0.3), { tone: "mid" }));
  out.push(D(k.corners(TRAY, 2).map(([x, y]) => [x, y, RIM_TOP]), { size: 0.45 }));
  return out.join("");
}

// ── Controller box with a speed knob ──────────────────────────────────────────
function controller() {
  const out = [];
  const box = { x: 30, y: 84, w: 42, d: 20, r: 2 };
  out.push(S(slab(box, 0, 10, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(box, 3, P, 4), { tone: "faint" }) }));
  for (let i = 0; i < 5; i++) out.push(L(k.planOutline({ x: box.x + 5 + i * 3.4, y: box.y + 5, w: 1.4, d: 12, r: 0.7 }, 10, P, 3), { tone: "lo" }));
  out.push(D(k.corners(box, 2.4).map(([x, y]) => [x, y, 10]), { size: 0.45 }));
  const knob = [box.x + 32, box.y + 11];
  out.push(S(k.cylinder(knob[0], knob[1], 4.6, 10, 4, P, 28), { tone: "mid" }));
  out.push(L(k.knurl(knob[0], knob[1], 4.6, 10, 14, 30, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([knob[0], knob[1]], [knob[0] + 3.2, knob[1] - 3.2], 14, P), { tone: "hi", free: "end" }));
  return out.join("");
}

// ── Assemble ──────────────────────────────────────────────────────────────────
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A small pick-and-place machine on a base plate. Six magazines hold sixteen tiles sorted by colour, orange through pink plus white. A gantry bridge rolls on two rails and its carriage carries a vacuum nozzle that lifts one tile at a time and sets it into a four by four tray, far corner first, until the tray shows the Pixeldust mark.",
  body: [
    base(),
    rail(-1),
    `<g data-part="bridge">${upright(-1)}</g>`,
    magazines(),
    tray(),
    controller(),
    rail(1),
    `<g data-part="bridge">${beam()}</g>`,
    `<g data-part="carriage">${carriage()}</g>`,
    `<g data-part="head">${head()}</g>`,
    `<g data-part="bridge">${upright(1)}</g>`,
  ],
});

const PAGE_CSS = `
.iso[data-theme="dark"]{--anatomy-page:#0c0e12;--anatomy-paper:#101318;--anatomy-card:#101318;
  --anatomy-face:#1a212b;--anatomy-top:#1f2733;--anatomy-lit-top:#2a3442;--anatomy-lit-shade:#1d2531;
  --anatomy-shade-0:#0d1117;--anatomy-shade-1:#121821;--anatomy-shade-2:#161e29;--anatomy-shade-3:#1b2431;
  --anatomy-hi:#dde5ef;--anatomy-mid:#7a8aa0;--anatomy-lo:#435064;--anatomy-faint:#2a3443;--anatomy-dot:#c9d3e0;--anatomy-halo:#04060a}
.iso-svg .iso-line{stroke-width:.7px}
.iso-svg .iso-edge{stroke-width:1.1px}
.iso-svg .iso-solid[data-lit]>.iso-edge{stroke-width:1.3px}
.px-tile>.iso-fill,.px-tile>.iso-top{fill:var(--c)}
.px-tile>.iso-shade[data-shade="0"]{fill:color-mix(in oklab,var(--c) 64%,#000)}
.px-tile>.iso-shade[data-shade="1"]{fill:color-mix(in oklab,var(--c) 72%,#000)}
.px-tile>.iso-shade[data-shade="2"]{fill:color-mix(in oklab,var(--c) 80%,#000)}
.px-tile>.iso-shade[data-shade="3"]{fill:color-mix(in oklab,var(--c) 88%,#000)}
.px-tile>.iso-edge{stroke:color-mix(in oklab,var(--c) 45%,#000)}
.px-tile>.iso-crease,.px-tile>.iso-bevel{stroke:color-mix(in oklab,var(--c) 55%,#fff)}
.iso[data-theme="light"] .px-c[style*="#FFFFFF"] .iso-edge{stroke:var(--anatomy-mid)}
.px-led{fill:var(--anatomy-lo);transition:fill .2s}
.px-led[data-on]{fill:#ff8a3d}
.iso-stage{outline:none}
.iso-stage:focus-visible{box-shadow:0 0 0 1px var(--anatomy-mid)}
`;

const live = `
const P = ${JSON.stringify(P)};
const ORDER = ${JSON.stringify(ORDER.map(({ r, c, hex, stack, at }) => ({ r, c, hex, stack, at })))};
const COUNTS = ${JSON.stringify(COUNTS)};
const STACK_X = ${JSON.stringify(STACK_X)}, STACK_Y = ${STACK_Y}, PED_TOP = ${PED_TOP}, TILE_H = ${TILE_H};
const OFF = ${OFF}, UP = ${UP}, SEAT = ${TRAY_TOP + TILE_H}, HANDOFF = ${RIM_TOP + 0.5 + TILE_H};
const PARK = ${JSON.stringify(PARK)};
const END = ORDER.length + 1;
const still = matchMedia("(prefers-reduced-motion: reduce)");
function mount(stage, { mode = "tour", readout = null, onPlaced = null } = {}) {
const svg = stage.querySelector("svg");
const bridge = [...svg.querySelectorAll('[data-part="bridge"]')];
const carriage = svg.querySelector('[data-part="carriage"]');
const head = svg.querySelector('[data-part="head"]');
const carried = svg.querySelector('[data-part="carried"]');
const carriedTile = carried.firstElementChild;
const led = svg.querySelector('[data-part="led"]');
const pockets = [...svg.querySelectorAll("[data-pocket]")];
const lifts = [...svg.querySelectorAll("[data-lift]")];
const slots = COUNTS.map((n, s) => Array.from({ length: n }, (_, j) => svg.querySelector('[data-slot="' + s + "-" + j + '"]')));
const ease = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
const mix = (a, b, v) => a + (b - a) * v;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const usedBefore = (i, s) => ORDER.slice(0, i).filter((tile) => tile.stack === s).length;

// One deterministic pose for every progress value t in [0, 17].
function poseAt(t) {
  const pose = { x: PARK[0], y: PARK[1], tip: UP, carry: -1, lift: -1, placed: 16, sink: 0, stacks: COUNTS.map(() => 0), grip: false, word: "" };
  const i = Math.min(Math.floor(t), END - 1), f = t - i;
  for (let s = 0; s < COUNTS.length; s++) pose.stacks[s] = COUNTS[s] - usedBefore(Math.min(i, ORDER.length), s);
  if (i >= ORDER.length) {
    const last = ORDER[ORDER.length - 1].at, v = ease(f);
    pose.x = mix(last[0], PARK[0], v); pose.y = mix(last[1], PARK[1], v); pose.word = f < 1 ? "parking" : "mark complete";
    return pose;
  }
  const tile = ORDER[i], s = tile.stack;
  const from = i === 0 ? PARK : ORDER[i - 1].at;
  const mag = [STACK_X[s], STACK_Y], pocket = tile.at;
  const count = pose.stacks[s], top = PED_TOP + count * TILE_H;
  pose.placed = i;
  const seg = (a, b) => ease((f - a) / (b - a));
  if (f < 0.28) { const v = seg(0, 0.28); pose.x = mix(from[0], mag[0], v); pose.y = mix(from[1], mag[1], v); pose.word = "to magazine"; }
  else if (f < 0.38) { pose.x = mag[0]; pose.y = mag[1]; pose.tip = mix(UP, top, seg(0.28, 0.38)); pose.word = "picking"; }
  else if (f < 0.44) { pose.x = mag[0]; pose.y = mag[1]; pose.tip = top; pose.grip = true; pose.word = "vacuum on"; }
  else {
    pose.grip = true; pose.carry = i; pose.stacks[s] = count - 1;
    if (f < 0.52) { pose.x = mag[0]; pose.y = mag[1]; pose.tip = mix(top, UP, seg(0.44, 0.52)); pose.lift = s; pose.word = "lifting"; }
    else if (f < 0.8) { const v = seg(0.52, 0.8); pose.x = mix(mag[0], pocket[0], v); pose.y = mix(mag[1], pocket[1], v); pose.word = "carrying"; }
    else {
      pose.x = pocket[0]; pose.y = pocket[1];
      if (f < 0.9) { pose.tip = mix(UP, SEAT, seg(0.8, 0.9)); pose.word = "setting"; }
      else if (f < 0.95) { pose.tip = SEAT; pose.grip = false; pose.word = "released"; }
      else { pose.tip = mix(SEAT, UP, seg(0.95, 1)); pose.grip = false; pose.word = "released"; }
      if (pose.tip < HANDOFF || f >= 0.9) { pose.carry = -1; pose.placed = i + 1; pose.sink = pose.tip - SEAT; }
    }
  }
  return pose;
}

let shownCarry = null;
function draw(t) {
  const pose = poseAt(t);
  const yb = pose.y - OFF;
  const bridgeAt = translateAlong(P, [0, yb, 0]);
  for (const el of bridge) el.setAttribute("transform", bridgeAt);
  carriage.setAttribute("transform", translateAlong(P, [pose.x, yb, 0]));
  head.setAttribute("transform", translateAlong(P, [pose.x, yb, pose.tip - UP]));
  const inHead = pose.lift < 0 ? pose.carry : -1;
  if (inHead !== shownCarry) {
    shownCarry = inHead;
    carried.style.display = inHead < 0 ? "none" : "";
    if (inHead >= 0) carriedTile.style.setProperty("--c", ORDER[inHead].hex);
  }
  lifts.forEach((el, s) => {
    const on = s === pose.lift;
    el.style.display = on ? "" : "none";
    if (on) el.setAttribute("transform", translateAlong(P, [0, 0, pose.tip - UP]));
  });
  led.toggleAttribute("data-on", pose.grip);
  pockets.forEach((el, index) => {
    const on = index < pose.placed;
    el.style.display = on ? "" : "none";
    el.setAttribute("transform", on && index === pose.placed - 1 && pose.sink > 0 ? translateAlong(P, [0, 0, pose.sink]) : "");
  });
  slots.forEach((list, s) => list.forEach((el, j) => (el.style.display = j < pose.stacks[s] ? "" : "none")));
  const done = Math.min(pose.placed, 16);
  let text;
  if (t >= END - 1) text = "16 / 16 pixels · " + pose.word;
  else {
    const tile = ORDER[Math.floor(t)];
    text = "pixel " + String(Math.floor(t) + 1).padStart(2, "0") + " / 16 · r" + (tile.r + 1) + " c" + (tile.c + 1) + " " + tile.hex + " · " + pose.word;
  }
  if (readout && readout.textContent !== text) readout.textContent = text;
  if (onPlaced) onPlaced(pose.placed);
  stage.setAttribute("aria-valuenow", String(done));
  stage.setAttribute("aria-valuetext", text);
}

// Idle tour: build at 1.35 s a tile, hold, return the tiles to their magazines, hold.
const BUILD = 1.35, HOLD = 3.6, UNDO = 0.45, REST = 1.4;
const CYCLE = END * BUILD + HOLD + END * UNDO + REST;
const tourAt = (clock) => {
  const c = clock % CYCLE;
  if (c < END * BUILD) return c / BUILD;
  if (c < END * BUILD + HOLD) return END;
  if (c < END * BUILD + HOLD + END * UNDO) return END - (c - END * BUILD - HOLD) / UNDO;
  return 0;
};
const scroll = mode === "scroll";
let t = still.matches ? END : 0, target = t, clock = 0, touring = !scroll && !still.matches;
let frame = 0, last = 0, visible = false, idleTimer = 0;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
  last = now;
  if (touring) { clock += dt; t = tourAt(clock); }
  else if (still.matches) t = target;
  else { const step = (scroll ? 10 : 3.2) * dt; t = Math.abs(target - t) <= step ? target : t + Math.sign(target - t) * step; }
  draw(t);
  frame = visible && (touring || t !== target) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const steer = (next) => {
  touring = false;
  target = clamp(next, 0, END);
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { if (still.matches) return; touring = true; clock = t >= END ? END * BUILD : t * BUILD; run(); }, 3600);
  run();
};
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
const restart = () => {
  clearTimeout(idleTimer);
  if (still.matches) { target = 0; run(); return; }
  touring = true; clock = 0; t = target = 0; draw(t); run();
};
const step = (event) => {
  let to = null;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") to = Math.floor(target) + 1;
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") to = Math.ceil(target) - 1;
  if (event.key === "Home") to = 0;
  if (event.key === "End") to = END;
  if (to === null) return;
  event.preventDefault();
  steer(to);
};
const pose = (value) => { touring = false; clearTimeout(idleTimer); t = target = value; draw(t); };
const scrollTo = (value) => { target = clamp(value, 0, END); if (still.matches) t = target; run(); };
draw(t);
return { restart, step, pose, scrollTo, END };
}
`;

const STANDALONE = `
const machine = mount(document.querySelector(".iso-stage"));
document.querySelector("[data-start]").addEventListener("click", machine.restart);
window.addEventListener("keydown", machine.step);
window.__pose = machine.pose;
`;
const LICENSE = `<!--\nDrawing kit: Anatomy, embedded below.\n${readFileSync(join(HERE, "kit/LICENSE"), "utf8").trim()}\n-->`;
const WORDMARK = readFileSync(join(HERE, "wordmark.svg"), "utf8").replace("<svg ", '<svg class="px-logo" role="img" aria-label="Pixeldust" ');
const body = `${WORDMARK}<div class="iso-stage" role="img" aria-label="Tile setter building the Pixeldust mark">${svg}</div><button class="px-start" type="button" data-start>Go to Start</button>`;
const FULL_CSS = `
*{box-sizing:border-box}
html,body{margin:0;height:100%;overflow:hidden}
body{background:var(--anatomy-paper);color-scheme:${theme}}
.iso-stage{position:fixed;inset:0;display:grid;place-items:center;padding:calc(3vmin + 72px) 3vmin 3vmin}
.px-logo{position:fixed;top:32px;left:50%;transform:translateX(-50%);width:130px;height:auto;z-index:1}
.iso-stage .iso-svg{width:100%;height:100%;max-height:100%}
.px-start{position:fixed;left:24px;bottom:24px;padding:10px 18px;border:0;border-radius:999px;font:500 14px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.02em;color:#fff;background:linear-gradient(135deg,#F47831,#EE3C6D);box-shadow:0 6px 20px -6px #EE3C6D99;cursor:pointer;transition:transform .15s,box-shadow .15s}
.px-start:hover{transform:translateY(-1px);box-shadow:0 10px 24px -6px #EE3C6Daa}
.px-start:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:3px}
`;
const html = `<!doctype html>${LICENSE}<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pixeldust mark</title><style>${k.ISO_CSS}${PAGE_CSS}${FULL_CSS}</style></head><body class="iso" data-theme="${theme}">${body}<script type="module">${(kitScript() + live + STANDALONE).replace(/<\/(script)/gi, "<\\/$1")}</script></body></html>`;
const out = theme === "light" ? "pixeldust-mark-light.html" : "pixeldust-mark.html";
writeFileSync(join(HERE, out), html);
console.log("wrote", out, `(${(html.length / 1024).toFixed(0)} KB)`);
if (theme === "dark") await import("./landing.mjs").then((m) => m.write({ svg, live, css: k.ISO_CSS + PAGE_CSS, kit: kitScript(), wordmark: readFileSync(join(HERE, "wordmark.svg"), "utf8"), license: LICENSE, ORDER, HERE }));
