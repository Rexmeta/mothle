import {PracticeDirectory} from '@/components/practice-directory';
import {FieldNote} from '@/components/field-note';
import {HomeStory,PageHero} from './story-hero';
import {PilotGrid} from './pilot-grid';
import {SolutionStory} from './solution-story';
import {AudioLines,Play,ClipboardCheck} from 'lucide-react';
import {notFound} from 'next/navigation';
import {Logo} from './brand';
import {SiteNavigation,NavEntry} from './site-navigation';
import {Language} from './language';
import {Scene,Sheet,LibraryGrid,SearchLinks} from './local-tools';
import {dictionary,localCards,localNav,portrait} from '@/lib/intl';
import {tag,words,type Lang} from '@/lib/locales';
import {metadata} from '@/lib/seo';
import {Visit,TrackedLink,LeadForm} from './integrations';
import {appLink,plans,bookingUrl,leadEndpoint} from '@/lib/config';
import {Roi} from './roi';
import {SolutionLaunch} from './solution-launch';
import {getCatalog} from '@/lib/catalog';

export function Frame({lang,children}:{lang:Lang;children:React.ReactNode}){
 const t=(x:string)=>words(lang,x),base='/'+lang,d=dictionary(lang),groups=localNav(lang),soon=t('준비 중|即将推出|近日公開'),account={label:t('로그인|登录|ログイン'),href:process.env.SITES_INBOX==='1'?'/api/launch/?action=login&lang='+lang:appLink(process.env.ROLEPLAYX_LOGIN_PATH)};
 return <html lang={tag[lang]}><body><header className="site-header"><div className="wrap header-inner"><Logo base={base}/><SiteNavigation groups={groups} account={account} comingSoon={soon} pricing={d.pricing[0]} base={base} menu={t('메뉴|菜单|メニュー')} tryRoleplay={d.experiences[0]}/><div className="header-actions"><Language lang={lang}/><NavEntry item={account} comingSoon={soon}/><a className="button button-primary" href={base+'/contact/'}>{t('데모 문의|咨询演示|デモ相談')}</a></div></div></header>
 <main id="main">{children}</main><footer className="footer"><div className="wrap"><div className="footer-brand"><Logo base={base}/><Language lang={lang}/></div><nav className="footer-grid">{groups.map(g=><section key={g.id}><h2>{g.label}</h2>{g.sections.map(s=><ul key={s.heading}>{s.items.map(a=><li key={a.label}><NavEntry item={a} comingSoon={soon}/></li>)}</ul>)}{g.featured&&<NavEntry item={g.featured} comingSoon={soon}/>}</section>)}</nav><div className="footer-bottom">© Mothle · RoleplayX <a href={base+'/technical-requirements/'}>{d['technical-requirements'][0]}</a><a href={base+'/pricing/'}>{d.pricing[0]}</a></div></div></footer></body></html>
}
export type Params={params:Promise<{path?:string[]}>};
const intro=(lang:Lang)=>words(lang,'실전 같은 AI 시뮬레이션과 구체적인 행동 피드백으로 중요한 업무 대화를 준비하세요.|通过逼真的 AI 模拟和具体的行为反馈，帮助团队为关键对话做好准备。|リアルなAIシミュレーションと行動に基づくフィードバックで、重要な対話に備えましょう。');
export async function paths(lang:Lang){
 return [{path:[]},...[...new Set([...Object.keys(dictionary(lang)),...(await getCatalog()).filter(e=>e.published).map(e=>'experiences/'+e.slug)])].map(key=>({path:key.split('/')}))]
}
async function resolve(lang:Lang,key:string){
 const d=dictionary(lang);
 const live=key.startsWith('experiences/')?(await getCatalog()).find(e=>e.published&&key==='experiences/'+e.slug):undefined;
 const row=live?[live.title,live.hook]:key?d[key]:[words(lang,'AI 롤플레이와 행동평가|AI 角色扮演与行为评估|AIロールプレイと行動評価'),intro(lang)];
 if(!row)notFound();
 return {d,row,live}
}
export async function meta(lang:Lang,{params}:Params){
 const key=(await params).path?.join('/')||'',{row,live}=await resolve(lang,key);
 return metadata(row[0]+' | RoleplayX',row[1],'/'+lang+'/'+(key?key+'/':''),!!live||!key.startsWith('experiences/')||row.length!==8,lang)
}
export async function Local({lang,params}:{lang:Lang}&Params){
 const key=(await params).path?.join('/')||'',{row,d,live}=await resolve(lang,key);
 const base='/'+lang+'/',t=(s:string)=>words(lang,s),cards=localCards(lang);
 const items=Object.keys(d),prod=items.filter(r=>r.startsWith('product/')||r.startsWith('integrations/')),sol=items.filter(r=>r.startsWith('solutions/')||r.startsWith('industries/'));
 const grid=(paths:string[])=><div className="solution-grid">{paths.map(r=><a key={r} className="solution-card" href={base+r+'/'}><h3>{d[r][0]}</h3><p>{d[r][1]}</p></a>)}</div>;
 const actions=<div className="cta-row"><TrackedLink href={base+'experiences/'} eventId="local-catalog"><Play size={16}/>{d.experiences[0]}</TrackedLink><TrackedLink variant="outline" href={base+'contact/'} eventId="local-contact">{t('데모 문의|咨询演示|デモ相談')}</TrackedLink></div>;
 const title=t('실전 같은 대화.,현실적인 도전.,확실한 성장.|真实对话。,直面挑战。,切实成长。|リアルな対話。,現場の課題。,確かな成長。').split(',');
 const section=(name:string,node:React.ReactNode,tint=false)=><section className={'section'+(tint?' tinted':'')}><div className="wrap"><div className="section-heading"><h2>{name}</h2></div>{node}</div></section>;
 const price=<PilotGrid lang={lang} descriptions={d.pricing.slice(2,5)}/>;
 const visit=<Visit kind="landing_visit" subject={lang+'-'+(key||'home').replaceAll('/','-')}/>;
 const final=<section className="section ink-section"><div className="wrap"><h2>{title.join(' ')}</h2>{actions}</div></section>;
 if(!key)return <>{visit}<section className="hero"><div className="wrap hero-grid"><div className="hero-copy"><div className="hero-kicker"><AudioLines size={16}/>{row[0]}</div><h1>{title[0]}<br/>{title[1]}<br/><span>{title[2]}</span></h1><p>{row[1]}</p>{actions}</div><div className="hero-demo"><Scene hero lang={lang} row={d['experiences/underperforming-star']} photo="/portraits/maya.jpg"/><div className="hero-feedback"><span className="feature-icon"><ClipboardCheck size={21}/></span><div><strong>{d['product/behavioral-assessment'][0]}</strong><span>{t('다음 행동을 정하세요|确定下一步行动|次の行動を決める')}</span></div></div></div></div></section>
 <HomeStory lang={lang}/>{section(d.experiences[0],<><LibraryGrid lang={lang} items={[cards[1],cards[0],cards[3]]} featured/><div className="local-links">{['experiences','experiences/build'].map(k=><a key={k} href={base+k+'/'} className="button button-ink">{d[k][0]}</a>)}</div></>)}
 {section(d.product[0],grid(prod.slice(0,6)),true)}{section(d.solutions[0],grid(sol.slice(0,6)))}
 {section(t('도입 효과 계산|投资回报估算|導入効果の試算'),<Roi lang={lang}/>,true)}{section(d.pricing[0],price)}
 {section(d.resources[0],grid(['resources/reports','trust-security','faq']),true)}{final}</>;
 const experience=cards.find(e=>e.key===key);
 const catalog=['experiences','experiences/sales','experiences/career','experiences/leadership'].includes(key);
 const preview=prod.indexOf(key)>=5;
 const published=catalog?(await getCatalog()).filter(e=>e.published):[];
 return <>{visit}<PageHero route={live?"live":key} title={row[0]} copy={row[1]} label={preview?t('개발 예정 기능 예시|规划功能预览|開発予定機能の例'):undefined} lang={lang}/>
 <SolutionStory route={key} lang={lang}/>{key==="experiences"&&<PracticeDirectory lang={lang} live={process.env.SITES_INBOX==="1"||process.env.SITES_STATIC!=="1"}/>}
 <section className="section"><div className="wrap">
 {live?<><Visit kind="scenario_view" subject={live.slug}/><p>{live.situation}</p><p>{live.objective}</p><p>{live.languages.join(', ')}</p><TrackedLink eventId="live-launch" href={appLink(live.launchPath)!}>{t('실습 시작|开始练习|演習開始')}</TrackedLink></>:<>
 {experience&&<><Visit kind="scenario_view" subject={key.split('/')[1]}/><p className="local-note">{experience.group} · {experience.level} · {experience.minutes}{t('분|分钟|分')} · {t('학습용 예시|教学示例|演習例')}</p></>}
 {key==='product'&&grid(prod)}{key==='solutions'&&grid(sol)}
 {catalog&&<>{published.map(e=><a className="solution-card" key={e.slug} href={base+'experiences/'+e.slug+'/'}>{e.title} · {e.languages.join(', ')}</a>)}<LibraryGrid key={key} lang={lang} items={cards} category={key.split('/')[1]}/></>}
 {key==='resources'&&<SearchLinks lang={lang} rows={['experiences',...items.filter(k=>k.startsWith('resources/'))].map(r=>[r,...d[r].slice(0,2)])}/>}
 {key==='pricing'&&<>{price}<Roi lang={lang}/></>}
 {key==='contact'&&<div className="detail-grid"><div className="detail-copy"><h2>{t('팀에 필요한 실습을 알려주세요|告诉我们团队的演练需求|チームの演習についてお聞かせください')}</h2><p>{t('교육 대상과 원하는 일정, 연습할 대화를 적어 주세요. 문의 접수 후 일정과 범위를 협의합니다.|请说明参训对象、时间和场景。提交后再确认日程和范围。|対象者、ご希望の時期、演習内容をご記入ください。受付後に日程と範囲を調整します。')}</p></div><LeadForm lang={lang} endpoint={leadEndpoint} booking={bookingUrl} eligiblePlans={plans.map(p=>p.id)}/></div>}
 {key==='contact'&&leadEndpoint?null:row.length===8?<><Scene key={key} lang={lang} row={row} photo={portrait(key)}/><SolutionLaunch route={key} lang={lang}/></>:<div className="local-block"><Sheet key={key} row={row} lang={lang} contact={key==="contact"} build={key==='experiences/build'}/></div>}
 </>}</div></section>{!live&&<FieldNote route={key} lang={lang}/>}{key!=='contact'&&final}</>
}
