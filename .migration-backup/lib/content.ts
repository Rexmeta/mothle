export type Experience = {
  slug: string;
  title: string;
  hook: string;
  category: string;
  portrait: string;
  role: string;
  situation: string;
  objective: string;
  minutes: number;
  difficulty: string;
  skills: string[];
  languages: string[];
  published: boolean;
  launchPath?: string;
};

const examples = [
  ['impossible-buyer','The Impossible Buyer','Win over a buyer who’s heard every pitch.','Sales','alex','Skeptical procurement director','Your prospect has a cheaper incumbent and doubts the switch is worth the disruption.','Identify the real objection and secure a mutually useful next step.',7,'Advanced','Discovery, Objection handling, Negotiation'],
  ['underperforming-star','The Underperforming Star','Give hard feedback without losing a top performer.','Leadership','maya','High-potential direct report','A trusted team member has missed two deadlines and thinks the targets were unrealistic.','Discuss the impact, understand the cause, and agree on one measurable change.',8,'Intermediate','Active listening, Feedback, Accountability'],
  ['ceo-challenge','The CEO Challenge','Make your case when the stakes are highest.','Leadership','avery','Chief executive officer','The CEO wants to know why your team’s initiative deserves investment this quarter.','Frame the trade-off clearly and ask for a decision.',6,'Advanced','Executive communication, Persuasion, Prioritization'],
  ['furious-customer','The Furious Customer','De-escalate a conversation that’s already boiling over.','Customer service','jordan','Frustrated customer','A delayed delivery disrupted an important event. The customer wants a response today.','Acknowledge the impact, clarify options, and make a credible next-step commitment.',7,'Intermediate','Empathy, De-escalation, Problem solving'],
  ['negotiate-your-salary','Negotiate Your Salary','Advocate for your pay with evidence and composure.','Career','noah','Hiring manager','You have an offer you like. The base salary falls below your expectations.','Explain your target and seek a practical resolution.',6,'Intermediate','Negotiation, Framing, Assertiveness'],
  ['pitch-your-startup','Pitch Your Startup','Make a skeptical investor want a second meeting.','Career','samara','Early-stage investor','An investor questions the urgency of the problem and your path to market.','Connect customer evidence to a concise pitch and ask for a follow-up.',8,'Advanced','Storytelling, Handling objections, Decision framing'],
] as const;

export const exampleExperiences: Experience[] = examples.map(([slug,title,hook,category,portrait,role,situation,objective,minutes,difficulty,skills]) => ({
  slug,title,hook,category,portrait:'/portraits/'+portrait+'.jpg',role,situation,objective,minutes,difficulty,skills:skills.split(', '),languages:['English'],published:false
}));

export const product = [
  {slug:'learning-analytics',title:'Learning Analytics',heading:'See who practiced and what changed.',copy:'Explore an illustrative reporting method for learning teams. Separate participation from improvement before deciding to expand a pilot. Confirm available reports with the team.',steps:['Count invited learners, completed exercises and usable pairs separately.','Compare attempts only when the behavior definition and scoring scale are consistent.','Inspect missing attempts and reviewer disagreements before using an average to plan rollout.']},
  {slug:'ai-roleplay',title:'AI Roleplay', heading:'Practice the conversations that matter.', copy:'Give people space to rehearse workplace conversations before the stakes are real.', steps:['Review the situation and your objective.','Respond in your own words.','Review feedback and choose what to practice next.']},
  {slug:'scenario-builder',title:'Scenario Builder',heading:'Turn workplace situations into practice.',copy:'Start with a situation, a participant objective, and the decisions that make the conversation challenging.',steps:['Define the business situation and learner role.','Write the persona brief and identify behaviors to observe.','Review the exercise before assigning it.']},
  {slug:'behavioral-assessment',title:'Behavioral Assessment',heading:'Give feedback on what people actually say.',copy:'Connect the conversation to observable behaviors and give learners a practical next step.',steps:['Identify the behaviors that matter for the task.','Use specific moments to explain strengths and gaps.','Choose one change to try on the next attempt.']},
  {slug:'ai-personas',title:'AI Personas',heading:'Practice with different points of view.',copy:'A resistant employee or skeptical buyer can call for a different approach, even when the objective stays consistent.',steps:['Define the counterpart’s role and concerns.','Choose a challenge level for the practice.','Review how tone and reactions affect the conversation.']},
];

export const solutions = [
  {slug:'leadership-development',title:'Leadership Development',heading:'Prepare managers for difficult conversations.',copy:'Rehearse feedback, accountability, and conflict conversations before sitting down with a team member.',steps:['Give feedback on missed commitments.','Listen through a defensive response.','Agree on a measurable follow-up.'],icon:'leadership'},
  {slug:'sales-enablement',title:'Sales Enablement',heading:'Build confidence before the customer call.',copy:'Practice discovery, objections, and commercial trade-offs with realistic buyers.',steps:['Surface the real buying criteria.','Respond to price pressure.','Agree on a meaningful next step.'],icon:'sales'},
  {slug:'customer-service',title:'Customer Service',heading:'Keep difficult customer conversations productive.',copy:'Practice acknowledging frustration, setting expectations, and moving towards a resolution.',steps:['Recognize the impact of an issue.','Explain viable options.','Confirm ownership and timing.'],icon:'service'},
  {slug:'talent-development',title:'Talent Development',heading:'Practice behaviors people can apply at work.',copy:'Give development programs a consistent way to rehearse the moments that matter and review progress.',steps:['Choose a behavior to practice.','Rehearse a relevant workplace situation.','Debrief with a coach or manager.'],icon:'talent'},
  {slug:'employee-onboarding',title:'Employee Onboarding',heading:'Prepare new hires for early workplace conversations.',copy:'Give new team members a space to rehearse handoffs, escalation, and stakeholder conversations.',steps:['Clarify priorities with a manager.','Escalate a delivery risk.','Summarize owners and next steps.'],icon:'onboarding'},
  {slug:'training-providers',title:'Training Providers',heading:'Add realistic practice to your programs.',copy:'Design scenario-led exercises around the behaviors your programs teach. Discuss delivery and pilot options with RoleplayX.',steps:['Select a course objective.','Design a realistic conversation.','Plan how facilitators will use feedback.'],icon:'training'},
];

export const faqs = [
  ['What is RoleplayX?', 'RoleplayX is a workplace simulation and behavioral assessment platform. It gives people a way to rehearse difficult conversations with AI personas and review feedback about their approach.'],
  ['Can we use our own workplace scenarios?', 'Use the custom roleplay inquiry to share the business situation, audience, and behaviors you want to practice. The demo team can help scope the right scenario.'],
  ['How is feedback presented?', 'Feedback can connect observations from a conversation to relevant skills and suggest a next action. The sample report shows how this might look for a coaching conversation.'],
  ['What does a pilot include?', 'Pilot scope, support, and usage are confirmed with your team before purchase. The proposed packages give you a starting point for that discussion.'],
  ['Which languages and conversation modes are available?', 'Availability depends on the deployed experience. Ask the demo team to confirm the language, connection mode, and accessibility requirements for your pilot.'],
];

export const workflow = [
  ['Build', 'Turn an everyday workplace situation into a scenario with a clear objective.'],
  ['Practice', 'Rehearse the conversation with a persona who brings a different perspective.'],
  ['Assess', 'Review observable behaviors and the moments that shaped the conversation.'],
  ['Improve', 'Choose one action to change and practice the conversation again.'],
];
