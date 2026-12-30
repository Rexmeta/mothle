// Shared by the Next.js server and the private Sites worker. Only use the
// operator's origin. No visitor URL, credential or session reaches RoleplayBot.
export function appOrigin(value) {
 if(typeof value!=='string'||!/^https:\/\/[a-z0-9.-]+\/?$/i.test(value))return null;
 try{
  const url=new URL(value);
  if(!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname)||/\.(local|internal|localhost)$/i.test(url.hostname))return null;
  return url.origin;
 }catch{return null}
}
export function offersFor(env,locale){
 const origin=appOrigin(env.ROLEPLAYX_APP_URL);
 const offers=[];
 if(!origin || env.PILOTS_VERIFIED!=='1'||!['ko','zh','ja','en'].includes(locale))return offers;
 const ids=['starter','business','partner'];
 const paths=ids.map(id=>env['PILOT_'+id.toUpperCase()+'_CHECKOUT_PATH']);
 for(const [i,id] of ids.entries()){
  const key='PILOT_'+id.toUpperCase()+'_';
  const path=paths[i];
  const price=env[key+'PRICE_USD'];
  const scope=env[key+'ENTITLEMENT'+(locale==='en'?'':'_'+locale.toUpperCase())]?.trim();
  if(!scope||scope.length>500||!path||!/^\/[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9_-]+)*\/?$/i.test(path)||
     paths.filter(p=>p?.replace(/\/$/,'')===path.replace(/\/$/,'')).length!==1||
     !/^[1-9]\d{0,7}(?:\.\d{1,2})?$/.test(price||''))continue;
  const url=new URL(path,origin);
  url.searchParams.set('lang',locale);
  offers.push({id,price:Number(price),scope,checkout:url.href});
 }
 return offers;
}
export async function readCatalog(env,keys,request=undefined){
 const origin=appOrigin(env.ROLEPLAYX_APP_URL);
 const unavailable=reason=>({reason,cases:[]});
 if(!origin)return unavailable('unconfigured');
 try{
  const url=origin+'/api/scenarios/solution-catalog';
  // Workers support manual redirects. Never follow a redirect or supply visitor headers.
  const init={redirect:'manual',headers:{Accept:'application/json','Cache-Control':'no-cache'},signal:AbortSignal.timeout(9000)};
  const response=request?await request(url,init):await fetch(url,init);
  if(!response.ok){
   const status=response.status;
   if(status===401||status===403)return unavailable('restricted');
   if(status===404)return unavailable('missing');
   if(status===429)return unavailable('limited');
   if(status>=500)return unavailable('upstream');
   return unavailable('http_error');
  }
  if(!response.headers.get('content-type')?.includes('application/json')||!response.body)return unavailable('invalid');
  const reader=response.body.getReader(),decoder=new TextDecoder();
  let raw='',size=0;
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.length;
   if(size>65536){await reader.cancel();return unavailable('invalid')}
   raw+=decoder.decode(value,{stream:true});
  }
  const rows=JSON.parse(raw+decoder.decode()).cases;
  if(!Array.isArray(rows)||rows.length>100)return unavailable('invalid');
  const seen=new Set(),cases=[];
  for(const row of rows){
   if(!keys.includes(row?.key))continue;
   const {key,scenarioId,versionId,languages}=row;
   if(seen.has(key)||![scenarioId,versionId].every(s=>typeof s==='string'&&/^[a-z0-9_-]{3,128}$/i.test(s))||
      !Array.isArray(languages)||!languages.length||!languages.every(l=>['en','ko','ja','zh'].includes(l)))return unavailable('invalid');
   seen.add(key);
   cases.push({key,scenarioId,versionId,languages:Array.from(new Set(languages))});
  }
  return {reason:cases.length?'ok':'empty',cases};
 }catch(error){
  if(error instanceof SyntaxError)return unavailable('invalid');
  return unavailable(['TimeoutError','AbortError'].includes(error?.name)?'timeout':'unreachable');
 }
}
export async function publicAvailability(env,keys,locale){
 const origin=appOrigin(env.ROLEPLAYX_APP_URL);
 if(locale!==null){
  const offers=offersFor(env,locale);
  return {offers};
 }
 const {cases,reason}=await readCatalog(env,keys);
 return {cases,page:cases.length?origin+'/home':null,...(origin?{status:reason}:{}),
  ...(['unreachable','timeout'].includes(reason)?{publicOrigin:origin}:{})};
}

// All destinations are derived from server configuration and a fresh approval.
export async function handoff(env,keys,params,request=undefined){
 const origin=appOrigin(env.ROLEPLAYX_APP_URL);
 const lang=params.get('lang');
 if(!['ko','en','zh','ja'].includes(lang)||params.getAll('lang').length!==1)return null;
 const local=lang==='en'?'':'/'+lang;
 const key=params.get('case');
 const login=params.get('action')==='login';
 if(!login&&(!keys.includes(key)||['case','scenarioId','versionId'].some(k=>params.getAll(k).length!==1)))return null;
 const target=new URL(local+'/contact/','https://invalid.example');
 if(!login){target.searchParams.set('interest','custom');target.searchParams.set('case',key)}
 let destination;
 if(origin&&login)destination=new URL('/auth',origin);
 if(origin&&!login){
  const catalog=await readCatalog(env,keys,request);
  const match=catalog.cases.find(c=>c.key===key&&c.languages.includes(lang)&&
   c.versionId===params.get('versionId')&&c.scenarioId===params.get('scenarioId'));
  if(match){
   destination=new URL('/home',origin);
   destination.searchParams.set('scenarioId',match.scenarioId);
   destination.searchParams.set('versionId',match.versionId);
   destination.searchParams.set('solutionKey',key);
  }
 }
 if(destination)destination.searchParams.set('lang',lang);
 for(const k of ['utm_source','utm_medium','utm_campaign','utm_id','utm_content','utm_term']){
  const value=params.get(k);
  if(value&&/^[\p{L}\p{N} ._~+-]{1,100}$/u.test(value))(destination||target).searchParams.set(k,value);
 }
 return destination?.href||target.pathname+target.search;
}
