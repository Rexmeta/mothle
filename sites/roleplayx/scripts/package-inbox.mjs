import {mkdirSync,readFileSync,readdirSync,writeFileSync,statSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {dirname} from 'node:path';

for(const locale of ['','ko/','ja/','zh/']){
 const page=readFileSync('out/'+locale+'contact/index.html','utf8');
 assert(page.includes('/api/lead/'),'Use npm run build:inbox to enable first-party submissions');
 assert(page.includes('name="consent"'));
}
const files={},blocks=[],groups=new Map(),seen=new Map();
const paths=readdirSync('out',{recursive:true}).sort().filter(f=>statSync('out/'+f).isFile());
for(const name of paths){
 const bytes=readFileSync('out/'+name);
 const hash=createHash('sha256').update(bytes).digest('hex');
 if(seen.has(hash)){files['/'+name]=seen.get(hash);continue}
 const key=/\.(html|txt)$/.test(name)?dirname(name):name;
 if(!groups.has(key))groups.set(key,{index:groups.size,parts:[],size:0});
 const group=groups.get(key);
 files['/'+name]=[group.index,group.size,bytes.length];
 seen.set(hash,files['/'+name]);
 group.size+=bytes.length;
 group.parts.push(bytes);
}
for(const group of groups.values())blocks.push(gzipSync(Buffer.concat(group.parts),{level:9}).toString('base64'));
const briefs=JSON.parse(readFileSync('messages/cases.json')).map(c=>({key:c.key,route:c.route,title:c.locales.ko[0]}));
const solutions=briefs.map(c=>c.key);
const bundle=readFileSync('lib/availability.mjs','utf8').replaceAll('export ','')+'\nconst files='+JSON.stringify(files)+',blocks='+JSON.stringify(blocks)+',briefs='+JSON.stringify(briefs)+',solutions='+JSON.stringify(solutions)+';\n'+readFileSync('worker/inbox.mjs','utf8').replace('export async function','async function')+'\n'+readFileSync('worker/owner.mjs','utf8').replace('export async function','async function')+'\n'+readFileSync('worker/routes.mjs','utf8');
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js',bundle);
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(bundle).toString('base64'));
for(const name of paths){
 const route=name.replace(/(^|\/)index\.html$/,'$1');
 const res=await worker.fetch(new Request('https://qa.example.org/'+route),{});
 assert.equal(res.status,200,name);
 assert(readFileSync('out/'+name).equals(Buffer.from(await res.arrayBuffer())),name);
}
assert.equal((await worker.fetch(new Request('https://qa.example.org/api/lead/'),{})).status,405);
assert.equal((await worker.fetch(new Request('https://qa.example.org/unknown/'),{})).status,404);
console.log(paths.length+' files verified against Next.js export, Worker gzip bytes '+gzipSync(bundle).length);
const privateEnv={INBOX_OWNER_EMAIL:'owner@example.org'};
const check=new Request('https://qa.example.org/inbox/?view=launch',{headers:{'oai-authenticated-user-id':'qa-user','oai-authenticated-user-email':privateEnv.INBOX_OWNER_EMAIL}});
const dashboard=await (await worker.fetch(check,privateEnv)).text();
assert(dashboard.includes('0 / 56')&&dashboard.includes('0 / 12'));
for(const path of ['/api/availability/','/api/availability/?offers=ko']){
 const res=await worker.fetch(new Request('https://qa.example.org'+path),privateEnv);
 assert.equal(res.status,200);
 assert.deepEqual(await res.json(),path.includes('?')?{offers:[]}:{page:null,cases:[]});
}
const current={ROLEPLAYX_APP_URL:'https://augur.kr'};
const login=await worker.fetch(new Request('https://mothle.com/api/launch/?action=login&lang=ko'),current);
assert.equal(login.status,302);
assert.equal(login.headers.get('Location'),'https://augur.kr/auth?lang=ko');
for(const locale of ['','ko/','ja/','zh/']){
 const html=readFileSync('out/'+locale+'experiences/index.html','utf8');
 assert(html.includes('More than learning')&&html.includes('practice-dir'));
 assert(html.includes('href="'+(process.env.SITE_URL||'https://mothle.com').replace(/\/$/,'')+'/'+locale+'experiences/"'));
}
