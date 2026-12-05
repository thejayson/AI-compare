/* Site settings that differ between deployments. See docs/FEEDBACK.md.

   feedback.endpoint          URL of the deployed feedback Worker (worker/). Leave "" until it's set up:
                              the form then opens a pre-filled GitHub issue instead (needs a GitHub account).
   feedback.turnstileSiteKey  Cloudflare Turnstile site key (public). Leave "" if the Worker has no TURNSTILE_SECRET.
*/
window.RSP = window.RSP || {};
RSP.config = {
  repo: "thejayson/AI-compare",
  discussions: "https://github.com/thejayson/AI-compare/discussions/categories/ideas",
  feedback: {
    endpoint: "",
    turnstileSiteKey: ""
  }
};
