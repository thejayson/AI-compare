# AI-compare: Tripwire

Compare AI labs' Responsible Scaling Policies, explained for the general public.

- **Landscape:** a grid of 5 labs × 7 plain-language questions, rated by how specific and binding each commitment is.
- **Scenarios:** five short interactive role-plays (eval day, jailbreaks, stolen weights, AI research agents, competitive pressure) that end by comparing what each real policy requires.
- **Compare, Glossary, About:** side-by-side view, searchable jargon buster, rubric and sources.

Design rationale: [docs/DESIGN.md](docs/DESIGN.md).

## Run it

Static HTML/CSS/JS with no build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

To host it, enable GitHub Pages on the repository root.

## Update content

| What | Where |
|---|---|
| Labs, policy versions, sources, ratings, glossary | `js/data.js` |
| Scenarios | `js/scenarios.js` |
| Layout and views | `js/app.js`, `css/site.css` |

Text can link glossary terms with `{{term}}` or `{{term|shown words}}`. Every rating change should cite a quote from the source policy.

> Status: **draft**. Summaries still need checking against each lab's current published policy before public launch.
