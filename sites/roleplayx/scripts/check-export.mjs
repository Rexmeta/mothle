import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const output=new URL('../out/',import.meta.url).pathname;
const base='https://preview.invalid';
const documents=readdirSync(output,{recursive:true}).filter(path=>path.endsWith('.html'));
assert(documents.length>=29,'Expected the marketing routes and six scenario pages');

for(const path of documents) {
  const html=readFileSync(join(output,path),'utf8');
  if(!path.endsWith('404.html')&&!path.startsWith('_not-found/')&&!path.startsWith('404/')) {
    assert(/<h1[ >]/.test(html),path+' missing H1');
    assert(/<link rel="canonical"/.test(html),path+' missing canonical');
  }
  for(const [,target] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
    const {pathname,origin}=new URL(target.replaceAll('&amp;','&'),base);
    if(origin!==base)continue;
    if(pathname==='/api/launch/'&&process.env.SITES_INBOX==='1'){
      assert(/^\/api\/launch\/\?action=login(?:&amp;|&)lang=(ko|ja|en|zh)$/.test(target));
      continue;
    }
    const buildPath=join(output,decodeURIComponent(pathname));
    assert(existsSync(buildPath.endsWith('/')?join(buildPath,'index.html'):buildPath),path+' points at missing '+pathname);
  }
}
if(process.env.SITE_INDEXABLE!=='1') {
  assert.match(readFileSync(join(output,'robots.txt'),'utf8'),/Disallow: \//);
  assert.match(readFileSync(join(output,'index.html'),'utf8'),/noindex/);
}
assert.match(readFileSync(join(output,'experiences/impossible-buyer/index.html'),'utf8'),/Your objective/);
assert.match(readFileSync(join(output,'resources/practice-guide/index.html'),'utf8'),/Choose one conversation/);
console.log('Verified '+documents.length+' HTML documents, internal routes, assets, and preview indexing controls.');
