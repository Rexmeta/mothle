import {Practice,Landing,Library,Related,Method,Feature,hasFeature} from '@/components/practice';
import {scenarios} from '@/lib/practice-map';
import {SolutionStory} from '@/components/solution-story';
import {FieldSection} from '@/components/field-section';
import {Finder} from '@/components/field-tools';
import {Roi} from '@/components/roi';
import {Link} from 'wouter';
import {useEffect} from 'react';
import {Check,Clock3,Globe2,Signal,ShieldCheck} from 'lucide-react';
import {Catalog} from '@/components/catalog';
import {Assessment,Conversation} from '@/components/showcase';
import {FinalCTA,Pricing,SectionHeading,SolutionCards,Trust} from '@/components/sections';
import {LeadForm,TrackedLink,Visit} from '@/components/integrations';
import {appLink,bookingUrl,leadEndpoint,plans} from '@/lib/config';
import {useCatalog} from '@/lib/catalog';
import cases from '@/messages/cases.json';
import {exampleExperiences,product,solutions,type Experience} from '@/lib/content';
import Guide from '@/content/practice-guide.mdx';
import {marketPageEntries, navigationPages} from '@/lib/market-pages';
import {MarketContent, SupportingContent} from '@/components/market-content';
import {advancedPages, EditorialContent, PreviewContent, PreviewIndex} from '@/components/advanced-content';
import {previewEntries} from '@/lib/product-previews';
import {editorialEntries} from '@/lib/editorial';
import {applyMetadata} from '@/lib/seo';

const pageMeta: Record<string,[string,string]> = {
  ...navigationPages,
  'experiences/build':['Build your own roleplay','Create a downloadable practice brief in your browser. Use fictional details. This worksheet does not create a live simulation.'],
  ...Object.fromEntries(advancedPages),
  ...Object.fromEntries(marketPageEntries.map(([route,page])=>[route,[page.title,page.description]])),
  experiences:['Roleplay Catalog','Find a workplace scenario by role, skill, challenge level, or language.'],
  'experiences/leadership':['Leadership Challenges','Practice conversations about feedback, performance, and accountability.'],
  'experiences/sales':['Sales Challenges','Practice discovery, objections, and commercial conversations.'],
  'experiences/career':['Career Challenges','Practice negotiation, persuasion, and communicating your value.'],
  pricing:['Pilot Pricing','Discuss a scoped RoleplayX pilot and choose a starting point for your organization.'],
  contact:['Talk to RoleplayX','Request an enterprise demo, a paid pilot, a custom roleplay, or a training partnership.'],
  resources:['Resources','Find workplace scenarios and guidance for planning a roleplay pilot.'],
  'resources/practice-guide':['Plan a Workplace Roleplay Pilot','Define the workplace behavior you want people to practice, then decide how to measure it.'],
  about:['About RoleplayX','RoleplayX builds AI workplace simulations and behavioral feedback for learning and development.'],
  'trust-security':['Trust & Security','Review marketing data handling and discuss pilot security and privacy requirements.'],
  solutions:['Solutions','Find workplace roleplay use cases by team and learning objective.'],
  product:['Product','Explore AI roleplay, scenario design, AI personas, and behavioral assessment.'],
};

const categories:Record<string,string> = {leadership:'Leadership',sales:'Sales',career:'Career'};
const eligiblePlans=plans.map(plan=>plan.id);
function resolveRoute(parts:string[], catalog: Experience[]) {
  const key=parts.join('/');
  const detail = parts.length===2 ? ({product,solutions} as const)[parts[0] as 'product'|'solutions']?.find(item=>item.slug===parts[1]):undefined;
  if (Object.hasOwn(pageMeta,key)) return {key,title:pageMeta[key][0],copy:pageMeta[key][1]};
  if (detail) return {key,title:detail.heading,copy:detail.copy,detail};
  if (parts[0]!=='experiences'||parts.length!==2) return;
  const published=catalog.find(item=>item.published&&item.slug===parts[1]);
  const experience=published||exampleExperiences.find(item=>item.slug===parts[1]);
  if (experience) return {key,title:experience.title,copy:experience.hook,experience};
  return undefined;
}

function PageHero({label,title,copy}:{label?:string;title:string;copy:string}) {
  return <section className="page-hero"><div className="wrap">{label&&<span className="eyebrow">{label}</span>}<h1>{title}</h1><p>{copy}</p></div></section>;
}

function ExperiencePage({item}:{item:Experience}) {
  const launch=item.published ? appLink(item.launchPath) : undefined;
  return <>
    <Visit kind="landing_visit" subject={item.slug}/>
    <Visit kind="scenario_view" subject={item.slug}/>
    <PageHero title={item.title} copy={item.hook} label={item.category.toUpperCase()+(item.published?' ROLEPLAY':' SCENARIO EXAMPLE')}/>
    <section className="section"><div className="wrap detail-grid">
      <div className="detail-copy">
        <Link className="text-link" href="/experiences/">All scenarios</Link>
        <h2>The situation</h2><p>{item.situation}</p>
        <h2>Your objective</h2><p>{item.objective}</p>
        <h2>Skills assessed</h2><div className="skill-tags">{item.skills.map(skill=><span key={skill}>{skill}</span>)}</div>
        {!launch&&<p className="availability">This example shows how the scenario is framed. Live practice is currently unavailable for this scenario.</p>}
        <div className="cta-row">{launch ? <TrackedLink href={launch} eventId={'launch-'+item.slug}>Try Roleplay</TrackedLink> : <TrackedLink href={'/contact/?interest=custom&scenario='+item.slug} eventId="request-scenario">Request a roleplay</TrackedLink>}</div>
      </div>
      <aside className="persona-card">
        <img src={item.portrait} alt=""/>
        <div><h2>{item.role}</h2><p><Clock3 size={16}/>{item.minutes} minutes estimated</p><p><Signal size={16}/>{item.difficulty}</p><p><Globe2 size={16}/>{item.languages.join(', ')}{!item.published?' (example)':''}</p></div>
      </aside>
    </div></section>
    {!item.published&&item.slug==='underperforming-star'&&<section className="section tinted"><div className="wrap narrow"><SectionHeading title="Preview the conversation" description="Choose a response and see example feedback."/><Conversation compact/></div></section>}
    {!item.published&&<FieldSection route={'experiences/'+item.slug}/>}
    <FinalCTA/>
  </>;
}

export default function ContentPage({parts}:{parts:string[]}) {
  const catalog=useCatalog();
  const route=resolveRoute(parts,catalog);
  useEffect(()=>{
    if(route){
      applyMetadata(route.title+' | RoleplayX',route.copy,'/'+route.key+'/', 'en', route.experience ? route.experience.published : true);
    }
  },[route?.title,route?.copy]);
  if(!route)return <PageHero title="Page not found" copy="The page you requested could not be found."/>;
  if(hasFeature(route.key))return <Feature key={route.key} lang={"en"} route={route.key}/>;
 const scenario=scenarios('en').find(s=>s.route===route.key);
  if(scenario&&!route.experience?.published)return <Practice key={route.key} s={scenario} lang="en"/>;
  if(route.key==='solutions'||route.key==='experiences')return <><Visit kind="landing_visit" subject={route.key}/><Library key={route.key} route={route.key} lang="en"/>{route.key==='experiences'&&catalog.some(e=>e.published)&&<div className="wrap"><Catalog items={catalog.filter(e=>e.published)}/></div>}<Method lang="en"/></>;
  if(route.experience) return <ExperiencePage item={route.experience}/>;
  const {key,title,copy,detail}=route;
  if(key==='experiences/build')return <><Visit kind="landing_visit" subject="build"/><PageHero title={title} copy={copy}/><FieldSection route={key}/></>;
  if (parts[0]==='experiences') {
    const published=catalog.filter(item=>item.published);
    const items=published.length?published:exampleExperiences;
    const initial=categories[parts[1]]||'All';
    return <><Visit kind="landing_visit" subject={key.replaceAll('/','-')}/><PageHero title={title} copy={copy} label="EXPERIENCES"/><section className="section"><div className="wrap">{!published.length&&<p className="availability">These short examples let you compare replies before a full AI session.</p>}<Catalog key={key} items={items} initial={initial}/></div></section><FieldSection route={key}/><FinalCTA/></>;
  }

  const brief = cases.find(item=>item.route===key);
  if(detail) return <><Visit kind="landing_visit" subject={key.replaceAll('/','-')}/><PageHero title={title} copy={copy} label={detail.title.toUpperCase()}/><div className="wrap"><Related route={key} lang="en"/></div><section className="section"><div className="wrap detail-grid"><div className="detail-copy"><h2>{parts[0]==='product'?'How it works':'What your team can practice'}</h2><ul className="feature-list">{detail.steps.map(step=><li key={step}><Check size={18}/>{step}</li>)}</ul><div className="cta-row">{brief&&<a className="button button-ink" href="#exercise">{brief.locales.en[0]}</a>}<TrackedLink href="/experiences/" eventId="solution-roleplay">Explore scenarios</TrackedLink><TrackedLink href="/contact/" eventId="solution-demo" variant="ink">Book a Demo</TrackedLink></div></div>{detail.slug==='ai-roleplay'?<Conversation compact/>:detail.slug==='behavioral-assessment'?<Assessment/>:<div className="callout"><h3>{detail.slug==='learning-analytics'?'Follow the numbers':'Compare the next two replies'}</h3><p>{detail.slug==='learning-analytics'?'Trace an illustrative cohort from invitations through completion and paired scores.':'Use the scripted exercise below to see how different responses change the conversation. Take the facilitator notes into your next team meeting.'}</p>{detail.slug==='learning-analytics'?<Link href="/resources/reports/" className="text-link">Inspect the sample report</Link>:<a href="#exercise" className="text-link">Open the exercise</a>}</div>}</div></section><FieldSection route={key}/><FinalCTA/></>;
  
  const preview = previewEntries.find(([path])=>path===key)?.[1];
  const editorialPage = editorialEntries.find(([path])=>path===key)?.[1];
  if(preview || editorialPage) return <>
    <Visit kind="landing_visit" subject={key.replaceAll('/','-')}/>
    <PageHero title={title} copy={copy} label={(preview?.label ?? editorialPage?.label)?.toUpperCase()}/>
    <div className="wrap"><Related route={key} lang="en"/></div>
    <section className="section"><div className="wrap">{preview?<PreviewContent route={key}/>:<EditorialContent route={key}/>}</div></section>
    <FieldSection route={key}/><FinalCTA/>
  </>;

  const marketPage = marketPageEntries.find(([route])=>route===key)?.[1];
  let body;
  if(marketPage) body=<MarketContent page={marketPage} route={key}/>;
  if(Object.hasOwn(navigationPages,key)) body=<SupportingContent route={key}/>;
  if(key==='pricing') body=<><Pricing/><div className="advanced-section"><SectionHeading title="What would it take to break even?" description="Change the assumptions and compare facilitator time with the proposed pilot cost."/><Roi/></div></>;
  if(key==='contact') body=<div className="detail-grid"><div className="detail-copy"><h2>Tell us what your team needs to practice.</h2><p>Share the audience, conversation, and timeline you have in mind. A pilot discussion can cover scenario design, feedback, and how you plan to assess success.</p><p>For custom roleplays, describe the situation in general terms and leave out participant records or confidential details.</p></div><LeadForm endpoint={leadEndpoint} booking={bookingUrl} eligiblePlans={eligiblePlans}/></div>;
  if(key==='resources') body=<Finder items={[
    ['resources/practice-guide','Practice Guide','Design your first workplace pilot and select a target behavior.'],
    ['experiences','AI Roleplay Library','Browse sales, leadership, service and career challenges.'],
    ['resources/glossary','Roleplay Glossary','Look up assessment, coaching and simulation terms.'],
    ...editorialEntries.filter(([path])=>path.startsWith('resources/')).map(([path,e]):[string,string,string]=>[path,e.label,e.description])
  ]}/>;
  if(key==='resources/practice-guide') body=<article className="reading"><Guide/></article>;
  if(key==='about') body=<article className="reading"><h2>Workplace practice with a clear objective</h2><p>RoleplayX focuses on consequential conversations such as feedback, commercial objections, service escalations, and new-hire handoffs.</p><h2>Designed for learning and development teams</h2><p>Program owners can frame the situation and define the behaviors they want people to practice. Learners can use feedback to prepare for a second attempt.</p></article>;
  if(key==='trust-security') body=<><Trust/><article className="reading trust-details"><h2><ShieldCheck size={25}/> Marketing site data handling</h2><p>Inquiry submissions, when enabled, contain the contact details, organization, team size, request type, message, and campaign fields supplied with the form. These details support follow-up on your request.</p><p>Marketing visit and attribution events, when enabled, use event names and campaign fields. The website keeps campaign attribution in session storage for the browsing session. Roleplay conversations, audio, and individual assessment data are outside the marketing analytics payload.</p><h2>Simulation and pilot data</h2><p>Confirm the applicable data processing terms, retention policy, subprocessors, and deletion procedures with the RoleplayX team before a pilot.</p><TrackedLink href="/contact/?interest=contact" eventId="security-inquiry" variant="ink">Request security information</TrackedLink></article></>;
  if(key==='solutions') body=<SolutionCards/>;
  if(key==='product') body=<><div className="solution-grid">{product.map(item=><Link className="solution-card" key={item.slug} href={'/product/'+item.slug+'/'}><h3>{item.title}</h3><p>{item.copy}</p><span className="text-link">Explore product</span></Link>)}</div><PreviewIndex/></>;
  return <><Visit kind="landing_visit" subject={key.replaceAll('/','-')}/><PageHero title={title} copy={copy}/><div className="wrap"><Related route={key} lang="en"/></div><section className="section"><div className="wrap">{body}</div></section><FieldSection route={key}/>{key!=='contact'&&<FinalCTA/>}</>;
}
