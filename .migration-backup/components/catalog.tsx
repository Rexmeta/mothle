'use client';

import {useMemo,useState} from 'react';
import Link from 'next/link';
import {Clock3,Search} from 'lucide-react';
import type {Experience} from '@/lib/content';

export function ExperienceCard({item}:{item:Experience}) {
  return <Link className="experience-card" href={'/experiences/'+item.slug+'/'}>
    <div className="card-image">
      {/* Portraits represent scenario characters and are decorative alongside the written persona. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.portrait} alt="" loading="lazy"/>
      <span className="card-tag">{item.category}</span>
    </div>
    <div className="card-content">
      <div className="card-meta"><Clock3 size={14}/>{item.minutes} min <span>·</span>{item.difficulty}{!item.published && <span className="example-meta">Example</span>}</div>
      <h3>{item.title}</h3><p>{item.hook}</p>
      <span className="text-link">{item.published?'Explore roleplay':'View scenario'}</span>
    </div>
  </Link>;
}

export function Catalog({items, initial='All'}:{items:Experience[];initial?:string}) {
  const [category,setCategory] = useState(initial);
  const [search,setSearch] = useState('');
  const [difficulty,setDifficulty] = useState('All levels');
  const [language,setLanguage] = useState('All languages');
  const categories = ['All',...new Set(items.map(item=>item.category))];
  const difficulties = [...new Set(items.map(item=>item.difficulty))];
  const languages = [...new Set(items.flatMap(item=>item.languages))];
  const filtered = useMemo(()=>items.filter(item =>
    (category === 'All'||item.category===category) &&
    (difficulty === 'All levels'||item.difficulty===difficulty) &&
    (language === 'All languages'||item.languages.includes(language)) &&
    [item.title,item.hook,item.category,item.role,...item.skills].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  ),[items,category,difficulty,language,search]);

  return <>
    <div className="catalog-controls" role="search">
      <label className="search-field"><Search size={20}/><span className="sr-only">Search roleplays</span><input placeholder="Search by scenario, skill, or role" value={search} onChange={event=>setSearch(event.target.value)}/></label>
      <label><span className="sr-only">Difficulty</span><select value={difficulty} onChange={event=>setDifficulty(event.target.value)}><option>All levels</option>{difficulties.map(value=><option key={value}>{value}</option>)}</select></label>
      <label><span className="sr-only">Language</span><select value={language} onChange={event=>setLanguage(event.target.value)}><option>All languages</option>{languages.map(value=><option key={value}>{value}</option>)}</select></label>
    </div>
    <div className="filters" role="group" aria-label="Roleplay category">{categories.map(value=><button key={value} type="button" aria-pressed={category===value} onClick={()=>setCategory(value)}>{value}</button>)}</div>
    <p className="results-count" role="status">{filtered.length} {filtered.length===1?'scenario':'scenarios'}</p>
    {filtered.length ? <div className="card-grid">{filtered.map(item=><ExperienceCard key={item.slug} item={item}/>)}</div> :
      <div className="empty"><h2>No matching scenarios</h2><p>Try a different search or reset the filters.</p><button className="button button-primary" onClick={()=>{setSearch('');setCategory('All');setDifficulty('All levels');setLanguage('All languages');}}>Reset filters</button></div>}
  </>;
}
