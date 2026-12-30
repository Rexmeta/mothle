'use client';
import {useEffect,useState} from 'react';
import cases from '@/messages/cases.json';
import {prefix,type Locale} from '@/lib/locales';
import {resolveCatalog} from '@/lib/public-catalog';
import {approvedLaunch} from '@/lib/launch';
import {TrackedLink} from './integrations';

const labels={
 en:['Find a workplace scenario','Search by situation or goal','All','Industries','Roles','Practice in RoleplayX','View brief','Request a demo','No matching scenarios','min','Available now','Reset'],
 ko:['업무 상황별 실습 찾기','상황이나 목표 검색','전체','산업별','직무별','RoleplayX에서 실습','상황 보기','데모 문의','조건에 맞는 실습이 없습니다.','분','지금 실습 가능','초기화'],
 zh:['按工作情境选择练习','搜索情境或目标','全部','行业','职能','在 RoleplayX 练习','查看情境','预约演示','没有符合条件的练习','分钟','可立即练习','重置'],
 ja:['業務場面から演習を探す','状況や目標を検索','すべて','業種別','職種別','RoleplayXで練習','場面を見る','デモ相談','該当する演習がありません','分','今すぐ練習可能','リセット']
};
export function PracticeDirectory({lang='en',live}:{lang?:Locale;live:boolean}){
 const t=labels[lang],base=prefix(lang);
 const [links,setLinks]=useState<Record<string,string>>({});
 const [filter,setFilter]=useState(2),[query,setQuery]=useState('');
 useEffect(()=>{
  if(!live)return;
  let current:AbortController|undefined;
  async function load(){
   current?.abort();setLinks({});
   if(document.hidden)return;
   const controller=new AbortController();current=controller;
   const timer=setTimeout(()=>controller.abort(),18500);
   try{
    const r=await fetch('/api/availability/',{redirect:'error',cache:'no-store',signal:controller.signal});
    if(!r.ok)return;
    const data=await resolveCatalog(await r.json(),controller.signal,true);
    if(!data?.page)return;
    const next:Record<string,string>={};
    for(const {key} of cases){
     const url=approvedLaunch(data.page,data,key,lang,!data.direct);
     if(url)next[key]=url;
    }
    if(!controller.signal.aborted)setLinks(next);
   }catch{/* Always keep the local briefs available. */}
   finally{clearTimeout(timer)}
  }
  void load();
  document.addEventListener('visibilitychange',load);
  window.addEventListener('pageshow',load);
  return ()=>{current?.abort();document.removeEventListener('visibilitychange',load);window.removeEventListener('pageshow',load)};
 },[lang,live]);
 const shown=cases.filter(c=>(filter===2||(filter===10?links[c.key]:c.route.startsWith(filter===3?'industries/':'solutions/')))&&c.locales[lang].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 .sort((a,b)=>Number(!!links[b.key])-Number(!!links[a.key]));
 return <section className="practice-dir wrap">
  <h2>{t[0]}</h2>
  <div className="practice-tools">
   <input type="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label={t[1]} placeholder={t[1]}/>
   {[2,3,4,10].map(i=><button key={i} aria-pressed={filter===i} onClick={()=>setFilter(i)}>{t[i]}{i===10?' ('+Object.keys(links).length+')':''}</button>)}
  </div>
  <div className="practice-grid">{shown.map(c=>{
   const [title,situation,goal]=c.locales[lang];
   return <article key={c.key}>
    <small>{t[c.route.startsWith('industries/')?3:4]} · {c.minutes} {t[9]}</small>
    <h3><a href={base+'/'+c.route+'/'}>{title}</a></h3>
    <p>{situation}</p><p>{goal}</p>
    <div><a href={base+'/'+c.route+'/'}>{t[6]} →</a>
     {links[c.key]?<TrackedLink eventId={'launch-'+c.key} href={links[c.key]}>{t[5]}</TrackedLink>:
     <TrackedLink eventId={'case-'+c.key} variant="outline" href={base+'/contact/?interest=custom&case='+c.key}>{t[7]}</TrackedLink>}</div>
   </article>
  })}</div>
  {!shown.length&&<p role="status">{t[8]} <button className="text-link" onClick={()=>{setFilter(2);setQuery('')}}>{t[11]}</button></p>}
 </section>
}
