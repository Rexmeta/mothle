export type PreviewStep = {
  action: string;
  evidence: string;
  outcome: string;
  next: string;
  status?: string;
};

type ProductPreview = {
  label: string;
  title: string;
  description: string;
  workflow: string;
  detail: string;
  status: string;
  brief: string;
  steps: PreviewStep[];
  boundary: string;
  production: [string,string][];
  related: [string,string];
};

export const productPreviews = {
  'product/ai-sales-coach': {
    label: 'AI Sales Coach',
    title: 'Rehearse the next deal conversation.',
    description: 'Start with a deal signal, inspect the evidence, and turn one coaching priority into a targeted roleplay.',
    workflow: 'From deal signal to practice',
    detail: 'Work through a sample renewal for an operations platform. The buyer likes the product but has no approval for a mid-quarter price increase.',
    status: 'Tape review',
    brief: 'Fictional account · Renewal in six weeks · Budget owner absent',
    steps: [
      {action:'Review the call',evidence:'Buyer, 02:12 — “The team likes it. Finance won’t approve the increase this quarter.”',outcome:'The stated constraint is approval timing. Budget authority and the date of the next decision remain unverified.',next:'Practice identifying the budget owner and decision date before offering a concession.'},
      {action:'Inspect the drill',evidence:'Buyer persona: an operations sponsor who wants to keep the tool but cannot approve a pricing change.',outcome:'Goal: acknowledge the timing constraint, ask who approves the decision, and agree to a next step with an owner and date.',next:'Practice asking an internal sponsor about the finance review.'},
      {action:'Compare attempts',evidence:'Attempt 1 — “We could discount this month.”\nAttempt 2 — “Who would need to review this, and when can we bring them in?”',outcome:'Attempt 2 asks about authority and timing. It still needs a confirmed meeting date before the next step is complete.',next:'Repeat with a buyer who can name the approver but is unwilling to book a meeting.'},
    ],
    boundary:'The website uses a scripted transcript and sample feedback. Deal import, CRM data access, and live AI coaching are planned.',
    production:[
      ['Evidence attached to recommendations','Link each coaching recommendation to a timestamped quote and a rubric version. Keep inferred deal context distinct from confirmed facts.'],
      ['A focused retry','Build the next roleplay around one observable behavior and compare attempts against the same rubric.'],
      ['A reviewable handoff','Let a manager review a suggested assignment or deal note before it changes another system.'],
    ],
    related:['Try a related scenario','/solutions/sales-enablement/'],
  },
  'product/ai-skills-coach': {
    label: 'AI Skills Coach',
    title: 'See exactly what changed between attempts.',
    description: 'Compare responses against a behavioral rubric and see the next practice target for each missed behavior.',
    workflow: 'Feedback anchored to observable behavior',
    detail: 'A high-potential teammate missed two deadlines and feels the goals were unrealistic. Review three coaching criteria against two sample responses.',
    status: 'Criterion review',
    brief: 'Fictional scenario · Manager feedback · Three criteria',
    steps: [
      {action:'Describe the impact',evidence:'Before — “You keep letting the team down.”\nAfter — “Two late handoffs left QA one day to finish testing.”',outcome:'After: observed. The response names a specific behavior and its impact on the team.',next:'Check that the teammate understands the impact before discussing the cause.'},
      {action:'Invite perspective',evidence:'Before — “You need to be more organized.”\nAfter — “Where did the handoff start to slip?”',outcome:'After: observed. The response asks for the other person’s account without presuming the cause.',next:'Summarize one point from the answer before proposing a plan.'},
      {action:'Agree on a follow-up',evidence:'Before — “Do better next week.”\nAfter — “Let’s check in next week and see how it goes.”',outcome:'After: partial. Timing is approximate and the action still lacks an owner and success condition.',next:'Practice agreeing on one action, one owner, and one specific date.'},
    ],
    boundary:'This example uses two fixed responses. Automated longitudinal assessment, cohort baselines, and reviewer workflows are planned.',
    production:[
      ['Versioned criteria','Reuse a rubric and preserved anchors across tasks. Record evaluator version alongside each score.'],
      ['Human calibration','Make evidence, missing evidence, and disagreement visible for human review.'],
      ['Comparable progress','Compare like-for-like attempts and surface one next behavior per gap.'],
    ],
    related:['Try the leadership scenario','/solutions/leadership-development/'],
  },
  'product/ai-personal-assistant': {
    label: 'AI Personal Assistant',
    title: 'Turn a conversation into a reviewable next step.',
    description: 'Inspect how a practice conversation could become a recap, an action list, or a follow-up draft for your review.',
    workflow: 'From conversation to draft',
    detail: 'The practice team and sales lead agreed to bring Finance into a renewal discussion. An exact meeting date was not agreed.',
    status: 'Draft review',
    brief: 'Fictional transcript · Inferred fields flagged · No connected accounts',
    steps: [
      {action:'Summarize the session',evidence:'“I’ll get Finance involved. Let me confirm availability before we put a date on it.”',outcome:'Finance involvement was agreed. Meeting date: unconfirmed. A calendar reminder still needs an agreed owner and date.',next:'Ask the lead to confirm who will schedule and when.',status:'Draft only'},
      {action:'Extract actions',evidence:'“I can send the pricing options today. I’ll wait for the finance contact before sharing with anyone else.”',outcome:'Action: send options to the current contact. Owner: seller. Timing: today. Finance distribution: pending approval and recipient confirmation.',next:'Verify the recipient and attachments before external sharing.',status:'Needs review'},
      {action:'Review a follow-up',evidence:'Draft: “Thanks for confirming that Finance should join. I’ll send the options we discussed. Please let me know who should attend and which times work.”',outcome:'The draft preserves an open question about the recipient and date. No message or calendar entry has been created.',next:'Request an approval only after recipient, content, and destination are explicit.',status:'Requires approval'},
    ],
    boundary:'This walkthrough generates no email, calendar activity, or CRM write. Production actions and account connections are planned.',
    production:[
      ['Grounded drafts','Reference a source excerpt and mark facts, inferences, and unknowns.'],
      ['Explicit outbound review','Show final recipient, content, and destination before creating a message or calendar item.'],
      ['Auditable execution','Support per-action permissions, idempotency, and status logs when connected.'],
    ],
    related:['Explore integration design','/integrations/mcp/'],
  },
  'integrations/mcp': {
    label: 'MCP Integration',
    title: 'Preview a roleplay workflow inside an assistant.',
    description: 'Inspect example inputs, returned fields, and permission boundaries for discovering a scenario and preparing an assignment.',
    workflow: 'MCP contract walkthrough',
    detail: 'Choose an example operation to inspect the proposed contract. Calls shown here are local examples using fictional IDs.',
    status: 'Example operation',
    brief: 'Draft contract · Browser-only preview · No connected tools',
    steps: [
      {action:'Discover scenarios',evidence:'scenarios.search({ skill: "objection-handling", visibility: "published" })',outcome:'{ "matches": [{ "scenarioId": "example-buyer", "name": "Skeptical Buyer", "version": "1" }] }',next:'Planned scope: scenarios:read. Hidden persona prompts and scoring answers are excluded.',status:'Read-only example'},
      {action:'Read a practice brief',evidence:'scenarios.get_brief({ scenarioId: "example-buyer" })',outcome:'{ "role": "account executive", "objective": "agree a next step", "difficulty": "advanced" }',next:'Apply workspace and entitlement checks before returning any scenario brief.',status:'Read-only example'},
      {action:'Review an assignment',evidence:'assignments.preview({ scenarioId: "example-buyer", cohortId: "example-cohort" })',outcome:'{ "mode": "dry_run", "changes": 0, "approvalRequired": true }',next:'Require explicit user approval, verify the cohort, and deduplicate the request before execution.',status:'Dry run only'},
    ],
    boundary:'These are proposed contracts. The website does not serve an MCP endpoint and never runs these commands.',
    production:[
      ['Separate read from write','Expose discovery and brief access first; keep assignment creation behind separate permission and explicit approval.'],
      ['Minimal payloads','Constrain outputs to the authorized published catalog. Keep audio, prompts, transcripts, and individual scores out of the discovery result.'],
      ['Observable operations','Log request ID, tenant, operation, consent outcome, and result codes without exposing tokens or sensitive transcript data.'],
    ],
    related:['Browse scenario examples','/experiences/'],
  },
  'integrations/crm': {
    label: 'CRM Integration',
    title: 'Preview which deal data moves and which stays.',
    description: 'Review a proposed field mapping, turn a synthetic deal signal into practice, and inspect the proposed writeback before approval.',
    workflow: 'Disconnected CRM sandbox',
    detail: 'Use a fictional renewal record to inspect field directions, transformation rules, and the approval boundary.',
    status: 'Sample mapping',
    brief: 'Example opportunity · Renewal · No CRM account connected',
    steps: [
      {action:'Inspect inbound mapping',evidence:'Deal stage: Renewal review\nNext planned step: Finance review\nRecord owner: example-seller',outcome:'Read: stage and next-step label. Exclude contact email, raw notes, recordings, and attachments in the proposed default mapping.',next:'An admin chooses additional fields per workspace and confirms the permitted use.',status:'Inbound preview'},
      {action:'Build a drill',evidence:'Signal: Finance review scheduled. Common objection: budget timing.',outcome:'Practice objective: identify the budget owner and agree on the next decision date. Keep individual practice ratings outside the deal context.',next:'Review the scenario and decide whether it is useful for the specific deal.',status:'Practice preview'},
      {action:'Review outbound fields',evidence:'Proposed writeback: a practice completion indicator and an approved follow-up note.',outcome:'Preview only. The audit event would identify the reviewer, target record, operation id, and fields changed.',next:'Explicitly approve an allowlisted update in a sandbox before enabling it in production.',status:'No writes'},
    ],
    boundary:'No Salesforce, HubSpot, or other CRM connection is active in this preview. Provider support, field sync, and writeback are planned.',
    production:[
      ['Start with a read-only connector','Validate authentication, tenant isolation, field mappings, revocation, and loss-of-access behavior before supporting writes.'],
      ['Separate learning from deal data','Keep raw session content and learner scores out of default CRM writes.'],
      ['Review and reconcile','Require approval, idempotency, traceability, and recovery when a provider rejects a write.'],
    ],
    related:['Explore sales coaching','/product/ai-sales-coach/'],
  },
} satisfies Record<string,ProductPreview>;

export const previewEntries: [string,ProductPreview][] = Object.entries(productPreviews);
