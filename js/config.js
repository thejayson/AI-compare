/* Site settings that differ between deployments. See docs/FEEDBACK.md.

   feedback.endpoint          URL of the deployed feedback Worker (worker/). Leave "" until it's set up:
                              the form then opens a pre-filled GitHub issue instead (needs a GitHub account).
   feedback.turnstileSiteKey  Cloudflare Turnstile site key (public). Required once endpoint is set: the Worker refuses submissions without a valid token.
*/
window.RSP = window.RSP || {};
RSP.config = {
  repo: "thejayson/ai-safety-promises",
  discussions: "https://github.com/thejayson/ai-safety-promises/discussions/categories/ideas",
  feedback: {
    endpoint: "https://ai-safety-promises-feedback.jcjk7373.workers.dev",
    turnstileSiteKey: "0x4AAAAAAGheE6LdihswgKME"
  }
};
