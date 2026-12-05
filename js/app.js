{
const D = window.RSP;
const app = document.getElementById("app");
const pop = document.getElementById("pop");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const by = (arr) => Object.fromEntries(arr.map(x => [x.id, x]));
const labById = by(D.labs), dimById = by(D.dimensions), compById = by(D.components), scById = by(D.scenarios), jById = by(D.journeys);
let glossTarget = null, cleanup = null;

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Authored content only: turns {{key|words}} into glossary buttons.
const fmt = s => String(s).replace(/\{\{([a-z-]+)(?:\|([^}]+))?\}\}/g, (m, k, w) => {
  const g = D.glossary[k];
  if (!g) return w || k;
  const t = w || (/^.[A-Z]/.test(g[0]) ? g[0] : g[0][0].toLowerCase() + g[0].slice(1));
  return `<button type="button" class="g" data-g="${k}">${t}</button>`;
});
const strip = s => String(s).replace(/\{\{([a-z-]+)(?:\|([^}]+))?\}\}/g, (m, k, w) => w || (D.glossary[k] ? D.glossary[k][0] : k));
const sym = n => `<svg class="sym" viewBox="0 0 16 16" aria-hidden="true">${n === 3 ? '<circle cx="8" cy="8" r="6" fill="currentColor"/>' : n === 2 ? '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/>' : n === 1 ? '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/>' : '<path d="M3 8h10" stroke="currentColor" stroke-width="2"/>'}</svg>`;
const chip = n => `<span class="chip s${n}">${sym(n)} ${D.scores[n].label}</span>`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("tripwire:" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("tripwire:" + k, JSON.stringify(v)); } catch (e) {} }
};
const done = () => store.get("done", []);
const jstate = id => store.get("j:" + id, { reflect: {}, actions: [] });
const jsave = (id, st) => store.set("j:" + id, st);
const fmtDate = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); };
const cell = (lab, dim) => lab.cells[dim] || [0, "Not yet scored for this dimension.", null];
const leaders = dim => { const top = Math.max(...D.labs.map(l => cell(l, dim)[0])); return D.labs.filter(l => cell(l, dim)[0] === top && top > 0); };
const allChanges = () => D.labs.flatMap(l => (l.versions || []).flatMap(v => v.changes.map(c => ({ lab: l, v, dir: c[0], dim: c[1], text: c[2] })))).sort((a, b) => b.v.date.localeCompare(a.v.date));
const names = () => D.labs.map(l => l.name).join(", ").replace(/, ([^,]+)$/, " and $1");
const ver = v => /^\d/.test(v) ? "v" + v : v;
const DIR = { stronger: "Stronger", weaker: "Weaker", new: "New", mixed: "Changed" };
const tag = d => `<span class="tag t-${d}">${DIR[d]}</span>`;
const changeRow = c => `<li class="chg"><div class="chg-m">${tag(c.dir)}<span class="small muted">${fmtDate(c.v.date)}</span></div><div><b>${c.lab.name} ${esc(c.v.v)}</b>${c.dim && dimById[c.dim] ? ` · <a href="#dim-${c.dim}">${dimById[c.dim].short}</a>` : ""}<br>${esc(c.text)}</div></li>`;
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; }
  catch (e) { btn.textContent = "Select and copy the text above"; }
  setTimeout(() => btn.textContent = btn.dataset.label, 2500);
}

/* ---------- artwork ---------- */
const ART = {
  gauge: `<svg viewBox="0 0 120 80"><path d="M14 66a46 46 0 0 1 92 0" fill="none" stroke="currentColor" stroke-width="8"/><path d="M84 30a46 46 0 0 1 22 36" fill="none" stroke="#d4211a" stroke-width="8"/><path d="M60 66L86 34" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="66" r="7" fill="currentColor"/></svg>`,
  chat: `<svg viewBox="0 0 120 80"><rect x="8" y="8" width="70" height="30" rx="10" fill="currentColor"/><rect x="42" y="44" width="70" height="28" rx="10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M56 58h42" stroke="#d4211a" stroke-width="8"/></svg>`,
  lock: `<svg viewBox="0 0 120 80"><rect x="34" y="34" width="52" height="40" rx="6" fill="currentColor"/><path d="M46 34V24a14 14 0 0 1 28 0" fill="none" stroke="currentColor" stroke-width="7"/><path d="M74 24l14-14" stroke="#d4211a" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="52" r="5" fill="#ffd200"/></svg>`,
  loop: `<svg viewBox="0 0 120 80"><path d="M30 40a20 20 0 1 1 30 17" fill="none" stroke="currentColor" stroke-width="7"/><path d="M90 40a20 20 0 1 1-30-17" fill="none" stroke="#d4211a" stroke-width="7"/><path d="M52 52l8 6-10 4z" fill="currentColor"/></svg>`,
  race: `<svg viewBox="0 0 120 80"><path d="M8 66h104" stroke="currentColor" stroke-width="4"/><rect x="62" y="30" width="38" height="20" rx="6" fill="#d4211a"/><rect x="16" y="42" width="38" height="20" rx="6" fill="currentColor"/><path d="M100 18v48" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/></svg>`,
  shield: `<svg viewBox="0 0 120 80"><path d="M60 6l34 12v22c0 18-14 30-34 36C40 70 26 58 26 40V18z" fill="currentColor"/><path d="M60 20v40M42 40h36" stroke="#ffd200" stroke-width="8"/></svg>`,
  scales: `<svg viewBox="0 0 120 80"><path d="M60 10v60M30 70h60M24 22h72" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M24 22l-14 26h28zM96 22l-14 18h28z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 48a14 7 0 0 0 28 0z" fill="currentColor"/><path d="M82 40a14 7 0 0 0 28 0z" fill="#d4211a"/></svg>`
};

/* ---------- journey pieces ---------- */
const STEPS = ["Choose a worry", "Learn the ideas", "Compare the labs", "Reflect and act", "Go again"];
const stepper = (i, j) => `<ol class="stepper" aria-label="Journey progress">${STEPS.map((s, k) => {
  const href = k === 0 ? "#home" : k === 4 ? `#j-${j.id}-done` : `#j-${j.id}-${["", "learn", "compare", "reflect"][k]}`;
  return `<li class="${k < i ? "past" : k === i ? "now" : ""}"><a href="${href}" ${k === i ? 'aria-current="step"' : ""}><span class="n">${k + 1}</span><span class="l">${s}</span></a></li>`; }).join("")}</ol>`;
const personaCards = () => { const d = D.journeys.filter(j => jstate(j.id).done).map(j => j.id); return `<div class="personas">${D.journeys.map(j => `<a class="persona" href="#j-${j.id}-learn">
  <span class="art" aria-hidden="true">${ART[j.art]}</span>
  <span class="pt">${j.title}</span><span class="ph">${j.hook}</span><span class="pw small">${j.who}</span>
  ${d.includes(j.id) ? '<span class="done small">✓ Journey completed</span>' : ""}</a>`).join("")}</div>`; };

function journey(id, phase) {
  const j = jById[id]; if (!j) return home();
  const st = jstate(id);
  const head = (i, title, sub) => `<section class="band jhead"><div class="wrap">${stepper(i, j)}<p class="small muted" style="margin:18px 0 4px">Your worry: <b>${j.title}</b></p><h1>${title}</h1>${sub ? `<p class="lede">${sub}</p>` : ""}</div></section>`;

  if (phase === "learn") {
    app.innerHTML = head(1, "First, the ideas you need", fmt(j.hook + " Here are three ideas that make the policies make sense. Each ends with a question for you. There are no wrong answers.")) +
      `<section class="band" style="padding-top:0"><div class="wrap learn">${j.concepts.map((c, k) => `<article class="concept" id="c${k}">
        <div class="cn">${k + 1}</div><div><h2>${c.title}</h2><p>${fmt(c.text)}</p><p class="ex"><b>In everyday terms:</b> ${fmt(c.example)}</p>
        <div class="box"><h3>${fmt(c.reflect.q)}</h3><div class="opts">${c.reflect.options.map((o, n) => `<button type="button" class="opt ${st.reflect[k] === n ? "picked" : ""}" data-k="${k}" data-n="${n}">${esc(o[0])}</button>`).join("")}</div>
        <div class="out" aria-live="polite">${st.reflect[k] != null ? `<div class="fb mixed"><b>What the policies say</b>${fmt(c.reflect.options[st.reflect[k]][1])}</div>` : ""}</div></div></div></article>`).join("")}
      <div class="next"><span class="small muted">Prefer to learn by doing? <a href="#s-${j.scenario}">Try the "${scById[j.scenario].title}" scenario</a> (3–4 min).</span><a class="btn" href="#j-${id}-compare">Compare the labs</a></div></div></section>`;
    app.querySelector(".learn").addEventListener("click", e => {
      const b = e.target.closest(".opt"); if (!b) return;
      const k = +b.dataset.k, n = +b.dataset.n, c = j.concepts[k];
      st.reflect[k] = n; jsave(id, st);
      b.parentElement.querySelectorAll(".opt").forEach(o => o.classList.toggle("picked", o === b));
      b.closest(".box").querySelector(".out").innerHTML = `<div class="fb mixed"><b>What the policies say</b>${fmt(c.reflect.options[n][1])}</div>`;
    });
    return;
  }

  if (phase === "compare") {
    const g = dimById[j.guess], lead = leaders(j.guess);
    const gaps = D.labs.map(l => ({ l, weak: j.dims.filter(d => cell(l, d)[0] <= 1) })).filter(x => x.weak.length);
    const changes = allChanges().filter(c => j.dims.includes(c.dim)).slice(0, 8);
    app.innerHTML = head(2, `How the ${D.labs.length} labs compare on your worry`, `Each question is measured against <b>the bar</b>: the best practice found in any of the ${D.labs.length} policies. So you see the gaps, not just the differences.`) +
      `<section class="band" style="padding-top:0"><div class="wrap">
      <div class="guess box" id="guess"><h3>Quick guess: which lab's policy sets the bar on "${g.short.toLowerCase()}"?</h3><p class="small muted">${g.q}</p>
        <div class="opts row">${D.labs.map(l => `<button type="button" class="opt" data-lab="${l.id}">${l.name}</button>`).join("")}</div><div class="out" aria-live="polite"></div></div>
      <div class="scroll"><table class="cmpj"><thead><tr><th scope="col">Question</th>${D.labs.map(l => `<th scope="col"><a href="#lab-${l.id}">${l.name}</a><span class="small muted">${esc(ver(l.version))}</span></th>`).join("")}</tr></thead>
      <tbody>${j.dims.map(d => `<tr><th scope="row"><a href="#dim-${d}">${dimById[d].short}</a><span class="small muted">${dimById[d].q}</span></th>${D.labs.map(l => `<td><button type="button" class="cellj s${cell(l, d)[0]}" data-lab="${l.id}" data-dim="${d}" aria-expanded="false">${sym(cell(l, d)[0])}<span>${D.scores[cell(l, d)[0]].label}</span></button></td>`).join("")}</tr>
        <tr class="drow" hidden><td colspan="${D.labs.length + 1}"></td></tr>`).join("")}</tbody></table></div>
      <p class="small muted">Select any square for the details and the policy's own words.</p>
      <div class="two">
        <section><h2>Biggest gaps for your worry</h2>${gaps.length ? `<ul class="gaps">${gaps.map(x => `<li><b>${x.l.name}</b>: ${x.weak.map(d => `<a href="#dim-${d}">${dimById[d].short.toLowerCase()}</a> (${D.scores[cell(x.l, d)[0]].label.toLowerCase()})`).join(", ")}</li>`).join("")}</ul>` : "<p>No lab scores weak or missing on these questions.</p>"}</section>
        <section><h2>What changed recently in these areas</h2><ul class="chgs">${changes.map(changeRow).join("")}</ul><p class="small"><a href="#changes">Every change, every lab</a></p></section>
      </div>
      <div class="next"><a href="#j-${id}-learn">Back to the ideas</a><a class="btn" href="#j-${id}-reflect">Reflect and act</a></div></div></section>`;
    const out = app.querySelector("#guess .out");
    const reveal = pick => {
      const right = lead.some(l => l.id === pick);
      app.querySelectorAll("#guess .opt").forEach(o => { o.disabled = true; o.classList.toggle("picked", o.dataset.lab === pick); o.classList.toggle("right", lead.some(l => l.id === o.dataset.lab)); });
      out.innerHTML = `<div class="fb ${right ? "good" : "mixed"}"><b>${right ? "You got it." : "Not quite."} ${lead.map(l => l.name).join(" and ")} ${lead.length > 1 ? "set" : "sets"} the bar.</b>The bar: ${esc(g.bar)}</div>`;
    };
    if (st.guess) reveal(st.guess);
    app.querySelector("#guess .opts").addEventListener("click", e => { const b = e.target.closest(".opt"); if (!b || b.disabled) return; st.guess = b.dataset.lab; jsave(id, st); reveal(st.guess); });
    app.querySelector("table.cmpj").addEventListener("click", e => {
      const b = e.target.closest(".cellj"); if (!b) return;
      const row = b.closest("tr").nextElementSibling, open = b.getAttribute("aria-expanded") === "true";
      b.closest("tr").querySelectorAll(".cellj").forEach(x => x.setAttribute("aria-expanded", "false"));
      if (open) { row.hidden = true; return; }
      b.setAttribute("aria-expanded", "true");
      row.hidden = false; row.firstElementChild.innerHTML = detail(labById[b.dataset.lab], b.dataset.dim);
    });
    return;
  }

  if (phase === "reflect") {
    const gapDim = st.gap || j.dims.find(d => D.labs.some(l => cell(l, d)[0] <= 1)) || j.dims[0];
    const actions = [...j.actions, ...D.generalActions];
    app.innerHTML = head(3, "What do you make of it?", "Write a few words for yourself, then pick at least one thing you can do today. Everything stays in this browser; nothing is sent anywhere.") +
      `<section class="band" style="padding-top:0"><div class="wrap reflect">
      <label class="field" for="r1"><b>What surprised you most?</b><textarea id="r1" rows="3" placeholder="For example: I didn't expect policies to get weaker in newer versions.">${esc(st.surprised || "")}</textarea></label>
      <label class="field" for="r2"><b>Which gap matters most to you?</b>
        <select id="r2">${j.dims.map(d => `<option value="${d}" ${d === gapDim ? "selected" : ""}>${dimById[d].short}: ${dimById[d].q}</option>`).join("")}</select></label>
      <label class="field" for="r3"><b>Why does it matter to you?</b><textarea id="r3" rows="3" placeholder="In your own words.">${esc(st.why || "")}</textarea></label>
      <h2 style="margin-top:24px">Take one action today</h2>
      <ul class="acts">${actions.map((a, k) => `<li><label><input type="checkbox" data-a="${k}" ${st.actions.includes(k) ? "checked" : ""}><span><b>${esc(a[0])}</b><br><span class="small muted">${esc(a[1])}</span></span></label></li>`).join("")}</ul>
      <div class="box"><h3>A message you can send</h3><p class="small muted">To an AI company's feedback page or your elected representative. Edit it freely.</p>
        <textarea id="msg" rows="7" aria-label="Message draft"></textarea>
        <div class="row" style="margin-top:10px"><button type="button" class="btn ghost" id="cpmsg" data-label="Copy message">Copy message</button><button type="button" class="btn ghost" id="cplink" data-label="Copy link to this journey">Copy link to this journey</button></div></div>
      <div class="next"><a href="#j-${id}-compare">Back to the comparison</a><a class="btn" href="#j-${id}-done" id="finish">Finish this journey</a></div></div></section>`;
    const r1 = app.querySelector("#r1"), r2 = app.querySelector("#r2"), r3 = app.querySelector("#r3"), msg = app.querySelector("#msg");
    const draft = () => {
      const d = dimById[r2.value], weakest = D.labs.reduce((a, l) => cell(l, d.id)[0] < cell(a, d.id)[0] ? l : a, D.labs[0]);
      return `Hello,\n\nI've been comparing the published safety policies of ${names()}. On "${d.q}", ${weakest.name}'s current policy (${ver(weakest.version)}) looks weakest: ${strip(cell(weakest, d.id)[1])}\n\nThe strongest policies already do this: ${d.bar}\n\n${r3.value.trim() ? r3.value.trim() + "\n\n" : ""}I'd like to see every frontier AI company meet that bar, and to have it checked independently.\n\nThank you.`;
    };
    const save = () => { st.surprised = r1.value; st.gap = r2.value; st.why = r3.value; jsave(id, st); };
    msg.value = st.msg || draft();
    let edited = !!st.msg;
    msg.addEventListener("input", () => { edited = true; st.msg = msg.value; jsave(id, st); });
    [r1, r3].forEach(x => x.addEventListener("input", () => { save(); if (!edited) msg.value = draft(); }));
    r2.addEventListener("change", () => { save(); if (!edited) msg.value = draft(); });
    app.querySelector(".acts").addEventListener("change", e => { const k = +e.target.dataset.a; st.actions = e.target.checked ? [...new Set([...st.actions, k])] : st.actions.filter(x => x !== k); jsave(id, st); });
    app.querySelector("#cpmsg").addEventListener("click", e => copy(msg.value, e.currentTarget));
    app.querySelector("#cplink").addEventListener("click", e => copy(location.href.split("#")[0] + `#j-${id}-learn`, e.currentTarget));
    app.querySelector("#finish").addEventListener("click", () => { save(); st.done = true; jsave(id, st); });
    return;
  }

  /* done */
  st.done = true; jsave(id, st);
  const actions = [...j.actions, ...D.generalActions];
  const summary = `My reflection on AI safety promises: ${j.title}\n\n${st.surprised ? "What surprised me: " + st.surprised + "\n" : ""}${st.gap ? "The gap that matters most to me: " + dimById[st.gap].short + (st.why ? " (" + st.why + ")" : "") + "\n" : ""}${st.actions.length ? "What I'll do today:\n" + st.actions.map(k => "- " + actions[k][0]).join("\n") : ""}`;
  app.innerHTML = head(4, "Journey complete", "Thanks for spending the time. Here's what you took away.") +
    `<section class="band" style="padding-top:0"><div class="wrap">
    <div class="take"><h2>Your reflection</h2>
      <p><b>Worry:</b> ${j.title}</p>
      ${st.surprised ? `<p><b>What surprised you:</b> ${esc(st.surprised)}</p>` : ""}
      ${st.gap ? `<p><b>The gap that matters most to you:</b> ${dimById[st.gap].short}${st.why ? `. ${esc(st.why)}` : ""}</p>` : ""}
      ${st.actions.length ? `<p><b>You'll do today:</b></p><ul>${st.actions.map(k => `<li>${esc(actions[k][0])}</li>`).join("")}</ul>` : `<p>You didn't pick an action yet. <a href="#j-${id}-reflect">Choose one</a>; it only takes a minute.</p>`}
      <button type="button" class="btn" id="cpsum" data-label="Copy my reflection" style="border-color:var(--sign-ink);background:var(--sign-ink);color:var(--sign)">Copy my reflection</button></div>
    <h2 style="margin-top:40px">Explore another worry</h2><p class="muted">Each journey looks at different parts of the same ${D.labs.length} policies.</p>
    ${personaCards()}
    <p class="small" style="margin-top:20px">Was this journey useful? <a href="#feedback?type=feedback&page=j-${id}-done">Tell us what to improve</a>.</p>
    <p class="small">Or go deeper: <a href="#framework">the full comparison</a> · <a href="#changes">what changed in each policy</a> · <a href="#scenarios">all scenarios</a></p></div></section>`;
  app.querySelector("#cpsum").addEventListener("click", e => copy(summary, e.currentTarget));
}

/* ---------- comparison detail ---------- */
function detail(l, dimId) {
  const d = dimById[dimId], [n, t, q] = cell(l, dimId), lead = leaders(dimId);
  const ch = allChanges().filter(c => c.lab.id === l.id && c.dim === dimId);
  return `<div class="det"><h3>${l.name}: ${d.short}</h3>${chip(n)}<p>${fmt(t)}</p>
    ${q ? `<blockquote>“${esc(q)}”<cite>${l.policy} ${esc(ver(l.version))} · <a href="${esc(l.url)}" rel="noopener">source</a></cite></blockquote>` : `<p class="small"><a href="${esc(l.url)}" rel="noopener">Read the source: ${l.policy} ${esc(ver(l.version))}</a></p>`}
    <p class="small"><b>The bar</b> (${lead.map(x => x.name).join(", ") || "none yet"}): ${esc(d.bar)}</p>
    ${ch.length ? `<p class="small"><b>History:</b></p><ul class="chgs">${ch.map(changeRow).join("")}</ul>` : ""}
    <p class="small"><a href="#dim-${d.id}">Every lab on this question</a> · <a href="#lab-${l.id}">All of ${l.name}'s policy</a> · <a href="#feedback?type=wrong-score&lab=${l.id}&dim=${d.id}">Flag a problem with this score</a></p></div>`;
}

/* ---------- views ---------- */
function home() {
  app.innerHTML = fmt(`
  <section class="band sign hero"><div class="wrap">
    <h1>What worries you most about AI?</h1>
    <p class="lede">${names()} have each published a {{rsp|safety policy}} for when their AI gets dangerous. Pick a worry, and in about 10 minutes you'll learn the key ideas, see how the ${D.labs.length} policies compare, and decide what to do next.</p>
    ${personaCards()}
  </div></section>

  <section class="band"><div class="wrap">
    <h2>How a scaling policy works</h2>
    <p class="muted">Drag the slider to train bigger models and watch a typical policy react.</p>
    <div class="trip">
      <div class="fig" id="tripfig" role="img" aria-label="Chart: each model generation is more capable; bars approach an early-warning line and then a red danger line."><svg id="tripsvg"></svg></div>
      <div class="status" aria-live="polite">
        <label for="gen" class="small"><b>Train the next model</b></label>
        <input type="range" class="range" id="gen" min="1" max="7" value="4" step="1">
        <div class="range-l"><span>Model 1</span><span>Model 7</span></div>
        <div class="st" id="st"></div><p id="stp"></p><p class="small" id="stl" style="color:#3a3a3a"></p>
      </div>
    </div>
  </div></section>

  <section class="band" style="padding-top:0"><div class="wrap two">
    <section><h2>The landscape at a glance</h2><p class="muted">17 questions in METR's five parts of a good policy. Each lab is measured against the best practice found in any of the ${D.labs.length}.</p>
      ${snapshot()}<p class="small"><a href="#framework">Open the full comparison</a></p></section>
    <section><h2>Policies keep changing</h2><p class="muted">The latest changes, tagged by whether they made a policy stronger or weaker.</p>
      <ul class="chgs">${allChanges().slice(0, 6).map(changeRow).join("")}</ul><p class="small"><a href="#changes">See every version</a></p></section>
  </div></section>`);
  tripwire();
}

function snapshot() {
  return `<div class="snap">${D.labs.map(l => { const sc = D.dimensions.map(d => cell(l, d.id)[0]); return `<a class="snaprow" href="#lab-${l.id}"><b>${l.name}</b>
    <span class="bars" role="img" aria-label="${sc.filter(x => x === 3).length} questions where ${l.name} sets the bar, ${sc.filter(x => x <= 1).length} weak or missing">${D.dimensions.map(d => `<i class="s${cell(l, d.id)[0]}" title="${d.short}: ${D.scores[cell(l, d.id)[0]].label}"></i>`).join("")}</span>
    <span class="small muted">${sc.filter(x => x === 3).length} bars set · ${sc.filter(x => x <= 1).length} gaps</span></a>`; }).join("")}</div>`;
}

function tripwire() {
  const caps = [16, 27, 41, 55, 66, 79, 92], WARN = 60, LINE = 80;
  const states = {
    low: ["Release normally", "Tests show this model is well below the early-warning line. It ships with standard protections, and testing continues on the next one.", "#2b2b2b"],
    warn: ["Early warning: get ready", "Not dangerous yet, but the next model could jump past the line. Test harder now and have stronger safeguards ready before they're needed.", "#c98a00"],
    over: ["Danger line crossed: protect or pause", "The policy now calls for stronger safeguards and security before release. Whether the lab must stop if they aren't ready differs a lot between the policies.", "#d4211a"]
  };
  const s = document.getElementById("tripsvg"), fig = document.getElementById("tripfig"), gen = document.getElementById("gen");
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight, n = +gen.value, narrow = W < 520;
    const m = { l: 14, r: narrow ? 74 : 112, t: 26, b: 34 }, cw = W - m.l - m.r, ch = H - m.t - m.b;
    const y = v => m.t + ch - (v / 100) * ch, bw = cw / caps.length;
    const bars = caps.map((v, i) => {
      const x = m.l + i * bw + bw * .14, w = bw * .72, on = i < n, cur = i === n - 1;
      const col = v >= LINE ? "#d4211a" : v >= WARN ? "#e0a100" : "#121212";
      return `<rect x="${x}" y="${y(v)}" width="${w}" height="${y(0) - y(v)}" rx="4" fill="${on ? col : "none"}" stroke="${on ? col : "#12121233"}" stroke-width="2" ${on && !cur ? 'opacity=".45"' : ""}/>
        <text x="${x + w / 2}" y="${H - 12}" text-anchor="middle" fill="#121212">${narrow ? i + 1 : "Model " + (i + 1)}</text>
        ${cur ? `<text x="${x + w / 2}" y="${y(v) - 8}" text-anchor="middle" fill="#121212" font-weight="700">${v}</text>` : ""}`;
    }).join("");
    const lx = m.l + cw + 8;
    s.innerHTML = `${bars}
      <line x1="${m.l}" x2="${m.l + cw}" y1="${y(WARN)}" y2="${y(WARN)}" stroke="#c98a00" stroke-width="2.5" stroke-dasharray="8 6"/>
      <line x1="${m.l}" x2="${m.l + cw}" y1="${y(LINE)}" y2="${y(LINE)}" stroke="#d4211a" stroke-width="3.5"/>
      <text x="${lx}" y="${y(WARN) + 4}" fill="#8a5d00" font-weight="600">${narrow ? "Warning" : "Early warning"}</text>
      <text x="${lx}" y="${y(LINE) + 4}" fill="#b51a14" font-weight="700">${narrow ? "Danger" : "Danger line"}</text>
      <line x1="${m.l}" x2="${m.l + cw}" y1="${y(0)}" y2="${y(0)}" stroke="#121212" stroke-width="2"/>
      <text x="${m.l}" y="16" fill="#3a3a3a">Dangerous-capability test score</text>`;
    const v = caps[n - 1], k = v >= LINE ? "over" : v >= WARN ? "warn" : "low";
    document.getElementById("st").innerHTML = `<span class="lamp" style="background:${states[k][2]}"></span>${states[k][0]}`;
    document.getElementById("stp").textContent = states[k][1];
    document.getElementById("stl").textContent = `Model ${n} scored ${v}. Early warning at ${WARN}, danger line at ${LINE}. Illustrative numbers.`;
  };
  gen.addEventListener("input", draw);
  const tripRO = new ResizeObserver(draw); tripRO.observe(fig);
  cleanup = () => tripRO.disconnect();
}

function framework() {
  const missing = D.labs.flatMap(l => D.dimensions.filter(d => !l.cells[d.id]).map(d => `${l.name}: ${d.short}`));
  let comp = "all", gapsOnly = false, sel = null;
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1>The full comparison</h1>
    <p class="lede">Rows are ${D.dimensions.length} questions grouped into METR's five parts of a good policy. Each question is defined by <b>the bar</b>: the most any of the ${D.labs.length} policies does. Every other lab is measured against it.</p>
    ${missing.length ? `<p class="warnbox">New dimension still being scored for: ${missing.map(esc).join(", ")}.</p>` : ""}
    <ul class="legend">${[3, 2, 1, 0].map(n => `<li>${chip(n)} <span class="muted">${D.scores[n].desc}</span></li>`).join("")}</ul>
    <div class="filters row" role="group" aria-label="Filter">
      <button type="button" class="fbtn" aria-pressed="true" data-c="all">All parts</button>
      ${D.components.map(c => `<button type="button" class="fbtn" aria-pressed="false" data-c="${c.id}">${c.name}</button>`).join("")}
      <label class="tog"><input type="checkbox" id="gaps"> Show only gaps</label>
    </div>
    <div class="land">
      <div class="scroll"><table class="fw"><thead><tr><th scope="col">Question</th>${D.labs.map(l => `<th scope="col"><a href="#lab-${l.id}">${l.name}</a><span class="small muted">${esc(ver(l.version))}</span></th>`).join("")}</tr></thead><tbody id="fwb"></tbody></table></div>
      <aside class="detail" id="detail" aria-live="polite"></aside>
    </div>
    <p class="small muted">Scored against: ${D.labs.map(l => `<a href="${esc(l.url)}" rel="noopener">${l.policy.startsWith(l.name) ? "" : l.name + " "}${l.policy} ${esc(ver(l.version))}</a> (${fmtDate(l.date)})`).join(" · ")}. <a href="#about">How this framework works</a>.</p>
  </div></section>`;
  const body = app.querySelector("#fwb"), det = app.querySelector("#detail");
  const render = () => {
    body.innerHTML = D.components.filter(c => comp === "all" || c.id === comp).map(c => {
      const rows = D.dimensions.filter(d => d.comp === c.id);
      return `<tr class="grp"><th colspan="${D.labs.length + 1}" scope="rowgroup">${c.name} <span class="muted">· ${c.plain}</span></th></tr>` + rows.map(d => `<tr><th scope="row"><button type="button" class="dimb" data-dim="${d.id}">${d.short}</button></th>${D.labs.map(l => { const n = cell(l, d.id)[0], dim = gapsOnly && n > 1; return `<td><button type="button" class="cell s${n} ${dim ? "dimmed" : ""}" data-lab="${l.id}" data-dim="${d.id}" aria-pressed="${!!(sel && sel[0] === l.id && sel[1] === d.id)}" aria-label="${l.name}, ${d.short}: ${D.scores[n].label}">${sym(n)}<span class="cl">${D.scores[n].label}</span></button></td>`; }).join("")}</tr>`).join("");
    }).join("");
  };
  const showDim = id => {
    const d = dimById[id], lead = leaders(id);
    det.innerHTML = `<h3>${d.short}</h3><p class="q">${d.q}</p><p><b>The bar:</b> ${esc(d.bar)}</p><p class="small muted">Set by ${lead.map(l => l.name).join(" and ") || "no lab yet"}. Why this question exists: ${esc(d.origin)}</p>
      <div class="cmp">${D.labs.map(l => `<div class="cr" style="grid-template-columns:minmax(0,1fr) auto"><b>${l.name}</b>${chip(cell(l, id)[0])}</div>`).join("")}</div><p class="small"><a href="#dim-${id}">Read every lab's commitment</a></p>`;
    sel = null; render();
  };
  app.querySelector(".filters").addEventListener("click", e => { const b = e.target.closest(".fbtn"); if (!b) return; comp = b.dataset.c; app.querySelectorAll(".fbtn").forEach(x => x.setAttribute("aria-pressed", String(x === b))); render(); });
  app.querySelector("#gaps").addEventListener("change", e => { gapsOnly = e.target.checked; render(); });
  body.addEventListener("click", e => {
    const c = e.target.closest(".cell"); if (c) { sel = [c.dataset.lab, c.dataset.dim]; det.innerHTML = detail(labById[sel[0]], sel[1]); render(); return; }
    const h = e.target.closest(".dimb"); if (h) showDim(h.dataset.dim);
  });
  render(); showDim("pause-commitment");
}

function dim(id) {
  const d = dimById[id]; if (!d) return framework();
  const c = compById[d.comp], lead = leaders(id), ch = allChanges().filter(x => x.dim === id);
  app.innerHTML = `<section class="band"><div class="wrap">
    <p class="small"><a href="#framework">Comparison</a> / ${c.name}</p>
    <h1>${d.q}</h1>
    <div class="barbox"><b>The bar</b><p>${esc(d.bar)}</p><p class="small">Set by ${lead.map(l => l.name).join(" and ") || "no lab yet"}. ${esc(d.origin)}</p></div>
    <p class="small muted">Part of METR's "${c.name}" component: "${esc(c.q)}"</p>
    <div class="dims">${D.labs.map(l => { const [n, t, q] = cell(l, id); return `<div class="dim">
      <div><b><a href="#lab-${l.id}">${l.name}</a></b><div class="dq">${l.policy} ${esc(ver(l.version))}</div></div><div>${chip(n)}</div>
      <div><p style="margin:0">${fmt(t)}</p>${q ? `<blockquote>“${esc(q)}”<cite><a href="${esc(l.url)}" rel="noopener">Source</a></cite></blockquote>` : ""}</div></div>`; }).join("")}</div>
    ${ch.length ? `<h2 style="margin-top:32px">How this has changed over time</h2><ul class="chgs">${ch.map(changeRow).join("")}</ul>` : ""}
    <p class="small" style="margin-top:20px">Think a score here is wrong? <a href="#feedback?type=wrong-score&dim=${id}">Flag it</a> and show us where the policy says otherwise.</p>
    <p class="row small" style="margin-top:16px">${D.dimensions.filter(x => x.id !== id).map(x => `<a href="#dim-${x.id}">${x.short}</a>`).join("")}</p>
  </div></section>`;
}

function lab(id) {
  const l = labById[id]; if (!l) return framework();
  const sc = D.dimensions.map(d => cell(l, d.id)[0]);
  app.innerHTML = `<section class="band"><div class="wrap">
    <p class="small"><a href="#framework">Comparison</a> / ${l.name}</p>
    <div class="labhead"><div><h1>${l.name}: ${l.policy}</h1>
      <div class="facts"><span>Current version: ${/^\d/.test(l.version) ? esc(l.version) + ", " : ""}${fmtDate(l.date)}</span><span>${(l.versions || []).length} versions since ${l.versions ? l.versions[l.versions.length - 1].date.slice(0, 4) : ""}</span><span>Sets the bar on ${sc.filter(x => x === 3).length} of ${sc.length} questions · ${sc.filter(x => x <= 1).length} gaps</span></div></div>
      <div class="row"><a class="btn ghost" href="${esc(l.url)}" rel="noopener">Read the source</a><a class="small" href="#feedback?type=wrong-score&lab=${l.id}">Report a problem</a></div></div>
    <p class="lede">${fmt(l.gist)}</p>
    <div class="two lab2">
      <section><h2>Against the bar</h2>${D.components.map(c => `<h3 class="ch">${c.name}</h3><ul class="mini">${D.dimensions.filter(d => d.comp === c.id).map(d => `<li><a href="#dim-${d.id}">${d.short}</a>${chip(cell(l, d.id)[0])}<p class="small">${fmt(cell(l, d.id)[1])}</p></li>`).join("")}</ul>`).join("")}</section>
      <section><h2>Version history</h2><p class="small muted">Each version compared with the one before it.</p><ol class="vers">${(l.versions || []).map(v => `<li><div class="vh"><b>${/^\d/.test(v.v) ? "Version " + esc(v.v) : esc(v.v)}</b><span class="small muted">${fmtDate(v.date)}</span>${v.url ? `<a class="small" href="${esc(v.url)}" rel="noopener">document</a>` : ""}</div>
        <ul>${v.changes.map(c => `<li>${tag(c[0])} ${esc(c[2])}${dimById[c[1]] ? ` <a class="small" href="#dim-${c[1]}">${dimById[c[1]].short}</a>` : ""}</li>`).join("")}</ul></li>`).join("")}</ol></section>
    </div>
  </div></section>`;
}

function changes() {
  let fl = "all", fd = "all";
  const all = allChanges();
  const count = (l, d) => all.filter(c => c.lab.id === l && c.dir === d).length;
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1>What changed in each policy</h1>
    <p class="lede">Every version compared with the one before it. Each change is tagged with the question it affects and whether it made the policy stronger or weaker.</p>
    <div class="scroll"><table class="tally"><thead><tr><th scope="col">Lab</th><th scope="col">Versions</th>${Object.keys(DIR).map(d => `<th scope="col">${tag(d)}</th>`).join("")}</tr></thead>
      <tbody>${D.labs.map(l => `<tr><th scope="row"><a href="#lab-${l.id}">${l.name}</a></th><td>${(l.versions || []).length}</td>${Object.keys(DIR).map(d => `<td>${count(l.id, d)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="filters row" style="margin-top:20px"><label for="fl" class="small"><b>Lab</b> <select id="fl"><option value="all">All labs</option>${D.labs.map(l => `<option value="${l.id}">${l.name}</option>`).join("")}</select></label>
      <label for="fd" class="small"><b>Kind of change</b> <select id="fd"><option value="all">All</option>${Object.entries(DIR).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label></div>
    <ul class="chgs big" id="cl"></ul><p id="cnone" class="muted" hidden>No changes match these filters.</p>
  </div></section>`;
  const r = () => { const list = all.filter(c => (fl === "all" || c.lab.id === fl) && (fd === "all" || c.dir === fd)); app.querySelector("#cl").innerHTML = list.map(changeRow).join(""); app.querySelector("#cnone").hidden = list.length > 0; };
  app.querySelector("#fl").addEventListener("change", e => { fl = e.target.value; r(); });
  app.querySelector("#fd").addEventListener("change", e => { fd = e.target.value; r(); });
  r();
}

function cards() {
  const d = done();
  return `<div class="cards">${D.scenarios.map(s => `<a class="card" href="#s-${s.id}">
    <div class="art" aria-hidden="true">${ART[s.art]}</div>
    <div class="body"><h3>${s.title}</h3><p>${s.blurb}</p>
    <div class="meta"><span>${s.tag}</span><span>${s.mins} min</span>${d.includes(s.id) ? '<span class="done">✓ Done</span>' : ""}</div></div></a>`).join("")}</div>`;
}

function scenarios() {
  const n = done().length;
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1>Scenarios</h1>
    <p class="muted">Each takes 3 to 4 minutes. You'll make the call a lab would face, then see what the ${D.labs.length} real policies say. ${n ? `You've finished ${n} of ${D.scenarios.length}.` : "Start anywhere; Eval day is a good first one."}</p>
    ${cards()}
  </div></section>`;
}

function glossary() {
  const keys = Object.keys(D.glossary).sort((a, b) => D.glossary[a][0].localeCompare(D.glossary[b][0]));
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1>Glossary</h1><p class="muted">The jargon, in plain English. Dotted words anywhere on the site open these definitions.</p>
    <label for="gq" class="small"><b>Search terms</b></label><br>
    <input type="search" id="gq" placeholder="e.g. weights, threshold" style="width:min(420px,100%)" autocomplete="off">
    <dl class="gl" id="gl">${keys.map(k => `<div id="term-${k}" data-k="${esc((D.glossary[k][0] + " " + D.glossary[k][1]).toLowerCase())}"><dt>${D.glossary[k][0]}</dt><dd>${D.glossary[k][1]}</dd></div>`).join("")}</dl>
    <p id="gnone" class="muted" hidden>No terms match. Try a shorter word.</p>
  </div></section>`;
  const q = document.getElementById("gq"), items = [...app.querySelectorAll("#gl > div")];
  q.addEventListener("input", () => {
    const v = q.value.trim().toLowerCase(); let shown = 0;
    items.forEach(i => { const on = !v || i.dataset.k.includes(v); i.hidden = !on; shown += on; });
    document.getElementById("gnone").hidden = shown > 0;
  });
  if (glossTarget) { const t = document.getElementById("term-" + glossTarget); if (t) { t.style.background = "var(--panel)"; t.scrollIntoView({ block: "center" }); } glossTarget = null; }
}

function about() {
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1>How this framework works</h1>
    <p class="lede">Responsible scaling policies are some of the most important documents in AI, and almost nobody reads them. This site compares them in a way that shows where each one falls short, and keeps up as they change.</p>
    <div class="about">
      <section><h2>1. Five fixed parts, from METR</h2>
        <p>In 2023 METR (then ARC Evals), which helped originate the idea, described the five parts every good policy needs. They are our fixed top level:</p>
        <ul>${D.components.map(c => `<li><b>${c.name}</b>: ${c.plain} <span class="small muted">"${esc(c.q)}"</span></li>`).join("")}</ul>
        <p class="small"><a href="https://metr.org/blog/2023-09-26-rsp/" rel="noopener">METR: Responsible Scaling Policies (2023)</a></p></section>
      <section><h2>2. Questions defined by the best policy</h2>
        <p>Under each part sit specific questions (now ${D.dimensions.length}). Each is defined by <b>the bar</b>: what the most demanding of the ${D.labs.length} policies commits to. Every lab is scored against that bar, so the grid highlights gaps, not just differences.</p>
        <ul>${[3, 2, 1, 0].map(n => `<li>${chip(n)} ${D.scores[n].desc}</li>`).join("")}</ul>
        <p>We score what the current document says, not whether a lab follows it in practice. Every score has a plain summary and, where possible, a word-for-word quote checked against the source.</p></section>
      <section><h2>3. New questions when policies change</h2>
        <p>When a lab adds something no one else does, it becomes a new question, and every lab is scored on it. Everything lives in one data file (<code>js/data.js</code>). To add a question, add a dimension, score every lab, and log why. The site flags any lab not yet scored.</p>
        <h3>Framework change log</h3><ul>${D.frameworkLog.map(([d, t]) => `<li><span class="small muted">${fmtDate(d)}</span> ${esc(t)}</li>`).join("")}</ul></section>
      <section><h2>4. Every version tracked</h2>
        <p>Each lab's version history records what changed and whether it made the policy stronger, weaker, new or just different. See <a href="#changes">What changed</a>.</p>
        <h3>Current versions compared</h3><ul>${D.labs.map(l => `<li><a href="${esc(l.url)}" rel="noopener">${l.name}: ${l.policy} ${esc(ver(l.version))}</a> <span class="small muted">${fmtDate(l.date)}</span></li>`).join("")}</ul>
        <p class="small muted">Content last reviewed ${fmtDate(D.reviewed)}. Status: ${D.status === "draft" ? "draft, awaiting an independent second check of every score" : "checked"}.</p></section>
      <section><h2>5. Help us improve</h2>
        <p>Anyone can <a href="#feedback">send feedback</a>${((D.config || {}).feedback || {}).endpoint ? ", no account needed" : ""}. Each report becomes a public GitHub issue. We check it against the policy text, and any change is made in the open, with its evidence, before it goes live. Ideas for new labs or features go in <a href="${esc((D.config || {}).discussions || "#")}" rel="noopener">GitHub Discussions</a>, where you can upvote other people's.</p></section>
      <section><h2>Credits and limits</h2>
        <p>Built on METR's RSP components. Inspired by the landscape view of AI Lab Watch and the interactive demos of CivAI. Not affiliated with any AI lab. Scenarios use a fictional company, Lumen Labs, and illustrative numbers. Summaries simplify; always check the source before quoting.</p></section>
    </div>
  </div></section>`;
}

/* ---------- feedback ---------- */
const FB_TYPES = {
  "wrong-score": ["A score or summary looks wrong", "1-wrong-score.yml"],
  "outdated-policy": ["A lab published a new policy version", "2-outdated-policy.yml"],
  "confusing": ["Something is confusing", "3-confusing.yml"],
  "feedback": ["Other feedback", "4-feedback.yml"]
};
let lastPage = "home";
function feedback(params) {
  const C = (D.config || {}), F = C.feedback || {}, live = !!F.endpoint;
  const type = FB_TYPES[params.get("type")] ? params.get("type") : "feedback";
  const labId = labById[params.get("lab")] ? params.get("lab") : "", dimId = dimById[params.get("dim")] ? params.get("dim") : "";
  const page = params.get("page") || lastPage;
  app.innerHTML = `<section class="band"><div class="wrap fbform">
    <h1>Send feedback</h1>
    <p class="lede">Spotted a wrong score, a newer policy, or something confusing? Tell us. Every report is checked against the policy text before anything changes.</p>
    <p class="small muted">Your feedback becomes a public GitHub issue, so please don't include your name, email or other personal details.${live ? "" : " You'll need a free GitHub account to send it."}</p>
    <form id="fb" novalidate>
      <label class="field" for="ft"><b>What kind of feedback?</b><select id="ft">${Object.entries(FB_TYPES).map(([k, v]) => `<option value="${k}" ${k === type ? "selected" : ""}>${v[0]}</option>`).join("")}</select></label>
      <div class="two" style="margin-top:0;gap:16px">
        <label class="field" for="fl"><b>Lab <span class="muted" id="flreq">(optional)</span></b><select id="fl"><option value="">Not about one lab</option>${D.labs.map(l => `<option value="${l.id}" ${l.id === labId ? "selected" : ""}>${l.name}</option>`).join("")}</select></label>
        <label class="field" for="fq"><b>Question <span class="muted">(optional)</span></b><select id="fq"><option value="">Not about one question</option>${D.dimensions.map(d => `<option value="${d.id}" ${d.id === dimId ? "selected" : ""}>${d.short}</option>`).join("")}</select></label>
      </div>
      <label class="field" for="fm"><b id="fmlab">Your feedback</b><textarea id="fm" rows="6" maxlength="4000" required></textarea></label>
      <label class="field" for="fs" id="fswrap"><b id="fslab">Where does the policy say this?</b><span class="small muted" id="fshint">Paste the exact wording and a link, with a page number if you can.</span><textarea id="fs" rows="3" maxlength="1500"></textarea></label>
      <div class="hp" aria-hidden="true"><label>Leave this empty <input id="fw" tabindex="-1" autocomplete="off"></label></div>
      <div id="ts"></div>
      <div class="row" style="margin-top:12px"><button type="submit" class="btn" id="fbgo">${live ? "Send feedback" : "Continue on GitHub"}</button><span class="small muted" id="fbmsg" role="status" aria-live="polite"></span></div>
    </form>
    <div class="box" style="margin-top:28px"><h3>Have an idea instead?</h3><p>Suggest new labs, languages or features, and upvote other people's ideas, in our <a href="${esc(C.discussions || "#")}" rel="noopener">GitHub Discussions</a>.</p></div>
  </div></section>`;
  const $ = id => app.querySelector("#" + id);
  const sync = () => {
    const t = $("ft").value;
    $("fswrap").hidden = !(t === "wrong-score" || t === "outdated-policy");
    $("fslab").textContent = t === "outdated-policy" ? "Link to the new version" : "Where does the policy say this?";
    $("fshint").textContent = t === "outdated-policy" ? "Preferably on the lab's own website." : "Paste the exact wording and a link, with a page number if you can.";
    $("fmlab").textContent = { "wrong-score": "What's wrong, and what should it say?", "outdated-policy": "What changed? (if you know)", "confusing": "What was confusing?", "feedback": "Your feedback" }[t];
    $("flreq").textContent = t === "wrong-score" ? "(required)" : "(optional)";
  };
  $("ft").addEventListener("change", sync); sync();
  // Turnstile spam check, rendered explicitly so this widget can be reset after a failed
  // send (tokens are single-use). The action must match TURNSTILE_ACTION in the Worker.
  let tsToken = "", tsId = null;
  const tsReset = () => { tsToken = ""; if (window.turnstile && tsId !== null) window.turnstile.reset(tsId); };
  if (live && F.turnstileSiteKey) {
    window.onTurnstileLoad = () => {
      const el = app.querySelector("#ts"); if (!el || !window.turnstile) return;
      tsId = window.turnstile.render(el, { sitekey: F.turnstileSiteKey, action: "feedback", callback: t => tsToken = t, "expired-callback": () => tsToken = "", "error-callback": () => { tsToken = ""; } });
    };
    if (window.turnstile) window.onTurnstileLoad();
    else if (!document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/"]')) { const sc = document.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad"; sc.async = true; sc.defer = true; document.head.appendChild(sc); }
  }
  $("fb").addEventListener("submit", async e => {
    e.preventDefault();
    const t = $("ft").value, l = labById[$("fl").value], d = dimById[$("fq").value], msg = $("fm").value.trim(), src = $("fs").value.trim(), out = $("fbmsg");
    if (msg.length < 10) { out.textContent = "Please write a little more (at least 10 characters)."; $("fm").focus(); return; }
    if (t === "wrong-score" && !l) { out.textContent = "Please choose which lab the score is for."; $("fl").focus(); return; }
    if (t === "outdated-policy" && !src) { out.textContent = "Please add a link to the new version."; $("fs").focus(); return; }
    if (!live) {
      const q = new URLSearchParams({ template: FB_TYPES[t][1], title: `[${{ "wrong-score": "Wrong score", "outdated-policy": "New version", "confusing": "Confusing", "feedback": "Feedback" }[t]}] ${l ? l.name + ": " : ""}${msg.split("\n")[0].slice(0, 60)}` });
      if (l) q.set("lab", l.name);
      if (d) q.set("question", d.short);
      if (t === "outdated-policy") { q.set("link", src); q.set("details", msg); }
      else if (t === "confusing") { q.set("page", page); q.set("details", msg); }
      else { q.set("details", msg); if (src) q.set("source", src); }
      window.open(`https://github.com/${C.repo}/issues/new?${q}`, "_blank", "noopener");
      out.textContent = "GitHub opened in a new tab with your feedback filled in. Sign in there and select Create.";
      return;
    }
    if (!tsToken) { out.textContent = F.turnstileSiteKey ? "Please complete the spam check above." : "The spam check isn't set up yet, so feedback can't be sent here."; return; }
    $("fbgo").disabled = true; out.textContent = "Sending…";
    try {
      const r = await fetch(F.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: t, lab: l ? l.name : "", question: d ? d.short : "", page, message: msg, source: src, website: $("fw").value, turnstile: tsToken }) });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || !res.ok) throw new Error(res.error || "Couldn't send your feedback right now.");
      if (window.turnstile && tsId !== null) window.turnstile.remove(tsId);
      app.querySelector(".fbform").innerHTML = `<h1>Thank you</h1><p class="lede">Your feedback has been received and will be checked against the policy text.</p>${res.url ? `<p>It's public here, if you'd like to follow it: <a href="${esc(res.url)}" rel="noopener">${esc(res.url)}</a></p>` : ""}<div class="row"><a class="btn" href="#${esc(page)}">Back to where you were</a><a href="#home">Start a journey</a></div>`;
    } catch (err) {
      out.textContent = err.message; $("fbgo").disabled = false;
      tsReset();
    }
  });
}

/* ---------- scenario player ---------- */
function scenario(id) {
  const sc = scById[id]; if (!sc) return scenarios();
  const N = sc.steps.length;
  let i = -1, busy = false, timers = [];
  app.innerHTML = `<section class="band"><div class="player">
    <p class="small"><a href="#scenarios">Scenarios</a> / ${sc.tag}</p>
    <div class="phead"><h1>${sc.title}</h1><button type="button" class="btn ghost" id="restart">Start over</button></div>
    <div class="prog" role="progressbar" aria-label="Scenario progress" aria-valuemin="0" aria-valuemax="${N}" id="prog"><i></i></div>
    <div id="stage" aria-live="polite"></div>
    <div class="next" id="nextbar"><span class="small muted" id="hint"></span><button type="button" class="btn" id="go">Begin</button></div>
  </div></section>`;
  const stage = document.getElementById("stage"), go = document.getElementById("go"), hint = document.getElementById("hint"), prog = document.getElementById("prog");
  const later = (f, ms) => timers.push(setTimeout(f, reduce ? 0 : ms));
  const needs = st => (st.type === "choice" || st.type === "quiz") && st._answered !== true;
  const update = () => {
    const st = sc.steps[i];
    prog.firstElementChild.style.width = ((i + 1) / N * 100) + "%";
    prog.setAttribute("aria-valuenow", i + 1);
    go.disabled = busy || (st && needs(st));
    hint.textContent = st && needs(st) ? "Make your choice to continue." : busy ? "" : `Step ${i + 1} of ${N}`;
    if (i === -1) hint.textContent = `${N} steps · about ${sc.mins} minutes`;
    go.textContent = i === -1 ? "Begin" : "Continue";
    document.getElementById("nextbar").hidden = i === N - 1;
  };
  const add = html => { const el = document.createElement("div"); el.className = "step"; el.innerHTML = html; stage.appendChild(el); return el; };
  const render = st => {
    if (st.type === "say") { const el = add(`<p>${fmt(st.text)}</p>`); el.classList.add("say"); return el; }
    if (st.type === "chat") {
      const el = add(`<div class="chat"><div class="ct">${st.title}</div></div>`), box = el.firstElementChild;
      busy = true; let k = 0;
      const next = () => {
        if (k >= st.msgs.length) { busy = false; update(); return; }
        const m = st.msgs[k++];
        const put = () => { const d = document.createElement("div"); d.className = "msg " + m.who; d.textContent = m.text; box.appendChild(d); later(next, m.who === "sys" ? 600 : 900); };
        if (m.who === "ai" && !reduce) { const t = document.createElement("div"); t.className = "typing"; t.innerHTML = "<i></i><i></i><i></i>"; box.appendChild(t); later(() => { t.remove(); put(); }, 900); }
        else put();
      };
      next(); return el;
    }
    if (st.type === "meter") {
      const el = add(`<div class="box meter"><h3>${st.title}</h3>${st.rows.map(r => { const mx = r.max || 100; return `<div class="mr"><div class="ml">${r.label}</div>
        <div class="track"><div class="bar ${r.value >= r.warn ? "hot" : ""}" data-w="${r.value / mx * 100}"></div><div class="wn" style="left:${r.warn / mx * 100}%"></div><div class="ln" style="left:${r.line / mx * 100}%"></div></div>
        <div class="v">${r.value}</div></div>`; }).join("")}<div class="key"><span>${st.note}</span></div></div>`);
      requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll(".bar").forEach(b => b.style.width = b.dataset.w + "%")));
      return el;
    }
    if (st.type === "choice" || st.type === "quiz") {
      const opts = st.type === "choice" ? st.options.map(o => o.t) : st.options;
      const el = add(`<div class="box"><h3 style="font-size:20px">${fmt(st.q)}</h3><div class="opts">${opts.map((t, j) => `<button type="button" class="opt" data-j="${j}">${esc(t)}</button>`).join("")}</div><div class="out"></div></div>`);
      el.querySelector(".opts").addEventListener("click", e => {
        const b = e.target.closest(".opt"); if (!b || st._answered) return;
        const j = +b.dataset.j; st._answered = true;
        el.querySelectorAll(".opt").forEach(o => o.disabled = true); b.classList.add("picked");
        let tone, head, body;
        if (st.type === "choice") { const o = st.options[j]; tone = o.tone; head = { good: "Strong call.", mixed: "Part of the answer.", bad: "Risky call." }[tone]; body = o.fb; }
        else { tone = j === st.answer ? "good" : "bad"; head = tone === "good" ? "Correct." : "Not quite."; body = st.why; el.querySelectorAll(".opt")[st.answer].classList.add("right"); }
        el.querySelector(".out").innerHTML = `<div class="fb ${tone}"><b>${head}</b>${fmt(body)}</div>`;
        update(); go.focus({ preventScroll: true });
      });
      return el;
    }
    if (st.type === "compare") {
      const d = dimById[st.dim];
      return add(`<div class="box"><h3 style="font-size:20px">${st.q}</h3><p class="small muted">Score shown: ${d ? d.short : ""}, against the best of the ${D.labs.length} policies</p><div class="cmp">${D.labs.map(l => `<div class="cr"><div><b><a href="#lab-${l.id}">${l.name}</a></b><br>${chip(cell(l, st.dim)[0])}</div><div>${fmt(st.rows[l.id] || "")}</div></div>`).join("")}</div></div>`);
    }
    if (st.type === "takeaway") {
      const idx = D.scenarios.indexOf(sc), nx = D.scenarios[(idx + 1) % D.scenarios.length];
      const dn = done(); if (!dn.includes(sc.id)) store.set("done", [...dn, sc.id]);
      return add(`<div class="take"><h2>What to remember</h2><ul>${st.points.map(p => `<li>${fmt(p)}</li>`).join("")}</ul>
        <p class="small">See how the labs compare on: ${st.dims.filter(x => dimById[x]).map(x => `<a href="#dim-${x}">${dimById[x].short}</a>`).join(", ")}</p>
        <div class="row"><a class="btn" href="#s-${nx.id}" style="border-color:var(--sign-ink);background:var(--sign-ink);color:var(--sign)">Next: ${nx.title}</a><a href="#home">Choose a worry to explore</a></div></div>`);
    }
  };
  const step = () => {
    if (go.disabled || i >= N - 1) return;
    i++; const el = render(sc.steps[i]); update();
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  };
  const reset = () => { timers.forEach(clearTimeout); timers = []; sc.steps.forEach(s => delete s._answered); i = -1; busy = false; stage.innerHTML = ""; update(); };
  go.addEventListener("click", step);
  document.getElementById("restart").addEventListener("click", reset);
  reset();
  cleanup = () => { timers.forEach(clearTimeout); sc.steps.forEach(s => delete s._answered); };
}

/* ---------- glossary popover ---------- */
const closePop = () => { pop.hidden = true; pop.dataset.for = ""; };
document.addEventListener("click", e => {
  const g = e.target.closest(".g");
  if (g) {
    const k = g.dataset.g, [term, def] = D.glossary[k];
    if (!pop.hidden && pop.dataset.for === k) return closePop();
    pop.innerHTML = `<b>${term}</b><p>${def}</p><a href="#glossary" data-term="${k}">Open glossary</a>`;
    pop.hidden = false; pop.dataset.for = k;
    const r = g.getBoundingClientRect(), pw = pop.offsetWidth;
    pop.style.left = Math.max(16, Math.min(r.left + scrollX, scrollX + document.documentElement.clientWidth - pw - 16)) + "px";
    pop.style.top = (r.bottom + scrollY + 8) + "px";
    return;
  }
  const t = e.target.closest("[data-term]"); if (t) { glossTarget = t.dataset.term; closePop(); if (location.hash === "#glossary") glossary(); return; }
  if (!e.target.closest("#pop")) closePop();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closePop(); });

/* ---------- router ---------- */
const routes = { home, framework, changes, scenarios, glossary, about };
const qroutes = { feedback };
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  closePop();
  const full = location.hash.slice(1) || "home", qi = full.indexOf("?");
  const h = qi < 0 ? full : full.slice(0, qi), params = new URLSearchParams(qi < 0 ? "" : full.slice(qi + 1));
  let nav = h, m;
  if (qroutes[h]) qroutes[h](params);
  else if (routes[h]) routes[h]();
  else if ((m = h.match(/^j-([a-z]+)-(learn|compare|reflect|done)$/))) { journey(m[1], m[2]); nav = "home"; }
  else if (h.startsWith("lab-")) { lab(h.slice(4)); nav = "framework"; }
  else if (h.startsWith("dim-")) { dim(h.slice(4)); nav = "framework"; }
  else if (h.startsWith("s-")) { scenario(h.slice(2)); nav = "scenarios"; }
  else { home(); nav = "home"; }
  scrollTo(0, 0);
  if (location.hash) app.focus({ preventScroll: true });
  document.querySelectorAll("[data-nav]").forEach(a => a.dataset.nav === nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (h !== "feedback") lastPage = full;
}
document.getElementById("reviewed").textContent = fmtDate(D.reviewed);
if (((D.config || {}).feedback || {}).endpoint) document.getElementById("noacct").textContent = ", no account needed";
if (D.status !== "draft") document.getElementById("draft").hidden = true;
addEventListener("hashchange", route);
route();
}
