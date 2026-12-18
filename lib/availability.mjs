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
export async function readCatalog(env,keys,request=fetch){
 const origin=appOrigin(env.ROLEPLAYX_APP_URL);
 const unavailable=reason=>({reason,cases:[]});
 if(!origin)return unavailable('unconfigured');
 try{
  const response=await request(origin+'/api/scenarios/solution-catalog',{credentials:'omit',redirect:'error',
   cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(4500)});
  if(!response.ok)return unavailable('unreachable');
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
 }catch{return unavailable('unreachable')}
}
export async function publicAvailability(env,keys,locale){
 const origin=appOrigin(env.ROLEPLAYX_APP_URL);
 if(locale!==null){
  const offers=offersFor(env,locale);
  return {offers};
 }
 const {cases}=await readCatalog(env,keys);
 return {cases,page:cases.length?origin+'/home':null};
}
