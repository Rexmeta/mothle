'use client';
import {useEffect,useState} from 'react';
import {TrackedLink} from './integrations';
import {prefix,words,type Locale} from '@/lib/locales';

type Offer={id:string;price:number;scope:string;checkout:string};
type Item={id:string;name:string;price:number;description:string};
export function PilotOptions({items,lang='en',live,initial=[]}:{items:Item[];lang?:Locale;live:boolean;initial?:Offer[]}){
 const [offers,setOffers]=useState<Offer[]>(initial);
 const t=(en:string,other:string)=>lang==='en'?en:words(lang,other);
 useEffect(()=>{
  if(!live)return;
  let current:AbortController|undefined;
  async function refresh(){
   current?.abort();
   setOffers([]);
   if(document.hidden)return;
   const controller=new AbortController();
   current=controller;
   const timeout=setTimeout(()=>controller.abort(),6000);
   try{
    const res=await fetch('/api/availability/?offers='+lang,{redirect:'error',cache:'no-store',signal:controller.signal});
    if(!res.ok)return;
    const data=await res.json();
    if(!controller.signal.aborted&&Array.isArray(data.offers))setOffers(data.offers);
   }catch{/* Keep the inquiry route available. */}
   finally{clearTimeout(timeout)}
  }
  void refresh();
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  return ()=>{current?.abort();document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh)};
 },[live,lang]);
 return <div className="price-grid">{items.map(plan=>{
  const offer=offers.find(o=>o?.id===plan.id&&o.scope&&o.price>0&&/^https:\/\//.test(o.checkout));
  const price=offer?.price??plan.price;
  const inquiry=prefix(lang)+'/contact/?interest=pilot&plan='+plan.id;
  return <article key={plan.id} className={'price-card '+(plan.id==='business'?'price-featured':'')}>
   <h3>{plan.name}</h3><p>{plan.description}</p>
   <div className="price"><strong>{'$'+price.toLocaleString('en-US',{maximumFractionDigits:2})}</strong><span>USD</span></div>
   <p className="price-disclosure">{offer?.scope??t('Proposed price. Scope and usage are agreed before purchase.','제안 가격입니다. 제공 범위와 사용량은 상담 후 확정합니다.|参考价格。服务范围与用量将在咨询后确认。|参考価格です。提供範囲と利用量はご相談のうえ決定します。')}</p>
   {offer&&<TrackedLink key={offer.checkout} href={offer.checkout} eventId={'checkout-'+plan.id}>{t('Review checkout','결제 조건 확인|查看结算信息|お支払い内容を確認')}</TrackedLink>}
   <TrackedLink href={inquiry} eventId={'pilot-'+plan.id} variant={!offer&&plan.id==='business'?'primary':'ink'}>{t('Discuss this pilot','파일럿 상담 신청|咨询试点方案|トライアルを相談')}</TrackedLink>
  </article>
 })}</div>
}
