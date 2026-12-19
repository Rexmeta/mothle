import {plans} from '@/lib/config';
import {offersFor} from '@/lib/availability.mjs';
import type {Locale} from '@/lib/locales';
import {PilotOptions} from './pilot-options';
export function PilotGrid({lang='en',descriptions}:{lang?:Locale;descriptions?:string[]}){
 const live=process.env.SITES_STATIC!=='1'||process.env.SITES_INBOX==='1';
 const items=plans.map(({id,name,price,description},i)=>({id,name,price,description:descriptions?.[i]||description}));
 return <PilotOptions lang={lang} live={live} items={items} initial={live?[]:offersFor(process.env,lang)}/>;
}
