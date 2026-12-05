# AI Safety Promises

What AI companies promised to do if their AI gets dangerous, compared.

**Live site:** https://thejayson.github.io/ai-safety-promises/

The responsible scaling policies of Anthropic, OpenAI, Google DeepMind, Meta and xAI, explained and compared for the general public.

- **Journeys:** pick the worry you care about most (mass harm, hacking and stolen models, AI acting on its own, accountability, manipulation). Learn three key ideas with reflection questions, compare the five labs, write a reflection, pick an action for today, then try another journey.
- **Comparison framework:** METR's five RSP components, broken into 17 questions. Each question is defined by **the bar**, the most any policy does, and every lab is scored against it so the gaps show. New questions are added when a policy introduces something new.
- **What changed:** each lab's policy versions compared with the ones before, with every change tagged stronger, weaker, new or changed.
- **Scenarios, glossary, method:** CivAI-style role-plays, a plain-English jargon buster, and how the scoring works.

Design rationale and the framework rules: [docs/DESIGN.md](docs/DESIGN.md). Feedback form, issue forms and Discussions: [docs/FEEDBACK.md](docs/FEEDBACK.md).

## Hosting

The site is served by GitHub Pages from the root of the `main` branch (Settings → Pages → Deploy from a branch → `main` / root). Every merge to `main` redeploys it within a minute or two. The empty `.nojekyll` file tells Pages to serve the files as they are.

## Run it locally

Static HTML, CSS and JavaScript, with no build step. Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

## Update content

| What | Where |
|---|---|
| Labs, versions and changes, dimensions, scores, quotes, glossary | `js/data.js` |
| Personas, concepts, reflection questions, actions | `js/journeys.js` |
| Scenarios | `js/scenarios.js` |
| Views | `js/app.js`, `css/site.css` |
| Feedback form settings | `js/config.js` (Worker in `worker/`) |

When a policy changes, follow "When a policy changes" in `docs/DESIGN.md`. Then check every quote against the source text:

```bash
node tools/verify-quotes.js anthropic=anthropic.txt openai=openai.txt gdm=gdm.txt meta=meta.txt xai=xai.txt
```

> Status: **draft**. Policy versions were checked on 5 Dec 2026 and all 73 quotes verify, but the scores still need an independent second review.
