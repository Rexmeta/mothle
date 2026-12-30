import {appLink} from '@/lib/config';
import {LiveSolution} from './live-solution';
import {words,type Locale} from '@/lib/locales';
import {TrackedLink} from './integrations';
import cases from '@/messages/cases.json';
export function SolutionLaunch({route,lang='en'}:{route:string;lang?:Locale}){
 const entry=cases.find(e=>e.route===route);
 if(!entry)return null;
 const row=entry.locales[lang];
 const t=(en:string,x:string)=>lang==='en'?en:words(lang,x);

 return <aside id="scenario-brief" className="callout market-next"><span className="eyebrow">{t('SCENARIO BRIEF','실습 브리프|场景简介|演習概要')} · {entry.minutes} {t('min','분|分钟|分')}</span><h3>{row[0]}</h3><p>{row[1]}</p><p>{row[2]}</p>
 <LiveSolution key={entry.key+lang} page={appLink('/home')} caseKey={entry.key} lang={lang} label={t('Open scenario in RoleplayX','RoleplayX에서 실습 열기|在 RoleplayX 打开|RoleplayXで開く')}><div className="local-links"><TrackedLink eventId={'case-'+entry.key} href={(lang==='en'?'':'/'+lang)+'/contact/?interest=custom&case='+entry.key}>{t('Prepare a demo request','데모 요청서 작성|准备演示需求|デモ相談の準備')}</TrackedLink><p>{t('A direct link is unavailable for this language or scenario.','현재 이 언어 또는 시나리오의 바로가기 링크를 사용할 수 없습니다.|当前语言或场景暂无直达链接。|この言語またはシナリオの直接リンクは現在利用できません。')}</p></div></LiveSolution></aside>
}
