'use client';
import {useEffect,useState,type ReactNode} from 'react';
import {approvedLaunch} from '@/lib/launch';
import type {Locale} from '@/lib/locales';
import {TrackedLink} from './integrations';

export function LiveSolution({page,caseKey,lang,label,children}:{
 page?:string;caseKey:string;lang:Locale;label:string;children:ReactNode
}){
 const [href,setHref]=useState<string>();
 useEffect(()=>{
  if(!page)return;
  let controller:AbortController|undefined;
  async function refresh(){
   controller?.abort();
   setHref(undefined);
   if(!page||document.hidden)return;
   controller=new AbortController();
   const pending=controller;
   const timeout=setTimeout(()=>pending.abort(),5000);
   try{
    const response=await fetch(new URL('/api/scenarios/solution-catalog',page),{
     credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:pending.signal
    });
    if(!response.ok)return;
    const target=approvedLaunch(page,await response.json(),caseKey,lang);
    if(!pending.signal.aborted)setHref(target);
   }catch{/* Keep the inquiry available. */}
   finally{clearTimeout(timeout)}
  }
  void refresh();
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  return ()=>{controller?.abort();document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh)};
 },[page,caseKey,lang]);
 return href?<div className="local-links"><TrackedLink target="_blank" rel="noopener noreferrer" href={href} eventId={'launch-'+caseKey}>{label}</TrackedLink></div>:children;
}
