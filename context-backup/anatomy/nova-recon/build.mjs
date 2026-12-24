import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = join(homedir(), ".claude/skills/anatomy");
const k = await import(join(SKILL, "kit/iso-kit.mjs"));
const { kitScript } = await import(join(SKILL, "scripts/inline-kit.mjs"));

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

// ---- truth: bank lines, their mismatch against the ledger, and the three sweeps ----
const LINES = [
  { name: "Allied Forgings", bank: 115000, ledger: 115000 },
  { name: "Apple Ventures", bank: 48250, ledger: 48249 },
  { name: "AWS India", bank: 18430, ledger: 18430 },
  { name: "TDS short-deducted", bank: 23000, ledger: 23230 },
  { name: "UPI credit, no entry", bank: 12000, ledger: null },
];
const TOL = [0, 5, 500];
const deltaOf = (line) => (line.ledger === null ? line.bank : Math.abs(line.bank - line.ledger));
const sweepOf = (delta) => TOL.findIndex((tol) => delta <= tol);
const diaOf = (delta) => (delta === 0 ? 9 : 10.4 + 1.6 * Math.log10(Math.max(1, delta)));

// ---- world ----
const WIDTH = 600;
const HEIGHT = 380;
const PLATE = { x: -146, y: -48, w: 300, d: 96, r: 8 };
const PLATE_H = 12;
const FOOT_H = 5;
const BED = { x: -122, y: -12, w: 222, d: 24, r: 2 };
const BED_Z = 40;
const BED_TOP = 45;
const WALL_TOP = 46.6;
const COIN_H = 3;
const SLOTS = [-48, 4, 56];
const SLOT_W = TOL.map((tol) => diaOf(tol) + 0.6);
const POSTS = [-112, -22, 30, 82];
const DISH_R = 12;
const DISH_H = 3;
const SEED = [6, 3, 2, 1];
const MAG = [-104, 0];
const MAG_TOP = 76;
const TRAY = { x: 108, y: -16, w: 30, d: 32, r: 3 };
const TRAY_H = 2.4;
const START_X = -88;
const END_X = 104;
const LAND_X = 123;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), ...k.boxCorners(BED, BED_Z, WALL_TOP), [MAG[0], MAG[1], MAG_TOP + 2]],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 40 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const depth = ([x, y]) => k.depthOf([x, y, 0], P);
const byDepth = (items) => [...items].sort((a, b) => depth(a.at) - depth(b.at));

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 20).map((at) => ({ at }))).map((item) => item.at)) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // label plate
  const label = { x: -126, y: 20, w: 40, d: 18, r: 1.4 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.8, P), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([label.x + 5, label.y + 7], 0.8, P, "x"), "NOVA", { size: 4, tone: "mid" }));
  out.push(labelled(
    k.faceTextSvg(k.topMatrix([label.x + 5, label.y + 11.5], 0.8, P, "x"), "BANK \u21c4 LEDGER", { size: 3, tone: "mid" }) +
      k.faceTextSvg(k.topMatrix([label.x + 5, label.y + 15], 0.8, P, "x"), "3-SWEEP RECON", { size: 3, tone: "mid" }),
  ));
  out.push(D([at([label.x + 2.4, label.y + 2.4, 0.8]), at([label.x + label.w - 2.4, label.y + label.d - 2.4, 0.8])], { size: 0.4 }));
  // the bed's shadow on the plate
  out.push(`<path class="iso-halo" d="${k.haloOf(k.insetPlan(BED, 2), 0, 0.1, P)}" style="filter:blur(5px);opacity:.55"/>`);
  return out.join("");
}

// every label is engraved on a real face and lives in one group the L key hides
const labelled = (markup) => `<g data-label>${markup}</g>`;
const onPlate = (x, y, text, style) => k.faceTextSvg(k.topMatrix([x, y], 0, P, "x"), text, { anchor: "middle", ...style });
const BIN_TEXT = [
  ["SWEEP 1", "EXACT", "\u0394 = \u20b90", "MATCHED"],
  ["SWEEP 2", "NEAR", "\u0394 \u2264 \u20b95", "MATCHED"],
  ["SWEEP 3", "FUZZY", "\u0394 \u2264 \u20b9500", "MATCHED"],
  ["REVIEW", "BY A HUMAN", "\u0394 > \u20b9500", "WAITING"],
];
const COUNT_Y = 38.4;
const countText = (index, count) => count + " " + BIN_TEXT[index][3];

function plateLabels() {
  return labelled(
    [...SLOTS, TRAY.x + TRAY.w / 2]
      .map((x, index) => {
        const [head, sub, rule] = BIN_TEXT[index];
        return (
          onPlate(x, 22.5, head, { size: 5, tone: "hi" }) +
          onPlate(x, 28, sub, { size: 4.2, tone: "hi" }) +
          onPlate(x, 33.2, rule, { size: 3.8, tone: "mid" }) +
          `<g data-count="${index}">${onPlate(x, COUNT_Y, countText(index, SEED[index]), { size: 3.8, tone: "mid" })}</g>`
        );
      })
      .join(""),
  );
}

function bedLabels() {
  const face = BED.y + BED.d;
  const side = (x, text, anchor = "middle") => k.faceTextSvg(k.sideMatrix([x, face], BED_Z + 1.2, P, "left"), text, { size: 3.6, tone: "mid", anchor });
  return labelled(
    side(BED.x + 5, "BANK LINES IN \u25b8", "start") +
      SLOTS.map((x, index) => side(x, "SLOT " + (index + 1))).join("") +
      side(BED.x + BED.w - 4, "NO MATCH \u25b8", "end"),
  );
}

function post(x) {
  const out = [];
  out.push(S(k.cylinder(x, 0, 5.5, 0, 2.4, P, 24), { tone: "lo" }));
  out.push(D(k.pointsAt([[x - 4, 0, 2.4], [x + 4, 0, 2.4]], P), { size: 0.4, tone: "lo" }));
  out.push(S(k.cylinder(x, 0, 3, 2.4, BED_Z - 2.4, P, 24), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(x, 0, 3, 14, P, 14), { tone: "faint" }));
  out.push(S(k.cylinder(x, 0, 4.4, BED_Z - 3, 3, P, 24), { tone: "mid" }));
  return out.join("");
}

const coinSvg = (x, y, z, dia, style) => S(k.cylinder(x, y, dia / 2, z, COIN_H, P, 40, 0.3), style);
const BINS = [...SLOTS.map((x, index) => ({ x, z: DISH_H, dia: diaOf([0, 1, 230][index]) })), { x: LAND_X, z: TRAY_H, dia: diaOf(4800) }];
const stackSvg = (index, count) =>
  Array.from({ length: count }, (_, n) => coinSvg(BINS[index].x, 0, BINS[index].z + n * COIN_H, BINS[index].dia, { tone: "mid" })).join("");

function dish(index) {
  const x = SLOTS[index];
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - DISH_R, y: -DISH_R, w: DISH_R * 2, d: DISH_R * 2, r: DISH_R }, 0, 0.1, P)}" style="filter:blur(3px)"/>`];
  out.push(S(k.cylinder(x, 0, DISH_R, 0, DISH_H, P, 56, 0.5), { tone: "lo" }));
  out.push(L(k.ring(x, 0, DISH_R - 2, DISH_H, P, 48), { tone: "faint" }));
  out.push(`<g data-stack="${index}">${stackSvg(index, SEED[index])}</g>`);
  return out.join("");
}

function tray() {
  const out = [];
  out.push(S(k.slabOf(TRAY, 0, TRAY_H, P, 4, 0.6), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(TRAY, 3), TRAY_H, P), { tone: "faint" }));
  out.push(D(k.corners(TRAY, 1.6).map(([x, y]) => at([x, y, TRAY_H])), { size: 0.4 }));
  out.push(`<g data-stack="3">${stackSvg(3, SEED[3])}</g>`);
  return out.join("");
}

function bed() {
  const out = [];
  out.push(S(k.slabOf(BED, BED_Z, BED_TOP - BED_Z, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.sideSeam(BED, BED_Z + 2.5, P, 3), { tone: "faint" }));
  SLOTS.forEach((x, index) => {
    const slot = { x: x - SLOT_W[index] / 2, y: -9, w: SLOT_W[index], d: 18, r: 1.2 };
    const ring = k.roundedPlan(slot, 4);
    out.push(`<path class="iso-halo" d="${k.onTop(ring, BED_TOP, P, true)}"/>`);
    out.push(L(k.planOutline(slot, BED_TOP, P, 4), { tone: "lo" }));
  });
  const stop = { x: BED.x, y: -10, w: 4, d: 20, r: 1 };
  out.push(S(k.slabOf(stop, BED_TOP, 6, P, 3, 0.4), { tone: "mid" }));
  return out.join("");
}

const wall = (y) => {
  const plan = { x: BED.x + 4, y, w: BED.w - 4, d: 2, r: 0.6 };
  const screws = [-80, -22, 30, 82].map((x) => at([x, y + 1, WALL_TOP]));
  return S(k.slabOf(plan, BED_TOP, WALL_TOP - BED_TOP, P, 2, 0.3), { tone: "mid" }) + D(screws, { size: 0.35, tone: "lo" });
};

function magazine(side) {
  const rods = [[-7, -7], [7, -7], [-7, 7], [7, 7]].map(([dx, dy]) => ({ at: [MAG[0] + dx, MAG[1] + dy] }));
  const mid = depth(MAG);
  const pick = byDepth(rods).filter((rod) => (side === "back" ? depth(rod.at) < mid : depth(rod.at) >= mid));
  const out = pick.map(({ at: [x, y] }) => S(k.cylinder(x, y, 1.1, BED_TOP, MAG_TOP - BED_TOP, P, 12), { tone: "mid", crease: "none" }));
  if (side === "back") {
    for (let n = 0; n < 6; n++) out.push(coinSvg(MAG[0], MAG[1], BED_TOP + n * COIN_H, 12, { tone: "mid" }));
  } else {
    const cap = { x: MAG[0] - 9.5, y: MAG[1] - 9.5, w: 19, d: 19, r: 3 };
    out.push(S(k.slabOf(cap, MAG_TOP, 2, P, 4, 0.5), { tone: "mid" }));
    out.push(L(k.ring(MAG[0], MAG[1], 6.6, MAG_TOP + 2, P, 32), { tone: "lo" }));
    out.push(D(k.corners(cap, 2.4).map(([x, y]) => at([x, y, MAG_TOP + 2])), { size: 0.4 }));
  }
  return out.join("");
}

const floor = byDepth([
  ...POSTS.map((x) => ({ at: [x, 0], svg: post(x) })),
  ...SLOTS.map((x, index) => ({ at: [x, 0], svg: dish(index) })),
  { at: [TRAY.x + TRAY.w / 2, 0], svg: tray() },
]);

const first = LINES[0];
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A token sorter on a base plate. A magazine on the left holds bank-statement lines as tokens, each as wide as its mismatch against the ledger. A token slides along a raised rail over three slots of increasing width and drops through the first slot wider than itself into a dish below: exact match, near match, fuzzy match. Tokens too wide for every slot roll off the end into a review tray.",
  body: [
    plate(),
    plateLabels(),
    ...floor.map((item) => item.svg),
    `<g data-layer="under"></g>`,
    bed(),
    bedLabels(),
    wall(-12),
    magazine("back"),
    magazine("front"),
    `<g data-layer="on"><g data-part="coin" style="opacity:0"></g></g>`,
    wall(10),
    `<g data-layer="front"></g>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)};
const LINES = ${JSON.stringify(LINES)};
const TOL = ${JSON.stringify(TOL)}, SLOTS = ${JSON.stringify(SLOTS)}, SEED = ${JSON.stringify(SEED)}, BINS = ${JSON.stringify(BINS)};
const BED_TOP = ${BED_TOP}, DISH_H = ${DISH_H}, COIN_H = ${COIN_H}, TRAY_H = ${TRAY_H};
const START_X = ${START_X}, END_X = ${END_X}, LAND_X = ${LAND_X}, MAX = 10;
const deltaOf = ${deltaOf.toString()};
const sweepOf = ${sweepOf.toString()};
const diaOf = ${diaOf.toString()};
const coinSvg = (x, y, z, dia, style) => solidSvg(cylinder(x, y, dia / 2, z, COIN_H, P, 40, 0.3), style);
const COUNT_Y = ${COUNT_Y}, BIN_TEXT = ${JSON.stringify(BIN_TEXT)};
const countText = ${countText.toString()};
const onPlate = (x, y, text, style) => faceTextSvg(topMatrix([x, y], 0, P, "x"), text, { anchor: "middle", ...style });
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const coin = svg.querySelector('[data-part="coin"]');
const layers = { under: svg.querySelector('[data-layer="under"]'), on: svg.querySelector('[data-layer="on"]'), front: svg.querySelector('[data-layer="front"]') };
const stacks = [...svg.querySelectorAll("[data-stack]")];
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const counts = [...SEED];
const rupees = (n) => "\\u20b9" + n.toLocaleString("en-IN");
const smooth = (t) => t * t * (3 - 2 * t);

// one token's trip: fade in, slide, fall, rest, fade out
let token = null, next = 0, frame = 0, last = 0, visible = false, touring = !still.matches, idleTimer = 0, waitLeft = 0.6;
function launch(index) {
  const line = LINES[index], delta = deltaOf(line), sweep = sweepOf(delta);
  const stopX = sweep < 0 ? END_X : SLOTS[sweep];
  token = { index, line, delta, sweep, bin: sweep < 0 ? 3 : sweep, dia: diaOf(delta), stopX, t: 0, slide: Math.max(0.6, (stopX - START_X) / 95), fall: 0.5, rest: 0.9, fade: 0.45, filed: false };
  // the token carries its own mismatch, engraved on its top
  const tag = faceTextSvg(topMatrix([0, 1.1], COIN_H, P, "x"), rupees(delta), { size: delta >= 1000 ? 2.8 : 3.4, tone: "mid", anchor: "middle" });
  coin.innerHTML = coinSvg(0, 0, 0, token.dia, { tone: "hi", lit: true }) + '<g data-label>' + tag + '</g>';
  next = (index + 1) % LINES.length;
}
function place(layer) { if (coin.parentNode !== layers[layer]) layers[layer].appendChild(coin); }
function file() {
  if (token.filed) return;
  token.filed = true;
  const b = token.bin;
  if (counts[b] >= MAX) return;
  counts[b] += 1;
  stacks[b].innerHTML = Array.from({ length: counts[b] }, (_, n) => coinSvg(BINS[b].x, 0, BINS[b].z + n * COIN_H, BINS[b].dia, { tone: "mid" })).join("");
  const label = svg.querySelector('[data-count="' + b + '"]');
  if (label) label.innerHTML = onPlate(BINS[b].x, COUNT_Y, countText(b, counts[b]), { size: 4.2, tone: "mid" });
}
const topOf = (b, n) => BINS[b].z + n * COIN_H;
function landZ() { return topOf(token.bin, Math.min(counts[token.bin], MAX)); }
function pose() {
  const { t, slide, fall, rest, fade } = token;
  let x = START_X, z = BED_TOP, alpha = 1, layer = "on", phase = "sorting";
  if (t < slide) {
    const s = smooth(t / slide);
    x = START_X + (token.stopX - START_X) * s;
    alpha = Math.min(1, t / 0.3);
  } else if (t < slide + fall) {
    const s = (t - slide) / fall;
    if (token.sweep < 0) { x = END_X + (LAND_X - END_X) * s; z = BED_TOP - (BED_TOP - landZ()) * s * s; layer = "front"; }
    else { x = token.stopX; z = BED_TOP - (BED_TOP - landZ()) * s * s; layer = "under"; }
  } else {
    x = token.sweep < 0 ? LAND_X : token.stopX;
    z = landZ();
    layer = token.sweep < 0 ? "front" : "under";
    phase = "done";
    const u = t - slide - fall - rest;
    alpha = u > 0 ? Math.max(0, 1 - u / fade) : 1;
  }
  return { x, z, alpha, layer, phase };
}
function say(phase) {
  if (!token) return;
  const { index, delta, sweep } = token;
  const where = phase !== "done" ? "sorting" : sweep < 0 ? "to review" : "sweep " + (sweep + 1);
  const text = "line " + (index + 1) + " \\u00b7 \\u0394 " + rupees(delta) + " \\u00b7 " + where;
  if (readout.textContent !== text) readout.textContent = text;
}
function draw() {
  if (!token) return;
  const p = pose();
  // the stack grows under the token as it lands, so hold the token on the old top
  if (p.phase === "done" && !token.filed) { token.landed = p.z; file(); }
  const z = token.filed ? token.landed ?? landZ() : p.z;
  place(p.layer);
  coin.setAttribute("transform", translateAlong(P, [p.x, 0, z]));
  coin.style.opacity = p.alpha.toFixed(3);
  say(p.phase);
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (token) {
    token.t += dt;
    const total = token.slide + token.fall + token.rest + token.fade;
    if (token.t >= total) { token = touring ? null : token; waitLeft = 0.5; if (token) token.t = total; }
  }
  if (!token && touring) { waitLeft -= dt; if (waitLeft <= 0) launch(next); }
  draw();
  const settled = !touring && (!token || token.t >= token.slide + token.fall + token.rest + token.fade);
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
function feed(index) {
  touring = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { touring = !still.matches; run(); }, 3600 + 3000);
  launch(index);
  if (still.matches) token.t = token.slide + token.fall + token.rest;
  stage.setAttribute("aria-valuetext", "Line " + (index + 1) + ", " + LINES[index].name + ": mismatch " + rupees(token.delta) + ", " + (token.sweep < 0 ? "sent to review" : "matched in sweep " + (token.sweep + 1)));
  draw();
  run();
}
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("click", () => feed(next));
stage.addEventListener("keydown", (event) => {
  const n = Number(event.key);
  if (n >= 1 && n <= LINES.length) { event.preventDefault(); feed(n - 1); }
  else if (event.key === "l" || event.key === "L") { event.preventDefault(); stage.classList.toggle("labels-off"); }
  else if (event.key === " " || event.key === "Enter") { event.preventDefault(); feed(next); }
});
if (still.matches) feed(0);
`;

const body = k.plateHtml({
  fig: "Fig 1",
  title: "Nova · three-sweep reconciliation",
  hint: "Click or press 1–5 to feed a line · L toggles labels",
  readout: `line 1 · Δ ₹0 · sweep 1`,
  keys: [
    { mark: "lit", label: "One bank-statement line; its width is its mismatch against the ledger" },
    { mark: "raised", label: "Three slots: exact, ±₹5, ±₹500. Too wide for all three means a human reviews it" },
  ],
  caption:
    "Nova reconciles a bank statement against the ERPNext ledger in three sweeps, strictest first. Each line drops through the first slot it fits, so exact matches clear at once and only the leftovers reach the review tray. The five lines and the ₹5 and ₹500 tolerances are illustrative.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Reconciliation sorter: press 1 to 5 to feed a bank line, click for the next one, L to show or hide labels" aria-valuemin="1" aria-valuemax="5" aria-valuenow="1"><style>.labels-off [data-label]{display:none}</style>${svg}</div>`,
});

const name = theme === "light" ? "nova-recon-light.html" : "nova-recon.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "Nova · three-sweep reconciliation", theme, body, script: kitScript() + live }));
console.log("wrote", name);
