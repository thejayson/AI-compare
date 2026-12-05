// Run: node worker/test.mjs   (no dependencies; mocks GitHub and Turnstile)
import worker, { buildIssue } from "./src/index.js";
import assert from "node:assert/strict";

const env = { GITHUB_REPO: "o/r", GITHUB_TOKEN: "t", TURNSTILE_SECRET: "s", TURNSTILE_HOSTNAMES: "site.example", ALLOWED_ORIGINS: "https://site.example" };
let calls = [], redeemed = new Set(), siteverifyDown = false;
// Fake siteverify: each token works once. "good*" tokens were made on site.example with the
// "feedback" action; "wrongaction" and "wronghost" tokens weren't.
globalThis.fetch = async (url, init) => {
  calls.push({ url, init });
  if (url.includes("turnstile")) {
    if (siteverifyDown) return new Response("oops", { status: 500 });
    const tok = init.body.get("response"), first = !redeemed.has(tok); redeemed.add(tok);
    assert.equal(init.body.get("secret"), "s");
    return new Response(JSON.stringify(first && tok !== "bad"
      ? { success: true, action: tok === "wrongaction" ? "signup" : "feedback", hostname: tok === "wronghost" ? "evil.example" : "site.example" }
      : { success: false, "error-codes": [first ? "invalid-input-response" : "timeout-or-duplicate"] }));
  }
  return new Response(JSON.stringify({ html_url: "https://github.com/o/r/issues/1" }), { status: 201 });
};
let n = 0; const fresh = () => "good" + (++n);
const post = (body, origin = "https://site.example", e = env) => worker.fetch(new Request("https://w.example", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ turnstile: fresh(), ...body }) }), e);
const ok = { type: "wrong-score", lab: "Meta", question: "Will they stop?", message: "The pause score is too high @someone see #12", source: "Page 4 says..." };
const noIssue = async (body, e, why) => { calls = []; const r = await post(body, undefined, e); assert.equal(r.status, 403, why); assert.ok(!calls.some(c => c.url.includes("api.github.com")), why); };

let r = await post(ok); assert.equal(r.status, 200); assert.equal((await r.json()).url, "https://github.com/o/r/issues/1");
const sent = JSON.parse(calls.at(-1).init.body);
assert.deepEqual(sent.labels, ["wrong-score", "from-site", "needs-triage"]);
assert.ok(sent.title.startsWith("[Wrong score] Meta: "));
assert.ok(!/@someone/.test(sent.body) && !/#12/.test(sent.body), "mentions and issue links neutralised");
assert.ok(sent.body.includes("> The pause score"), "message quoted");

await noIssue({ ...ok, turnstile: "bad" }, env, "invalid token");
r = await post({ ...ok, turnstile: "replayme" }); assert.equal(r.status, 200);
await noIssue({ ...ok, turnstile: "replayme" }, env, "replayed token refused");
await noIssue({ ...ok, turnstile: "wrongaction" }, env, "wrong action");
await noIssue({ ...ok, turnstile: "wronghost" }, env, "wrong hostname");
await noIssue({ ...ok, turnstile: "" }, env, "missing token");
await noIssue({ ...ok, turnstile: "x".repeat(2049) }, env, "oversized token");
await noIssue(ok, { ...env, TURNSTILE_SECRET: "" }, "no secret: fail closed");
await noIssue(ok, { ...env, TURNSTILE_HOSTNAMES: "" }, "no hostname list: fail closed");
siteverifyDown = true; await noIssue(ok, env, "siteverify unreachable: fail closed"); siteverifyDown = false;
calls = []; r = await post({ ...ok, website: "spam" }); assert.equal(r.status, 200); assert.equal(calls.length, 0, "honeypot silently dropped");
r = await post(ok, "https://evil.example"); assert.equal(r.status, 403);
r = await post({ ...ok, message: "short" }); assert.equal(r.status, 400);
r = await post({ ...ok, type: "nonsense" }); assert.equal(r.status, 400);
r = await post({ ...ok, lab: "" }); assert.equal(r.status, 400);
r = await worker.fetch(new Request("https://w.example", { method: "OPTIONS", headers: { Origin: "https://site.example" } }), env); assert.equal(r.status, 204);
assert.equal(r.headers.get("Access-Control-Allow-Origin"), "https://site.example");
assert.ok(buildIssue({ type: "feedback", message: "x".repeat(300), source: "", lab: "", question: "", page: "" }).title.length < 90);
console.log("worker tests passed");
