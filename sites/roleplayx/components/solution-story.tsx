import {FieldNote} from '@/components/field-note';
import type {Locale} from '@/lib/locales';
import cases from '@/messages/cases.json';
import stories from './solution-stories.json';
import styles from './solution-story.module.css';

export function SolutionStory({route,lang='en'}:{route:string;lang?:Locale}) {
  const entry=cases.find(row=>row.route===route);
  if(!entry)return null;
  const caseKey=entry.key;
  if (!Object.hasOwn(stories.cases,caseKey)) return null;
  const item=stories.cases[caseKey as keyof typeof stories.cases];
  const [problem,practice,metric]=item[lang];
  const [a,aa,b,bb,c,cc,notice,first,retry,note]=stories.labels[lang];
  const topics=[[a,aa],[b,bb],[c,cc]];
  return <div className={`wrap ${styles.story}`}>
    <nav aria-label={aa+' / '+bb+' / '+cc}>
      {topics.map(([title,detail],i)=><a key={i} href={'#'+caseKey+'-'+i}>{title}{lang!=='en' && <small>{detail}</small>}</a>)}
    </nav>
    {topics.map(([title,detail],i)=><section key={i} id={caseKey+'-'+i}>
      <header><span>0{i+1} / {lang==='en'?detail:title}</span><h2>{lang==='en'?title:detail}</h2></header>
      {i===0?<div className={styles.challenge}><h3>{entry.locales[lang][0]}</h3><p>{problem}</p></div>:i===1?<div><p className={styles.instructions}>{practice}</p><FieldNote route={route} lang={lang} inline/></div>:
        <figure data-nosnippet="">
          <figcaption>{notice}</figcaption>
          <h3>{metric}</h3>
          {[item.before,item.after].map((n,j)=><div className={styles.row} key={j}>
            <span>{j?retry:first}</span>
            <strong>{n*5}% <small>({n}/20)</small></strong>
            <div aria-hidden="true"><div style={{width:n*5+'%'}}/></div>
          </div>)}
          <p>{note}</p>
        </figure>}
    </section>)}
  </div>
}
