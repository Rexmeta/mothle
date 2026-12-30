import notes from '@/messages/field-notes.json';
import type {Locale} from '@/lib/locales';
import s from './field-note.module.css';

const labels={
 en:['Illustrative dialogue','The other person','One possible reply','Review the evidence','Example for discussion','What would you test?','A new constraint','Try the next move','Worked example','How to interpret it','Buyer’s checklist','What to verify','One possible opening','What changed?'],
 ko:['가상 대화 예시','상대의 후속 발언','응답 예시','평가 근거 살펴보기','검토용 예시','어떻게 검증할까요?','추가된 조건','다음 행동 연습하기','실무 적용 예시','해석과 활용','도입 검토 예시','확인할 사항','첫 응답 예시','무엇이 달라졌나요?'],
 zh:['模拟对话','对方回应','回答示例','查看评估依据','讨论示例','如何验证？','新增条件','练习下一步','应用示例','解读与应用','采购评估示例','核实要点','开场回应示例','发生了什么变化？'],
 ja:['架空の対話例','相手の言葉','応答例','評価の根拠を見る','検討例','どう検証しますか','追加条件','次の一手を練習','実務例','読み解き方','導入検討例','確認事項','最初の応答例','何が変わりましたか']
};

export function FieldNote({route,lang='en',inline=false}:{route:string;lang?:Locale;inline?:boolean}){
 if(!Object.hasOwn(notes,route))return null;
 const [first,second,reason]=notes[route as keyof typeof notes][lang];
 const t=labels[lang];
 if(reason)return inline?<div className={s.dialog} data-note={route}>
  <span>{t[0]}</span>
  <blockquote><b>{t[1]}</b>{first}</blockquote>
  <blockquote><b>{t[2]}</b>{second}</blockquote>
  <details><summary>{t[3]}</summary><p>{reason}</p></details>
 </div>:null;
 const i=route==='home'?12:/^(product|integrations|solutions)/.test(route)?4:route.startsWith('experiences')?6:route.startsWith('resources')||['careers','about'].includes(route)?8:10;
 return <div className={'wrap '+s.wrap} data-note={route}>
  <aside className={s.note} data-kind={i}>
   <div><h3>{t[i]}</h3><p>{first}</p></div>
   <div><h3>{t[i+1]}</h3><p>{second}</p></div>
  </aside>
 </div>
}
