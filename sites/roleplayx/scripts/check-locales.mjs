import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const briefs=JSON.parse(readFileSync('messages/cases.json'));
const pages=readdirSync('out',{recursive:true}).filter(p=>p.endsWith('index.html')&&!/^(ko|zh|ja|404|_not-found)\//.test(p));
for(const lang of ['en','ko','ja','zh']){
 const pre=lang==='en'?'':lang+'/';
 for(const path of pages){
 const html=readFileSync('out/'+pre+path,'utf8');
 assert(html.includes('<html lang="'+(lang==='zh'?'zh-Hans':lang)+'"'),pre+path);
 for(const tag of ['ko','zh-Hans','ja','en','x-default'])assert(html.toLowerCase().includes('hreflang="'+tag.toLowerCase()+'"'),path);
 if(pre)for(const [,dest] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g))assert(dest.startsWith('/'+pre)||dest==='/api/launch/?action=login&amp;lang='+lang,path+' '+dest)
 assert(!/triggerHints|npcBehavior|evaluationPrompt|personaRef|negotiationBounds/.test(html));
 }
 for(const b of briefs){
 const html=readFileSync('out/'+pre+b.route+'/index.html','utf8');
 assert(html.includes(b.locales[lang][0]),b.key);
 assert(html.includes('case='+b.key)||html.includes('scenarioId='));
 }
}
console.log('Checked '+pages.length*4+' localized pages and '+briefs.length*4+' scenario briefs');

const stories=JSON.parse(readFileSync('components/solution-stories.json'));
assert.equal(briefs.length,14);
assert.deepEqual(Object.keys(stories.cases).sort(),briefs.map(b=>b.key).sort());
for(const lang of ['en','ko','zh','ja']){
 for(const {key,route} of briefs){
  const html=readFileSync('out/'+(lang==='en'?'':lang+'/')+route+'/index.html','utf8').split('<script>self.__next_f')[0];
  let previous=-1;
  for(const i of [0,1,2]){
   const anchor=key+'-'+i;
   const position=html.indexOf('id="'+anchor+'"');
   assert(position>previous && html.includes('href="#'+anchor+'"'),lang+' '+anchor);
   previous=position;
  }
  const story=stories.cases[key];
  assert.equal(story[lang].length,3);
  const figure=html.slice(previous).split('</figure>')[0].replace(/<!--.*?-->/g,'');
  assert(figure.includes(stories.labels[lang][6]),lang+' '+key+' missing disclosure');
  for(const count of [story.before,story.after]){
   assert(Number.isInteger(count)&&count>=0&&count<=20);
   assert(figure.includes(count*5+'%')&&figure.includes('('+count+'/20)'),lang+' '+key+' result mismatch');
  }
 }
}
console.log('Verified 56 ordered solution stories, links, disclosures and illustrative counts.');

const openings=JSON.parse(readFileSync('messages/openings.json','utf8'));
for(const lang of ['en','ko','zh','ja']){
 const seen=new Set();
 for(const [route,story] of Object.entries(openings)){
  const path=(lang==='en'?'':lang+'/')+(route==='home'?'':route+'/')+'index.html';
  const html=readFileSync('out/'+path,'utf8').split('<script>self.__next_f')[0];
  if(!html.includes('data-opening=')&&route.startsWith('experiences/')&&process.env.ROLEPLAYX_CATALOG_URL)continue;
  assert.equal(html.split('data-opening="'+route+'"').length,2,path);
  assert.equal(story[lang].length,2,path);
  for(const line of story[lang]){
   assert(line.trim()&&!seen.has(line)&&html.includes(line),path+' opening text');
   seen.add(line);
  }
 }
}
console.log('Verified localized openings for '+Object.keys(openings).length+' routes.');

const notes=JSON.parse(readFileSync('messages/field-notes.json','utf8'));
assert.deepEqual(Object.keys(notes).sort(),Object.keys(openings).sort());
for(const lang of ['en','ko','zh','ja']){
 const unique=new Set();
 for(const [route,note] of Object.entries(notes)){
  const path=(lang==='en'?'':lang+'/')+(route==='home'?'':route+'/')+'index.html';
  const html=readFileSync('out/'+path,'utf8').split('<script>self.__next_f')[0];
  if(!html.includes('data-opening=')&&route.startsWith('experiences/')&&process.env.ROLEPLAYX_CATALOG_URL){
   assert(!html.includes('data-note='),path);
   continue;
  }
  assert.equal(html.split('data-note="'+route+'"').length,2,path);
  const brief=briefs.find(b=>b.route===route);
  assert.equal(note[lang].length,brief?3:2,path);
  for(const line of note[lang]){
   const encoded=line.replaceAll('&','&amp;').replaceAll("'",'&#x27;').replaceAll('"','&quot;');
   assert(line.trim()&&!unique.has(line)&&html.includes(encoded),path+' note '+line);
   unique.add(line);
  }
  if(brief){
   const middle=html.split('id="'+brief.key+'-1"')[1].split('id="'+brief.key+'-2"')[0];
   assert(middle.includes('<details')&&middle.includes('<summary'),path);
  }
 }
}
console.log('Checked 236 field notes and 56 evidence disclosures.');
