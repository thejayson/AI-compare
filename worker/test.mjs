// Run: node worker/test.mjs   (no dependencies; mocks GitHub and Turnstile)
import worker, { buildIssue } from "./src/index.js";
import assert from "node:assert/strict";

const env = { GITHUB_REPO: "o/r", GITHUB_TOKEN: "t", TURNSTILE_SECRET: "s", ALLOWED_ORIGINS: "https://site.example" };
let calls = [];
globalThis.fetch = async (url, init) => {
  calls.push({ url, init });
  if (url.includes("turnstile")) return new Response(JSON.stringify({ success: init.body.get("response") === "good" }));
  return new Response(JSON.stringify({ html_url: "https://github.com/o/r/issues/1" }), { status: 201 });
};
const post = (body, origin = "https://site.example") => worker.fetch(new Request("https://w.example", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) }), env);
const ok = { type: "wrong-score", lab: "Meta", question: "Will they stop?", message: "The pause score is too high @someone see #12", source: "Page 4 says...", turnstile: "good" };

let r = await post(ok); assert.equal(r.status, 200); assert.equal((await r.json()).url, "https://github.com/o/r/issues/1");
const sent = JSON.parse(calls.at(-1).init.body);
assert.deepEqual(sent.labels, ["wrong-score", "from-site", "needs-triage"]);
assert.ok(sent.title.startsWith("[Wrong score] Meta: "));
assert.ok(!/@someone/.test(sent.body) && !/#12/.test(sent.body), "mentions and issue links neutralised");
assert.ok(sent.body.includes("> The pause score"), "message quoted");

calls = []; r = await post({ ...ok, turnstile: "bad" }); assert.equal(r.status, 400); assert.ok(!calls.some(c => c.url.includes("api.github.com")));
calls = []; r = await post({ ...ok, website: "spam" }); assert.equal(r.status, 200); assert.equal(calls.length, 0, "honeypot silently dropped");
r = await post(ok, "https://evil.example"); assert.equal(r.status, 403);
r = await post({ ...ok, message: "short" }); assert.equal(r.status, 400);
r = await post({ ...ok, type: "nonsense" }); assert.equal(r.status, 400);
r = await post({ ...ok, lab: "" }); assert.equal(r.status, 400);
r = await worker.fetch(new Request("https://w.example", { method: "OPTIONS", headers: { Origin: "https://site.example" } }), env); assert.equal(r.status, 204);
assert.equal(r.headers.get("Access-Control-Allow-Origin"), "https://site.example");
assert.ok(buildIssue({ type: "feedback", message: "x".repeat(300), source: "", lab: "", question: "", page: "" }).title.length < 90);
console.log("worker tests passed");
