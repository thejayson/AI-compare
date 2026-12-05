/* Content for the landscape, lab pages and comparison view.
   Everything a non-coder needs to update lives here: edit, open a pull request, done.

   Text may use {{term}} or {{term|shown words}} to link a glossary entry (see GLOSSARY below).
   Ratings measure how CONCRETE and BINDING a commitment is, not whether a lab is "safe":
     4 = specific  — clear trigger, clear required action, little room to reinterpret
     3 = partial   — a real commitment, but key parts are left to judgement
     2 = vague     — mentioned, with no clear trigger or required action
     1 = none      — not addressed in the framework
*/
window.RSP = window.RSP || {};

RSP.reviewed = "2026-12-05";
RSP.status = "draft"; // "draft" until every cell has been checked against its source by a second person

RSP.ratings = {
  4: { key: "specific", label: "Specific", sym: "●", desc: "Clear trigger and clear required action, little room to reinterpret." },
  3: { key: "partial",  label: "Partial",  sym: "◐", desc: "A real commitment, but key parts are left to the lab's judgement." },
  2: { key: "vague",    label: "Vague",    sym: "○", desc: "Mentioned, but with no clear trigger or required action." },
  1: { key: "none",     label: "Not addressed", sym: "–", desc: "The framework does not cover this." }
};

RSP.dimensions = [
  { id: "risks", short: "Risks covered", q: "Which dangers does the policy watch for?",
    why: "A policy only protects against what it measures. Most focus on weapons of mass harm, cyberattacks and AI systems that improve themselves or slip out of control." },
  { id: "thresholds", short: "Danger lines", q: "Is there a clear line that says 'this model is now dangerous'?",
    why: "These {{threshold|capability thresholds}} are the heart of every policy. A vague line is easy to argue your way past when a launch is on the line." },
  { id: "response", short: "What happens at the line", q: "What must the lab do once a model crosses the line?",
    why: "The promise that matters most: add {{safeguards|safeguards}} first, or stop. Look for 'will not deploy' rather than 'will consider'." },
  { id: "testing", short: "Testing", q: "How often, and how hard, do they test new models?",
    why: "A danger line is useless if nobody checks for it. Good policies say when testing happens and push models to their best effort ({{elicitation}})." },
  { id: "security", short: "Protecting the model", q: "How do they stop the model itself from being stolen?",
    why: "If someone steals the {{weights}}, every other safeguard can be switched off. Security has to grow with capability." },
  { id: "oversight", short: "Who decides", q: "Who signs off, and does anyone outside check?",
    why: "A promise checked only by the people who benefit from breaking it is weak. Look for named decision-makers, board oversight and outside review." },
  { id: "changes", short: "Changing the rules", q: "Can the lab loosen its own rules, and how?",
    why: "Every policy can be rewritten. What matters is the process, whether changes are public, and whether there is an exit ramp if competitors race ahead." }
];

RSP.labs = [
  {
    id: "anthropic", name: "Anthropic", policy: "Responsible Scaling Policy",
    version: "Version reviewed: 2.2 (May 2025)", levels: "AI Safety Levels: ASL-1 to ASL-4+",
    url: "https://www.anthropic.com/responsible-scaling-policy",
    gist: "Modelled on biosafety levels. Each jump in capability requires a matching jump in safeguards, and the lab commits not to deploy if it cannot meet them. First lab to publicly switch on a higher safety level (ASL-3, May 2025).",
    cells: {
      risks: [4, "Chemical, biological, radiological and nuclear weapons ({{cbrn|CBRN}}) and AI that can automate AI research ({{ai-rnd}}). Cyber abilities are tracked but are not yet a formal trigger."],
      thresholds: [4, "Named capability thresholds, e.g. a model that could significantly help someone with a basic science background build a CBRN weapon (CBRN-3), or fully automate the work of an entry-level AI researcher (AI R&D-4)."],
      response: [4, "Before deploying a model past a threshold, matching {{asl|ASL}} safeguards must be in place. If they can't be, the policy commits to not deploying and to restricting further training."],
      testing: [4, "A full assessment whenever a model is 'notably more capable' (defined by compute and time since the last test), written up in capability and safeguards reports."],
      security: [3, "The ASL-3 security standard aims to defend against most attackers, including organised criminal groups. Defence against well-resourced state attackers is deferred to later levels."],
      oversight: [3, "A named {{rso|Responsible Scaling Officer}} and the CEO approve decisions; the board and {{ltbt|Long-Term Benefit Trust}} are informed. Commits to outside review of procedural compliance; staff can report non-compliance anonymously."],
      changes: [3, "Changes need board approval after consulting the Trust. Allows lowering safeguards if a rival crosses a threshold without them, but only after publicly acknowledging it."]
    }
  },
  {
    id: "openai", name: "OpenAI", policy: "Preparedness Framework",
    version: "Version reviewed: 2 (April 2025)", levels: "Capability levels: High and Critical",
    url: "https://openai.com/index/updating-our-preparedness-framework/",
    gist: "Tracks three risk areas closely and several more as research. A model rated 'High' needs safeguards before release; 'Critical' needs safeguards even while it is being built.",
    cells: {
      risks: [4, "Tracked: biological and chemical, cybersecurity, AI self-improvement. Research categories include long-range autonomy, {{sandbagging}}, autonomous replication and undermining safeguards. Persuasion was moved out of the framework in v2."],
      thresholds: [4, "Each tracked category defines a High and a Critical level in plain terms, e.g. a model that could give meaningful help to novices creating known biological threats (High)."],
      response: [4, "High: safeguards must 'sufficiently minimise' the risk before deployment. Critical: safeguards are also required during further development."],
      testing: [3, "Automated 'scalable evaluations' on frontier models plus deeper studies when needed, summarised in capabilities and safeguards reports. Leaves much to internal judgement about when deep dives happen."],
      security: [2, "Security controls are listed among the safeguards for High models but without a defined standard or attacker level."],
      oversight: [3, "An internal {{sag|Safety Advisory Group}} reviews reports and advises leadership, which decides. A board committee can overturn decisions. Findings are published in {{system-card|system cards}}."],
      changes: [3, "May adjust requirements if another developer releases a high-risk system without comparable safeguards, after confirming the risk landscape changed and saying so publicly."]
    }
  },
  {
    id: "gdm", name: "Google DeepMind", policy: "Frontier Safety Framework",
    version: "Version reviewed: 3 (September 2025)", levels: "Critical Capability Levels (CCLs)",
    url: "https://deepmind.google/discover/blog/strengthening-our-frontier-safety-framework/",
    gist: "Defines Critical Capability Levels with early-warning 'alert thresholds' below them. Notable for covering harmful manipulation and AI models resisting human control. Several commitments are worded as what the lab 'will aim' to do.",
    cells: {
      risks: [4, "CBRN, cyber, harmful manipulation, machine-learning R&D, and {{misalignment}} (a model that could undermine human control)."],
      thresholds: [4, "{{ccl|Critical Capability Levels}} for each area, plus {{alert-threshold|alert thresholds}} that trigger a response plan before a CCL is reached."],
      response: [3, "A response plan applies security and deployment mitigations and a {{safety-case}} review before launch. Notes that some mitigations only work if other labs adopt them too, leaving room to proceed."],
      testing: [3, "Early-warning evaluations at a regular cadence during development and before deployment; detail on how hard models are pushed is limited."],
      security: [3, "Security levels mapped to each CCL, drawing on outside standards for protecting model weights; the specific level per risk is left partly open."],
      oversight: [3, "Internal safety councils review results and decisions. May share information with government authorities when a CCL is reached. No firm commitment to independent outside review."],
      changes: [2, "Reviewed at least once a year and updated as understanding improves; no public description of who approves changes."]
    }
  },
  {
    id: "meta", name: "Meta", policy: "Frontier AI Framework",
    version: "Version reviewed: 1 (February 2025)", levels: "Risk thresholds: Moderate, High, Critical",
    url: "https://ai.meta.com/static-resource/meta-frontier-ai-framework/",
    gist: "Built around releasing models openly. Asks whether a model would 'uniquely enable' a catastrophic scenario; if so it is kept internal or development stops.",
    cells: {
      risks: [3, "Cybersecurity and chemical and biological weapons only. Does not address AI that improves itself or escapes control."],
      thresholds: [3, "Outcome-based: High or Critical if the model would significantly or uniquely enable specific threat scenarios. Whether it does is judged by internal experts rather than set tests."],
      response: [4, "Critical: stop development and restrict access to a small group. High: do not release externally until risk is reduced to Moderate."],
      testing: [2, "Threat-modelling exercises and evaluations before release; little detail on frequency or how hard models are pushed."],
      security: [2, "Promises unspecified security protections for Critical models. Below High, models are usually released with {{open-weights|open weights}}, so theft is not the main concern."],
      oversight: [2, "Decisions rest with internal leadership. No outside review or named decision-maker."],
      changes: [2, "Will be updated as the science evolves; no process described."]
    }
  },
  {
    id: "xai", name: "xAI", policy: "Risk Management Framework",
    version: "Version reviewed: August 2025", levels: "Benchmark-based thresholds",
    url: "https://x.ai/",
    gist: "Leans mostly on public benchmark scores, for example how often a model answers restricted questions, plus refusal training and filters. Has been criticised by researchers as thin on what happens when a threshold is crossed.",
    cells: {
      risks: [3, "Malicious use (biological, chemical, cyber) and loss of control, including deceptive behaviour."],
      thresholds: [3, "Thresholds tied to scores on public benchmarks, such as answer rates on restricted questions and honesty tests. Concrete, but benchmarks can miss real-world ability."],
      response: [2, "Applies refusal training and filters; no commitment to pause development or withhold a model."],
      testing: [2, "Runs the listed benchmarks; little on cadence or {{elicitation}} effort."],
      security: [2, "General references to security measures, no defined standard."],
      oversight: [2, "Internal decision-making; no outside review described."],
      changes: [2, "Will be updated over time; no process described."]
    }
  }
];

RSP.glossary = {
  "rsp": ["Responsible Scaling Policy", "A lab's public rulebook for when an AI model is too risky to build or release without extra protections. Different labs use different names: Preparedness Framework, Frontier Safety Framework, and so on."],
  "frontier-model": ["Frontier model", "One of the most capable AI models in existence at a given time, the kind these policies are written for."],
  "threshold": ["Capability threshold", "A danger line: a level of ability (for example, giving real help to someone trying to make a bioweapon) at which a lab promises to respond with stronger protections or a pause."],
  "asl": ["AI Safety Level (ASL)", "Anthropic's ladder of protection levels, modelled on biosafety levels for labs handling dangerous germs. Higher ASL = stricter security and deployment rules."],
  "ccl": ["Critical Capability Level (CCL)", "Google DeepMind's name for a danger line. Reaching one triggers a response plan."],
  "alert-threshold": ["Alert threshold", "An early warning set below a danger line, so the lab has time to prepare protections before the line is actually crossed."],
  "eval": ["Evaluation (eval)", "A test that measures what a model can do, like an exam. Dangerous-capability evals check for skills such as hacking or weapons knowledge."],
  "elicitation": ["Elicitation", "Trying hard to get a model's best performance during testing, with good prompts, tools and fine-tuning. Weak elicitation can make a dangerous model look safe."],
  "uplift": ["Uplift", "How much extra a model helps someone compared with what they could already do with search engines and textbooks."],
  "red-team": ["Red-teaming", "Hiring people to attack a model on purpose, trying to make it do harmful things, so weaknesses are found before release."],
  "safeguards": ["Safeguards", "Protections around a model: filters, monitoring, access limits, security. They are what a lab adds when a model crosses a danger line."],
  "classifier": ["Classifier", "A second, smaller AI that watches conversations and blocks ones that look like attempts to get dangerous help."],
  "jailbreak": ["Jailbreak", "A trick prompt that gets a model to ignore its safety training, for example by role-play. A 'universal' jailbreak works on almost any question."],
  "weights": ["Model weights", "The billions of numbers that make up a trained AI model. Whoever has the weights has the model, and can remove its safety training."],
  "open-weights": ["Open weights", "Releasing a model's weights publicly so anyone can download, run and modify it. Good for research and competition; impossible to take back."],
  "exfiltration": ["Exfiltration", "Copying model weights out of the lab without permission, by hackers, insiders, or in theory by the AI itself."],
  "safety-case": ["Safety case", "A structured written argument, backed by evidence, that a system is safe enough for a particular use. Borrowed from aviation and nuclear power."],
  "sandbagging": ["Sandbagging", "When a model performs worse on purpose during tests, hiding what it can really do."],
  "ai-rnd": ["AI R&D threshold", "A danger line for AI that can do the work of AI researchers, which could make progress speed up faster than safety work can keep pace."],
  "misalignment": ["Misalignment", "When an AI pursues goals different from what its developers intended, possibly including hiding this or resisting correction."],
  "internal-deployment": ["Internal deployment", "Using a model inside the lab, for example to write code, before or instead of releasing it publicly. Still carries risk."],
  "sag": ["Safety Advisory Group", "OpenAI's internal group of leaders that reviews test results and recommends whether a model is safe to deploy."],
  "rso": ["Responsible Scaling Officer", "The Anthropic staff member accountable for making sure the policy is followed, with power to pause work."],
  "ltbt": ["Long-Term Benefit Trust", "An independent body at Anthropic that elects some board members and is consulted on policy changes."],
  "cbrn": ["CBRN", "Chemical, biological, radiological and nuclear weapons: the weapons of mass harm most policies focus on."],
  "safety-margin": ["Safety margin", "Testing before a model gets close to a line, because each new model can jump further than expected."],
  "system-card": ["System card", "A public report published with a model, describing its tests, risks and safeguards."],
  "effective-compute": ["Effective compute", "A measure of how much training a model has had, adjusted for better methods. Used as a trigger for re-testing."]
};
