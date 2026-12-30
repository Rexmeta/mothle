'use client';
import cases from '@/messages/cases.json';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Download, Pencil, Check, Search} from 'lucide-react';
import type {Drill} from '@/lib/drills';

function save(name:string,body:string){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
 a.download='RoleplayX-'+name.replace(/[^a-z0-9]+/gi,'-')+'.txt';
 a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}

export function Rehearsal({example}:{example:Drill}){
 const [person,title,quote,a,whyA,b,whyB,retry]=example;
 const [selected,pick]=useState(-1);
 const [seen,mark]=useState(0);
 return <div className="rx-scene">
  <div className="rx-speaker">
   <img src={'/portraits/'+person+'.jpg'} alt=""/>
   <div><strong>Scripted example</strong><blockquote>“{quote}”</blockquote></div>
  </div>
  <div className="rx-options">
   <span className="eyebrow">COMPARE TWO RESPONSES</span><h2>{title}</h2>
   <p>Choose a reply to see what it changes.</p>
   {[a,b].map((line,i)=><button type="button" key={line} aria-pressed={selected===i} onClick={()=>{pick(i);mark(seen|(1<<i))}}><span>{seen&(1<<i)?<Check size={16}/>:i?'B':'A'}</span>{line}</button>)}
   <div aria-live="polite">{selected>=0&&<div className="rx-note"><strong>Coach’s note</strong><p>{selected?whyB:whyA}</p></div>}</div>
   <details open={seen===3||undefined}><summary>Try a harder version</summary><p>{retry}</p></details>
   <button className="text-link" type="button" onClick={()=>save(title,[title,'Scripted example',quote,a,whyA,b,whyB,'Next round',retry].join('\n\n'))}><Download size={17}/>Download facilitator notes</button>
  </div>
 </div>
}

type Sheet={title:string,fields:{label:string,value:string}[]};
export function Worksheet({sheet,build=false}:{sheet:Sheet,build?:boolean}){
 const [fields,set]=useState(sheet.fields);
 const [editing,edit]=useState(build);
 useEffect(()=>{
  if(location.pathname!=='/contact/')return;
  const entry=cases.find(e=>e.key===new URLSearchParams(location.search).get('case'));
  if(entry)set(entry.locales.en.map((value,i)=>({label:['Scenario','Situation','Objective'][i],value})));
 },[]);
 return <div className="rx-sheet">
  <div><span className="eyebrow">EDITABLE WORKSHEET</span><h2>{sheet.title}</h2>
   <p>Adapt the example for your team. Edits stay on this page until you leave. Download a copy to keep them.</p>
   <button className="button button-ink" onClick={()=>edit(!editing)}>{editing?<Check size={17}/>:<Pencil size={17}/>}{editing?'Review draft':'Edit worksheet'}</button>
  </div>
  <div>{fields.map(({label,value},i)=><div className="rx-field" key={label}>
   {editing?<label>{label}<textarea rows={4} value={value} onChange={e=>set(fields.map((f,j)=>j===i?{label,value:e.target.value}:f))}/></label>:<><h3>{label}</h3><p>{value}</p></>}
  </div>)}
  <div className="cta-row"><button className="button button-primary" onClick={()=>save(sheet.title,[sheet.title,...fields.map(f=>f.label+'\n'+f.value)].join('\n\n'))}><Download size={17}/>Download {build?'brief':'worksheet'}</button>
  {build&&<Link className="text-link" href="/contact/?interest=custom">Discuss a custom roleplay</Link>}</div>
  </div>
 </div>;
}

export function Finder({items}:{items:[string,string,string][]}){
 const [term,search]=useState('');
 const filtered=items.filter(row=>row.join(' ').toLowerCase().includes(term.toLowerCase().trim()));
 return <div><label className="rx-search"><Search size={22}/><input type="search" aria-label="Search resources" placeholder="Search resources by topic or format" value={term} onChange={e=>search(e.target.value)}/></label>
 <p className="results-count" role="status">{filtered.length} {filtered.length===1?'resource':'resources'}</p>
 <div className="solution-grid">{filtered.map(([path,label,copy])=><Link className="solution-card" key={path} href={'/'+path+'/'}><h3>{label}</h3><p>{copy}</p><span className="text-link">Explore resource</span></Link>)}</div>
 {!filtered.length&&<button className="button button-ink" onClick={()=>search('')}>Show all resources</button>}</div>
}
