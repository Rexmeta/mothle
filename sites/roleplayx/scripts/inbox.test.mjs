import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {acceptInquiry} from '../worker/inbox.mjs';

const sql=new DatabaseSync(':memory:');
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
const db={prepare(query){const statement=sql.prepare(query);return {bind(...args){return {run:()=>({meta:statement.run(...args)}),first:()=>statement.get(...args),all:()=>({results:statement.all(...args)})}}}}};
const origin='https://qa.example.org';
const fixture={intent:'custom',locale:'ko',solution:'insurance',teamSize:'1–25',name:'Test',company:'Sample',email:'test@example.org',consent:'yes',campaign:{utm_source:'sample',private:'omit'}};
const send=(change={},id=crypto.randomUUID(),source=origin,database=db)=>acceptInquiry(new Request(origin+'/api/lead/',{method:'POST',headers:{origin:source,'content-type':'application/json','idempotency-key':id},body:JSON.stringify({...fixture,...change})}),database,['insurance']);
test('store once and detect key reuse',async()=>{
 const id=crypto.randomUUID();
 assert.equal((await send({},id)).status,201);
 assert.equal((await send({},id)).status,200);
 assert.equal((await send({name:'Different'},id)).status,409);
 const row=sql.prepare('SELECT * FROM inquiries').all();
 assert.equal(row.length,1);assert.equal(row[0].status,'new');
 assert.equal(row[0].campaign,'{"utm_source":"sample"}');
});
test('validate consent, origin, fields and bounded body',async()=>{
 for(const invalid of [{consent:''},{website:'bot'},{solution:'unknown'},{email:'bad'},{plan:'starter'},{teamSize:'0'},{message:'a'.repeat(13000)}])assert.equal((await send(invalid)).status,400);
 assert.equal((await send({},undefined,'https://other.example.org')).status,403);
 assert.equal((await send({},'bad')).status,400);
 assert.equal((await send({},undefined,origin,null)).status,503);
 assert.equal((await acceptInquiry(new Request(origin),db,[])).status,405);
});
test('support all languages and limit repeated submissions',async()=>{
 for(const locale of ['ja','ko','en','zh'])assert.equal((await send({locale,intent:'pilot',plan:'business'})).status,201);
 const limited=await send();
 assert.equal(limited.status,429);
 assert.deepEqual(await limited.json(),{accepted:false});
});
test('a browser request without an origin fails closed',async()=>{
 assert.equal((await send({},undefined,'null')).status,403);
});

import {ownerInbox} from '../worker/owner.mjs';
const env={DB:db,INBOX_OWNER_EMAIL:'owner@example.org'};
const identity={'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':env.INBOX_OWNER_EMAIL};
const view=(suffix='',headers=identity)=>ownerInbox(new Request(origin+'/inbox/'+suffix,{headers}),env);
const post=(input,source=origin)=>ownerInbox(new Request(origin+'/inbox/',{method:'POST',headers:{...identity,origin:source},body:new URLSearchParams(input)}),env);
test('owner only, no service identity or missing configuration',async()=>{
 for(const headers of [{},{...identity,'oai-authenticated-user-email':'other@example.org'},{'oai-authenticated-user-email':env.INBOX_OWNER_EMAIL}]){
  assert.equal((await view('',headers)).status,404);
 }
 assert.equal((await ownerInbox(new Request(origin,{headers:identity}),{DB:db})).status,404);
 assert.equal((await post({search:'x'},'https://other.example.org')).status,403);
});
test('filters, escaping, test isolation, concurrency and follow-up',async()=>{
 const id=crypto.randomUUID();
 await send({company:'<script>bad</script>',email:'client@example.org'},id);
 await send({company:'Synthetic',email:'fake@example.invalid'});
 const home=await view();
 assert.match(home.headers.get('Cache-Control'),/no-store/);
 const html=await home.text();
 assert(!html.includes('Synthetic'));assert(!html.includes('<script>bad'));
 assert(html.includes('&lt;script&gt;bad'));
 assert((await (await view('?scope=test')).text()).includes('Synthetic'));
 const input={id,rev:'0',stage:'contacted',date:'2024-01-01',note:'</textarea><script>bad</script>'};
 assert.equal((await post({...input,date:'2026-02-31'})).status,400);
 assert.equal((await post({...input,stage:'unknown'})).status,400);
 assert.equal((await post(input)).status,303);
 assert.equal((await post(input)).status,409);
 const due=await (await view('?scope=due')).text();
 assert(due.includes('client@example.org'));assert(!due.includes('<script>'));
 assert(!(await (await post({search:'missing-company'})).text()).includes('client@example.org'));
 assert((await (await post({search:'client@example.org'})).text()).includes('client@example.org'));
});
test('preferences are optional and cannot confirm a meeting',async()=>{
 const id=crypto.randomUUID();
 const preferredAt=Date.parse('2099-04-22T08:00:00Z')/1000;
 const data={email:'example@qa.example',preferredAt,timezone:'Asia/Tokyo'};
 assert.equal((await send({...data,timezone:'bad/Zone'})).status,400);
 assert.equal((await send({...data,preferredAt:1})).status,400);
 assert.equal((await send(data,id)).status,201);
 assert.equal((await send(data,id)).status,200);
 assert.equal((await send({...data,preferredAt:preferredAt+60},id)).status,409);
 const row=sql.prepare('SELECT * FROM inquiries WHERE request_id=?').get(id);
 assert.equal(row.status,'new');assert.equal(row.meeting_at,null);
 assert.equal((await view('?calendar='+id)).status,404);
 const html=await (await view()).text();
 assert(html.includes('2099-04-22 17:00') && html.includes('Asia/Tokyo'));
});
test('prevent overlapping appointments, enforce owner access and export UTC calendar',async()=>{
 const id=crypto.randomUUID(),other=crypto.randomUUID();
 await send({email:'a@company.example'},id);
 await send({email:'b@company.example'},other);
 const fields={id,stage:'meeting',rev:'0',meeting:'2099-05-20T10:00'};
 assert.equal((await post({...fields,meeting:''})).status,400);
 assert.equal((await post({...fields,meeting:'2099-02-30T12:00'})).status,400);
 assert.equal((await post({...fields,meeting:'2000-04-22T12:00'})).status,400);
 assert.equal((await post(fields)).status,303);
 assert.equal((await post({...fields,id:other,meeting:'2099-05-20T10:29'})).status,409);
 assert.equal((await post({...fields,id:other,meeting:'2099-05-20T10:30'})).status,303);
 assert.equal((await view('?calendar='+id,{})).status,404);
 const file=await view('?calendar='+id);
 assert.match(file.headers.get('content-type'),/text\/calendar/);
 const ics=await file.text();
 assert(ics.includes('DTSTART:20990520T010000Z\r\nDTEND:20990520T013000Z'));
 assert(!ics.includes('a@company.example'));
 const page=await (await view('?scope=meeting')).text();
 assert(page.includes('mailto:') && page.includes('calendar='+id));
 assert.equal((await post({id,stage:'closed',rev:'1',meeting:''})).status,303);
 assert.equal((await view('?calendar='+id)).status,404);
});

import {readCatalog,offersFor,publicAvailability,appOrigin} from '../lib/availability.mjs';
const setup={ROLEPLAYX_APP_URL:'https://app.example.org',PILOTS_VERIFIED:'1',
 PILOT_STARTER_ENTITLEMENT:'Sample scope',PILOT_STARTER_PRICE_USD:'499',PILOT_STARTER_CHECKOUT_PATH:'/checkout/starter'};
test('only approved product and localized scope produce a checkout',()=>{
 assert.equal(offersFor(setup,'ko').length,0);
 assert.equal(offersFor(setup,'en')[0].checkout,'https://app.example.org/checkout/starter?lang=en');
 for(const lang of ['ko','zh','ja']){
  assert.equal(offersFor({...setup,['PILOT_STARTER_ENTITLEMENT_'+lang.toUpperCase()]:'test'},lang)[0].price,499);
 }
 for(const bad of [{PILOTS_VERIFIED:'0'},{PILOT_STARTER_ENTITLEMENT:' '},{PILOT_STARTER_PRICE_USD:'-1'},
 {PILOT_STARTER_CHECKOUT_PATH:'//evil.example'},{PILOT_STARTER_CHECKOUT_PATH:'/pay?token=secret'},
 {PILOT_PARTNER_CHECKOUT_PATH:'/checkout/starter/'}])assert.deepEqual(offersFor({...setup,...bad},'en'),[]);
});
test('missing configuration and invalid origins keep inquiries enabled',async()=>{
 for(const url of ['http://app.example.org','https://name:pass@example.org','https://127.0.0.1','https://localhost','https://app.example.org/?token=x'])assert.equal(appOrigin(url),null);
 assert.deepEqual(await publicAvailability({},['demo'],null),{cases:[],page:null});
 assert.deepEqual(await publicAvailability({},['demo'],'ja'),{offers:[]});
});
test('strip extra upstream fields, reject repeated rows and malformed languages',async()=>{
 const valid={key:'demo',languages:['ko','ja'],scenarioId:'abc',versionId:'xyz'};
 const read=cases=>readCatalog(setup,['demo'],async(url,init)=>{
  assert.equal(url,'https://app.example.org/api/scenarios/solution-catalog');
  assert.equal(init.redirect,'manual');assert.equal(init.headers.Cookie,undefined);assert.equal(init.headers.Authorization,undefined);
  return Response.json({cases});
 });
 assert.deepEqual((await read([{...valid,hidden:'private'},{...valid,key:'unknown'}])).cases,[valid]);
 for(const bad of [[valid,valid],[{...valid,languages:['de']}],[{...valid,versionId:'../x'}],null])assert.deepEqual((await read(bad)).cases,[]);
 assert.equal((await readCatalog(setup,['demo'],async()=>{throw Error()})).reason,'unreachable');
});
test('launch matrix is owner only and never prints upstream credentials',async()=>{
 const data=async()=>({briefs:[{key:'demo',route:'solutions/demo',title:'Example'}],catalog:{reason:'empty',cases:[]},
  pilots:{en:offersFor(setup,'en'),ko:[],ja:[],zh:[]}});
 const route=origin+'/inbox/?view=launch';
 assert.equal((await ownerInbox(new Request(route),env,data)).status,404);
 const html=await (await ownerInbox(new Request(route,{headers:identity}),env,data)).text();
 assert(html.includes('1 / 12')&&html.includes('0 / 4')&&html.includes('/ko/solutions/demo/'));
 assert(!html.includes('app.example.org'));
});

import {handoff} from '../lib/availability.mjs';
test('Mothle checks version, ID and locale on click and strips private parameters',async()=>{
 const env={ROLEPLAYX_APP_URL:'https://augur.kr'};
 const q=new URLSearchParams('case=insurance&lang=ko&scenarioId=sc1&versionId=ver1&utm_source=test&token=secret&next=https://other.org');
 const mock=async()=>Response.json({cases:[{key:'insurance',scenarioId:'sc1',versionId:'ver1',languages:['ko']}]});
 const go=()=>handoff(env,['insurance'],q,mock);
 assert.equal(await go(),'https://augur.kr/home?scenarioId=sc1&versionId=ver1&solutionKey=insurance&lang=ko&utm_source=test');
 env.ROLEPLAYX_APP_URL='https://role.mothle.com';
 assert.equal(new URL(await go()).hostname,'role.mothle.com');
 for(const [field,value] of [['lang','ja'],['versionId','ver2'],['scenarioId','sc2']]){
  const old=q.get(field);q.set(field,value);
  assert.match(await go(),/^\/(ja|ko)\/contact\/\?interest=custom&case=insurance&utm_source=test$/);
  q.set(field,old);
 }
 q.append('case','insurance');assert.equal(await go(),null);
});
test('Login accepts only a configured app origin',async()=>{
 const q=new URLSearchParams('action=login&lang=ko&next=bad');
 assert.equal(await handoff({ROLEPLAYX_APP_URL:'https://augur.kr'},[],q),'https://augur.kr/auth?lang=ko');
 assert.equal(await handoff({},[],q),'/ko/contact/');
});

test('catalog diagnostics distinguish deployment failures without forwarding upstream content',async()=>{
 for(const [code,reason] of [[401,'restricted'],[403,'restricted'],[404,'missing'],[429,'limited'],[503,'upstream'],[400,'http_error']]){
  const result=await readCatalog(setup,['demo'],async()=>new Response('sensitive details',{status:code}));
  assert.deepEqual(result,{cases:[],reason});
 }
 const timeout=await readCatalog(setup,['demo'],async()=>{throw new DOMException('timeout','TimeoutError')});
 assert.equal(timeout.reason,'timeout');
});
