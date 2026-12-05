{
const D = window.RSP;
const app = document.getElementById("app");
const pop = document.getElementById("pop");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const labById = Object.fromEntries(D.labs.map(l => [l.id, l]));
const dimById = Object.fromEntries(D.dimensions.map(d => [d.id, d]));
const scById = Object.fromEntries(D.scenarios.map(s => [s.id, s]));
let glossTarget = null;

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Authored content only: turns {{key|words}} into glossary buttons.
const fmt = s => String(s).replace(/\{\{([a-z-]+)(?:\|([^}]+))?\}\}/g, (m, k, w) => {
  const g = D.glossary[k];
  if (!g) return w || k;
  const t = w || (/^.[A-Z]/.test(g[0]) ? g[0] : g[0][0].toLowerCase() + g[0].slice(1)); // lower-case mid-sentence, keep acronyms
  return `<button type="button" class="g" data-g="${k}">${t}</button>`;
});
// Rating symbol drawn as SVG so it renders the same everywhere: full, half, ring, dash.
const sym = n => `<svg class="sym" viewBox="0 0 16 16" aria-hidden="true">${n === 4 ? '<circle cx="8" cy="8" r="6" fill="currentColor"/>' : n === 3 ? '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/>' : n === 2 ? '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/>' : '<path d="M3 8h10" stroke="currentColor" stroke-width="2"/>'}</svg>`;
const chip = n => `<span class="chip r${n}">${sym(n)} ${D.ratings[n].label}</span>`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("tripwire:" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("tripwire:" + k, JSON.stringify(v)); } catch (e) {} }
};
const done = () => store.get("done", []);
const fmtDate = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }); };

/* ---------- small illustrations for scenario cards ---------- */
const ART = {
  gauge: `<svg viewBox="0 0 120 80"><path d="M14 66a46 46 0 0 1 92 0" fill="none" stroke="currentColor" stroke-width="8"/><path d="M84 30a46 46 0 0 1 22 36" fill="none" stroke="#d4211a" stroke-width="8"/><path d="M60 66L86 34" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="66" r="7" fill="currentColor"/></svg>`,
  chat: `<svg viewBox="0 0 120 80"><rect x="8" y="8" width="70" height="30" rx="10" fill="currentColor"/><rect x="42" y="44" width="70" height="28" rx="10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M56 58h42" stroke="#d4211a" stroke-width="8"/></svg>`,
  lock: `<svg viewBox="0 0 120 80"><rect x="34" y="34" width="52" height="40" rx="6" fill="currentColor"/><path d="M46 34V24a14 14 0 0 1 28 0" fill="none" stroke="currentColor" stroke-width="7"/><path d="M74 24l14-14" stroke="#d4211a" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="52" r="5" fill="#ffd200"/></svg>`,
  loop: `<svg viewBox="0 0 120 80"><path d="M30 40a20 20 0 1 1 30 17" fill="none" stroke="currentColor" stroke-width="7"/><path d="M90 40a20 20 0 1 1-30-17" fill="none" stroke="#d4211a" stroke-width="7"/><path d="M52 52l8 6-10 4z" fill="currentColor"/></svg>`,
  race: `<svg viewBox="0 0 120 80"><path d="M8 66h104" stroke="currentColor" stroke-width="4"/><rect x="62" y="30" width="38" height="20" rx="6" fill="#d4211a"/><rect x="16" y="42" width="38" height="20" rx="6" fill="currentColor"/><path d="M100 18v48" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/></svg>`
};

/* ---------- views ---------- */
function home() {
  const sel = { lab: null, dim: "response" };
  app.innerHTML = fmt(`
  <section class="band sign hero"><div class="wrap">
    <h1>AI labs have promised to hit the brakes. Here's what they actually promised.</h1>
    <p class="lede">The biggest AI companies publish {{rsp|scaling policies}}: rulebooks for what they'll do when a model gets dangerous. Drag the slider to train bigger models and watch a typical policy kick in.</p>
    <div class="trip">
      <div class="fig" id="tripfig" role="img" aria-label="Chart: each model generation is more capable; bars approach an early-warning line and then a red danger line."><svg id="tripsvg"></svg></div>
      <div class="status" aria-live="polite">
        <label for="gen" class="small"><b>Train the next model</b></label>
        <input type="range" class="range" id="gen" min="1" max="7" value="4" step="1">
        <div class="range-l"><span>Model 1</span><span>Model 7</span></div>
        <div class="st" id="st"></div>
        <p id="stp"></p>
        <p class="small" id="stl" style="color:#3a3a3a"></p>
      </div>
    </div>
  </div></section>

  <section class="band"><div class="wrap">
    <h2>How a scaling policy works, in four steps</h2>
    <p class="muted">Like a building's fire safety: detectors, an alarm level, sprinklers, and an evacuation plan.</p>
    <ol class="steps">
      <li><b>Test every new model</b><p>Before release, run {{eval|evaluations}} for dangerous skills: weapons help, hacking, building better AI.</p><span class="like">Smoke detector</span></li>
      <li><b>Compare to danger lines</b><p>Each risk has a written {{threshold|danger line}}, often with an {{alert-threshold|early warning}} below it.</p><span class="like">Alarm level</span></li>
      <li><b>Add matching protections</b><p>Past a line, the model needs stronger {{safeguards|safeguards}} and security before anyone can use it.</p><span class="like">Sprinklers</span></li>
      <li><b>Or stop</b><p>If protections aren't ready, the strongest policies say the model doesn't ship, and training may pause.</p><span class="like">Evacuate</span></li>
    </ol>
  </div></section>

  <section class="band" id="landscape" style="padding-top:0"><div class="wrap">
    <h2>The landscape: how concrete is each promise?</h2>
    <p class="muted">Five labs, seven questions. Ratings show how <b>specific and binding</b> each commitment is, not whether a lab is safe. Select any square for the plain-English version.</p>
    <ul class="legend">${[4, 3, 2, 1].map(n => `<li>${chip(n)} <span class="muted">${D.ratings[n].desc}</span></li>`).join("")}</ul>
    <div class="land">
      <div class="scroll"><table class="m">
        <thead><tr><th scope="col"><span class="small muted">Lab</span></th>${D.dimensions.map(d => `<th scope="col"><button type="button" data-dimh="${d.id}">${d.short}</button></th>`).join("")}</tr></thead>
        <tbody>${D.labs.map(l => `<tr><td class="lab"><a href="#lab-${l.id}">${l.name}</a><small>${l.policy}</small></td>${D.dimensions.map(d => { const [n] = l.cells[d.id]; return `<td><button type="button" class="cell r${n}" data-lab="${l.id}" data-dim="${d.id}" aria-pressed="false" aria-label="${l.name}, ${d.short}: ${D.ratings[n].label}">${sym(n)}<span class="cl">${D.ratings[n].label}</span></button></td>`; }).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <aside class="detail" id="detail" aria-live="polite"></aside>
    </div>
  </div></section>

  <section class="band" style="padding-top:0"><div class="wrap">
    <h2>Learn it by living it</h2>
    <p class="muted">Short interactive scenarios. You make the calls; then see what each lab's real policy says.</p>
    ${cards()}
  </div></section>

  <section class="band" style="background:var(--panel)"><div class="wrap">
    <h2>What these policies are, and aren't</h2>
    <div class="caveats">
      <p><b>Mostly voluntary</b>Labs write and grade their own policies. New laws in California and the EU now require large developers to publish one, but not what it must say.</p>
      <p><b>Focused on catastrophe</b>They cover mass-harm risks like bioweapons and runaway AI. Everyday issues such as bias, privacy or misinformation are handled elsewhere, if at all.</p>
      <p><b>Living documents</b>Each lab has revised its policy several times. A promise is only as strong as the process for changing it, which is why we track versions.</p>
    </div>
  </div></section>`);

  /* landscape detail */
  const detail = document.getElementById("detail");
  const showCell = (labId, dimId) => {
    const l = labById[labId], d = dimById[dimId], [n, t] = l.cells[dimId];
    detail.innerHTML = `<h3>${l.name}: ${d.short}</h3><p class="q">${d.q}</p>${chip(n)}<p style="margin-top:10px">${fmt(t)}</p>
      <p class="small"><a href="${esc(l.url)}" rel="noopener">Read the source: ${l.policy}</a> · ${l.version.replace("Version reviewed: ", "")}</p>
      <p class="why"><b>Why it matters.</b> ${fmt(d.why)}</p>
      <div class="row small"><a href="#lab-${l.id}">All of ${l.name}'s policy</a><a href="#dim-${d.id}">Every lab on this question</a></div>`;
    sel.lab = labId; sel.dim = dimId; mark();
  };
  const showDim = dimId => {
    const d = dimById[dimId];
    detail.innerHTML = `<h3>${d.short}</h3><p class="q">${d.q}</p><p>${fmt(d.why)}</p>
      <div class="cmp">${D.labs.map(l => `<div class="cr" style="grid-template-columns:minmax(0,1fr) auto"><b>${l.name}</b>${chip(l.cells[dimId][0])}</div>`).join("")}</div>
      <p class="small" style="margin-top:12px"><a href="#dim-${d.id}">Compare every lab on this question</a></p>`;
    sel.lab = null; sel.dim = dimId; mark();
  };
  const mark = () => app.querySelectorAll(".cell").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.lab === sel.lab && c.dataset.dim === sel.dim)));
  app.querySelector("table.m").addEventListener("click", e => {
    const c = e.target.closest(".cell"); if (c) return showCell(c.dataset.lab, c.dataset.dim);
    const h = e.target.closest("[data-dimh]"); if (h) showDim(h.dataset.dimh);
  });
  showCell("anthropic", "response");

  /* tripwire */
  const caps = [16, 27, 41, 55, 66, 79, 92], WARN = 60, LINE = 80;
  const states = {
    low: ["Release normally", "Tests show this model is well below the early-warning line. It ships with standard protections, and testing continues on the next one.", "#2b2b2b"],
    warn: ["Early warning: get ready", "Not dangerous yet, but the next model could jump past the line. Test harder now and have stronger safeguards ready before they're needed.", "#c98a00"],
    over: ["Danger line crossed: protect or pause", "The policy now requires stronger safeguards and security before release. If they aren't ready, the model should not ship and training may pause.", "#d4211a"]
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
    <p class="muted">Each takes 3 to 4 minutes. You'll make the call a lab would face, then see what the five real policies say. ${n ? `You've finished ${n} of ${D.scenarios.length}.` : "Start anywhere; Eval day is a good first one."}</p>
    ${cards()}
  </div></section>`;
}

function lab(id) {
  const l = labById[id]; if (!l) return home();
  app.innerHTML = `<section class="band"><div class="wrap">
    <p class="small"><a href="#home">Landscape</a> / ${l.name}</p>
    <div class="labhead"><div><h1>${l.name}: ${l.policy}</h1>
      <div class="facts"><span>${l.version}</span><span>${l.levels}</span></div></div>
      <div class="row"><a class="btn ghost" href="${esc(l.url)}" rel="noopener">Read the source</a><a class="btn" href="#compare" data-cmp="${l.id}">Compare</a></div></div>
    <p style="font-size:18px">${fmt(l.gist)}</p>
    <div class="dims">${D.dimensions.map(d => { const [n, t] = l.cells[d.id]; return `<div class="dim">
      <div><b><a href="#dim-${d.id}">${d.short}</a></b><div class="dq">${d.q}</div></div>
      <div>${chip(n)}</div>
      <div><p style="margin:0">${fmt(t)}</p><p class="dw">${fmt(d.why)}</p></div></div>`; }).join("")}</div>
  </div></section>`;
  app.querySelector("[data-cmp]").addEventListener("click", () => store.set("cmp", [l.id, l.id === "anthropic" ? "openai" : "anthropic"]));
}

function dim(id) {
  const d = dimById[id]; if (!d) return home();
  app.innerHTML = `<section class="band"><div class="wrap">
    <p class="small"><a href="#home">Landscape</a> / ${d.short}</p>
    <h1>${d.q}</h1>
    <p style="font-size:18px">${fmt(d.why)}</p>
    <div class="dims">${D.labs.map(l => { const [n, t] = l.cells[id]; return `<div class="dim">
      <div><b><a href="#lab-${l.id}">${l.name}</a></b><div class="dq">${l.policy}</div></div><div>${chip(n)}</div><div><p style="margin:0">${fmt(t)}</p></div></div>`; }).join("")}</div>
    <p class="row small" style="margin-top:16px">${D.dimensions.filter(x => x.id !== id).map(x => `<a href="#dim-${x.id}">${x.short}</a>`).join("")}</p>
  </div></section>`;
}

function compare() {
  const [a0, b0] = store.get("cmp", ["anthropic", "openai"]);
  const opt = v => D.labs.map(l => `<option value="${l.id}" ${l.id === v ? "selected" : ""}>${l.name}</option>`).join("");
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1>Compare two policies side by side</h1>
    <div class="pick"><label for="cmpA">First lab<select id="cmpA">${opt(a0)}</select></label>
      <label for="cmpB">Second lab<select id="cmpB">${opt(b0)}</select></label></div>
    <div id="cmpOut"></div></div></section>`;
  const A = document.getElementById("cmpA"), B = document.getElementById("cmpB"), out = document.getElementById("cmpOut");
  const r = () => {
    const a = labById[A.value], b = labById[B.value];
    store.set("cmp", [a.id, b.id]);
    const col = (l, d) => { const [n, t] = l.cells[d]; return `<td data-l="${l.name}">${chip(n)}<div>${fmt(t)}</div></td>`; };
    out.innerHTML = `<table class="c"><thead><tr><th></th><th>${a.name}</th><th>${b.name}</th></tr></thead><tbody>
      <tr><td>Policy</td><td data-l="${a.name}">${a.policy}<div class="small muted">${a.version}</div></td><td data-l="${b.name}">${b.policy}<div class="small muted">${b.version}</div></td></tr>
      <tr><td>Levels</td><td data-l="${a.name}">${a.levels}</td><td data-l="${b.name}">${b.levels}</td></tr>
      <tr><td>In short</td><td data-l="${a.name}">${fmt(a.gist)}</td><td data-l="${b.name}">${fmt(b.gist)}</td></tr>
      ${D.dimensions.map(d => `<tr><td>${d.short}<div class="small muted" style="font-weight:400">${d.q}</div></td>${col(a, d.id)}${col(b, d.id)}</tr>`).join("")}
    </tbody></table>
    <p class="small muted" style="margin-top:12px">Sources: <a href="${esc(a.url)}" rel="noopener">${a.policy}</a> · <a href="${esc(b.url)}" rel="noopener">${b.policy}</a></p>`;
  };
  A.addEventListener("change", r); B.addEventListener("change", r); r();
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
    <h1>About Tripwire</h1>
    <p style="font-size:18px">Responsible scaling policies are some of the most important documents in AI, and almost nobody reads them. They're long, technical, and different at every lab. Tripwire turns them into a comparison anyone can scan and scenarios anyone can feel.</p>
    <div class="about">
      <section><h2>How we rate</h2>
        <p>Each rating answers one question: <b>how specific and binding is this commitment?</b> It is not a safety score, and a lab can be specific about a weak promise.</p>
        <ul>${[4, 3, 2, 1].map(n => `<li>${chip(n)} ${D.ratings[n].desc}</li>`).join("")}</ul>
        <p>We rate the published document only, not whether a lab follows it in practice. That second question matters a great deal and needs separate evidence.</p>
      </section>
      <section><h2>Sources and versions</h2>
        <ul>${D.labs.map(l => `<li><a href="${esc(l.url)}" rel="noopener">${l.name}: ${l.policy}</a><br><span class="small muted">${l.version}</span></li>`).join("")}</ul>
        <p class="small muted">Content last reviewed ${fmtDate(D.reviewed)}. Status: ${D.status === "draft" ? "draft, awaiting independent check of every rating" : "checked"}.</p>
      </section>
      <section><h2>Staying current</h2>
        <p>The site that inspired this one stopped being updated. To avoid that, every fact here lives in one plain data file (<code>js/data.js</code>) with a version and source for each lab. Updating a rating is a one-line change anyone can propose, with the source quote, and each change is reviewed before it goes live.</p>
      </section>
      <section><h2>Credits and limits</h2>
        <p>Inspired by the landscape view of AI Lab Watch and the interactive demos of CivAI. Not affiliated with any AI lab. The scenarios use a fictional company, Lumen Labs; test numbers in them are illustrative. Policy summaries are simplified, so always check the source before quoting.</p>
      </section>
    </div>
  </div></section>`;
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
    const blocked = busy || (st && needs(st));
    go.disabled = blocked;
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
        <div class="v">${r.value}</div></div>`; }).join("")}
        <div class="key"><span>${st.note}</span></div></div>`);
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
      return add(`<div class="box"><h3 style="font-size:20px">${st.q}</h3><p class="small muted">Rating shown: ${d.short}</p><div class="cmp">${D.labs.map(l => `<div class="cr"><div><b><a href="#lab-${l.id}">${l.name}</a></b><br>${chip(l.cells[st.dim][0])}</div><div>${fmt(st.rows[l.id])}</div></div>`).join("")}</div></div>`);
    }
    if (st.type === "takeaway") {
      const idx = D.scenarios.indexOf(sc), nx = D.scenarios[(idx + 1) % D.scenarios.length];
      const d = done(); if (!d.includes(sc.id)) store.set("done", [...d, sc.id]);
      return add(`<div class="take"><h2>What to remember</h2><ul>${st.points.map(p => `<li>${fmt(p)}</li>`).join("")}</ul>
        <p class="small">See how the labs compare on: ${st.dims.map(x => `<a href="#dim-${x}">${dimById[x].short}</a>`).join(", ")}</p>
        <div class="row"><a class="btn" href="#s-${nx.id}" style="border-color:var(--sign-ink);background:var(--sign-ink);color:var(--sign)">Next: ${nx.title}</a><a href="#home">Back to the landscape</a></div></div>`);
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
let cleanup = null;
const routes = { home, scenarios, compare, glossary, about };
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  closePop();
  const h = location.hash.slice(1) || "home";
  let nav = h;
  if (routes[h]) routes[h]();
  else if (h.startsWith("lab-")) { lab(h.slice(4)); nav = "home"; }
  else if (h.startsWith("dim-")) { dim(h.slice(4)); nav = "home"; }
  else if (h.startsWith("s-")) { scenario(h.slice(2)); nav = "scenarios"; }
  else if (h === "landscape") { home(); nav = "home"; requestAnimationFrame(() => document.getElementById("landscape").scrollIntoView()); return mark(nav); }
  else { home(); nav = "home"; }
  scrollTo(0, 0);
  if (location.hash) app.focus({ preventScroll: true });
  mark(nav);
}
function mark(nav) { document.querySelectorAll("[data-nav]").forEach(a => a.dataset.nav === nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); }
document.getElementById("reviewed").textContent = fmtDate(D.reviewed);
if (D.status !== "draft") document.getElementById("draft").hidden = true;
addEventListener("hashchange", route);
route();
}
