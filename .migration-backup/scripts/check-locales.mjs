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
 if(pre)for(const [,dest] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g))assert(dest.startsWith('/'+pre),path+' '+dest)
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
