import cases from '@/messages/cases.json';
import type {NextApiRequest, NextApiResponse} from 'next';
import {httpsUrl,leadIntents,siteUrl} from '@/lib/config';

function field(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0,max) : '';
}

export const config = {api:{bodyParser:{sizeLimit:'12kb'}}};

export default async function handler(req:NextApiRequest,res:NextApiResponse) {
  const origin=httpsUrl(req.headers.origin)?.origin;
  const allowed=[siteUrl,...(process.env.CRM_ALLOWED_ORIGINS || '').split(',').map(value=>httpsUrl(value.trim())?.origin)];
  const approved=Boolean(origin && allowed.includes(origin));
  if (origin && approved) {
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type, Idempotency-Key');
    res.setHeader('Vary','Origin');
  }
  if (req.method==='OPTIONS') return res.status(approved?204:403).end();
  if (req.method!=='POST') {
    res.setHeader('Allow','POST, OPTIONS');
    return res.status(405).json({accepted:false});
  }
  if (process.env.NODE_ENV==='production' && !approved) return res.status(403).json({accepted:false});
  const requestId=req.headers['idempotency-key'];
  if (typeof requestId!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
    return res.status(400).json({accepted:false});
  }
  const body = req.body;
  if (!body || typeof body !== 'object' || body.website || body.consent!=='yes') return res.status(400).json({accepted:false});
  const name=field(body.name,120), email=field(body.email,254), company=field(body.company,160), intent=field(body.intent,12), teamSize=field(body.teamSize,12);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !company ||
      !leadIntents.some(value=>value===intent) || !['1–25','26–100','101–500','501+'].includes(teamSize)) {
    return res.status(400).json({accepted:false});
  }
  const preferredAt=body.preferredAt;
  const timezone=body.timezone;
  if(preferredAt!=null || timezone!=null){
    if(!Number.isSafeInteger(preferredAt)||preferredAt<=Date.now()/1000||preferredAt>253402214400||typeof timezone!=='string'||timezone.length>80)return res.status(400).json({accepted:false});
    try{new Intl.DateTimeFormat('en',{timeZone:timezone})}catch{return res.status(400).json({accepted:false})}
  }
  const plan=field(body.plan,12);
  const campaign: Record<string,string>={};
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term']) {
    const value=field(body.campaign?.[key],100);
    if (/^[\p{L}\p{N} ._~+-]{1,100}$/u.test(value)) campaign[key]=value;
  }
  const endpoint = httpsUrl(process.env.CRM_WEBHOOK_URL);
  if (!endpoint) return res.status(503).json({accepted:false});
  try {
    const response = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':requestId,
      ...(process.env.CRM_WEBHOOK_TOKEN ? {Authorization:'Bearer '+process.env.CRM_WEBHOOK_TOKEN} : {})},
      body:JSON.stringify({requestId,name,email,company,intent,teamSize,preferredAt,timezone,
        solution:cases.find(c=>c.key===body.solution)?.key,
        locale:['en','ko','zh','ja'].includes(body.locale)?body.locale:'en',plan:['starter','business','partner'].includes(plan)?plan:undefined,
        message:field(body.message,1800),consent:true,campaign}),signal:AbortSignal.timeout(8000),redirect:'error'});
    return res.status(response.ok ? 201 : 502).json({accepted:response.ok});
  } catch {
    return res.status(502).json({accepted:false});
  }
}
