'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {resolveCatalog} from '@/lib/public-catalog';
import {approvedLaunch} from '@/lib/launch';
import type {Locale} from '@/lib/locales';
import {TrackedLink} from './integrations';

export function LiveSolution({page,live,caseKey,lang,label,children}:{
 page?:string;live:boolean;caseKey:string;lang:Locale;label:string;children:ReactNode
}){
 const [href,setHref]=useState<string>();
 useEffect(()=>{
  if(!page&&!live)return;
  let controller:AbortController|undefined;
  async function refresh(){
   controller?.abort();
   setHref(undefined);
   if((!page&&!live)||document.hidden)return;
   controller=new AbortController();
   const pending=controller;
   const timeout=setTimeout(()=>pending.abort(),18500);
   try{
    const response=await fetch(live?'/api/availability/':new URL('/api/scenarios/solution-catalog',page),{
     credentials:live?'same-origin':'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:pending.signal
    });
    if(!response.ok)return;
    const data=await resolveCatalog(await response.json(),pending.signal,live);
    const home=live?data?.page:page;
    if(typeof home!=='string')return;
    const target=approvedLaunch(home,data,caseKey,lang,live&&!data.direct);
    if(!pending.signal.aborted)setHref(target);
   }catch{/* Keep the inquiry available. */}
   finally{clearTimeout(timeout)}
  }
  void refresh();
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  return ()=>{controller?.abort();document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh)};
 },[page,live,caseKey,lang]);
 return href?<div className="local-links"><TrackedLink href={href} eventId={'launch-'+caseKey}>{label}</TrackedLink></div>:children;
}
