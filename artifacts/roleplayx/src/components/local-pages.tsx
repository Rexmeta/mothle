import {CaseLab,NextStep} from '@/components/case-lab';
import {SolutionStory} from './solution-story';
import {AudioLines,Play,ClipboardCheck} from 'lucide-react';
import {useEffect} from 'react';
import {Logo} from './brand';
import {SiteNavigation,NavEntry} from './site-navigation';
import {Language} from './language';
import {Scene,Sheet,LibraryGrid,SearchLinks} from './local-tools';
import {dictionary,localCards,localNav,portrait} from '@/lib/intl';
import {tag,words,type Lang} from '@/lib/locales';
import {Visit,TrackedLink} from './integrations';
import {serviceEntry,appLink,clientEnv,plans,bookingUrl} from '@/lib/config';
import {Roi} from './roi';
import {SolutionLaunch} from './solution-launch';
import {useCatalog} from '@/lib/catalog';
import {applyMetadata} from '@/lib/seo';

export function Frame({lang,children}:{lang:Lang;children:React.ReactNode}){
 const t=(x:string)=>words(lang,x),base='/'+lang,d=dictionary(lang),groups=localNav(lang),soon=t('준비 중|即将推出|近日公開'),account={label:t('로그인|登录|ログイン'),href:appLink(clientEnv('ROLEPLAYX_LOGIN_PATH')) || serviceEntry};
 useEffect(()=>{document.documentElement.lang=tag[lang]},[lang]);
 return <><header className="site-header"><div className="wrap header-inner"><Logo base={base}/><SiteNavigation groups={groups} account={account} comingSoon={soon} pricing={d.pricing[0]} base={base} menu={t('메뉴|菜单|メニュー')} tryRoleplay={d.experiences[0]}/><div className="header-actions"><Language lang={lang}/><NavEntry item={account} comingSoon={soon}/><a className="button button-primary" href={base+'/contact/'}>{t('데모 문의|咨询演示|デモ相談')}</a></div></div></header>
 <main id="main">{children}</main><footer className="footer"><div className="wrap"><div className="footer-brand"><Logo base={base}/><Language lang={lang}/></div><nav className="footer-grid">{groups.map(g=><section key={g.id}><h2>{g.label}</h2>{g.sections.map(s=><ul key={s.heading}>{s.items.map(a=><li key={a.label}><NavEntry item={a} comingSoon={soon}/></li>)}</ul>)}{g.featured&&<NavEntry item={g.featured} comingSoon={soon}/>}</section>)}</nav><div className="footer-bottom">© RoleplayX <a href={base+'/technical-requirements/'}>{d['technical-requirements'][0]}</a><a href={base+'/pricing/'}>{d.pricing[0]}</a></div></div></footer></>
}
const intro=(lang:Lang)=>words(lang,'성과 면담이나 고객 불만처럼 말문이 막히는 순간을 골라 보세요. AI 상대역과 연습하고 내 답변에서 바꿀 한 문장을 찾으세요.|从绩效面谈到客户投诉，选择一个棘手场景，与 AI 对练，找出下次要改进的一句话。|評価面談やお客様からの苦情など、言葉に詰まる場面を選び、AIとの練習で次に変えたい一言を見つけましょう。');
export function Local({lang,path=[]}:{lang:Lang;path?:string[]}){
 const catalog=useCatalog();
 const key=path.join('/'),d=dictionary(lang);
 const live=key.startsWith('experiences/')?catalog.find(e=>e.published&&key==='experiences/'+e.slug):undefined;
 const row=live?[live.title,live.hook]:key?d[key]:[words(lang,'AI 롤플레이와 행동평가|AI 角色扮演与行为评估|AIロールプレイと行動評価'),intro(lang)];
 useEffect(()=>{
  document.documentElement.lang=tag[lang];
  if(row?.[0]&&row?.[1])applyMetadata(`${row[0]} | RoleplayX`,row[1],`/${lang}/${key?key+'/':''}`,lang,Boolean(live)||!key.startsWith('experiences/'));
 },[lang,row?.[0],row?.[1]]);
 const base='/'+lang+'/',t=(s:string)=>words(lang,s),cards=localCards(lang);
 const items=Object.keys(d),prod=items.filter(r=>r.startsWith('product/')||r.startsWith('integrations/')),sol=items.filter(r=>r.startsWith('solutions/')||r.startsWith('industries/'));
 if(!row)return <section className="page-hero"><div className="wrap"><h1>{t('페이지를 찾을 수 없습니다|找不到此页面|ページが見つかりません')}</h1></div></section>;
 const grid=(paths:string[])=><div className="solution-grid">{paths.map(r=><a key={r} className="solution-card" href={base+r+'/'}><h3>{d[r][0]}</h3><p>{d[r][1]}</p></a>)}</div>;
 const actions=<div className="cta-row"><TrackedLink href={base+'experiences/'} eventId="local-catalog"><Play size={16}/>{d.experiences[0]}</TrackedLink><TrackedLink variant="outline" href={base+'contact/'} eventId="local-contact">{t('데모 문의|咨询演示|デモ相談')}</TrackedLink></div>;
 const title=t('어려운 대화,첫마디부터,연습하세요.|面对棘手对话,先练好,第一句话。|難しい対話を,最初の一言から,練習しよう。').split(',');
 const section=(name:string,node:React.ReactNode,tint=false)=><section className={'section'+(tint?' tinted':'')}><div className="wrap"><div className="section-heading"><h2>{name}</h2></div>{node}</div></section>;
 const price=<><div className="price-grid">{plans.map((p,i)=><article className={'price-card '+(i===1?'price-featured':'')} key={p.id}><h3>{p.name}</h3><h2>{'$'+p.price.toLocaleString('en-US')}</h2><p>{d.pricing[i+2]}</p><a className="button button-ink" href={base+'contact/?interest=pilot&plan='+p.id}>{d.contact[0]}</a></article>)}</div><p className="local-note">{d.pricing[1]}</p></>;
 const visit=<Visit kind="landing_visit" subject={lang+'-'+(key||'home').replaceAll('/','-')}/>;
 const final=<section className="section ink-section"><div className="wrap"><h2>{title.join(' ')}</h2>{actions}</div></section>;
 if(!key)return <>{visit}<section className="hero"><div className="wrap hero-grid"><div className="hero-copy"><div className="hero-kicker"><AudioLines size={16}/>{row[0]}</div><h1>{title[0]}<br/>{title[1]}<br/><span>{title[2]}</span></h1><p>{row[1]}</p>{actions}<a className="lab-jump" href="#practice-lab">{t("로그인 없이 답변 써보기|免登录试写回答|ログインせずに回答を試す")} ↓</a></div><div className="hero-demo"><Scene hero lang={lang} row={d['experiences/underperforming-star']} photo="/portraits/maya.jpg"/><div className="hero-feedback"><span className="feature-icon"><ClipboardCheck size={21}/></span><div><strong>{d['product/behavioral-assessment'][0]}</strong><span>{t('다음 행동을 정하세요|确定下一步行动|次の行動を決める')}</span></div></div></div></div></section>
 <CaseLab lang={lang}/>
 {section(d.experiences[0],<><LibraryGrid lang={lang} items={[cards[1],cards[0],cards[3]]} featured/><div className="local-links">{['experiences','experiences/build'].map(k=><a key={k} href={base+k+'/'} className="button button-ink">{d[k][0]}</a>)}</div></>)}
 {section(d.product[0],grid(prod.slice(0,6)),true)}{section(d.solutions[0],grid(sol.slice(0,6)))}
 {section(t('도입 효과 계산|投资回报估算|導入効果の試算'),<Roi lang={lang}/>,true)}{section(d.pricing[0],price)}
 {section(d.resources[0],grid(['resources/reports','trust-security','faq']),true)}<NextStep lang={lang}/>{final}</>;
 const experience=cards.find(e=>e.key===key);
 const isCatalog=['experiences','experiences/sales','experiences/career','experiences/leadership'].includes(key);
 const preview=['product/ai-sales-coach','product/ai-skills-coach','product/ai-personal-assistant','integrations/mcp','integrations/crm'].includes(key);
 const published=catalog.filter(e=>e.published);
 return <>{visit}<section className="page-hero"><div className="wrap">{preview&&<span className="eyebrow">{t('개발 예정 기능 예시|规划功能预览|開発予定機能の例')}</span>}<h1>{row[0]}</h1><p>{row[1]}</p></div></section>
 <SolutionStory route={key} lang={lang}/>{!live&&<CaseLab key={key} route={key} lang={lang}/>}
 <section className="section"><div className="wrap">
 {live?<><Visit kind="scenario_view" subject={live.slug}/><p>{live.situation}</p><p>{live.objective}</p><p>{live.languages.join(', ')}</p><TrackedLink eventId="live-launch" href={appLink(live.launchPath)!}>{t('실습 시작|开始练习|演習開始')}</TrackedLink></>:<>
 {experience&&<><Visit kind="scenario_view" subject={key.split('/')[1]}/><p className="local-note">{experience.group} · {experience.level} · {experience.minutes}{t('분|分钟|分')} · {t('학습용 예시|教学示例|演習例')}</p></>}
 {key==='product'&&grid(prod)}{key==='solutions'&&grid(sol)}
 {isCatalog&&<>{published.map(e=><a className="solution-card" key={e.slug} href={base+'experiences/'+e.slug+'/'}>{e.title} · {e.languages.join(', ')}</a>)}<LibraryGrid key={key} lang={lang} items={cards} category={key.split('/')[1]}/></>}
 {key==='resources'&&<SearchLinks lang={lang} rows={['experiences',...items.filter(k=>k.startsWith('resources/'))].map(r=>[r,...d[r].slice(0,2)])}/>}
 {key==='pricing'&&<>{price}<Roi lang={lang}/></>}
 {key==='contact'&&(bookingUrl?<TrackedLink href={bookingUrl} eventId="booking">{t('일정 선택|预约时间|日程選択')}</TrackedLink>:<p className="availability">{t('현재 온라인 접수는 준비 중입니다. 아래 요청서를 저장할 수 있습니다.|暂未开放在线提交。您可以保存下方需求。|オンライン受付は準備中です。以下の依頼書を保存できます。')}</p>)}
 {row.length===8?<><Scene key={key} lang={lang} row={row} photo={portrait(key)}/><SolutionLaunch route={key} lang={lang}/></>:<div className="local-block"><Sheet key={key} row={row} lang={lang} contact={key==="contact"} build={key==='experiences/build'}/></div>}
 </>}</div></section>
 <NextStep route={key} lang={lang}/>{key!=='contact'&&final}</>
}
