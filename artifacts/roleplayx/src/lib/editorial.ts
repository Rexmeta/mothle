type EditorialSection = { heading: string; text: string; notes?: string[] };
type EditorialPage = {
  label: string;
  title: string;
  description: string;
  status?: string;
  sections: EditorialSection[];
  related?: [string,string][];
  download?: [string,string];
};

export const editorial = {
  'resources/blog': {
    label:'Blog',title:'How to design practice that changes behavior.',
    description:'Three short field guides for enablement, L&D, and people managers.',
    sections:[
      {heading:'Write a rubric that two reviewers can agree on',text:'Replace broad labels such as “shows empathy” with an observable response. For a service escalation, give separate credit for naming the customer’s impact, stating what can be verified, and setting a credible update time.',notes:['Observed: all three behaviors are visible in the transcript.','Partial: the learner acknowledges frustration but gives no update time.','Missing: the learner jumps to a solution without confirming the impact.']},
      {heading:'Turn a deal objection into a five-minute drill',text:'Choose one moment from a call, remove identifying details, and define a single decision the rep needs to make. Keep the buyer response realistic and write an alternate branch for a rep who answers the objection before understanding it.',notes:['Use the same rubric on both attempts.','Change the surface story after the first retry while holding the target behavior constant.']},
      {heading:'Measure improvement without selecting only successful learners',text:'Report the eligible cohort, participation, completion, and number of comparable pairs. Show how many eligible learners are missing a follow-up along with the change among matched learners.',notes:['Freeze the comparison rule before collecting scores.','Stratify by scenario version or report incomparable attempts separately.']},
    ],
    related:[['Pilot design guide','/resources/ebooks/'],['Evaluation methods','/resources/reports/']],
  },
  'resources/awards': {
    label:'Awards & Recognition',title:'Awards and external recognition.',
    description:'Recognitions are listed with the issuer, year, category, and verification source.',
    status:'No independently verified awards are published here.',
    sections:[
      {heading:'How recognition is verified',text:'Each listing should identify the awarding organization, dated result, category, and review or judging process. The source must identify RoleplayX directly.'},
      {heading:'Review product evidence',text:'For procurement, inspect scenario coverage, evidence attached to assessment criteria, the evaluation design, and your pilot’s measurable acceptance criteria.'},
    ],
    related:[['Pilot evidence and methods','/resources/reports/'],['Enterprise evaluation','/solutions/enterprise/']],
  },
  'resources/testimonials': {
    label:'Customer Testimonials',title:'Feedback that gives buyers context.',
    description:'A place for attributable customer feedback about a defined use case, cohort, and rollout.',
    status:'No approved customer quotes are published here.',
    sections:[
      {heading:'What a testimonial should establish',text:'A useful account describes the customer’s starting point, the workflow they adopted, the sample and timeframe, and the limitations of the feedback. The speaker approves the quotation and attribution before publishing.'},
      {heading:'Collect evidence during a pilot',text:'Ask the learner what they changed after practice. Ask their manager which behavior they observed. Ask the program owner which outcomes were measured and which remain unresolved.',notes:['Learner: “What changed in your next attempt?”','Manager: “Which behavior can you point to in the example?”','Program owner: “Would you run this again with the same cohort and rubric?”']},
    ],
    related:[['Inspect an illustrative pilot','/resources/case-studies/'],['Plan a pilot','/solutions/enterprise/']],
  },
  'resources/news': {
    label:'News',title:'RoleplayX product and site updates.',
    description:'Changes with a date and a way to review the underlying work.',
    sections:[
      {heading:'December 10, 2026 · Coaching and integration previews',text:'The AI Sales Coach, AI Skills Coach, AI Personal Assistant, MCP and CRM pages show interactive sample workflows. They describe capabilities planned for production.'},
      {heading:'December 10, 2026 · Enterprise and industry pages',text:'The RoleplayX review site expanded its navigation with insurance, technology, telecommunications, financial services, education, and enterprise use cases.'},
    ],
    related:[['Review sales coaching','/product/ai-sales-coach/'],['Explore Enterprise','/solutions/enterprise/']],
  },
  'resources/case-studies': {
    label:'Case Studies',title:'Inspect a pilot from baseline to decision.',
    description:'Review a modeled contact-center rollout, the evidence needed to judge it, and the decision it would support.',
    status:'Illustrative case. All people, data, and results in this example are synthetic.',
    sections:[
      {heading:'The pilot question',text:'Could a team improve the way it handles a second escalation call? In this example, agents are assessed on acknowledging prior effort, restating the issue, and committing to an update time.'},
      {heading:'The design',text:'Invite 24 agents. Use one baseline and one comparable follow-up scenario with consistent rubric anchors. A reviewer independently scores a subset and investigates large disagreements.'},
      {heading:'The decision',text:'Use completion, matched participation, and evidence quality to decide whether the next cohort is justified. A score change alone does not establish a training effect.'},
    ],
    related:[['Try the escalation scenario','/experiences/furious-customer/'],['See the evaluation method','/resources/reports/']],
    download:['Download the pilot case template','/downloads/roleplayx-case-template.md'],
  },
  'resources/webinars': {
    label:'On-Demand Webinars',title:'Walk through a pilot at your own pace.',
    description:'A self-guided session with three interactive chapters. Start with the scenario, inspect feedback, and review the pilot evidence.',
    status:'Self-guided walkthrough · No scheduled or recorded webinar is listed.',
    sections:[
      {heading:'Facilitator discussion prompts',text:'Which behavior would you practice? What evidence would count? What portion of your cohort would need a matched follow-up before you made a rollout decision?'},
    ],
    related:[['Get the pilot playbook','/resources/ebooks/'],['Explore roleplays','/experiences/']],
  },
  'resources/ebooks': {
    label:'Ebooks',title:'The Roleplay Pilot Playbook.',
    description:'A practical guide to run a workplace roleplay pilot, calibrate feedback, and decide whether to expand.',
    sections:[
      {heading:'Choose a conversation with a repeatable moment',text:'Start with one audience and one situation that shows up frequently, such as a renewal objection or a difficult performance conversation. State what the learner should do in language a reviewer can see or hear.'},
      {heading:'Design baseline and follow-up',text:'Choose matched scenario variants of similar difficulty. Lock the rubric and scoring scale before the pilot. Set a practice interval and define which learners belong in the eligible cohort.'},
      {heading:'Calibrate the reviewer',text:'Have two reviewers score an initial sample independently. Review differences criterion by criterion and rewrite ambiguous anchors before opening the wider pilot.'},
      {heading:'Decide whether to expand',text:'Review matched change, completion, and reviewer disagreement against predefined thresholds. Record what you can conclude and what needs a larger or better controlled study.'},
    ],
    download:['Download the pilot playbook','/downloads/roleplayx-pilot-playbook.md'],
    related:[['Inspect the pilot scorecard','/resources/reports/'],['Review pilot options','/pricing/']],
  },
  'resources/one-pagers': {
    label:'One-Pagers',title:'Take the essentials into your next meeting.',
    description:'Share a pilot brief with an enablement lead, a learning designer, or a procurement reviewer.',
    sections:[
      {heading:'One-page pilot brief',text:'Define the use case, audience, scenario, rubric, sample, decision rule, and owners on one page. Use the fill-in template during a planning call.'},
      {heading:'Review checklist',text:'Before circulating the brief, check that every success metric has a denominator, every data field has a purpose, and every action has a named owner.'},
    ],
    download:['Download the one-page pilot brief','/downloads/roleplayx-pilot-brief.md'],
    related:[['Enterprise pilot scope','/solutions/enterprise/'],['Review data handling','/trust-security/']],
  },
  'resources/reports': {
    label:'Reports',title:'A pilot scorecard you can audit.',
    description:'See which learners are included in each metric and test how participation changes the interpretation.',
    status:'Evaluation method and synthetic data. No customer performance or market research is reported.',
    sections:[
      {heading:'Completion',text:'Completed follow-up divided by eligible learners. Show the denominator and report reasons for non-completion when available.'},
      {heading:'Matched score change',text:'Average follow-up minus baseline score for learners with both attempts on comparable scenarios and the same rubric. Show matched coverage alongside the change.'},
      {heading:'Calibration and limitations',text:'Report the absolute scoring difference on independently reviewed attempts. Document changed scenario versions, reviewer drift, attrition, and the absence of a control group when applicable.'},
    ],
    download:['Download evaluation worksheet (CSV)','/downloads/roleplayx-evaluation-worksheet.csv'],
    related:[['Inspect the illustrative case','/resources/case-studies/'],['Review the skills-coaching example','/product/ai-skills-coach/']],
  },
  careers: {
    label:'Careers',title:'Build better ways to practice at work.',
    description:'RoleplayX brings together simulation engineering, learning design, and evidence-based assessment.',
    status:'There are no open roles listed on this site.',
    sections:[
      {heading:'Simulation engineering',text:'An ongoing product challenge is making scenarios, persona behavior, and assessment contracts work reliably together across different practice environments.'},
      {heading:'Learning and assessment design',text:'The work centers on realistic situations, observable behavioral anchors, reviewer calibration, and actionable learner feedback.'},
      {heading:'Customer implementation',text:'Enterprise pilots require thoughtful scenario selection, accessibility checks, and careful evaluation before expanding to more teams.'},
    ],
    related:[['About RoleplayX','/about/'],['Training partnerships','/partners/']],
  },
} satisfies Record<string,EditorialPage>;

export const editorialEntries: [string,EditorialPage][] = Object.entries(editorial);
