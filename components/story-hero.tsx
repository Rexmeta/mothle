import {FieldNote} from '@/components/field-note';
import openings from '@/messages/openings.json';
import {prefix,type Locale} from '@/lib/locales';
import styles from './story-hero.module.css';

const labels={
 en:['Illustrative scene','Consider this','Explore the leadership scenario'],
 ko:['가상 대화 장면','생각해 볼 질문','리더십 시나리오 보기'],
 zh:['模拟场景','思考一下','查看领导力场景'],
 ja:['架空の場面','考えるヒント','リーダーシップの場面を見る']
};

export function PageHero({route,label,title,copy,lang='en'}:{
 route:string;label?:string;title:string;copy:string;lang?:Locale
}){
 const story=Object.hasOwn(openings,route)?openings[route as keyof typeof openings][lang]:null;
 const scene=/^(industries|solutions|product|integrations|experiences)\//.test(route)||route==='contact'||route==='trust-security';
 return <section className="page-hero">
   <div className={'wrap '+(story?styles.split:'')}>
    <div>{label&&<span className="eyebrow">{label}</span>}<h1>{title}</h1><p>{copy}</p></div>
    {story&&<aside className={styles.story} data-opening={route}>
      <span>{labels[lang][scene?0:1]}</span>
      <strong>{story[0]}</strong><p>{story[1]}</p>
    </aside>}
   </div>
 </section>
}

export function HomeStory({lang='en'}:{lang?:Locale}){
 const [line,body]=openings.home[lang];
 return <><section className={styles.feature} data-opening="home">
   <div className="wrap">
    <div><span>{labels[lang][0]}</span><h2>{line}</h2><p>{body}</p></div>
    <a href={prefix(lang)+'/solutions/leadership-development/'}>{labels[lang][2]} →</a>
   </div>
 </section><FieldNote route="home" lang={lang}/></>
}
