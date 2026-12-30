import type {Locale} from './locales';

export function approvedLaunch(page:string, data:unknown, key:string, lang:Locale, live=false) {
 const cases=(data as {cases?:unknown})?.cases;
 if(!Array.isArray(cases)||cases.length>100)return;
 const matching=cases.filter(c=>c?.key===key);
 if(matching.length!==1)return;
 const row=matching[0];
 if(!Array.isArray(row.languages)||!row.languages.includes(lang))return;
 if(![row.scenarioId,row.versionId].every(id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{3,128}$/.test(id)))return;
 const url=new URL('/home',page);
 if(url.protocol!=='https:'||url.username||url.password)return;
 url.searchParams.set('scenarioId',row.scenarioId);
 url.searchParams.set('lang',lang);
 if(live)return '/api/launch/?'+new URLSearchParams({case:key,scenarioId:row.scenarioId,versionId:row.versionId,lang});
 url.searchParams.set('versionId',row.versionId);
 url.searchParams.set('solutionKey',key);
 return url.href;
}
