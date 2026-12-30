type PracticeExample = {
  title: string;
  situation: string;
  behavior: string;
};

type MarketPage = {
  title: string;
  description: string;
  examples: PracticeExample[];
  scenario: string;
};

export const marketPages = {
  'industries/insurance': {
    title: 'Insurance',
    description: 'Rehearse claims, coverage, and renewal conversations where clear explanations and empathy matter.',
    examples: [
      {title:'Explain a claim decision', situation:'A policyholder expected different coverage and asks you to reconsider.', behavior:'Acknowledge the impact, explain the verified decision in plain language, and offer the approved next step.'},
      {title:'Discuss a renewal change', situation:'A long-standing customer challenges a higher premium.', behavior:'Ask what matters most, explain the change, and check that the customer understands their options.'},
      {title:'Handoff a complex claim', situation:'A case needs a specialist and the customer has already repeated their story.', behavior:'Summarize the issue and confirm accountability and the next update.'},
    ],
    scenario: 'furious-customer',
  },
  'industries/technology': {
    title: 'Technology',
    description: 'Practice software discovery, implementation handoffs, and customer escalations.',
    examples: [
      {title:'Run a discovery call', situation:'A buyer compares your software with an incumbent and asks for pricing immediately.', behavior:'Clarify the workflow, decision criteria, and stakeholders before proposing a follow-up.'},
      {title:'Reset an implementation timeline', situation:'A missed dependency puts the launch date at risk.', behavior:'Name the trade-off and agree what to change, who owns it, and when to check in.'},
      {title:'Update a customer during an incident', situation:'A customer wants an ETA before your technical team has confirmed recovery.', behavior:'Share verified facts and give a realistic time for the next update.'},
    ],
    scenario: 'impossible-buyer',
  },
  'industries/telecommunications': {
    title: 'Telecommunications',
    description: 'Rehearse service recovery, billing disputes, and renewal conversations.',
    examples: [
      {title:'Handle an outage escalation', situation:'A business customer has lost service during a critical period.', behavior:'Confirm the impact, explain escalation, and set a follow-up time.'},
      {title:'Explain an unexpected charge', situation:'A caller disputes a fee shown on their first bill.', behavior:'Verify which charge they mean, explain it clearly, and check their understanding.'},
      {title:'Discuss a retention offer', situation:'A customer asks to cancel and cites a cheaper offer.', behavior:'Explore what prompted the decision and present only eligible options.'},
    ],
    scenario: 'furious-customer',
  },
  'industries/financial-services': {
    title: 'Financial Services',
    description: 'Practice client conversations that call for clear explanations, careful escalation, and sound judgment.',
    examples: [
      {title:'Explain an account issue', situation:'A client challenges a fee or delay and wants an immediate resolution.', behavior:'Clarify the issue, explain approved options, and confirm the next step.'},
      {title:'De-escalate a service complaint', situation:'A customer has called twice and wants to speak with a supervisor.', behavior:'Acknowledge the history, summarize the facts, and set a credible escalation timeline.'},
      {title:'Handle an unfamiliar request', situation:'A client asks for a decision outside your authority.', behavior:'Explain your role and direct the request to the approved team.'},
    ],
    scenario: 'furious-customer',
  },
  'industries/education': {
    title: 'Education',
    description: 'Give faculty, staff, and learners a way to practice feedback and challenging institutional conversations.',
    examples: [
      {title:'Give constructive feedback', situation:'A learner disagrees with feedback on a group project.', behavior:'Describe observed behaviors and agree on a specific change the learner can make.'},
      {title:'Handle a stakeholder concern', situation:'A family questions how a student support issue was handled.', behavior:'Listen, clarify next steps, and follow the institution’s information-sharing guidelines.'},
      {title:'Make the case for a new program', situation:'A department leader wants to understand the value and resource trade-offs.', behavior:'Explain the need, address the trade-off, and ask for a clear decision.'},
    ],
    scenario: 'underperforming-star',
  },
  'solutions/human-resources': {
    title: 'Human Resources',
    description: 'Rehearse structured interviews, manager coaching, and sensitive workplace communication.',
    examples: [
      {title:'Conduct a structured interview', situation:'A candidate gives a polished but vague example.', behavior:'Ask a consistent follow-up to surface what the candidate personally did.'},
      {title:'Coach a manager before a feedback meeting', situation:'A manager wants to address missed commitments without escalating tension.', behavior:'Separate observations from judgments and define a measurable follow-up.'},
      {title:'Handle a disclosure', situation:'An employee raises a concern you need to route through the proper process.', behavior:'Listen, explain the next step, and avoid promising an outcome.'},
    ],
    scenario: 'underperforming-star',
  },
  'solutions/contact-centers': {
    title: 'Contact Centers',
    description: 'Rehearse escalations, troubleshooting, and transfers before agents take live calls.',
    examples: [
      {title:'De-escalate a repeat call', situation:'The caller has already tried the suggested fix and wants to escalate.', behavior:'Acknowledge what they’ve done, restate the issue, and agree on a realistic next step.'},
      {title:'Explain a support policy', situation:'A caller requests an exception outside the agent’s authority.', behavior:'Explain the limit in plain language and outline the options the agent can offer.'},
      {title:'Make a warm transfer', situation:'Another team must take over a case with a long history.', behavior:'Summarize the issue and actions taken before introducing the next owner.'},
    ],
    scenario: 'furious-customer',
  },
  'solutions/enterprise': {
    title: 'Enterprise',
    description: 'Plan a roleplay pilot around your organization’s critical conversations and the behaviors you want to observe.',
    examples: [
      {title:'Choose a pilot cohort', situation:'Sales, people managers, and service teams have different practice needs.', behavior:'Name one audience, one priority conversation, and the pilot owner.'},
      {title:'Agree what to measure', situation:'Stakeholders want success criteria before they approve rollout.', behavior:'Choose observable behaviors, a baseline exercise, and a review procedure.'},
      {title:'Review rollout needs', situation:'A second team wants to reuse the pilot across roles or languages.', behavior:'Confirm scenario ownership, accessibility, and data requirements with the relevant teams.'},
    ],
    scenario: 'ceo-challenge',
  },
} satisfies Record<string, MarketPage>;

export const marketPageEntries: [string, MarketPage][] = Object.entries(marketPages);

export const glossary = [
  ['AI persona', 'A simulated counterpart in a roleplay with a role, context, and point of view.'],
  ['AI roleplay', 'A practice conversation with an AI counterpart in a defined situation.'],
  ['Behavioral assessment', 'A review of observable actions or responses against specified behaviors.'],
  ['Behavioral rubric', 'Criteria for describing what effective performance looks like in a scenario.'],
  ['Coaching feedback', 'Observations about a response and a specific action to try in the next attempt.'],
  ['De-escalation', 'Actions that reduce tension and help participants return to a productive conversation.'],
  ['Scenario brief', 'Instructions that explain the roles, situation, and objective of a practice session.'],
  ['Simulation pilot', 'A limited rollout used to test scenarios, learner experience, and success criteria.'],
] as const;

export const navigationPages = {
  'resources/glossary': ['Roleplay Glossary', 'Read definitions of common roleplay, coaching, and assessment terms.'],
  'why-roleplayx': ['Why RoleplayX', 'Give teams a way to rehearse consequential conversations, review observable behaviors, and try again.'],
  partners: ['Partners', 'Explore how training providers and facilitators can use roleplay in their programs.'],
  faq: ['Frequently Asked Questions', 'Answers about RoleplayX scenarios, feedback, and pilots.'],
  'technical-requirements': ['Technical Requirements', 'Check what to confirm before deploying RoleplayX practice to a team.'],
} satisfies Record<string, [string, string]>;
