/* AI Safety Promises comparison framework: all content lives here. Edit, open a pull request, done.

   HOW THE FRAMEWORK WORKS
   1. COMPONENTS are METR's five parts of a good RSP (Limits, Protections, Evaluation, Response,
      Accountability). They never change.
   2. DIMENSIONS sit under a component. Each one is defined by the BEST practice found in any lab's
      policy ("the bar"), so the grid shows gaps, not just differences.
   3. SCORES compare each lab to that bar:
        3 = sets the bar   2 = partway there   1 = weak   0 = not addressed
   4. VERSIONS: every lab keeps a history of policy versions, and each change is tagged with the
      dimension it affects and whether it made the policy stronger, weaker, new or mixed.

   ADDING A DIMENSION when a policy update introduces something new:
     a) add an entry to RSP.dimensions (pick its component, write the bar, list `origin`);
     b) add a [score, summary, quote] cell for it to EVERY lab (the page warns if one is missing);
     c) add a line to RSP.frameworkLog explaining why.
   ADDING A POLICY VERSION: add it to the top of that lab's `versions`, tag its changes,
     then re-check that lab's cells.

   Quotes are copied word for word from the source document of the current version.
   Text may use {{term}} or {{term|shown words}} to link a glossary entry.
*/
window.RSP = window.RSP || {};

RSP.reviewed = "2026-12-05";
RSP.status = "draft"; // set to "checked" once a second person has verified every cell against its source

RSP.scores = {
  3: { label: "Sets the bar", short: "Bar", desc: "This policy does the most here. Others are measured against it." },
  2: { label: "Partway", short: "Part", desc: "A real commitment, but clearly short of the best policy." },
  1: { label: "Weak", short: "Weak", desc: "Mentioned, but vague, optional or easy to sidestep." },
  0: { label: "Not addressed", short: "None", desc: "The current policy does not cover this." }
};

RSP.components = [
  { id: "limits", name: "Limits", q: "Which specific observations about dangerous capabilities would indicate that it is (or strongly might be) unsafe to continue scaling?", plain: "Where are the danger lines?" },
  { id: "protections", name: "Protections", q: "What aspects of current protective measures are necessary to contain catastrophic risks?", plain: "What protections are promised?" },
  { id: "evaluation", name: "Evaluation", q: "What are the procedures for promptly catching early warning signs of dangerous capability limits?", plain: "How do they test?" },
  { id: "response", name: "Response", q: "If dangerous capabilities go past the limits and it's not possible to improve protections quickly, is the AI developer prepared to pause further capability improvements until protective measures are sufficiently improved?", plain: "What happens at the line?" },
  { id: "accountability", name: "Accountability", q: "How does the AI developer ensure that the RSP's commitments are executed as intended; that key stakeholders can verify that this is happening; that there are opportunities for third-party critique; and that changes to the RSP itself don't happen in a rushed or opaque way?", plain: "Who checks, and can the rules change?" }
];

RSP.dimensions = [
  { id: "risk-coverage", comp: "limits", short: "Risks covered", q: "Which dangers does the policy formally watch for?",
    bar: "Covers weapons of mass harm, cyberattacks, harmful manipulation, and AI that speeds up AI research or slips out of human control.",
    origin: "Google DeepMind added harmful manipulation (v3.0) and Meta added loss of control (v2.0), widening what a complete policy covers." },
  { id: "threshold-clarity", comp: "limits", short: "Clear danger lines", q: "Can an outsider tell what level of ability counts as dangerous?",
    bar: "Every risk area has named levels written in plain terms, plus public criteria for deciding what gets tracked.",
    origin: "OpenAI's High/Critical levels and five tracking criteria (v2)." },
  { id: "early-warning", comp: "limits", short: "Early warning", q: "Is there a warning line below the danger line, so protections are ready in time?",
    bar: "Alert thresholds and lower 'tracked' levels flag a model before it reaches the critical line.",
    origin: "Google DeepMind's alert thresholds (v1.0) and Tracked Capability Levels (v3.1)." },
  { id: "deployment-safeguards", comp: "protections", short: "Misuse safeguards", q: "Are the protections against misuse spelled out and already in place?",
    bar: "Named, working protections (weapons-blocking classifiers, trusted-user access, bug bounties) that the lab commits to keep or improve.",
    origin: "Anthropic's ASL-3 protections, switched on in May 2025 and kept as a floor in v3." },
  { id: "weight-security", comp: "protections", short: "Model security", q: "How hard is it promised to be to steal the model?",
    bar: "Each danger level is mapped to a defined security level saying which attackers it must stop.",
    origin: "Google DeepMind's mapping of risk levels to RAND security levels (v2.0, strengthened in v3.1)." },
  { id: "internal-use", comp: "protections", short: "AI used inside the lab", q: "Does the policy cover powerful AI used inside the company, not just public releases?",
    bar: "Internally used models that could sabotage or speed up AI research are assessed and reported publicly within a fixed time.",
    origin: "Anthropic's Risk Reports cover internal models (v3.0); Google DeepMind and Meta added internal-use checks." },
  { id: "eval-triggers", comp: "evaluation", short: "When testing happens", q: "Is it clear what triggers a new round of testing?",
    bar: "Testing is triggered by each frontier release, big compute increases, new tools or modalities, and even limited trial rollouts.",
    origin: "Meta's preparedness-report triggers (v2.0) and Google DeepMind's checks after every post-training run (v3.1)." },
  { id: "elicitation", comp: "evaluation", short: "Testing the worst case", q: "Do they test what a determined attacker could get out of the model?",
    bar: "Tests use a version with safety refusals removed, plus the tools and scaffolding of real deployment, to find the upper bound.",
    origin: "OpenAI (v2) and Meta (v2.0) both commit to near-maximum elicitation." },
  { id: "external-testing", comp: "evaluation", short: "Outside testers", q: "Do independent experts get to test the model?",
    bar: "Third parties evaluate capabilities and stress-test safeguards, and independent experts weigh in on the evidence.",
    origin: "OpenAI's third-party evaluation and stress-testing commitments (v2). No lab yet commits to this unconditionally." },
  { id: "pause-commitment", comp: "response", short: "Will they stop?", q: "Does the lab commit to halt development if protections aren't ready?",
    bar: "A plain commitment: at the highest danger level, halt further development until adequate safeguards exist.",
    origin: "OpenAI's Critical-level halt (v2). Note Anthropic, Google DeepMind and Meta all softened earlier pause language; xAI's 2026 halt rests on an undefined 'acceptable' risk." },
  { id: "deploy-gate", comp: "response", short: "No release without safeguards", q: "Is release blocked until protections are proven to work?",
    bar: "A model past the line cannot be released until its safeguards are validated to bring risk back down.",
    origin: "OpenAI's High-level rule (v2) and Meta's 'deploy with mitigations' rule (v2.0)." },
  { id: "competitor-clause", comp: "response", short: "If rivals race ahead", q: "What does the policy allow if competitors release riskier models?",
    bar: "Any loosening must be public, approved at board level, justified with a competitor analysis, and stay more protective than the rival.",
    origin: "Anthropic's competitor commitments and marginal-risk approval rules (v3.0); OpenAI's marginal-risk conditions (v2)." },
  { id: "decision-makers", comp: "accountability", short: "Who decides", q: "Is it clear who is accountable, and does the board have real power?",
    bar: "A named officer with defined duties, executive sign-off, and board-level approval for the riskiest decisions.",
    origin: "Anthropic's Responsible Scaling Officer and Board/Trust approvals." },
  { id: "external-review", comp: "accountability", short: "Independent review", q: "Does anyone independent check the lab's reasoning and compliance?",
    bar: "Conflict-free outside reviewers get near-complete access and publish their own verdict; plus an annual compliance audit.",
    origin: "Anthropic's external review of Risk Reports (v3.0, extended in v3.2 and v3.4)." },
  { id: "public-reporting", comp: "accountability", short: "Public reporting", q: "What does the public get to see, and how often?",
    bar: "Regular public risk reports with results, mitigations and reasoning, with every redaction flagged and explained.",
    origin: "Anthropic's Risk Reports (v3.0) and Meta's preparedness reports (v2.0)." },
  { id: "whistleblowing", comp: "accountability", short: "Staff can speak up", q: "Can employees report problems safely?",
    bar: "Anonymous reporting to several recipients, board visibility, anti-retaliation, and no gag clauses on safety concerns.",
    origin: "Anthropic's noncompliance and employee-agreement commitments." },
  { id: "change-process", comp: "accountability", short: "Changing the rules", q: "How can the policy itself be changed?",
    bar: "Changes approved at board level, published before taking effect, with a public change log and redlines.",
    origin: "Anthropic's policy-change process and versioned redlines." }
];

RSP.labs = [
  {
    id: "anthropic", name: "Anthropic", policy: "Responsible Scaling Policy", version: "3.4", date: "2026-07-08",
    url: "https://www.anthropic.com/responsible-scaling-policy",
    gist: "Rewritten in 2026. It now separates what Anthropic will do on its own from what it says the whole industry should do, and adds public Risk Reports with independent outside review. In exchange, it dropped its earlier unconditional promise not to train or deploy models without adequate safeguards.",
    cells: {
      "risk-coverage": [2, "Danger lines for chemical and biological weapons (known and novel), misaligned AI in high-stakes settings, and automated R&D. Cyberattacks and manipulation are not thresholds."],
      "threshold-clarity": [2, "The automated R&D line is unusually precise (AI that doubles the rate of AI progress, or could replace all its researchers at under 5× the cost). But the policy admits it cannot say in advance which tests decide a line is crossed.", "we cannot presently give highly specific advance detail on what evaluations will determine whether risk thresholds have been passed"],
      "early-warning": [1, "Version 3 dropped the ladder of predefined safety levels and sets no warning lines below its thresholds. Instead, Risk Reports every 3 to 6 months discuss how close models are."],
      "deployment-safeguards": [3, "Commits to keep, or improve on, the ASL-3 protections it switched on in May 2025: classifiers that block weapons help, access controls for trusted users, red-teaming, bug bounties and threat intelligence."],
      "weight-security": [2, "Keeps its ASL-3 security standard, which since v2.2 excludes sophisticated insiders. State-level protection (RAND SL4) appears only as an industry-wide recommendation, alongside ambitious 'moonshot' security research goals.", "This update excludes both sophisticated insiders and state-compromised insiders from the ASL-3 Security Standard."],
      "internal-use": [3, "Risk Reports must cover internal models that could pose misalignment or automated-R&D risks, and an extra public analysis is due within 30 days of finding one.", "any internal models that we are deploying for large-scale, fully autonomous research"],
      "eval-triggers": [2, "Risk Reports every 3 to 6 months, plus a separate analysis when it releases a model significantly more capable than any it has analysed. Not tied to every release.", "We will publish a Risk Report every 3-6 months."],
      "elicitation": [1, "Version 2 required testing to match the efforts of likely attackers. Version 3 asks for evidence in Risk Reports but sets no standard for how hard models must be pushed."],
      "external-testing": [2, "Evaluations are run internally and by outside parties 'as appropriate'. Outsiders mainly review the reasoning rather than test the models.", "conducted internally and by external parties as appropriate"],
      "pause-commitment": [1, "No longer promises to pause on its own. It says it cannot unilaterally follow its industry-wide recommendations, and commits to delay only in competitor-dependent cases (for example, if it is clearly in the lead). It remains 'free to' pause.", "But we cannot commit to following them unilaterally."],
      "deploy-gate": [2, "ASL-3 protections stay as a floor, and each Risk Report must argue that benefits justify the risks, approved by the CEO and Responsible Scaling Officer. There is no hard 'won't release unless' rule above ASL-3.", "We will explain whether, and if so why, we believe the identified risks are justified by corresponding benefits."],
      "competitor-clause": [3, "The most detailed clause. If clearly in the lead, it will delay until it can argue catastrophic risk is contained. If it leans on 'others are doing it too', the Board and Trust must approve, and the report must cover competitors and its own advocacy for regulation.", "explicit approval of the Risk Report by the Board and LTBT (rather than just the CEO and RSO) will be required"],
      "decision-makers": [3, "A named {{rso|Responsible Scaling Officer}} with six listed duties. The CEO and RSO approve decisions; the Board and {{ltbt|Long-Term Benefit Trust}} get every Risk Report, and must approve when marginal-risk arguments are used.", "We will maintain the position of RSO, a designated member of staff who is responsible for the implementation of this policy."],
      "external-review": [3, "Independent reviewers with no financial ties get near-unredacted Risk Reports and publish their own commentary within 30 days. The Trust approves reviewers and can request reviews. A third party also checks procedural compliance every year.", "On approximately an annual basis, we will commission a third-party review that assesses whether we adhered to this policy’s main procedural commitments."],
      "public-reporting": [3, "Public {{risk-report|Risk Reports}} every 3 to 6 months, with every redaction flagged, plus a public Frontier Safety Roadmap of goals it grades itself against.", "will disclose the existence of each redaction made in the public version of the report"],
      "whistleblowing": [3, "Anonymous reports to more than one recipient, quarterly Board updates, anti-retaliation protection, and no non-disparagement clauses that stop staff raising safety concerns.", "We will not impose contractual non-disparagement obligations on employees"],
      "change-process": [3, "Changes are proposed by the CEO and RSO and approved by the Board after consulting the Trust, published before they take effect, with a public change log and redlines.", "Changes to the RSP will be proposed by the CEO and RSO, and approved by the Board in consultation with the LTBT."]
    },
    versions: [
      { v: "3.4", date: "2026-07-08", url: "https://assets.claude.com/0bacdc8440ea96e62a8766d99ebe1d4eea6d5f3a.pdf", changes: [
        ["mixed", "threshold-clarity", "Narrowed the automated R&D threshold: steady AI progress driven by AI tools no longer counts as crossing it."],
        ["weaker", "public-reporting", "Fully unredacted Risk Reports now go to at least 200 staff rather than all regular-clearance staff."],
        ["stronger", "public-reporting", "Public Risk Reports must say where material was redacted."],
        ["mixed", "external-review", "External review can be split across several reviewers, as long as every section is reviewed."] ] },
      { v: "3.3", date: "2026-05-26", url: "https://assets.claude.com/c11e84981d0a7281a1b229f3fa6af0da66eaf43f.pdf", changes: [
        ["mixed", "threshold-clarity", "Revised the novel chemical and biological weapons threshold."],
        ["mixed", "eval-triggers", "Refined when off-cycle reports on individual models are needed."] ] },
      { v: "3.2", date: "2026-04-29", url: "https://assets.claude.com/28c6241900d90410628a8a2003a5572faae4365a.pdf", changes: [
        ["stronger", "external-review", "The Long-Term Benefit Trust can request external reviews and must approve the choice of reviewers."] ] },
      { v: "3.1", date: "2026-04-02", url: "https://assets.claude.com/bf04581e4f329735fd90634f6a1962c13c0bd351.pdf", changes: [
        ["mixed", "threshold-clarity", "Clarified that the AI R&D threshold means doubling overall AI progress, not doubling researcher productivity."],
        ["stronger", "pause-commitment", "States it may pause even when no competitor scenario applies."] ] },
      { v: "3.0", date: "2026-02-24", url: "https://www.anthropic.com/news/responsible-scaling-policy-v3", changes: [
        ["weaker", "pause-commitment", "Replaced the commitment not to train or deploy without adequate safeguards with company plans plus industry recommendations it 'cannot commit to following unilaterally'."],
        ["new", "competitor-clause", "Added competitor-contingent commitments, and Board/Trust approval when relying on marginal-risk arguments."],
        ["new", "public-reporting", "Added public Risk Reports every 3 to 6 months and a graded Frontier Safety Roadmap."],
        ["new", "external-review", "Added independent, conflict-free external review of Risk Reports."],
        ["new", "internal-use", "Risk Reports must cover high-risk internally deployed models."],
        ["weaker", "early-warning", "AI Safety Levels no longer define required controls for future capability levels."] ] },
      { v: "2.2", date: "2025-05-14", url: "https://assets.claude.com/872c653b2d0501d6ab44cf87f43e1dc4853e4d37.pdf", changes: [
        ["weaker", "weight-security", "Excluded sophisticated insiders and state-compromised insiders from the ASL-3 security standard."] ] },
      { v: "2.1", date: "2025-03-31", url: "https://assets.claude.com/17310f6d70ae5627f55313ed067afc1a762a4068.pdf", changes: [
        ["new", "threshold-clarity", "Added a threshold for helping state weapons programs, and split AI R&D into two levels."],
        ["weaker", "early-warning", "Dropped the commitment to define the next level's tests before reaching the current level."] ] },
      { v: "2.0", date: "2024-10-15", url: "https://assets.claude.com/616dee633636e5bd309cb73aed8622e80fe47839.pdf", changes: [
        ["new", "risk-coverage", "Added an AI R&D threshold; turned the autonomous replication trigger into a softer 'checkpoint'."],
        ["weaker", "eval-triggers", "Testing interval moved from every 3 months to every 4× compute or 6 months."],
        ["weaker", "elicitation", "Removed specific test requirements (1% of compute for elicitation, a 6× safety buffer)."],
        ["stronger", "decision-makers", "Expanded the Responsible Scaling Officer's duties and added internal critique and outside expert input."] ] },
      { v: "1.0", date: "2023-09-19", url: "https://assets.claude.com/1adf000c8f675958c2ee23805d91aaade1cd4613.pdf", changes: [
        ["new", "threshold-clarity", "First responsible scaling policy from any lab, with AI Safety Levels modelled on biosafety levels."] ] }
    ]
  },
  {
    id: "openai", name: "OpenAI", policy: "Preparedness Framework", version: "2", date: "2025-04-15",
    url: "https://cdn.openai.com/pdf/18a02b5d-6b67-4cec-ab64-68cdfbddebcd/preparedness-framework-v2.pdf",
    gist: "The clearest danger lines and the only plain halt commitment: three tracked risk areas, each with High and Critical levels. Weaker on outside accountability: an internal group advises, leadership decides, and outside input is optional.",
    cells: {
      "risk-coverage": [2, "Tracks biological and chemical risks, cybersecurity, and AI self-improvement. Five research categories (long-range autonomy, {{sandbagging}}, autonomous replication, undermining safeguards, nuclear) are studied but have no binding thresholds. Persuasion was dropped in v2.", "Going forward we will handle risks related to persuasion outside the Preparedness Framework"],
      "threshold-clarity": [3, "Every tracked category has a High and a Critical level in plain words, plus five public criteria for what gets tracked.", "We track capabilities that create risks meeting five criteria – they are plausible, measurable, severe, net new, and instantaneous or irremediable."],
      "early-warning": [2, "Automated 'scalable evaluations' have indicative thresholds that trigger deeper testing, and the safety group can order deep dives when a model may be nearing Critical.", "may possess or may be nearing critical capability thresholds"],
      "deployment-safeguards": [2, "Safeguards must 'sufficiently minimize' risk, argued through robustness, usage monitoring or trusted access. The example safeguards are explicitly illustrative.", "The safeguards should not be construed as a definitive or comprehensive list of the safeguards we will or could apply to a given launch."],
      "weight-security": [2, "A concrete list of required security practices for High models (zero trust, least privilege, multi-factor login, audits), but no stated level of attacker they must stop.", "We will require the following practices for High capability models:"],
      "internal-use": [1, "Critical models need safeguards during development whether or not they are released. Otherwise the framework is mostly about external launches.", "regardless of whether or when they are externally deployed"],
      "eval-triggers": [2, "Every frontier model planned for external release gets the automated evaluations before launch.", "every frontier model (e.g., OpenAI o1 or OpenAI o3) that we plan to deploy externally"],
      "elicitation": [3, "Tests a model version with safety refusals removed, to approximate what determined attackers could get, and treats sandbagging as a research priority.", "using a version of the model that has a negligible rate of safety-based refusals"],
      "external-testing": [3, "Third-party capability evaluations and safeguard stress-tests, and independent expert opinions for the safety group. The best of the five, but still only 'when available and feasible'.", "OpenAI will work with third-parties to independently evaluate models"],
      "pause-commitment": [3, "At Critical: until safeguards meeting a Critical standard are specified, halt further development. The only plain halt commitment among the five.", "Systems that reach Critical capability also require safeguards that sufficiently minimize associated risks during development."],
      "deploy-gate": [3, "High-capability models must have safeguards that sufficiently minimise risk before release, reviewed by the {{sag|Safety Advisory Group}}.", "systems that reach High capability must have safeguards that sufficiently minimize the associated risk of severe harm before they are deployed"],
      "competitor-clause": [3, "May lower safeguards if a rival releases without them, but only after rigorously confirming it, saying so publicly, judging overall risk won't meaningfully rise, and staying more protective than the rival.", "we keep our safeguards at a level more protective than the other AI developer"],
      "decision-makers": [2, "The Safety Advisory Group recommends; the CEO or a delegate decides; a Board committee can reverse decisions. But leadership appoints the group and can decide without it.", "OpenAI Leadership can also make decisions without the SAG’s participation"],
      "external-review": [1, "The safety group may ask independent experts for opinions on the evidence. No outside review of decisions or compliance.", "The SAG may opt to get independent expert opinion on the evidence being produced to SAG."],
      "public-reporting": [2, "For major launches, publishes the scope of testing, results per category and the reasoning for the release decision (usually in {{system-card|system cards}}). May be redacted or summarised.", "our reasoning for the deployment decision"],
      "whistleblowing": [2, "Any employee can raise concerns through a Raising Concerns Policy, and reports are investigated. The framework doesn't cover anonymity or retaliation.", "Any employee can raise concerns about potential violations of this policy"],
      "change-process": [2, "Changes go through the Safety Advisory Group and leadership, with a review at least yearly. No board approval step or advance publication.", "We will review and potentially update the Preparedness Framework for continued sufficiency at least once a year."]
    },
    versions: [
      { v: "2", date: "2025-04-15", url: "https://cdn.openai.com/pdf/18a02b5d-6b67-4cec-ab64-68cdfbddebcd/preparedness-framework-v2.pdf", changes: [
        ["weaker", "risk-coverage", "Dropped persuasion from the framework; moved nuclear and radiological risks to research-only."],
        ["new", "risk-coverage", "Made AI self-improvement a tracked category; added five research categories, including sandbagging."],
        ["stronger", "threshold-clarity", "Defined High and Critical precisely and published five criteria for tracking a risk; removed Low and Medium."],
        ["stronger", "elicitation", "Spelled out testing that approximates the most determined attackers."],
        ["new", "competitor-clause", "Added conditions for adjusting safeguards if a rival releases a high-risk model without them."],
        ["weaker", "deployment-safeguards", "Deprioritised safety drills in favour of continuous red-teaming."] ] },
      { v: "Beta", date: "2023-12-18", url: "https://cdn.openai.com/openai-preparedness-framework-beta.pdf", changes: [
        ["new", "deploy-gate", "First version: only models scoring Medium or below after mitigations could be deployed, and only High or below developed further."],
        ["new", "risk-coverage", "Tracked cybersecurity, CBRN, persuasion and model autonomy, scored Low to Critical."] ] }
    ]
  },
  {
    id: "gdm", name: "Google DeepMind", policy: "Frontier Safety Framework", version: "3.1", date: "2026-04-17",
    url: "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/strengthening-our-frontier-safety-framework/frontier-safety-framework_3-1.pdf",
    gist: "The widest risk coverage and the best early-warning system, with security levels mapped to each risk. But its response rules lean on 'marginal risk' (what competitors' models already allow), and it no longer says it will put development on hold.",
    cells: {
      "risk-coverage": [3, "CBRN, cyber, harmful manipulation, and machine-learning R&D combined with {{misalignment}} (models that could evade human oversight).", "Harmful Manipulation: Risks of models with high manipulative capabilities potentially being misused in ways that could reasonably result in large scale harm."],
      "threshold-clarity": [2, "{{ccl|Critical Capability Levels}} for each domain, but deciding whether one is reached rests on evaluations, expert judgement and admitted subjectivity.", "our assessments will often involve some level of subjective analysis"],
      "early-warning": [3, "{{alert-threshold|Alert thresholds}} below each critical level, plus new lower {{tcl|Tracked Capability Levels}} (2026) that catch less extreme risks sooner.", "designed to flag when a CCL may be reached before a critical capability assessment is conducted again"],
      "deployment-safeguards": [2, "A structured process with a {{safety-case}} reviewed before launch, rather than named protections. Specific mitigations may only be decided once a level is reached.", "the specific mitigations we implement may be determined when a T/CCL is reached"],
      "weight-security": [3, "Maps each risk level to a RAND security level: SL2+ for misuse risks (covering insiders and well-resourced non-state attackers), SL3 to SL4 for AI R&D. Weakened by an escape: security also counts as 'adequate' if it matches other similar models.", "if they match or exceed the level of security applied to other models with similar capabilities or risk profiles"],
      "internal-use": [2, "High-risk internal use of research-capable models needs governance sign-off with a safety case. For misuse risks, mitigations are required only for external release.", "This is required only for external deployment, not internal deployment or further development."],
      "eval-triggers": [3, "A full assessment before the first external launch, plus quick checks after every post-training run to decide whether re-testing is needed.", "we conduct material capability change assessments on various checkpoints upon the completion of a post-training run"],
      "elicitation": [2, "Tests with appropriate tools and extra computing power to see what systems built on the model could do. Less specific than OpenAI or Meta.", "we seek to apply appropriate scaffolding, inference compute, and other augmentations"],
      "external-testing": [1, "Brings in internal and external experts 'as needed'. No commitment to independent third-party testing.", "involving internal and external experts as needed"],
      "pause-commitment": [0, "No pause commitment. Versions 1 and 2 said it would put deployment or development on hold if mitigations weren't ready; that wording is gone from version 3.1."],
      "deploy-gate": [2, "Release needs residual risk judged acceptable, but that judgement explicitly weighs what other public models can already do.", "the marginal risk added by our external deployment is likely low"],
      "competitor-clause": [1, "Competitors' behaviour is built into everyday risk decisions (marginal risk, matching others' security), with no requirement to announce it or stay ahead.", "our adoption of them would result in effective risk mitigation for society only if all relevant organizations provide similar levels of protection"],
      "decision-makers": [1, "Refers to an 'appropriate governance function' and a well-established structure, without naming who decides or what the board's role is.", "We have in place a well-established and comprehensive internal governance structure"],
      "external-review": [1, "Aims to share information with governments if a model poses unmitigated risk. No independent review of decisions or compliance.", "we aim to share relevant information with appropriate government authorities"],
      "public-reporting": [1, "No commitment to publish risk reports. Disclosure is mainly to governments, and may extend to other organisations.", "We may also consider disclosing information to other external organizations"],
      "whistleblowing": [0, "Not addressed in the framework."],
      "change-process": [2, "Reviewed at least yearly, or sooner if adequacy or adherence is in doubt. Changes go to 'appropriate corporate governance bodies', and a short version list is published.", "The Frontier Safety Framework will be reviewed at least once a year"]
    },
    versions: [
      { v: "3.1", date: "2026-04-17", url: "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/strengthening-our-frontier-safety-framework/frontier-safety-framework_3-1.pdf", changes: [
        ["new", "early-warning", "Introduced Tracked Capability Levels for CBRN and for ML R&D and misalignment."],
        ["stronger", "weight-security", "Raised misuse risks to Security Level 2+, covering insiders and well-resourced non-state attackers."],
        ["mixed", "risk-coverage", "Folded the exploratory misalignment domain into a combined ML R&D and misalignment domain."],
        ["stronger", "decision-makers", "Added a description of internal governance (still without naming decision-makers)."],
        ["weaker", "pause-commitment", "The 'put on hold' language of earlier versions is not in this version."] ] },
      { v: "3.0", date: "2025-09-22", url: "https://deepmind.google/discover/blog/strengthening-our-frontier-safety-framework/", changes: [
        ["new", "risk-coverage", "Added a harmful manipulation critical level, and protocols for misaligned models resisting shutdown or modification."],
        ["stronger", "internal-use", "Extended safety case reviews to large-scale internal deployments of advanced ML R&D models."] ] },
      { v: "2.0", date: "2025-02-04", url: "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/updating-the-frontier-safety-framework/Frontier%20Safety%20Framework%202.0.pdf", changes: [
        ["new", "weight-security", "Recommended a security level for each critical capability level."],
        ["new", "risk-coverage", "Added an exploratory approach to deceptive alignment."],
        ["mixed", "competitor-clause", "Noted that some mitigations only work if the whole industry adopts them."] ] },
      { v: "1.0", date: "2024-05-17", url: "https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/introducing-the-frontier-safety-framework/fsf-technical-report.pdf", changes: [
        ["new", "eval-triggers", "Aimed to evaluate models every 6× in effective compute and every 3 months of fine-tuning."],
        ["new", "pause-commitment", "If mitigations weren't ready, 'we would put on hold further deployment or development'."] ] }
    ]
  },
  {
    id: "meta", name: "Meta", policy: "Meta Superintelligence Scaling Framework", version: "2.1", date: "2026-10-02",
    url: "https://research.meta.ai/static/meta-superintelligence-scaling-framework",
    gist: "Rewritten and renamed twice since 2025. Now strong on testing and public preparedness reports, and covers loss of control. But at its top risk level it changed 'Stop' to 'Develop with Mitigations', and it remains built around releasing open-weight models.",
    cells: {
      "risk-coverage": [3, "Chemical and biological weapons, cybersecurity, and three 'loss of control' outcomes, including models escaping containment during training (new in v2.1). Nuclear and physical autonomy are flagged for research.", "The Framework currently focuses on catastrophic risks in three areas: Chemical & Biological, Cybersecurity, and Loss of Control."],
      "threshold-clarity": [2, "Outcome-based: a model is High or Critical if it could 'substantially contribute' to a specific threat scenario, as judged through threat modelling. Some operational tests exist, such as cyber challenges compared with human professionals.", "We define our thresholds based on the extent to which Frontier AI would substantially contribute to the execution of any of the threat scenarios"],
      "early-warning": [2, "Tracks each model against a 'reference class' of comparable models and uses capability indicators to trigger further evaluation.", "use these indicators as triggers for further evaluations as capabilities develop"],
      "deployment-safeguards": [2, "High and Critical models need extra mitigations, validated to bring risk down to moderate, but the mitigations are 'adaptive' and unspecified.", "Frontier AI that meets the high or critical risk threshold requires additional mitigations before deployment or before additional development respectively."],
      "weight-security": [1, "Heightened access controls for Critical models, but only 'insofar as is technically feasible and commercially practicable'. Releasing {{open-weights|open weights}} is a core strategy.", "we maintain processes to ensure our model weight security meets a baseline of controls"],
      "internal-use": [2, "Regularly assesses risks from internal use and summarises them for 'relevant authorities'. Version 2.1 adds containment requirements during training and evaluation.", "provide relevant authorities with a summary of these assessments through an internal-use risk report"],
      "eval-triggers": [3, "A preparedness report for every frontier release, retraining from scratch, large compute increase, or new tools or modalities, plus preliminary checks before limited trial rollouts.", "we will conduct preliminary preparedness assessments"],
      "elicitation": [3, "Uses an elicitation strategy designed to find the upper bound of what both the model and the deployed system can do, including state-of-the-art techniques.", "we use an elicitation strategy designed to represent an upper bound of the capabilities of the model and the deployed system"],
      "external-testing": [2, "Uses external experts for red-teaming 'when appropriate'; open-weight releases let outside researchers inspect models.", "involving external experts when appropriate"],
      "pause-commitment": [2, "Version 1 said 'Stop' at Critical. Version 2 changed this to 'Develop with Mitigations': continue only once safeguards are validated to bring risk down to moderate.", "we will only continue development of the Frontier AI if our risk assessments are complete and safeguards are defined, implemented and validated to reduce risk to the moderate or lower risk threshold"],
      "deploy-gate": [3, "High-risk models can be released only after mitigations are validated to bring risk down to 'moderate or lower'.", "it triggers our commitment to implement mitigations, and to validate that these mitigations reduce risk to acceptable levels"],
      "competitor-clause": [0, "Not addressed: no rule for what happens if competitors release riskier models."],
      "decision-makers": [2, "Names the Chief AI Officer and Director of Alignment and Risk as decision-makers. Board oversight is general; more formal board governance is 'underway'.", "the Chief AI Officer or the Director of Alignment and Risk will determine whether to request further testing or information"],
      "external-review": [1, "Preparedness reports are public and open weights allow outside scrutiny, but there is no independent review of decisions or compliance."],
      "public-reporting": [3, "A detailed public {{preparedness-report|preparedness report}} for each frontier release (results, testing effort, mitigations, reasoning), explaining any redactions, plus a public model spec.", "If we redact information, we will describe our reasons why to the extent that we can without creating undue risk."],
      "whistleblowing": [2, "Confidential, optionally anonymous reporting with anti-retaliation protection, though the dedicated protocol is still being developed.", "is developing further protocols to report any instances of non-compliance"],
      "change-process": [2, "Updated at least every 12 months, confirmed by the Chief AI Officer and Director of Alignment and Risk, and published with a justification in a change log.", "we will publish a timely update that includes a justification for the modification"]
    },
    versions: [
      { v: "2.1", date: "2026-10-02", url: "https://research.meta.ai/static/meta-superintelligence-scaling-framework", changes: [
        ["mixed", "risk-coverage", "Renamed 'Meta Superintelligence Scaling Framework'."],
        ["new", "internal-use", "Added a new loss-of-control outcome (models escaping containment) with requirements during training and evaluation."],
        ["mixed", "weight-security", "Added discussion of the benefits and risks of open-weight releases."] ] },
      { v: "2.0", date: "2026-04-07", url: "https://ai.meta.com/static-resource/Meta_Advanced-AI-Scaling-Framework-v2", changes: [
        ["weaker", "pause-commitment", "Critical changed from 'Stop' to 'Develop with Mitigations'."],
        ["mixed", "deploy-gate", "High changed from 'Do not release' to 'Deploy with mitigations' validated to reduce risk to moderate."],
        ["mixed", "threshold-clarity", "Replaced 'uniquely enable' with the broader 'substantially contribute to'."],
        ["new", "risk-coverage", "Added loss of control as a risk domain."],
        ["stronger", "decision-makers", "Named decision-makers, plus whistleblower and incident-response provisions."],
        ["new", "public-reporting", "Added rules for public preparedness reports and a published model spec."] ] },
      { v: "1.0", date: "2025-02-03", changes: [
        ["new", "pause-commitment", "First version, called the Frontier AI Framework: stop development at Critical; do not release at High."],
        ["new", "risk-coverage", "Covered cybersecurity and chemical and biological risks only."] ] }
    ]
  },
  {
    id: "xai", name: "xAI", policy: "Frontier AI Framework", version: "Jun 2026", date: "2026-06-30",
    url: "https://media.x.ai/v1/website/xai-frontier-artificial-intelligence-framework-30-june-2026-f1f0c916.pdf",
    gist: "Rewritten three times since 2025 and now modelled on the EU's AI Code of Practice. The June 2026 version adds harmful manipulation and a stronger security goal, but drops every numeric threshold and named benchmark, and most of its earlier public reporting and whistleblower promises. It has no version number or change log.",
    cells: {
      "risk-coverage": [3, "Four risk domains: chemical, biological, radiological and nuclear weapons; offensive cyber; loss of control; and harmful manipulation (added in 2026). AI speeding up AI research is not a separate domain.", "four primary risk domains where significant or severe outcomes are most likely to emerge in current and future systems: CBRN Risks, Offensive Cybersecurity Risks, Loss of Control Risks and Harmful Manipulation Risks"],
      "threshold-clarity": [1, "No danger lines are defined. The 2025 versions had two numbers (restricted biology questions answered less than 1 in 20 times; dishonest less than half the time on the MASK test). The 2026 version refers to 'risk tiers' without saying what they are.", "In assessing whether to accept residual risk, we review the risk tiers for each systemic risk category and incorporate appropriate safety margins."],
      "early-warning": [0, "Not addressed: no early-warning level below a danger line."],
      "deployment-safeguards": [2, "Names safety training, system prompts, weapons-topic classifiers and tiered access for trusted partners, but only 'as appropriate', and says the approach may change.", "we continue to design and deploy the following safeguards into our models, as appropriate"],
      "weight-security": [2, "A yearly-reviewed 'Security Goal' naming the attackers to stop, including state-sponsored actors and insiders, built on the NIST 800-171 standard, plus protection against copying the model through its outputs. Not tied to danger levels.", "xAI will maintain a documented Security Goal that identifies the threat actors against which mitigations are designed to protect against, including sophisticated non-state actors, insider threats, state-sponsored actors and other foreseeable actors."],
      "internal-use": [1, "Internal use counts only as a trigger for re-testing if it 'materially' increases risk. The December 2025 promise to review risks like oversight evasion before wide internal rollout was dropped.", "if the model’s use or integrations into xAI’s systems materially increase risk"],
      "eval-triggers": [2, "A full risk assessment at least once a year, plus smaller checks when an updated model ships, after a serious incident, when internal integration raises risk, or when the basis for accepting risk changes.", "xAI will conduct a full systemic risk assessment and mitigation process of our frontier models at least once a year."],
      "elicitation": [1, "Promises 'state-of-the-art' evaluations and sandboxed agent red-teaming, but nothing about testing without safety refusals or at full strength.", "xAI conducts state-of-the-art model evaluations relevant to the systemic risk to assess the model’s capabilities, propensities, affordances, and/or effects"],
      "external-testing": [1, "Mentions 'human expert red-teaming' and expert interviews, but no longer names outside testers. Earlier versions cited independent third-party cyber assessments and partners such as SecureBio, NIST and RAND.", "we also take into account additional evidence to validate the findings of evaluations, such as human expert red-teaming"],
      "pause-commitment": [2, "Commits to go ahead with development only if risks are judged 'acceptable', but never defines acceptable: the final call is 'an overall judgment'.", "xAI will only proceed with the development, the making available on the market, and/or the use of the model, if the systemic risks stemming from the model are determined to be acceptable."],
      "deploy-gate": [2, "Risk evaluations are a precondition for public release, and risks must be judged acceptable first. With no defined thresholds, xAI decides what passes.", "These evaluations are performed precedent to the wider deployment of our models, and are a precondition for release of our models for public use."],
      "competitor-clause": [0, "Not addressed: no rule for what happens if competitors release riskier models."],
      "decision-makers": [1, "Assigns unnamed 'risk owners'. No named executive, safety officer or board role.", "we integrate the approach of designating risk owners, including assigning responsibility for proactively mitigating identified risks"],
      "external-review": [0, "Not addressed: only internal legal and compliance reviews. The 2025 offer of unredacted versions to vetted outside red teams was dropped."],
      "public-reporting": [1, "Assessment results are 'documented' internally, and incident reports go to authorities when the law requires. The 2025 list of things it might publish (benchmark results, adherence reviews) was dropped.", "When reportable under applicable laws and regulations, xAI will provide the relevant authorities with a copy of the incident report within the required deadlines"],
      "whistleblowing": [1, "Lists 'employee escalation' as a way incidents are spotted. Earlier versions promised anonymous reporting of non-compliance, protection from retaliation, and whistleblower protections; these are gone."],
      "change-process": [1, "Reviewed 'periodically'. The 2026 version replaced the previous one without a version number, change log or stated approver.", "We will review this Framework periodically, and expect significant changes as the capabilities of our models expand."]
    },
    versions: [
      { v: "Jun 2026", date: "2026-06-30", url: "https://media.x.ai/v1/website/xai-frontier-artificial-intelligence-framework-30-june-2026-f1f0c916.pdf", changes: [
        ["weaker", "threshold-clarity", "Dropped both numeric thresholds and the list of named benchmarks."],
        ["new", "risk-coverage", "Added harmful manipulation as a risk domain, following the EU's AI Code of Practice."],
        ["stronger", "weight-security", "Added a yearly-reviewed Security Goal covering state-sponsored attackers and insiders, based on NIST 800-171. Previously only 'a motivated non-state actor'."],
        ["stronger", "eval-triggers", "Added a full risk assessment at least yearly, with defined triggers for re-testing."],
        ["stronger", "deploy-gate", "Made evaluations a precondition for release, and dropped the line that benefits may outweigh the risks a benchmark shows."],
        ["new", "pause-commitment", "Added a commitment to proceed with development only if risks are judged acceptable."],
        ["weaker", "whistleblowing", "Dropped anonymous non-compliance reporting with anti-retaliation protection, and the whistleblower protections statement."],
        ["weaker", "public-reporting", "Dropped the list of information it may publish, such as benchmark results and adherence reviews."],
        ["weaker", "external-review", "Dropped the offer of unredacted versions to vetted external red teams and government agencies."],
        ["weaker", "internal-use", "Dropped the review of risks like oversight evasion before wide internal rollout."],
        ["weaker", "external-testing", "Dropped references to third-party assessments and named outside partners."],
        ["mixed", "change-process", "Replaced the previous version without a version number or change log."] ] },
      { v: "Dec 2025", date: "2025-12-30", url: "https://data.x.ai/2025-12-31-xai-frontier-artificial-intelligence-framework.pdf", changes: [
        ["mixed", "risk-coverage", "Renamed 'Frontier AI Framework' and aligned with California's frontier AI law (SB 53), adopting its definition of catastrophic risk."],
        ["new", "internal-use", "Added a review of catastrophic risks such as oversight evasion before wide internal rollout."],
        ["stronger", "weight-security", "Named specific protections: encrypted model weights, role-based access and real-time monitoring."],
        ["stronger", "decision-makers", "Made risk owners responsible for periodic audits of framework implementation."],
        ["stronger", "change-process", "Committed to update the framework before major new capabilities launch and after incidents."] ] },
      { v: "Aug 2025", date: "2025-08-20", url: "https://data.x.ai/2025-08-20-xai-risk-management-framework.pdf", changes: [
        ["new", "threshold-clarity", "Final Risk Management Framework with two numeric thresholds: restricted biology and chemistry questions answered less than 1 in 20 times; dishonest less than half the time on MASK."],
        ["new", "whistleblowing", "Promised anonymous reporting of non-compliance with protection from retaliation."],
        ["new", "public-reporting", "Listed information it may publish, including benchmark results on major releases."] ] },
      { v: "Draft", date: "2025-02-10", changes: [
        ["new", "risk-coverage", "First published as a draft Risk Management Framework, covering malicious use and loss of control."] ] }
    ]
  }
];

/* Why each dimension exists, and when it was added to this framework. */
RSP.frameworkLog = [
  ["2026-12-05", "Added xAI (Frontier AI Framework, June 2026) and scored it on all 17 dimensions. None of its commitments went beyond an existing bar, so no dimension was added."],
  ["2026-12-05", "Rebuilt the framework on METR's five components, with 17 dimensions defined by the best current practice. Re-scored against Anthropic RSP 3.4, OpenAI Preparedness Framework 2, Google DeepMind FSF 3.1 and Meta MSSF 2.1."],
  ["2026-12-05", "Added 'If rivals race ahead' (Response) because Anthropic v3.0 and OpenAI v2 now write competitor behaviour into their rules."],
  ["2026-12-05", "Added 'AI used inside the lab' (Protections) because Anthropic v3.0, Google DeepMind v3.0 and Meta v2.1 all added internal-use requirements."],
  ["2026-12-05", "Added 'Independent review' (Accountability) after Anthropic v3.0 introduced published external reviews of its Risk Reports."]
];

RSP.glossary = {
  "rsp": ["Responsible Scaling Policy", "A lab's public rulebook for when an AI model is too risky to build or release without extra protections. Other names: Preparedness Framework, Frontier Safety Framework, Scaling Framework."],
  "frontier-model": ["Frontier model", "One of the most capable AI models in existence at a given time, the kind these policies are written for."],
  "threshold": ["Capability threshold", "A danger line: a level of ability (for example, giving real help to someone trying to make a bioweapon) at which a lab promises to respond with stronger protections or a pause."],
  "asl": ["AI Safety Level (ASL)", "Anthropic's protection levels, modelled on biosafety levels. ASL-3 protections have been active since May 2025; version 3 of its policy no longer predefines higher levels."],
  "ccl": ["Critical Capability Level (CCL)", "Google DeepMind's name for a danger line. Reaching one triggers a response plan and a safety case review."],
  "tcl": ["Tracked Capability Level (TCL)", "A lower line Google DeepMind added in 2026 to catch significant but less extreme risks before a Critical level."],
  "alert-threshold": ["Alert threshold", "An early warning set below a danger line, so the lab has time to prepare protections before the line is crossed."],
  "eval": ["Evaluation (eval)", "A test that measures what a model can do, like an exam. Dangerous-capability evals check for skills such as hacking or weapons knowledge."],
  "elicitation": ["Elicitation", "Trying hard to get a model's best performance during testing, with good prompts, tools and fine-tuning. Weak elicitation can make a dangerous model look safe."],
  "uplift": ["Uplift", "How much extra a model helps someone, compared with what they could already do with search engines and textbooks."],
  "red-team": ["Red-teaming", "People attacking a model on purpose, trying to make it do harmful things, so weaknesses are found before release."],
  "safeguards": ["Safeguards", "Protections around a model: filters, monitoring, access limits, security. They are what a lab adds when a model crosses a danger line."],
  "classifier": ["Classifier", "A second, smaller AI that watches conversations and blocks those that look like attempts to get dangerous help."],
  "jailbreak": ["Jailbreak", "A trick prompt that gets a model to ignore its safety training, for example by role-play. A 'universal' jailbreak works on almost any question."],
  "weights": ["Model weights", "The billions of numbers that make up a trained AI model. Whoever has the weights has the model, and can remove its safety training."],
  "open-weights": ["Open weights", "Releasing a model's weights publicly so anyone can download, run and modify it. Good for research and competition, but impossible to take back."],
  "security-level": ["Security level (RAND SL1–SL5)", "A scale from the RAND research organisation describing how hard model weights are to steal: SL2 stops opportunistic attackers, while SL4 and SL5 aim to stop well-resourced state hackers."],
  "safety-case": ["Safety case", "A structured written argument, backed by evidence, that a system is safe enough for a particular use. Borrowed from aviation and nuclear power."],
  "sandbagging": ["Sandbagging", "When a model performs worse on purpose during tests, hiding what it can really do."],
  "ai-rnd": ["AI R&D threshold", "A danger line for AI that can do the work of AI researchers, which could make progress speed up faster than safety work can keep pace."],
  "misalignment": ["Misalignment", "When an AI pursues goals different from what its developers intended, possibly including hiding this or resisting correction."],
  "loss-of-control": ["Loss of control", "Scenarios where humans can no longer reliably oversee, correct or shut down an AI system. Meta added this risk area in 2026."],
  "harmful-manipulation": ["Harmful manipulation", "AI that could systematically change people's beliefs or behaviour in high-stakes situations at large scale. Google DeepMind added a danger line for it in 2025."],
  "internal-deployment": ["Internal deployment", "Using a model inside the lab, for example to write code or run research, before or instead of releasing it publicly. It still carries risk."],
  "marginal-risk": ["Marginal risk", "The extra risk one company adds, given what competitors' models already allow. Labs use it to argue that releasing is acceptable if rivals have similar models."],
  "sag": ["Safety Advisory Group", "OpenAI's internal group of leaders that reviews test results and recommends whether a model is safe to deploy. Leadership makes the final call."],
  "rso": ["Responsible Scaling Officer", "The Anthropic staff member accountable for making sure the policy is followed, with power to approve or block decisions."],
  "ltbt": ["Long-Term Benefit Trust", "An independent body at Anthropic that elects some board members, receives Risk Reports and approves external reviewers."],
  "risk-report": ["Risk Report", "Anthropic's public report, every 3 to 6 months, on how risky its models are and how well protected they are, reviewed by outside experts."],
  "preparedness-report": ["Preparedness report", "Meta's public report for each frontier release, covering test results, testing effort, mitigations and reasoning."],
  "cbrn": ["CBRN", "Chemical, biological, radiological and nuclear weapons: the weapons of mass harm most policies focus on."],
  "safety-margin": ["Safety margin", "Testing before a model gets close to a line, because each new model can jump further than expected."],
  "system-card": ["System card", "A public report published with a model, describing its tests, risks and safeguards."]
};
