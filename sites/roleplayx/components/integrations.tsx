'use client';

import {useEffect, useRef, useState, type ComponentProps, type FormEvent} from 'react';
import {words,type Locale} from '@/lib/locales';
import cases from '@/messages/cases.json';
import {CTA} from './ui/button';
import type {LeadIntent} from '@/lib/config';

const campaignKeys = ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term'] as const;
const campaignPattern = /^[\p{L}\p{N} ._~+-]{1,100}$/u;
const eventEndpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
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
  if(href.startsWith('/api/launch/'))return <a href={target} className={'button button-'+(props.variant||'primary')+' '+(props.className||'')} onClick={()=>track('cta_click',eventId)}>{props.children}</a>;
  return <CTA href={target} {...props} onClick={() => track('cta_click',eventId)} />;
}

const intents: Record<LeadIntent,string> = {demo:'Enterprise demo',pilot:'Paid pilot',partner:'Training partnership',custom:'Custom roleplay',contact:'General inquiry'};

export function LeadForm({endpoint, preset='demo', booking, eligiblePlans,lang='en'}: {lang?:Locale;endpoint?:string; preset?:LeadIntent; booking?:string; eligiblePlans:string[]}) {
  const t=(en:string,other:string)=>lang==='en'?en:words(lang,other);
  const names:Record<LeadIntent,string>={
    demo:t(intents.demo,'기업 데모|企业演示|法人デモ'),
    pilot:t(intents.pilot,'유료 파일럿|付费试点|有料トライアル'),
    partner:t(intents.partner,'교육 파트너십|培训合作|研修提携'),
    custom:t(intents.custom,'맞춤형 롤플레이|定制情景演练|カスタム演習'),
    contact:t(intents.contact,'일반 문의|一般咨询|その他のお問い合わせ')
  };
  const [zone,setZone]=useState('');
  const [timeError,setTimeError]=useState(false);
  const [requestedTime,setRequestedTime]=useState('');
  useEffect(()=>setZone(Intl.DateTimeFormat().resolvedOptions().timeZone),[]);
  const [solution,setSolution]=useState('');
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
    setSolution(entry?.key??'');
    if(entry&&messageRef.current&&!messageRef.current.value)messageRef.current.value=entry.locales[lang].join('\n');
    const requested = params.get('plan');
    if (requested && eligiblePlans.includes(requested)) {
      setIntent('pilot');
      setPlan(requested);
    }
  },[eligiblePlans,lang]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endpoint || state === 'busy') return;
    const details=Object.fromEntries(new FormData(event.currentTarget));
    const local=String(details.localTime||'');
    delete details.localTime;
    const date=new Date(local);
    const roundtrip=Number.isFinite(date.getTime())?new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16):'';
    if(local && (local!==roundtrip || date.getTime()<=Date.now() || !zone)){
      setTimeError(true);
      return;
    }
    setTimeError(false);
    setRequestedTime(local?local.replace('T',' ')+' ('+zone+')':'');
    const preference=local?{preferredAt:Math.floor(date.getTime()/1000),timezone:zone}:{};
    const body=JSON.stringify({...details,...preference,locale:lang,solution,campaign:Object.fromEntries(attribution())});
    if (lastSubmission.current?.body!==body) lastSubmission.current={body,key:crypto.randomUUID()};
    setState('busy');
    try {
      const response=await fetch(endpoint,{method:'POST',headers:{
        'Content-Type':'application/json','Idempotency-Key':lastSubmission.current.key,
      },body,signal:AbortSignal.timeout(10000),redirect:'error',referrerPolicy:'strict-origin'});
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('Lead not accepted');
      setState('sent');
      track('lead_created',intent);
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') return <div className="form-panel" role="status"><h2>{t('Request received','문의가 접수되었습니다|已收到您的咨询|お問い合わせを受け付けました')}</h2><p>{t('We’ll follow up by email. Your meeting is not confirmed yet.','입력하신 이메일로 답변드리겠습니다. 일정은 아직 확정되지 않았습니다.|我们将通过邮件回复，预约时间尚未确定。|ご入力のメール宛てにご連絡します。日時は未確定です。')}</p>{requestedTime&&<p>{t('Requested time','희망 일시|希望时间|希望日時')} · {requestedTime}</p>}{booking && <TrackedLink href={booking} eventId="meeting-booking">{t('Choose a time','일정 선택|选择时间|日時を選択')}</TrackedLink>}</div>;

  return <form className="form-panel" onSubmit={submit}>
    {!endpoint && <p className="form-notice" role="status">{t('Online submission is currently unavailable.','현재 온라인 접수를 이용할 수 없습니다.|在线提交暂不可用。|現在オンライン受付を停止しています。')}</p>}
    {booking && <TrackedLink href={booking} eventId="meeting-booking">{t('Choose a time','일정 선택|选择时间|日時を選択')}</TrackedLink>}
    <div className="form-grid">
      <label>{t('Full name','이름|姓名|氏名')}<input name="name" autoComplete="name" required maxLength={120}/></label>
      <label>{t('Work email','업무용 이메일|工作邮箱|勤務先メールアドレス')}<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
      <label>{t('Organization','회사·기관명|企业或机构名称|会社・団体名')}<input name="company" autoComplete="organization" required maxLength={160}/></label>
      <label>{t('Team size','교육 대상 인원|参训人数|対象人数')}<select name="teamSize" required defaultValue=""><option value="" disabled>{t('Select team size','인원 선택|选择人数|人数を選択')}</option><option>1–25</option><option>26–100</option><option>101–500</option><option>501+</option></select></label>
      <label className="full">{t('I’m interested in','문의 유형|咨询类型|お問い合わせの種類')}<select name="intent" value={intent} onChange={event=>setIntent(event.target.value as LeadIntent)}>{Object.entries(names).map(([key,name])=><option key={key} value={key}>{name}</option>)}</select></label>
      {intent==='pilot' && <label className="full">{t('Pilot','파일럿|试点方案|プラン')}<select name="plan" value={plan} onChange={event=>setPlan(event.target.value)}><option value="">{t('Help me choose','상담 후 결정|请帮我选择|相談して決める')}</option>{eligiblePlans.map(id=><option key={id} value={id}>{({starter:'Starter Pilot',business:'Business Pilot',partner:'Founding Partner'} as Record<string,string>)[id] || id}</option>)}</select></label>}
      <label className="full">{t('What would you like your team to practice?','어떤 대화를 연습하고 싶으신가요?|希望团队演练什么场景？|練習したい会話をお聞かせください。')}<textarea ref={messageRef} name="message" rows={4} maxLength={1800}/></label>
    </div>
    <div className="meeting-pref">
      <label htmlFor="meeting-time">{t('Preferred meeting time (optional)','상담 희망 일시 (선택)|希望会谈时间（选填）|ご希望の相談日時（任意）')}</label>
      <input id="meeting-time" type="datetime-local" name="localTime" step="60" aria-describedby="time-hint" aria-invalid={timeError} onChange={()=>setTimeError(false)}/>
      <small id="time-hint">{zone&&<b>{zone} · </b>}{t('Your device’s local time. We will confirm availability by email.','기기 현지 시간 기준입니다. 가능한 일정은 이메일로 안내합니다.|按设备当地时间填写，具体安排将通过邮件确认。|端末の現地時間です。日程はメールで調整します。')}</small>
      {timeError&&<p role="alert">{t('Choose a valid future time or leave this field blank.','현재 이후의 유효한 시간을 선택하거나 비워 주세요.|请选择有效的未来时间或留空。|現在より後の有効な日時を選ぶか、空欄にしてください。')}</p>}
    </div>
    <p className="inquiry-note">{t('We store your contact details, request and campaign information to respond. Leave out sensitive details and real participant records.','답변을 위해 연락처와 요청 내용, 유입 경로를 저장합니다. 민감한 정보나 실제 교육생 기록은 입력하지 마세요.|我们会保存联系方式、咨询内容及来源信息以便回复。请勿填写敏感信息或真实学员记录。|回答のため連絡先、依頼内容、流入元を保存します。機密情報や実際の受講記録は入力しないでください。')}</p>
    <label className="consent"><input type="checkbox" name="consent" value="yes" required/> {t('I agree to the storage of my information and follow-up on this request.','문의 응대를 위한 입력 정보 저장 및 연락에 동의합니다.|我同意保存所填信息并就本次咨询与我联系。|回答のための入力情報の保存と連絡に同意します。')} <a href={lang==='en'?'/trust-security/':'/'+lang+'/trust-security/'}>{t('Data handling','정보 처리 안내|数据处理说明|データの取り扱い')}</a></label>
    <div className="honeypot" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <button type="submit" className="button button-primary" disabled={!endpoint || state==='busy'}>{state==='busy' ? t('Sending…','전송 중…|正在发送…|送信中…') : t('Send inquiry','문의 보내기|提交咨询|送信する')}</button>
    {state==='error' && <p className="form-notice" role="alert">{t('Your request could not be delivered. Please try again.','접수에 실패했습니다. 입력 내용을 확인하고 다시 시도하세요.|提交失败，请检查后重试。|送信できませんでした。入力内容をご確認ください。')}</p>}
  </form>;
}
