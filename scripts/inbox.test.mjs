import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {acceptInquiry} from '../worker/inbox.mjs';

const sql=new DatabaseSync(':memory:');
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
const db={prepare(query){const statement=sql.prepare(query);return {bind(...args){return {run:()=>({meta:statement.run(...args)}),first:()=>statement.get(...args)}}}}};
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
