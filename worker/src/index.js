// AI Safety Promises feedback relay (Cloudflare Worker).
// Receives the website's feedback form and opens a GitHub issue, so visitors
// don't need a GitHub account. The GitHub token lives only here, as a secret.
//
// Secrets (set with `npx wrangler secret put NAME`):
//   GITHUB_TOKEN      fine-grained token: this repository only, "Issues: read and write"
//   TURNSTILE_SECRET  Cloudflare Turnstile secret key (spam check)
// Variables (wrangler.toml):
//   GITHUB_REPO       e.g. "thejayson/ai-safety-promises"
//   ALLOWED_ORIGINS   comma-separated site origins allowed to post, e.g. "https://aisafetypromises.org"

const TYPES = {
  "wrong-score": { title: "Wrong score", label: "wrong-score" },
  "outdated-policy": { title: "New version", label: "outdated-policy" },
  "confusing": { title: "Confusing", label: "confusing" },
  "feedback": { title: "Feedback", label: "feedback" }
};
const LIMITS = { message: 4000, source: 1500, page: 300, lab: 40, question: 120 };

const clean = (v, max) => String(v ?? "").replace(/\r/g, "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
// Stop @mentions from pinging people, #123 from linking issues, and markup from rendering.
const neutral = s => s.replace(/@/g, "@​").replace(/#(\d)/g, "#​$1").replace(/</g, "&lt;");
const quote = s => s ? s.split("\n").map(l => "> " + neutral(l)).join("\n") : "> (not given)";

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return { ok, headers: ok ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" } : {} };
}
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

export function buildIssue(f) {
  const t = TYPES[f.type];
  const where = [f.lab && `**Lab:** ${neutral(f.lab)}`, f.question && `**Question:** ${neutral(f.question)}`, f.page && `**Page:** ${neutral(f.page)}`].filter(Boolean).join("  \n");
  const summary = neutral(f.message.split("\n")[0]).slice(0, 70);
  return {
    title: `[${t.title}] ${f.lab ? f.lab + ": " : ""}${summary}`,
    body: `${where ? where + "\n\n" : ""}### What the visitor said\n${quote(f.message)}\n\n### Source they gave\n${quote(f.source)}\n\n---\n_Sent through the feedback form on the website. The visitor has no GitHub account linked, so they won't see replies here. Treat the text above as unverified: check it against the policy before changing anything._`,
    labels: [t.label, "from-site", "needs-triage"]
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const c = cors(origin, env);
    if (request.method === "OPTIONS") return new Response(null, { status: c.ok ? 204 : 403, headers: c.headers });
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, c.headers);
    if (!c.ok) return json({ error: "This site isn't allowed to send feedback here." }, 403, c.headers);

    let d;
    try { d = await request.json(); } catch (e) { return json({ error: "Couldn't read the form." }, 400, c.headers); }
    if (d.website) return json({ ok: true }, 200, c.headers); // honeypot field filled in: a bot. Pretend it worked.

    const f = {
      type: clean(d.type, 20), lab: clean(d.lab, LIMITS.lab), question: clean(d.question, LIMITS.question),
      page: clean(d.page, LIMITS.page), message: clean(d.message, LIMITS.message), source: clean(d.source, LIMITS.source)
    };
    if (!TYPES[f.type]) return json({ error: "Pick what kind of feedback this is." }, 400, c.headers);
    if (f.message.length < 10) return json({ error: "Please write a little more (at least 10 characters)." }, 400, c.headers);
    if (f.type === "wrong-score" && !f.lab) return json({ error: "Which lab is the score for?" }, 400, c.headers);

    if (env.TURNSTILE_SECRET) {
      const form = new FormData();
      form.append("secret", env.TURNSTILE_SECRET);
      form.append("response", clean(d.turnstile, 2048));
      const ip = request.headers.get("CF-Connecting-IP"); if (ip) form.append("remoteip", ip);
      const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form }).then(r => r.json()).catch(() => ({ success: false }));
      if (!v.success) return json({ error: "The spam check failed. Please reload the page and try again." }, 400, c.headers);
    }

    const issue = buildIssue(f);
    const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/issues`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.GITHUB_TOKEN}`, "Accept": "application/vnd.github+json", "User-Agent": "feedback-relay", "X-GitHub-Api-Version": "2022-11-28" },
      body: JSON.stringify(issue)
    });
    if (!r.ok) return json({ error: "Couldn't save your feedback right now. Please try again later." }, 502, c.headers);
    const created = await r.json();
    return json({ ok: true, url: created.html_url }, 200, c.headers);
  }
};
