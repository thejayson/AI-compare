# AI Safety Promises: design document

A public website that explains AI labs' Responsible Scaling Policies (RSPs) to people who will never read one.

## The problem, and how the design answers it

| Challenge | Design response |
|---|---|
| 1. RSPs are long and full of jargon | Each journey teaches only three ideas, in plain words with an everyday example. Every term opens a definition when tapped, backed by a searchable glossary. |
| 2. It's hard for everyday users to relate to them | The site starts from **what worries you** (five personas), not from the documents. Reflection questions and CivAI-style role-play scenarios make the ideas personal. |
| 3. Nobody compares RSPs | Comparison is built into every journey, and a full grid scores every lab against **the bar**: the most any of the five policies does. That shows gaps, not just differences. |
| 4. AI Lab Watch's risk-assessment page is no longer maintained | One data file, a version history per lab, a framework change log, verified quotes, and a review date on every page. |

## The user journey

```
1. Choose a worry      home: 5 persona cards
2. Learn the ideas     #j-<persona>-learn    3 concepts, each with a reflection question
3. Compare the labs    #j-<persona>-compare  guess who sets the bar → grid of the persona's questions
                                             → biggest gaps → what changed recently
4. Reflect and act     #j-<persona>-reflect  what surprised you, which gap matters, why;
                                             action checklist; editable message to send
5. Go again            #j-<persona>-done     summary to copy, then the persona cards again
                                             (completed ones are ticked)
```

Personas (in `js/journeys.js`): AI helping cause mass harm; AI-powered hacking and stolen models; AI acting on its own; who keeps AI companies honest; AI manipulating people at scale. Reflections are stored only in the browser (localStorage, prefix `tripwire:`).

Other views: `#framework` (full grid with component filter and "show only gaps"), `#changes` (every version change, filterable), `#lab-<id>` (scores plus version timeline), `#dim-<id>` (every lab on one question, plus its history), `#scenarios` and `#s-<id>`, `#glossary`, `#about` (method).

## The comparison framework

### Level 1: METR's five components (fixed)

From METR's 2023 description of a good RSP: **Limits**, **Protections**, **Evaluation**, **Response**, **Accountability**.

### Level 2: dimensions (extensible)

Each dimension is a question under one component, defined by **the bar**, the strongest practice found in any current policy, with a note on its origin. There are 17 today:

| Component | Dimensions |
|---|---|
| Limits | risks covered, clear danger lines, early warning |
| Protections | misuse safeguards, model security, AI used inside the lab |
| Evaluation | when testing happens, testing the worst case, outside testers |
| Response | will they stop?, no release without safeguards, if rivals race ahead |
| Accountability | who decides, independent review, public reporting, staff can speak up, changing the rules |

### Scores (relative to the bar)

| Score | Meaning |
|---|---|
| 3 Sets the bar | This policy does the most here |
| 2 Partway | A real commitment, clearly short of the best |
| 1 Weak | Mentioned, but vague, optional or easy to sidestep |
| 0 Not addressed | The current policy does not cover it |

We score what the text says, not whether labs follow it. Each cell has a plain summary and, where possible, a verbatim quote. All quotes were checked against the source text with `tools/verify-quotes.js`.

### Version comparison

Each lab has `versions: [{v, date, url, changes: [[direction, dimensionId, text]]}]`, where direction is `stronger`, `weaker`, `new` or `mixed`. Changes appear on the lab page, the dimension page, the journey's compare step and `#changes`.

### When a policy changes

1. Add the new version and its changes to the lab's `versions` array, and update `version`, `date`, `url` and any affected `cells`.
2. If the policy now does something none of the others do, **add a dimension** (`id`, `comp`, `short`, `q`, `bar`, `origin`), score every lab, and add a line to `frameworkLog`. Until every lab is scored, the comparison page shows a warning and missing cells show as "Not addressed".
3. If it raises an existing bar, rewrite `bar` and rescore the others.
4. Run `node tools/verify-quotes.js <source texts>` and update `RSP.reviewed`.

## Policies compared (checked 5 Dec 2026)

| Lab | Current version | Note |
|---|---|---|
| Anthropic | Responsible Scaling Policy 3.4 (8 Jul 2026) | |
| OpenAI | Preparedness Framework 2 (15 Apr 2025) | still current |
| Google DeepMind | Frontier Safety Framework 3.1 (17 Apr 2026) | newer than the 2.0 link we started from |
| Meta | Superintelligence Scaling Framework 2.1 (2 Oct 2026) | renamed from Advanced AI Scaling Framework v2 |
| xAI | Frontier AI Framework (30 Jun 2026, no version number) | replaced the Aug 2025 Risk Management Framework, by way of a Dec 2025 edition |

## Feedback

Visitors send feedback through `#feedback` (or the "Flag a problem" links next to scores). It becomes a labelled GitHub issue via a Cloudflare Worker. Ideas and votes live in GitHub Discussions. The weekly check triages open issues. See [FEEDBACK.md](FEEDBACK.md).

## Monitoring for new versions

A weekly scheduled task checks each lab's policy page for a new version. When it finds one, it reads the new document, compares it with the version on the site, tags the changes, rescores, adds a dimension if the new version goes beyond an existing bar, checks quotes with `tools/verify-quotes.js`, and opens a pull request for review. `js/data.js` records the URL of each current version; the sources it checks are:

| Lab | Where new versions appear |
|---|---|
| Anthropic | anthropic.com/responsible-scaling-policy (PDFs on assets.claude.com) |
| OpenAI | openai.com/safety (Preparedness Framework PDFs on cdn.openai.com) |
| Google DeepMind | deepmind.google/discover/blog and the Frontier Safety Framework page |
| Meta | ai.meta.com and research.meta.ai |
| xAI | x.ai/safety (PDFs on data.x.ai and media.x.ai) |

## Scenario design

Typed steps (`say`, `chat`, `meter`, `choice`, `quiz`, `compare`, `takeaway`) defined as data in `js/scenarios.js`. Each journey links to one scenario. The scenarios use a fictional lab (Lumen Labs) and contain no harmful details. Choices are graded as strong, partial or risky.

## Visual design

Hazard placard and inspection report: signal yellow, near-black ink, safety red. Archivo and Inter fonts. Scores use a single blue ramp plus a symbol and a word. Light and dark themes; reduced motion is respected; 44px tap targets; no sideways scroll at 390px.

## Open items before launch

- An independent second reviewer checks every score, then `RSP.status` is set to `"checked"`.
- Usability test with 5 or more non-experts, each completing one journey.
- More labs (Microsoft, Amazon), and a separate "does the lab follow it?" track.
