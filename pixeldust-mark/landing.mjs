// v0 campaign landing page: "AI, built pixel by pixel." Written by build.mjs → index.html
// Copy and proof come from pixeldust.ai. Anything marked data-todo still needs a real value.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const OFFERINGS = [
  { hex: "#F47831", kind: "Solution", name: "Agentic AI Systems", text: "Autonomous agents and copilots embedded into CRM, ERP, HR, support, and operations workflows." },
  { hex: "#F16052", kind: "Solution", name: "AI-Native Core Platforms", text: "Operational systems rebuilt around intelligence, not layered on top of legacy." },
  { hex: "#F04B54", kind: "Solution", name: "Data & Intelligence Infrastructure", text: "Enterprise-grade data pipelines, ML operations, governance frameworks, and decision systems: the foundation that makes AI reliable." },
  { hex: "#F05551", kind: "Solution", name: "Product & Experience Engineering", text: "AI-powered platforms and interfaces designed for adoption, trust, and daily use." },
  { hex: "#EE3C6D", kind: "Product", name: "Pixeldust Nova", text: "Close books in days, not weeks. Automated reconciliation, real-time P&L tracking." },
  { hex: "#FFFFFF", kind: "Product", name: "Pixeldust Orbit", text: "Managed AI agents with business KPIs." },
];

const STEPS = [
  { n: "01", name: "Design", line: "Identify high-impact use cases tied to measurable business value.", pixel: "We sort before we set. Every piece has a place before anything moves." },
  { n: "02", name: "Build", line: "Engineer AI systems, data infrastructure, and integrations.", pixel: "One piece at a time, each fitted to what's already there." },
  { n: "03", name: "Run", line: "Monitor, refine, govern, and optimise continuously.", pixel: "The picture is never “done”. Every week, we sharpen it." },
];

const CASES = [
  { client: "SortMyPrep", sector: "EdTech", big: "6 yrs → 2.5 mo", text: "Six years of backlog. Permanently solved in 2.5 months." },
  { client: "IiAS", sector: "Fintech", big: "~70%", text: "Reduction in voting workflow time." },
  { client: "Arcmaze", sector: "Real Estate", big: "4–6 h → 2 min", text: "Reduction in query time." },
];

const CLIENTS = ["Starbucks", "Johnson & Johnson", "Sony Music", "Paytm", "Gillette", "VitaLink AI"];
const CREDENTIALS = ["ISO 27001 Certified", "Google Cloud Partner", "Snowflake Partner", "Frappe Partner"];
const TALK = "mailto:sales@pixeldust.in?subject=Let%27s%20talk";
const AUDIT = "https://www.pixeldust.ai/";

const CSS = `
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--anatomy-paper);color:#a3a3a3;font:16px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{width:min(1200px,100% - 48px);margin:0 auto}
.grad{background:linear-gradient(135deg,#F47831,#EE3C6D);-webkit-background-clip:text;background-clip:text;color:transparent}
.btn{display:inline-flex;align-items:center;gap:8px;padding:13px 22px;border-radius:999px;font-weight:500;font-size:15px;text-decoration:none;transition:transform .15s,box-shadow .15s,background .15s}
.btn-primary{color:#fff;background:linear-gradient(135deg,#F47831,#EE3C6D);box-shadow:0 8px 24px -8px #EE3C6Daa}
.btn-primary:hover{transform:translateY(-1px);box-shadow:0 12px 28px -8px #EE3C6Dcc}
.btn-ghost{color:#e6e6e6;box-shadow:inset 0 0 0 1px #384354}
.btn-ghost:hover{background:#1a202a}
.btn:focus-visible{outline:2px solid #fff;outline-offset:3px}
.eyebrow{font-family:var(--anatomy-mono);font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#8a8a8a}
h1,h2,h3{color:#f2f2f2;margin:0;letter-spacing:-.02em;font-weight:600}
h1{font-size:clamp(44px,6.4vw,84px);line-height:1}
h2{font-size:clamp(32px,4vw,52px);line-height:1.05}
h3{font-size:20px;line-height:1.25}
section{padding:120px 0}
[data-todo]{color:#F47831;border-bottom:1px dashed #F47831}

.nav{position:sticky;top:0;z-index:10;background:color-mix(in srgb,var(--anatomy-paper) 82%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid #1c232e}
.nav .wrap{display:flex;align-items:center;gap:32px;height:68px}
.nav svg{width:104px;height:auto;display:block}
.nav ul{display:flex;gap:28px;list-style:none;margin:0 auto 0 0;padding:0;font-size:14px}
.nav ul a{text-decoration:none;color:#9a9a9a}.nav ul a:hover{color:#fff}
.nav .btn{padding:9px 16px;font-size:14px}

.hero{padding:56px 0 64px;min-height:calc(100vh - 68px);display:flex;flex-direction:column;justify-content:center}
.hero-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:24px;align-items:center}
.hero h1{margin:20px 0 24px}
.hero p.lede{font-size:19px;max-width:30em;margin:0 0 32px;color:#b5b5b5}
.cta-row{display:flex;flex-wrap:wrap;gap:12px}
.machine{position:relative}
.machine .iso-svg{width:100%;height:auto}
.readout{position:absolute;right:4%;bottom:2%;font-family:var(--anatomy-mono);font-size:12px;color:#7a7a7a;font-variant-numeric:tabular-nums}
.trust{margin-top:56px;display:flex;flex-wrap:wrap;align-items:center;gap:14px 40px;color:#6e6e6e;font-weight:600;font-size:17px;letter-spacing:-.01em}
.trust .eyebrow{font-weight:400;letter-spacing:.16em;margin-right:8px}

.way{padding:0;height:320vh;position:relative}
.way-sticky{position:sticky;top:68px;height:calc(100vh - 68px);display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:40px;align-items:center}
.way-head{margin-bottom:36px}
.way-head h2{margin-top:14px}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.step{padding:20px 22px;border-radius:14px;transition:background .35s,opacity .35s;opacity:.38}
.step[data-on]{opacity:1;background:#171d26;box-shadow:inset 0 0 0 1px #263040}
.step .n{font-family:var(--anatomy-mono);font-size:12px;color:#F47831;letter-spacing:.1em}
.step h3{margin:6px 0 6px}
.step p{margin:0;font-size:15px}
.step p.px{color:#8a8a8a;margin-top:6px;font-style:italic}
.bar{height:3px;border-radius:3px;background:#1f2631;margin-top:24px;overflow:hidden}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#F47831,#EE3C6D)}

.stacks-head{display:flex;justify-content:space-between;align-items:end;gap:32px;margin-bottom:48px}
.stacks-head p{max-width:26em;margin:0}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.card{padding:28px;border-radius:18px;background:#151a22;box-shadow:inset 0 0 0 1px #222a36;transition:transform .2s,box-shadow .2s}
.card:hover{transform:translateY(-3px);box-shadow:inset 0 0 0 1px #323d4d}
.swatch{width:34px;height:34px;border-radius:7px;background:var(--c);box-shadow:inset 0 -4px 0 color-mix(in oklab,var(--c) 70%,#000),0 6px 18px -6px color-mix(in srgb,var(--c) 60%,transparent);margin-bottom:22px}
.card .eyebrow{font-size:11px}
.card h3{margin:6px 0 10px}
.card p{margin:0;font-size:15px}

.proof .cases{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:48px}
.case{padding:32px 28px;border-radius:18px;background:#151a22;box-shadow:inset 0 0 0 1px #222a36}
.case .big{font-size:clamp(30px,3.2vw,42px);font-weight:600;letter-spacing:-.02em;line-height:1.1;margin:18px 0 10px}
.case p{margin:0}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}
.stat{padding:24px 28px;border-radius:18px;box-shadow:inset 0 0 0 1px #222a36}
.stat b{display:block;color:#f2f2f2;font-size:28px;font-weight:600;letter-spacing:-.02em}
.creds{display:flex;flex-wrap:wrap;gap:10px;margin-top:40px}
.creds span{padding:8px 14px;border-radius:999px;box-shadow:inset 0 0 0 1px #28313e;font-size:13px;color:#9a9a9a}

.close{text-align:center}
.mark{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;width:112px;margin:0 auto 40px}
.mark i{aspect-ratio:1;border-radius:3px;background:var(--c);opacity:0;transform:translateY(-18px)}
.mark[data-in] i{animation:drop .5s cubic-bezier(.34,1.56,.64,1) forwards;animation-delay:calc(var(--i) * 70ms)}
@keyframes drop{to{opacity:1;transform:none}}
.close h2{max-width:16em;margin:0 auto 18px}.close h2 .grad{white-space:nowrap}
.close p{font-size:19px;margin:0 0 32px}
.contact{margin-top:28px;font-size:14px;color:#7a7a7a}
.contact a{text-decoration:none;color:#b5b5b5}
footer{border-top:1px solid #1c232e;padding:32px 0;font-size:13px;color:#6e6e6e}
footer .wrap{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}


.cover{padding:28px 0 56px}
.cover-grid{display:grid;gap:0}
.folio{display:flex;justify-content:space-between;font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#7a7a7a;padding-bottom:14px;border-bottom:1px solid #28313e}
.masthead{font-family:"Instrument Serif",ui-serif,Georgia,serif;font-weight:400;font-size:min(10.6vw,146px);line-height:.92;letter-spacing:-.025em;white-space:nowrap;text-align:center;padding:22px 0 18px;border-bottom:3px double #384354}
.masthead em{font-style:italic;padding-right:.06em}
.cover-body{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,6fr) minmax(0,3fr);gap:24px;align-items:center;padding:12px 0}
.lines{display:grid;gap:22px}
.lines-right{text-align:right}
.line{display:grid;gap:4px;padding:16px 0;border-top:1px solid #28313e;text-decoration:none;opacity:0;transform:translateY(8px);transition:opacity .6s,transform .6s cubic-bezier(.2,.7,.2,1)}
.line[data-shown]{opacity:1;transform:none}
.line:hover b{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px}
.line .kicker{font-family:var(--anatomy-mono);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#7a7a7a}
.line b{font-family:"Instrument Serif",ui-serif,Georgia,serif;font-weight:400;font-size:clamp(26px,2.6vw,38px);line-height:1.05;color:#f2f2f2}
.line b.quote{font-style:italic}
.line span:not(.kicker){font-size:14px;color:#9a9a9a;line-height:1.45}
.line i{font-style:normal;font-family:var(--anatomy-mono);font-size:11px;color:#F47831}
.cover-machine .iso-svg{transform:scale(1.12)}
.cover-foot{display:grid;grid-template-columns:minmax(0,5fr) auto minmax(0,3fr);gap:32px;align-items:center;padding-top:20px;border-top:1px solid #28313e}
.cover-foot .lede{margin:0;font-size:18px;color:#b5b5b5;max-width:28em}
.issue{text-align:right;font-family:var(--anatomy-mono);text-transform:uppercase;letter-spacing:.14em;font-size:11px;color:#7a7a7a;display:grid;gap:4px}
.issue b{font-weight:400;color:#e6e6e6;font-size:13px;font-variant-numeric:tabular-nums}
.cover .trust{margin-top:36px}
@media (max-width:900px){
  .masthead{white-space:normal;font-size:clamp(52px,15vw,88px);text-align:left}
  .folio span:nth-child(2){display:none}
  .cover-body{grid-template-columns:1fr;gap:0}
  .cover-machine{order:-1}
  .lines-left,.lines-right{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;text-align:left}
  .line{flex:0 0 78%;scroll-snap-align:start}
  .cover-foot{grid-template-columns:1fr;gap:20px}
  .issue{text-align:left}
}
@media (prefers-reduced-motion:reduce){.line{opacity:1;transform:none;transition:none}}
@media (max-width:900px){
  section{padding:80px 0}
  .nav ul{display:none}.nav .wrap{justify-content:space-between}
  .hero-grid,.way-sticky{grid-template-columns:1fr}
  .hero{min-height:0}
  .way{height:280vh}
  .way-sticky{gap:8px;align-content:start;padding-top:12px}
  .way-head{margin-bottom:12px}.way-head h2{font-size:26px}
  .step{padding:12px 14px}.step p.px{display:none}
  .cards,.proof .cases,.stats{grid-template-columns:1fr}
  .stacks-head{display:block}.stacks-head p{margin-top:16px}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.mark i{opacity:1;transform:none}.mark[data-in] i{animation:none}}
`;

export function write({ svg, live, css, kit, wordmark, license, ORDER, HERE }) {
  const logo = wordmark.replace("<svg ", '<svg role="img" aria-label="Pixeldust" ');
  const stage = (attrs) => `<div class="iso-stage" ${attrs}>${svg}</div>`;
  const mark = ORDER.map((tile, i) => ({ ...tile, i }))
    .sort((a, b) => a.r - b.r || a.c - b.c)
    .map((tile) => `<i style="--c:${tile.hex};--i:${tile.i}"></i>`)
    .join("");

  const body = `
<header class="nav"><div class="wrap">
  <a href="#top" aria-label="Pixeldust home">${logo}</a>
  <ul><li><a href="#way">Approach</a></li><li><a href="#stacks">Solutions</a></li><li><a href="#stacks">Products</a></li><li><a href="#work">Work</a></li></ul>
  <a class="btn btn-primary" href="${TALK}">Talk to Our Team</a>
</div></header>

<main id="top">
<section class="cover" aria-label="Pixeldust: AI, built pixel by pixel">
<div class="wrap cover-grid">
  <div class="folio"><span>Vol. 01</span><span>Intelligence, end to end</span><span>pixeldust.ai</span></div>
  <h1 class="masthead">AI, built <em class="grad">pixel by pixel.</em></h1>
  <div class="cover-body">
    <div class="lines lines-left">
      <a class="line" href="#work" data-at="2"><span class="kicker">SortMyPrep · EdTech</span><b class="grad">6 yrs → 2.5 mo</b><span>How a six-year backlog was cleared for good</span><i>p.04</i></a>
      <a class="line" href="#work" data-at="9"><span class="kicker">Arcmaze · Real Estate</span><b class="grad">4–6 h → 2 min</b><span>Query time, rebuilt around intelligence</span><i>p.04</i></a>
    </div>
    <div class="machine cover-machine">${stage('data-machine="hero" role="img" aria-label="A machine sets sixteen coloured tiles into a tray, one at a time, until they form the Pixeldust mark."')}</div>
    <div class="lines lines-right">
      <a class="line" href="#stacks" data-at="5"><span class="kicker">Inside</span><b>Six stacks, one picture</b><span>4 solutions &amp; 2 products, from agents to Nova</span><i>p.03</i></a>
      <a class="line" href="#close" data-at="13"><span class="kicker">Our promise</span><b class="quote">“No pitch. We listen first.”</b><span>Book a 30-minute call</span><i>p.05</i></a>
    </div>
  </div>
  <div class="cover-foot">
    <p class="lede">We build AI systems that operate inside your business. Then we make them better, every week.</p>
    <div class="cta-row"><a class="btn btn-primary" href="${TALK}">Talk to Our Team</a><a class="btn btn-ghost" href="${AUDIT}">Free AI Audit</a></div>
    <div class="issue"><span>Issue</span><b data-readout="hero" aria-live="off">Pixel 01 / 16</b></div>
  </div>
  <div class="trust"><span class="eyebrow">Trusted by</span>${CLIENTS.map((name) => `<span>${name}</span>`).join("")}</div>
</div></section>

<section class="way" id="way"><div class="wrap way-sticky">
  <div class="machine">${stage('data-machine="way" role="img" aria-label="The same machine, building the mark as you scroll."')}<div class="readout" data-readout="way" aria-hidden="true"></div></div>
  <div>
    <div class="way-head"><div class="eyebrow">The Pixeldust Way</div><h2>Design. Build. Run.<br><span class="grad">One pixel at a time.</span></h2></div>
    <ol class="steps">${STEPS.map((step, i) => `<li class="step" data-step="${i}"${i ? "" : " data-on"}><div class="n">${step.n}</div><h3>${step.name}</h3><p>${step.line}</p><p class="px">${step.pixel}</p></li>`).join("")}</ol>
    <div class="bar" aria-hidden="true"><i data-bar></i></div>
  </div>
</div></section>

<section id="stacks"><div class="wrap">
  <div class="stacks-head">
    <div><div class="eyebrow">Solutions &amp; products</div><h2 style="margin-top:14px">Six stacks.<br><span class="grad">One picture.</span></h2></div>
    <p>Every colour in the machine is something we build. Four ways we engineer intelligence, two products that run it.</p>
  </div>
  <div class="cards">${OFFERINGS.map((item) => `<article class="card"><div class="swatch" style="--c:${item.hex}"></div><div class="eyebrow">${item.kind}</div><h3>${item.name}</h3><p>${item.text}</p></article>`).join("")}</div>
</div></section>

<section class="proof" id="work"><div class="wrap">
  <div class="eyebrow">Work</div><h2 style="margin-top:14px">Pixels we've placed.</h2>
  <div class="cases">${CASES.map((item) => `<article class="case"><div class="eyebrow">${item.client} · ${item.sector}</div><div class="big grad">${item.big}</div><p>${item.text}</p></article>`).join("")}</div>
  <div class="stats">
    <div class="stat"><b><span data-todo>?</span> days</b>Proof of concept</div>
    <div class="stat"><b><span data-todo>?</span> weeks</b>MVP</div>
    <div class="stat"><b><span data-todo>?</span> weeks</b>Production-ready</div>
  </div>
  <div class="creds">${CREDENTIALS.map((name) => `<span>${name}</span>`).join("")}</div>
</div></section>

<section class="close" id="close"><div class="wrap">
  <div class="mark" data-mark aria-hidden="true">${mark}</div>
  <h2>Your picture starts with <span class="grad">one pixel.</span></h2>
  <p>Book a 30-minute call. No pitch. We listen first.</p>
  <a class="btn btn-primary" href="${TALK}">Talk to Our Team</a>
  <div class="contact"><a href="mailto:sales@pixeldust.in">sales@pixeldust.in</a> · <a href="tel:+918879293975">+91 88792 93975</a></div>
</div></section>
</main>

<footer><div class="wrap"><span>© Pixeldust Technologies</span><span>Intelligence. End to end.</span></div></footer>`;

  const page = `
const coverLines = [...document.querySelectorAll(".line[data-at]")];
const reveal = (placed) => coverLines.forEach((el) => { if (placed >= +el.dataset.at) el.setAttribute("data-shown", ""); });
if (matchMedia("(prefers-reduced-motion: reduce)").matches) reveal(99);
const issue = document.querySelector('[data-readout="hero"]');
const hero = mount(document.querySelector('[data-machine="hero"]'), { onPlaced: (placed) => { reveal(placed); const text = "Pixel " + String(Math.min(16, placed)).padStart(2, "0") + " / 16"; if (issue.textContent !== text) issue.textContent = text; } });
const way = mount(document.querySelector('[data-machine="way"]'), { mode: "scroll", readout: document.querySelector('[data-readout="way"]') });
const section = document.querySelector("#way");
const steps = [...document.querySelectorAll("[data-step]")];
const bar = document.querySelector("[data-bar]");
function onScroll() {
  const box = section.getBoundingClientRect();
  const span = box.height - innerHeight;
  const p = Math.min(1, Math.max(0, -box.top / span));
  way.scrollTo(Math.min(1, p / 0.9) * way.END);
  const at = Math.min(steps.length - 1, Math.floor(p * steps.length));
  steps.forEach((el, i) => el.toggleAttribute("data-on", i === at));
  bar.style.width = (p * 100).toFixed(1) + "%";
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();
const markEl = document.querySelector("[data-mark]");
new IntersectionObserver((entries, observer) => { if (entries[0].isIntersecting) { markEl.setAttribute("data-in", ""); observer.disconnect(); } }, { threshold: 0.6 }).observe(markEl);
window.__hero = hero; window.__way = way;
`;

  const html = `<!doctype html>${license}<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pixeldust · AI, built pixel by pixel</title><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap"><meta name="description" content="We build AI systems that operate inside your business, one deliberate piece at a time. Then we make them better, every week."><style>${css}${CSS}</style></head><body class="iso" data-theme="dark">${body}<script type="module">${(kit + live + page).replace(/<\/(script)/gi, "<\\/$1")}</script></body></html>`;
  writeFileSync(join(HERE, "index.html"), html);
  console.log("wrote index.html", `(${(html.length / 1024).toFixed(0)} KB)`);
}
