import {scenarios} from '@/lib/practice-map';
'use client';
import cases from '@/messages/cases.json';
import {useEffect,useState} from 'react';
import {words,type Lang} from '@/lib/locales';
import {Download,Play,AudioLines,Search} from 'lucide-react';
import type {localCards} from '@/lib/intl';
import {track} from './integrations';

function download(name:string,parts:string[]){
 const url=URL.createObjectURL(new Blob(['\ufeff'+[name,...parts].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='RoleplayX-'+name+'.txt';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
export function Scene({lang,row,photo,hero=false}:{lang:Lang,row:string[],photo:string,hero?:boolean}){
 const t=(s:string)=>words(lang,s),[choice,pick]=useState(-1),[start,begin]=useState(!hero);
 const [name,objective,quote,a,aa,b,bb,retry]=row;
 const note=t('코칭 피드백|辅导反馈|コーチの助言'),again=t('다시 연습하기|再次练习|再挑戦'),label=t('대화 예시|对话示例|対話例');
 const options=<div className="rx-options"><span className="eyebrow">{t('답변을 골라 비교하세요|选择并比较回答|回答を選んで比較')}</span>
 {hero?<h3>{quote}</h3>:<h2>{name}</h2>}
 {[a,b].map((v,i)=><button key={v} aria-pressed={choice===i} onClick={()=>{pick(i);track('preview_assessment_view','local-'+lang)}}><span>{i?'B':'A'}</span>{v}</button>)}
 <div aria-live="polite">{choice>=0&&<div className="rx-note"><strong>{note}</strong><p>{choice?bb:aa}</p><p>{retry}</p></div>}</div>
 {hero?<button className="text-link" onClick={()=>{pick(-1);begin(false)}}>{again}</button>:<><details><summary>{again}</summary><p>{retry}</p></details><button className="text-link" onClick={()=>download(name,[label,objective,quote,a,note+' · '+aa,b,note+' · '+bb,again,retry])}><Download size={17}/>{t('진행자 노트 저장|下载讲师笔记|講師メモを保存')}</button></>}</div>;
 if(hero)return <div className="conversation"><div className="conversation-top"><span><AudioLines size={16}/>RoleplayX</span><span className="preview-status">{label}</span></div>
 {!start?<><div className="conversation-photo"><img src={photo} alt=""/><div className="persona-label"><strong>Maya Chen</strong><span>{t('팀원|团队成员|チームメンバー')}</span></div><button className="demo-play" aria-label={label} onClick={()=>{begin(true);track('preview_start','local-'+lang)}}><Play size={23} fill="currentColor"/></button></div><div className="conversation-bottom"><div className="session-caption"><div><strong>{name}</strong><span>{t('성과 면담|绩效面谈|評価面談')}</span></div><button className="small-action" onClick={()=>begin(true)}>{t('체험|体验|体験')}</button></div></div></>:options}</div>;
 return <div className="rx-scene"><div className="rx-speaker"><img src={photo} alt=""/><div><strong>{label}</strong><blockquote>“{quote}”</blockquote></div></div>{options}</div>
}

export function Sheet({lang,row,build,contact=false}:{lang:Lang,row:string[],build:boolean,contact?:boolean}){
 const t=(s:string)=>words(lang,s),[title,desc,...values]=row,[edit,setEdit]=useState(build),[fields,set]=useState(values);
 useEffect(()=>{
  if(!contact)return;
  const entry=cases.find(e=>e.key===new URLSearchParams(location.search).get('case'));
  const sample=scenarios(lang).find(s=>s.sample&&s.key===new URLSearchParams(location.search).get('scenario'));
  if(entry)set([...entry.locales[lang]]);else if(sample)set([sample.title,sample.situation,sample.goal]);
 },[contact,lang])
 const labels=t('상황,상대와 제약,실습 목표,관찰 행동,재시도|情境,对方与限制,练习目标,观察行为,再次尝试|場面,相手と制約,演習目標,観察行動,再挑戦').split(',');
 return <div className="rx-sheet"><div><span className="eyebrow">{t('편집용 양식|可编辑表单|編集用シート')}</span><h2>{title}</h2><p>{desc}</p><p>{t('수정 내용은 전송되지 않습니다. 페이지를 떠나기 전에 저장하세요.|修改不会上传。离开前请下载。|変更は送信されません。移動前に保存してください。')}</p>
 <button className="button button-ink" onClick={()=>setEdit(!edit)}>{edit?t('검토|预览|確認'):t('편집|编辑|編集')}</button></div>
 <div>{fields.map((v,i)=><div key={i} className="rx-field">{build&&<h3>{labels[i]}</h3>}{edit?<textarea aria-label={build?labels[i]:title+' '+(i+1)} rows={3} value={v} onChange={e=>set(fields.map((f,j)=>j===i?e.target.value:f))}/>:<p>{v}</p>}</div>)}
 <div className="cta-row"><button className="button button-primary" onClick={()=>download(title,[desc,...fields.map((v,i)=>build?labels[i]+'\n'+v:v)])}><Download size={16}/>{t('파일로 저장|下载文件|ファイルを保存')}</button></div></div></div>
}
export function LibraryGrid({lang,items,category='',featured=false}:{lang:Lang,items:ReturnType<typeof localCards>,category?:string,featured?:boolean}){
 const [q,search]=useState(''),[filter,choose]=useState(category),t=(s:string)=>words(lang,s);
 const list=items.filter(e=>(!filter||e.category===filter)&&[e.group,e.name,e.copy,e.level].join(' ').includes(q.trim()));
 return <>{!featured&&<><label className="rx-search"><Search size={18}/><input type="search" placeholder={t('시나리오 검색|搜索场景|シナリオ検索')} aria-label={t('검색|搜索|検索')} value={q} onChange={e=>search(e.target.value)}/></label><div className="filters">{[['',t('전체|全部|すべて')],...new Map(items.map(e=>[e.category,e.group])).entries()].map(([v,l])=><button key={v} aria-pressed={v===filter} onClick={()=>choose(v)}>{l}</button>)}</div></>}
 {!list.length&&<p>{t('검색 결과가 없습니다.|没有搜索结果。|該当なし。')}</p>}
 <div className="card-grid">{list.map(e=><a className="experience-card" href={'/'+lang+'/'+e.key+'/'} key={e.key}><div className="card-image"><img src={e.photo} alt=""/><span className="card-tag">{e.group}</span></div><div className="card-content"><div className="card-meta">{e.minutes}{t('분|分钟|分')} · {e.level}</div><h3>{e.name}</h3><p>{e.copy}</p></div></a>)}</div></>
}
export function SearchLinks({rows,lang}:{rows:string[][],lang:Lang}){
 const [q,set]=useState('');
 const list=rows.filter(([,title,desc])=>(title+' '+desc).toLowerCase().includes(q.trim().toLowerCase()));
 return <><label className="rx-search"><Search size={18}/><input type="search" aria-label={words(lang,'자료 검색|搜索资料|資料検索')} placeholder={words(lang,'자료 검색|搜索资料|資料検索')} value={q} onChange={e=>set(e.target.value)}/></label><p className="local-note" role="status">{list.length}{words(lang,'건|项|件')}</p><div className="solution-grid">{list.map(([r,title,desc])=><a className="solution-card" key={r} href={'/'+lang+'/'+r+'/'}><h3>{title}</h3><p>{desc}</p></a>)}</div></>
}
