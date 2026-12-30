'use client';

import {useEffect, useRef, useState, type ComponentProps, type FormEvent} from 'react';
import cases from '@/messages/cases.json';
import {exampleExperiences} from '@/lib/content';
import {CTA} from './site-cta';
import {clientEnv, type LeadIntent} from '@/lib/config';

const campaignKeys = ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term'] as const;
const campaignPattern = /^[\p{L}\p{N} ._~+-]{1,100}$/u;
const eventEndpoint = clientEnv('ANALYTICS_ENDPOINT');
type EventName = 'landing_visit'|'scenario_view'|'cta_click'|'demo_start'|'demo_complete'|'assessment_view'|'lead_created'|'meeting_booked'|'paid_pilot'|'preview_start'|'preview_complete'|'preview_assessment_view';

function safeCampaign(source: URLSearchParams) {
  const result = new URLSearchParams();
  for (const key of campaignKeys) {
    const value = source.get(key);
    if (value && campaignPattern.test(value)) result.set(key, value);
  }
  return result;
}

function attribution() {
  const direct = safeCampaign(new URLSearchParams(location.search));
  try {
    const saved = safeCampaign(new URLSearchParams(sessionStorage.getItem('roleplayx-attribution') || ''));
    if (direct.size) {
      sessionStorage.setItem('roleplayx-attribution',direct.toString());
      return direct;
    }
    return saved;
  } catch {
    return direct;
  }
}

export function track(event: EventName, subject?: string) {
  if (!eventEndpoint || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const safeSubject = subject && /^[a-z0-9-]{1,72}$/.test(subject) ? subject : undefined;
  const payload = JSON.stringify({event,subject:safeSubject,campaign:Object.fromEntries(attribution())});
  fetch(eventEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:payload,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(() => undefined);
}

declare global { interface Navigator {globalPrivacyControl?: boolean} }

export function Visit({kind, subject}: {kind: 'landing_visit'|'scenario_view'; subject?: string}) {
  useEffect(() => { attribution(); track(kind,subject); },[kind,subject]);
  return null;
}

export function TrackedLink({href, eventId, ...props}: Omit<ComponentProps<typeof CTA>, 'href'> & {href:string;eventId:string}) {
  const [target,setTarget] = useState(href);
  useEffect(() => {
    const next = new URL(href,location.origin);
    attribution().forEach((value,key) => next.searchParams.set(key,value));
    setTarget(next.origin === location.origin ? next.pathname+next.search+next.hash : next.href);
  },[href]);
  return <CTA href={target} {...props} onClick={() => track('cta_click',eventId)} />;
}

const intents: Record<LeadIntent,string> = {demo:'Enterprise demo',pilot:'Paid pilot',partner:'Training partnership',custom:'Custom roleplay',contact:'General inquiry'};

export function LeadForm({endpoint, preset='demo', booking, eligiblePlans}: {endpoint?:string; preset?:LeadIntent; booking?:string; eligiblePlans:string[]}) {
  const [intent,setIntent] = useState<LeadIntent>(preset);
  const [plan,setPlan] = useState('');
  const [state,setState] = useState<'ready'|'busy'|'sent'|'error'>('ready');
  const messageRef=useRef<HTMLTextAreaElement>(null);
  const lastSubmission=useRef<{body:string;key:string}|null>(null);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('interest');
    if (query && Object.hasOwn(intents,query)) setIntent(query as LeadIntent);
    const entry=cases.find(e=>e.key===params.get('case'));
    const scenario=exampleExperiences.find(e=>e.slug===params.get('scenario'));
    const prefill=entry?.locales.en ?? (scenario&&[scenario.title,scenario.situation,scenario.objective]);
    if(prefill&&messageRef.current&&!messageRef.current.value)messageRef.current.value=prefill.join('\n');
    const requested = params.get('plan');
    if (requested && eligiblePlans.includes(requested)) {
      setIntent('pilot');
      setPlan(requested);
    }
  },[eligiblePlans]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endpoint || state === 'busy') return;
    const details=Object.fromEntries(new FormData(event.currentTarget));
    const body=JSON.stringify({...details,campaign:Object.fromEntries(attribution())});
    if (lastSubmission.current?.body!==body) lastSubmission.current={body,key:crypto.randomUUID()};
    setState('busy');
    try {
      const response=await fetch(endpoint,{method:'POST',headers:{
        'Content-Type':'application/json','Idempotency-Key':lastSubmission.current.key,
      },body,signal:AbortSignal.timeout(10000),referrerPolicy:'no-referrer'});
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('Lead not accepted');
      setState('sent');
      track('lead_created',intent);
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') return <div className="form-panel" role="status"><h2>Request received</h2><p>Thank you for sharing your team’s priorities.</p>{booking && <TrackedLink href={booking} eventId="meeting-booking">Choose a time</TrackedLink>}</div>;

  return <form className="form-panel" onSubmit={submit}>
    {!endpoint && <p className="form-notice" role="status">Online inquiry submission is currently unavailable.{booking ? ' You can still book directly.' : ''}</p>}
    {booking && <TrackedLink href={booking} eventId="meeting-booking">Choose a time</TrackedLink>}
    <div className="form-grid">
      <label>Full name<input name="name" autoComplete="name" required maxLength={120}/></label>
      <label>Work email<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
      <label>Organization<input name="company" autoComplete="organization" required maxLength={160}/></label>
      <label>Team size<select name="teamSize" required defaultValue=""><option value="" disabled>Select team size</option><option>1–25</option><option>26–100</option><option>101–500</option><option>501+</option></select></label>
      <label className="full">I’m interested in<select name="intent" value={intent} onChange={event=>setIntent(event.target.value as LeadIntent)}>{Object.entries(intents).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
      {intent==='pilot' && <label className="full">Pilot<select name="plan" value={plan} onChange={event=>setPlan(event.target.value)}><option value="">Help me choose</option>{eligiblePlans.map(id=><option key={id} value={id}>{({starter:'Starter Pilot',business:'Business Pilot',partner:'Founding Partner'} as Record<string,string>)[id] || id}</option>)}</select></label>}
      <label className="full">What would you like your team to practice?<textarea ref={messageRef} name="message" rows={4} maxLength={1800}/></label>
    </div>
    <label className="consent"><input type="checkbox" name="consent" value="yes" required/> I agree to be contacted about this request. <a href="/trust-security/">Data handling</a></label>
    <div className="honeypot" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <button type="submit" className="button button-primary" disabled={!endpoint || state==='busy'}>{state==='busy' ? 'Sending…' : 'Send inquiry'}</button>
    {state==='error' && <p className="form-notice" role="alert">Your request could not be delivered. Please try again.</p>}
  </form>;
}
