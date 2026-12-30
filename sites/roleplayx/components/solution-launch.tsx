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

 return <aside className="callout market-next"><span className="eyebrow">{t('SCENARIO BRIEF','실습 브리프|场景简介|演習概要')} · {entry.minutes} {t('min','분|分钟|分')}</span><h3>{row[0]}</h3><p>{row[1]}</p><p>{row[2]}</p>
 <LiveSolution key={entry.key+lang} page={appLink('/home')} live={process.env.SITES_INBOX==='1'||process.env.SITES_STATIC!=='1'} caseKey={entry.key} lang={lang} label={t('Open scenario in RoleplayX','RoleplayX에서 실습 열기|在 RoleplayX 打开|RoleplayXで開く')}><div className="local-links"><TrackedLink eventId={'case-'+entry.key} href={(lang==='en'?'':'/'+lang)+'/contact/?interest=custom&case='+entry.key}>{t('Prepare a demo request','데모 요청서 작성|准备演示需求|デモ相談の準備')}</TrackedLink><p>{t('Live session pending approval.','실시간 실습은 승인 대기 중입니다.|实时演练待批准。|ライブ演習は承認待ちです。')}</p></div></LiveSolution></aside>
}
