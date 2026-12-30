import cases from '@/messages/cases.json';
import {practice} from '@/messages/practice';
import {guides} from '@/messages/guides';
import {localeCodes,words,type Lang} from './locales';
import {getNavigation,type NavItem} from './navigation';
import {exampleExperiences} from './content';
import {drills} from './drills';

export function dictionary(lang:Lang){
 const rows=[...practice.trim().split('\n'),...guides.trim().split('\n')];
 const data:Record<string,string[]>={};
 for(let i=0;i<rows.length;i+=4)data[rows[i]]=rows[i+1+localeCodes.indexOf(lang)].split('|');
 return data;
}
export function localNav(lang:Lang){
 const d=dictionary(lang),t=(s:string)=>words(lang,s);
 const labels:Record<string,string>={Products:'제품|产品|製品',Integrations:'연동|集成|連携',Industries:'산업별|行业|業種別','Use Cases':'활용 사례|应用场景|活用例','Roleplay Catalog':'실습 목록|场景目录|演習一覧',Explore:'둘러보기|探索|探す',Library:'라이브러리|资料库|ライブラリ',Company:'회사|公司|会社',Connect:'문의 및 지원|联系与支持|サポート'};
 const translate=(a:NavItem):NavItem=>{
  const key=a.href?.replace(/^\//,'').replace(/\/$/,'')||'';
  const title=cases.find(c=>c.route===key)?.locales[lang][0];
  return {label:title?d[key][0]+' · '+title:a.label==='Build Your Own'?d['experiences/build'][0]:d[key]?.[0]||a.label,href:a.href?.startsWith('/')?'/'+lang+a.href:a.href,status:a.status?t('미리보기|预览|プレビュー'):undefined}
 };
 return getNavigation({platform:t('실습 방식|练习方式|練習方法'),solutions:t('직무·산업별|岗位与行业|職種・業界'),experiences:t('시나리오|场景|シナリオ'),resources:d.resources[0],company:t(labels.Company)}).map(g=>({...g,featured:g.featured&&translate(g.featured),sections:g.sections.map(s=>({heading:t(labels[s.heading]),items:s.items.map(translate)}))}));
}
export function localCards(lang:Lang){
 const d=dictionary(lang),t=(s:string)=>words(lang,s);
 return exampleExperiences.map((e,i)=>{
 const key='experiences/'+e.slug;
 return {key,name:d[key][0],copy:d[key][1],photo:e.portrait,minutes:e.minutes,category:['sales','leadership','leadership','service','career','career'][i],group:t(['영업|销售|営業','리더십|领导力|リーダー','리더십|领导力|リーダー','고객 서비스|客户服务|顧客対応','커리어|职业|キャリア','커리어|职业|キャリア'][i]),level:e.difficulty==='Advanced'?t('고급|高级|上級'):t('중급|中级|中級')};
 });
}
export const portrait=(key:string)=>'/portraits/'+drills[key][0]+'.jpg';
