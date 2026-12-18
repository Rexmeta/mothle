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
