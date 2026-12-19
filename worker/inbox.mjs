function reply(status){
 return Response.json({accepted:status===201||status===200},{status,headers:{'Cache-Control':'no-store'}});
}
const valid=(s,n)=>typeof s==='string' && s.trim().length>0 && s.length<=n && !s.includes('\0');
async function readBody(request){
 if(!request.body || Number(request.headers.get('content-length'))>12288)throw Error();
 const reader=request.body.getReader();
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let total=0,raw='';
 for(;;){
  const {done,value}=await reader.read();
  if(done)break;
  total+=value.byteLength;
  if(total>12288){await reader.cancel();throw Error();}
  raw+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(raw+decoder.decode());
}

export async function acceptInquiry(request,db,solutionKeys){
 if(request.method!=='POST')return reply(405);
 if(request.headers.get('origin')!==new URL(request.url).origin)return reply(403);
 if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return reply(415);
 const id=request.headers.get('idempotency-key')||'';
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return reply(400);
 let b;
 try {b=await readBody(request)} catch{return reply(400)}
 if(!b||b.website||b.consent!=='yes'||!valid(b.email,254)||!/^\S+@[^\s@]+\.[^\s@]+$/.test(b.email)||
   !valid(b.name,120)||!valid(b.company,160)||!['en','ko','zh','ja'].includes(b.locale)||
   !['demo','partner','pilot','custom','contact'].includes(b.intent)||
   !['1–25','26–100','101–500','501+'].includes(b.teamSize)||
   (b.solution && !solutionKeys.includes(b.solution))||
   (b.plan && (b.intent!=='pilot'||!['starter','business','partner'].includes(b.plan)))||
   (b.message!=null&&(typeof b.message!=='string'||b.message.length>1800)))return reply(400);
 const preferred=b.preferredAt??null;
 if(preferred!==null||b.timezone!=null){
  if(!Number.isSafeInteger(preferred)||preferred<=Date.now()/1000||preferred>253402214400||!valid(b.timezone,80))return reply(400);
  try{new Intl.DateTimeFormat('en',{timeZone:b.timezone})}catch{return reply(400)}
 }
 const campaign={};
 for(const k of ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term']){
  const value=b.campaign?.[k];
  if(typeof value==='string'&&/^[\p{L}\p{N} ._~+-]{1,100}$/u.test(value))campaign[k]=value;
 }
 const fields=[b.locale,b.intent,b.solution||null,b.plan||null,b.company.trim(),b.teamSize,b.name.trim(),b.email.trim(),b.message?.trim()||'',JSON.stringify(campaign),1];
 try {
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(preferred===null?fields:[...fields,preferred,b.timezone])));
  const digest=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
  const now=Math.floor(Date.now()/1000);
  const result=await db.prepare(`INSERT INTO inquiries
   (request_id,received_at,locale,intent,solution,plan,company,team_size,name,email,message,campaign,consent,digest,preferred_at,timezone)
   SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE
    (SELECT COUNT(*) FROM inquiries WHERE email=? COLLATE NOCASE AND received_at>?)<5
   ON CONFLICT(request_id) DO NOTHING`).bind(id,now,...fields,digest,preferred,b.timezone??null,b.email.trim(),now-3600).run();
  if(result.meta.changes===1)return reply(201);
  const existing=await db.prepare('SELECT digest FROM inquiries WHERE request_id=?').bind(id).first();
  if(!existing)return reply(429);
  return reply(existing.digest===digest?200:409);
 }catch{return reply(503)}
}
