# Tripwire: design document

A public website that explains AI labs' Responsible Scaling Policies (RSPs) to people who will never read one.

## The problem, and how each part of the design answers it

| Challenge | Design response |
|---|---|
| 1. RSPs are long and full of jargon | Every policy is cut down to **7 plain-language questions** (below). Each answer is 1–2 sentences. Jargon is kept only where needed, and every term opens a plain definition when you tap it (dotted underline), backed by a full glossary. |
| 2. It's hard for everyday AI users to picture what RSPs cover | **Interactive scenarios** in the CivAI style: you play a role (safety lead, chatbot user, engineer, board member) inside a fictional lab, make a decision, and get feedback. Each scenario starts from something the reader already knows (a chatbot refusal, a phishing email, a product launch). |
| 3. Nobody compares RSPs across labs | A **landscape grid** (labs × questions) in the AI Lab Watch style, readable in 10 seconds. Every scenario ends with a "what would each real policy require here?" panel, so you compare labs without trying to. There is also a side-by-side **Compare** view. |
| 4. AI Lab Watch's risk-assessment page is no longer maintained | All content lives in **one data file** (`js/data.js`) with a policy version, review date and source link for each lab. Updates are one-line pull requests. Ratings carry a draft or checked status, and the site shows when content was last reviewed. |

## Audience

- **Primary:** curious members of the public who use chatbots but have never heard of an RSP. They arrive from social media, news articles or a teacher, often on a phone, with a few minutes to spare.
- **Secondary:** journalists, students, policy staff and educators who need a quick, sourced comparison and a link to send people.

Design consequences: works on a 390px phone, no login, no build step, pages readable without reading the full RSPs, every claim links to its source.

## Information architecture

```
Landscape (home)
├── Tripwire explainer: slider-driven "how a policy reacts as models get stronger"
├── How it works in 4 steps (fire-safety analogy: detector → alarm → sprinklers → evacuate)
├── Landscape grid: 5 labs × 7 questions → detail panel
│     ├── Lab page (#lab-anthropic …): every question for one lab
│     └── Question page (#dim-response …): every lab on one question
├── Scenario cards
└── What these policies are and aren't (voluntary, catastrophe-focused, living documents)
Scenarios (#scenarios) → player (#s-eval-day …)
Compare (#compare): any two labs side by side
Glossary (#glossary): searchable
About (#about): rating rubric, sources and versions, how updates work, credits
```

Routing uses plain `#name` hashes so every view can be bookmarked and shared, and the site runs from any static host (GitHub Pages) or straight from the file.

## The seven questions (comparison dimensions)

Chosen so that a non-expert can understand what each one is asking, and so that each maps onto a part that every RSP actually has:

1. **Risks covered:** which dangers does the policy watch for?
2. **Danger lines:** is there a clear capability threshold?
3. **What happens at the line:** must the lab add safeguards first, or stop?
4. **Testing:** how often, and how hard, are models tested?
5. **Protecting the model:** how is theft of the weights prevented?
6. **Who decides:** named decision-makers, board oversight, outside review?
7. **Changing the rules:** amendment process and competitor exit-ramp clauses.

### Rating rubric

Ratings measure **how specific and binding** a commitment is, *not* how safe a lab is. That is deliberate. It is easier to defend against the text of the policy, it avoids the site turning into a league table, and it teaches the reader what to look for ("will not deploy" vs "will consider").

| Rating | Meaning |
|---|---|
| ● Specific | Clear trigger and clear required action, little room to reinterpret |
| ◐ Partial | A real commitment, but key parts are left to the lab's judgement |
| ○ Vague | Mentioned, but with no clear trigger or required action |
| – Not addressed | The framework does not cover it |

Colours use one blue ramp that stays readable for colour-blind users. Every rating is always shown with a symbol and a word as well as its colour.

## Scenario design

The scenarios follow CivAI's pattern: show, don't tell; the reader acts; reveal step by step.

Each scenario is a short sequence of typed steps (`say`, `chat`, `meter`, `choice`, `compare`, `quiz`, `takeaway`), defined as data in `js/scenarios.js`, so new scenarios need no code.

| Scenario | The reader is… | Concept they come away with | Dimensions |
|---|---|---|---|
| Eval day | the safety lead, with launch on Friday | Danger lines, early warnings, elicitation; "if in doubt, protect" | thresholds, response, testing |
| The innocent question | watching a chatbot conversation drift | Layered safeguards, jailbreaks, classifiers | response, risks |
| The stolen model | an engineer who gets a phishing email | Weights = the model; security must grow with capability; the open-weights trade-off | security |
| The overachieving assistant | supervising an AI research agent | AI R&D thresholds, internal deployment, sandbagging | risks, testing |
| The rival ships first | on a board call under competitive pressure | Exit-ramp clauses, amendment processes, what holds voluntary policies in place | changes, oversight |

Principles:
- **Fictional lab (Lumen Labs)** for the role-play, real labs only in the comparison panels. This keeps the scenarios fair and stops them dating.
- **Choices aren't simply right or wrong.** Feedback is graded as strong, partial or risky, because these are real trade-offs.
- **No harmful content.** Dangerous specifics are blacked out in the chats; the lesson is the mechanism, not the details.
- **Every scenario ends by pointing back to the landscape**, which closes the loop between feeling a concept and comparing labs on it.
- Progress is remembered on the reader's own device (localStorage) so scenario cards show ✓ Done.

## Visual design

- **Idea:** a hazard placard and an inspection report. Signal yellow (#ffd200), near-black ink, safety red for danger lines.
- **Signature graphic:** the *tripwire*. Model generations climb toward an early-warning line and a red danger line. A slider trains the next model, and a status panel shows what the policy now requires.
- **Type:** Archivo (signage-like) for headings, Inter for body text.
- Light and dark themes; respects `prefers-reduced-motion`; keyboard-accessible with visible focus; 44px tap targets; no sideways scrolling at 390px.

## Keeping it current (the AI Lab Watch lesson)

1. **One source of truth:** `js/data.js` holds labs, versions, source URLs, ratings with rationale, and the glossary.
2. **Status flag:** `RSP.status = "draft"` shows a site-wide banner until every cell has been checked by a second reviewer against a source quote.
3. **Proposed process:** a pull request template that asks for a source quote for each rating change; a quarterly review reminder; a scheduled link checker.
4. **Roadmap:**
   - Policy version timeline per lab ("what changed in v3").
   - More labs: Microsoft, Amazon, DeepSeek, Mistral, Naver, G42 (many signed the 2024 Seoul commitments).
   - A "does the lab follow it?" track, kept separate from the "what does it say?" ratings.
   - More scenarios: harmful manipulation, model autonomy/self-replication, whistleblowing.
   - Translations; embeddable widgets for journalists.

## Open items before public launch

- **Fact-check every cell and scenario comparison against the current published policies.** The draft was written without live access to the source documents. Version numbers, dates and the xAI source link especially need confirming, and some policies may have changed since.
- Have the ratings reviewed by an independent second reader, then flip `RSP.status` to `"checked"`.
- Usability test with 5 or more non-expert readers: can they explain what a danger line is after one scenario?
