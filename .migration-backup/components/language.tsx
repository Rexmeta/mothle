'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {Globe2,ChevronDown} from 'lucide-react';
import {prefix,type Locale} from '@/lib/locales';
export function Language({lang='en'}:{lang?:Locale}){
 const [ready,setReady]=useState(false);useEffect(()=>setReady(true),[]);
 const path=usePathname()||'/';
 return <label className="language"><Globe2 size={16}/><span>{lang==='zh'?'中文':lang.toUpperCase()}</span><ChevronDown size={13}/>
 <select disabled={!ready} value={lang} aria-label={{en:'Language',ko:'언어 선택',zh:'选择语言',ja:'言語を選択'}[lang]} onChange={e=>{
  const next=e.currentTarget.value as Locale;
  const target=prefix(next)+(path.replace(/^\/(ko|ja|zh)(?=\/|$)/,'')||'/');
  window.location.assign(target+location.search+location.hash);
 }}>{Object.entries({en:'English',ko:'한국어',zh:'简体中文',ja:'日本語'}).map(([l,name])=><option key={l} value={l}>{name}</option>)}</select></label>
}
