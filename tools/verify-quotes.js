// Checks that every quote in js/data.js appears word for word in the source policy text.
// 1. Save each policy as plain text (e.g. `pdftotext policy.pdf anthropic.txt`).
// 2. Run: node tools/verify-quotes.js anthropic=anthropic.txt openai=openai.txt gdm=gdm.txt meta=meta.txt xai=xai.txt
//    (several files for one lab: anthropic=a.txt,b.txt)
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "data.js"), "utf8"), ctx);
const RSP = ctx.RSP;
const src = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.split("="); return [k, v.split(",")]; }));
// Zero-width characters and NBSPs become spaces; single capital letters on their own line (PDF drop caps) are dropped.
const norm = s => s.replace(/[\u200b\u200c\u200d\u2060\ufeff\u00a0]/g, " ").replace(/\s+/g, " ").trim();
let bad = 0, n = 0, missing = 0;
for (const l of RSP.labs) {
  for (const d of RSP.dimensions) if (!l.cells[d.id]) { console.log("MISSING CELL", l.id, d.id); missing++; }
  if (!src[l.id]) { console.log(`(no source text given for ${l.id}; skipping its quotes)`); continue; }
  const t = norm(src[l.id].map(f => fs.readFileSync(f, "utf8").split("\n").filter(x => !/^\s*[A-Z]\s*$/.test(x)).join("\n")).join(" "));
  for (const d of RSP.dimensions) {
    const c = l.cells[d.id];
    if (c && c[2]) { n++; if (!t.includes(norm(c[2]))) { bad++; console.log("NOT FOUND", l.id, d.id, "|", c[2]); } }
  }
}
console.log(`${n} quotes checked, ${bad} not found, ${missing} missing cells`);
process.exit(bad || missing ? 1 : 0);
