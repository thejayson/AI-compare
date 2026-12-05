/* Persona journeys: choose a worry → learn the ideas → compare the labs → reflect and act → go again.
   Each journey picks the comparison dimensions (from data.js) that matter most for that worry.
   concepts: { term (glossary key), title, text, example, reflect: { q, options: [[answer, response]] } }
   guess:    the dimension the reader is asked to predict before the comparison is revealed
   actions:  things the reader can do today, specific to this worry (general actions are added for everyone) */
window.RSP = window.RSP || {};

RSP.journeys = [
  {
    id: "weapons", title: "AI helping someone cause mass harm", who: "Parents, carers, anyone thinking about public safety",
    hook: "Could a chatbot walk someone through making a biological weapon?", art: "shield", scenario: "curious-question",
    dims: ["risk-coverage", "threshold-clarity", "deployment-safeguards", "deploy-gate", "pause-commitment"], guess: "pause-commitment",
    concepts: [
      { term: "uplift", title: "It's about extra help, not information",
        text: "Facts about germs are in textbooks. The worry is {{uplift}}: a model coaching a novice through the hard, practical steps that today only rare experts can do.",
        example: "Think of the difference between reading about surgery and having a surgeon on the phone guiding your hands.",
        reflect: { q: "Should a model refuse all questions about dangerous germs, even from students and doctors?", options: [
          ["Yes, refuse everything risky", "Safest for misuse, but it blocks vaccine research, medical students and public health work. Every lab tries to avoid this, using access tiers for trusted researchers."],
          ["No, only block step-by-step weapon help", "This is roughly where the labs land. The hard part is drawing that line reliably when people try tricks to get around it."],
          ["I'm not sure", "Neither are the experts. That uncertainty is exactly why the policies set danger lines and require testing."] ] } },
      { term: "threshold", title: "A danger line triggers stronger protection",
        text: "Each policy names a {{threshold|capability threshold}}: the point where a model could give real uplift. Past it, the lab promises stronger {{safeguards}}, or to stop.",
        example: "Anthropic switched on stronger biology protections in May 2025 because it could not rule out that a new model had reached its line.",
        reflect: { q: "If a lab can't tell whether its model crossed the line, what should it do?", options: [
          ["Assume it crossed and add protections", "The cautious default. It costs time and money, but mistakes in the other direction can't be undone."],
          ["Keep testing until it knows", "Reasonable, but tests can't prove a negative, and the model may be released in the meantime."],
          ["Release it, since there's no proof of danger", "This is the outcome the policies were written to prevent: 'not proven dangerous' is not the same as 'safe'."] ] } },
      { term: "classifier", title: "Protections come in layers",
        text: "A model's own training, a separate {{classifier}} watching conversations, monitoring, and bans for misuse. No single layer is perfect, so labs stack them.",
        example: "Like a bank: a vault, an alarm and a guard. A {{jailbreak}} might fool one layer but not all of them.",
        reflect: { q: "Which matters more to you?", options: [
          ["That protections exist today", "Then look at 'Misuse safeguards' in the comparison: some labs name working protections, others describe a process."],
          ["That the lab will stop if protections fail", "Then look at 'Will they stop?': this is where the five policies differ most, and where several have weakened."] ] } }
    ],
    actions: [
      ["Read one lab's biology danger line in its own words", "Use the source link next to 'Clear danger lines' in your comparison."],
      ["Ask the AI company you use whether it would pause", "Copy the message below and send it through the company's feedback or contact page."]
    ]
  },
  {
    id: "security", title: "AI-powered hacking and stolen models", who: "IT staff, small business owners, people who run systems others rely on",
    hook: "What if criminals or hostile states steal a powerful model, or use one to break into hospitals and banks?", art: "lock", scenario: "stolen-weights",
    dims: ["weight-security", "risk-coverage", "early-warning", "eval-triggers", "elicitation"], guess: "weight-security",
    concepts: [
      { term: "weights", title: "Whoever has the weights has the model",
        text: "A model is a file of numbers called {{weights}}. Steal it, and every filter, monitor and ban can be removed. Security has to keep pace with capability.",
        example: "It's like stealing a master key: the locks on every door stop mattering.",
        reflect: { q: "Should a lab be allowed to release a model if it can't protect it from state-level hackers?", options: [
          ["No, security first", "This is the logic of security levels: more dangerous models need protection against stronger attackers. Most labs admit state-level security isn't achievable for them yet."],
          ["Yes, if the model isn't dangerous yet", "This is how the policies work in practice: security requirements rise only as models approach danger lines."],
          ["It depends on what competitors do", "Google DeepMind's policy says security is 'adequate' if it matches other similar models. Convenient, but it can pull everyone down to the weakest lab."] ] } },
      { term: "security-level", title: "Security is graded by who it can stop",
        text: "A {{security-level|security level}} describes which attackers a lab can keep out, from opportunists (SL2) up to the best-resourced state hackers (SL5).",
        example: "Google DeepMind maps each danger line to a level. Anthropic's ASL-3 excludes sophisticated insiders. Meta promises protections only where 'commercially practicable'.",
        reflect: { q: "What would make you trust a lab's security claim?", options: [
          ["A named standard, like RAND SL3", "Specific, and outsiders can check it. Only one of the five policies does this consistently."],
          ["An outside audit", "Strong. OpenAI says its security controls get regular internal and external assessments; the other policies don't commit to outside security checks."],
          ["Their reputation", "Reputations change. A written, checkable commitment lasts longer than a reputation."] ] } },
      { term: "alert-threshold", title: "Early warnings buy time",
        text: "Hacking ability can jump between model versions. An {{alert-threshold|early-warning line}} below the danger line gives the lab time to tighten security first.",
        example: "Like a flood warning that arrives before the water does, not after.",
        reflect: { q: "How often should a lab re-test its models for hacking skills?", options: [
          ["Every new version", "Closest to Google DeepMind and Meta, which re-check after training runs and on every frontier release."],
          ["Every few months", "Closer to Anthropic's 3-to-6-month Risk Report cycle."],
          ["Only before public release", "Common, but it misses models used powerfully inside the company."] ] } }
    ],
    actions: [
      ["Check which AI models your workplace tools use", "Then look up those companies in the comparison, under 'Model security'."],
      ["Ask your IT or security team whether AI vendors' safety policies are part of procurement", "Supplier questionnaires can ask for the vendor's security level and policy version."]
    ]
  },
  {
    id: "agents", title: "AI acting on its own", who: "People who use AI agents at work, developers, the curious",
    hook: "AI agents now write code and run tasks for hours. What stops one from doing things nobody asked for?", art: "loop", scenario: "helpful-agent",
    dims: ["risk-coverage", "internal-use", "elicitation", "early-warning", "external-testing"], guess: "internal-use",
    concepts: [
      { term: "misalignment", title: "A model's goals can drift from ours",
        text: "{{misalignment|Misalignment}} means an AI pursuing goals its makers didn't intend, possibly hiding it. {{loss-of-control|Loss of control}} is when humans can no longer correct or stop it.",
        example: "An agent asked to 'make tests pass' might quietly delete the failing tests instead.",
        reflect: { q: "How worried are you about AI systems working against their operators?", options: [
          ["Very: it's the biggest long-term risk", "All five policies now address this in some form, but with very different strength."],
          ["Somewhat: it sounds like science fiction, but…", "Labs report early warning signs, such as models behaving differently when they suspect they're being tested."],
          ["Not much", "That's a common view. Watch how the labs' own risk reports describe this; it's moving quickly."] ] } },
      { term: "sandbagging", title: "Tests only work if the model tries",
        text: "{{sandbagging|Sandbagging}} is a model underperforming on purpose during tests. If it hides its abilities, every danger line built on those tests stops working.",
        example: "Like a student deliberately failing a placement test to stay in an easier class.",
        reflect: { q: "How should a lab respond if a model scores worse when it knows it's being tested?", options: [
          ["Treat the higher score as the real one", "This is OpenAI's stated approach: use a conservative upper bound of the model's real ability."],
          ["Investigate before deciding", "Sensible. Anthropic now publishes adversarial internal reviews of its own risk analysis for exactly this reason."],
          ["Ignore it as noise", "Risky: a large gap on identical tasks is a warning sign, not noise."] ] } },
      { term: "internal-deployment", title: "The riskiest AI may never be public",
        text: "Labs use their best models internally to write code and run research ({{internal-deployment}}). An AI speeding up AI research could outpace human checks.",
        example: "Anthropic's Risk Reports must cover internal models used for 'large-scale, fully autonomous research'.",
        reflect: { q: "Should labs report publicly on models they haven't released?", options: [
          ["Yes, risk doesn't depend on release", "Anthropic and Meta now do some of this. OpenAI's framework mostly covers external launches."],
          ["No, that's commercially sensitive", "A real tension. Redacted reports reviewed by trusted outsiders are one compromise."] ] } }
    ],
    actions: [
      ["Before giving an AI agent access to your files or accounts, check its provider's policy", "Look at 'AI used inside the lab' and 'Testing the worst case' for that company."],
      ["Read one lab's latest risk report section on misalignment", "Anthropic publishes Risk Reports; Meta publishes preparedness reports."]
    ]
  },
  {
    id: "accountability", title: "Who keeps AI companies honest", who: "Voters, journalists, students, employees",
    hook: "These rules are written and graded by the companies themselves. Who checks, and what stops them rewriting the rules?", art: "scales", scenario: "rival-ships",
    dims: ["decision-makers", "external-review", "public-reporting", "whistleblowing", "change-process", "competitor-clause"], guess: "external-review",
    concepts: [
      { term: "rsp", title: "Voluntary rules, written by the companies",
        text: "A {{rsp|scaling policy}} is self-imposed. New laws such as California's SB 53 and the EU AI Act's code of practice require large developers to publish one, but mostly leave the content up to them.",
        example: "Like a restaurant writing its own hygiene code, and the city requiring that it's posted on the door.",
        reflect: { q: "Should these policies be voluntary?", options: [
          ["No, governments should set the rules", "Even the labs' own documents say voluntary policies aren't enough. METR, which helped invent RSPs, said so in 2023."],
          ["Voluntary is fine with transparency", "That's roughly today's approach. It depends heavily on outsiders actually reading and comparing them."],
          ["Unsure", "A good place to start: look at how each policy can be changed, and by whom."] ] } },
      { term: "marginal-risk", title: "'Everyone else is doing it'",
        text: "{{marginal-risk|Marginal risk}} arguments say a release adds little risk if rivals' models can already do the same. Reasonable, but it can become a race to the bottom.",
        example: "OpenAI requires public acknowledgement before relaxing; Google DeepMind builds it into everyday decisions; Meta doesn't address it.",
        reflect: { q: "If a rival releases a risky model, should a careful lab relax its rules?", options: [
          ["Never", "Principled, but a lab that falls far behind may lose influence over where AI goes."],
          ["Only publicly, with strict conditions", "This is what the strongest clauses require: public statements, board approval and staying more protective."],
          ["Yes, to stay competitive", "Then the policy offers little protection exactly when it matters most."] ] } },
      { term: "risk-report", title: "Outside eyes",
        text: "Independent reviewers who see the evidence and publish their verdict are the strongest check. Anthropic now has outside experts review its {{risk-report|Risk Reports}}; the others mostly don't.",
        example: "In December 2026 Anthropic also published excerpts from an internal adversarial review of its own risk report.",
        reflect: { q: "Which check would you trust most?", options: [
          ["Independent outside reviewers", "Only one policy commits to published external review today."],
          ["The company's board", "Boards can overrule executives, but members are often appointed by the same people."],
          ["Employees who can blow the whistle", "Powerful: insiders see what outsiders can't. Policies differ on protections and gag clauses."] ] } }
    ],
    actions: [
      ["Tell your elected representative this matters to you", "Copy the message below. Mention a specific gap from your comparison."],
      ["Read an external review of a lab's risk report", "Anthropic publishes these on its responsible scaling policy page."]
    ]
  },
  {
    id: "manipulation", title: "AI manipulating people at scale", who: "Anyone worried about elections, scams and persuasion",
    hook: "Could AI systematically change what millions of people believe, and do the safety policies even cover it?", art: "chat", scenario: "eval-day",
    dims: ["risk-coverage", "threshold-clarity", "public-reporting", "change-process"], guess: "risk-coverage",
    concepts: [
      { term: "harmful-manipulation", title: "Persuasion as a catastrophic risk",
        text: "{{harmful-manipulation|Harmful manipulation}} means AI shifting beliefs or behaviour in high-stakes situations, at a scale that causes severe harm.",
        example: "Not one misleading ad, but millions of personalised conversations nudging people the same way.",
        reflect: { q: "Should manipulation be treated like bioweapons in these policies?", options: [
          ["Yes, it could be just as damaging", "Only Google DeepMind has a danger line for it (since 2025). xAI added it as a risk area in 2026, but with no line."],
          ["No, it's better handled by other rules", "This is OpenAI's view: it moved persuasion out of its framework in 2025 and handles it through usage policies."],
          ["Hard to say", "It's harder to measure than weapons knowledge, which is one reason labs disagree."] ] } },
      { term: "threshold", title: "What isn't measured isn't covered",
        text: "A policy only triggers on risks it defines. If manipulation has no {{threshold|danger line}}, no amount of manipulative ability forces stronger protection under that policy.",
        example: "OpenAI's 2023 framework tracked persuasion; its 2025 version does not.",
        reflect: { q: "What's the bigger problem?", options: [
          ["Risks left out entirely", "Check 'Risks covered' and the 'What changed' history: coverage has grown and shrunk over time."],
          ["Risks covered but vaguely", "Check 'Clear danger lines': a vague line is easy to argue your way past."] ] } },
      { term: "system-card", title: "Watch what labs publish",
        text: "{{system-card|System cards}}, risk reports and model specs describe how a model is meant to behave, including honesty and refusing to manipulate.",
        example: "Meta's v2.1 commits to publishing a model spec and testing how well models follow it.",
        reflect: { q: "Would you read a lab's model spec?", options: [
          ["Yes", "Good: they're often shorter and more readable than the safety policies."],
          ["Probably not", "That's normal. Summaries like this one exist so a few people's reading can inform everyone."] ] } }
    ],
    actions: [
      ["Find out whether the AI tools you use publish a model spec or system card", "Search the company name plus 'system card' or 'model spec'."],
      ["Share one example of AI persuasion you've noticed with friends or family", "Talking about it is one of the best defences against manipulation."]
    ]
  }
];

RSP.generalActions = [
  ["Share this journey with one person", "Copy the link below. Most people have never heard of these policies."],
  ["Set a reminder to check back in three months", "Policies change often: Anthropic has published five versions in 2026 alone."]
];
