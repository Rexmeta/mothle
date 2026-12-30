import {HomeStory} from '@/components/story-hero';
import Link from 'next/link';
import {getTranslations} from 'next-intl/server';
import {AudioLines,BookOpen,Check,ClipboardCheck,Headphones,Play,ShieldCheck,Target,UsersRound} from 'lucide-react';
import {TrackedLink,Visit} from '@/components/integrations';
import {Assessment,Conversation,ProductShowcase} from '@/components/showcase';
import {ExperienceCard} from '@/components/catalog';
import {FinalCTA,Pricing,SectionHeading,SolutionCards,Trust} from '@/components/sections';
import {Roi} from '@/components/roi';
import {appLink,siteUrl} from '@/lib/config';
import {faqs,exampleExperiences,workflow} from '@/lib/content';
import {getCatalog} from '@/lib/catalog';
import {metadata as seo,structuredData} from '@/lib/seo';

export const metadata = seo('RoleplayX | AI Roleplay for Workplace Conversations','Prepare your people for the conversations that matter with realistic AI simulations and actionable behavioral feedback.');

export default async function Home() {
  const t = await getTranslations('Hero');
  const published = (await getCatalog()).filter(item=>item.published);
  const featured = published.length ? published.slice(0,3) : [exampleExperiences[1],exampleExperiences[0],exampleExperiences[3]];
  return <>
    <Visit kind="landing_visit"/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData({'@type':'Organization',name:'Mothle',slogan:'More than learning',brand:{'@type':'Brand',name:'RoleplayX'},url:siteUrl})}}/>
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><AudioLines size={16}/> AI ROLEPLAY & BEHAVIORAL ASSESSMENT</div>
          <h1>{t('line1')}<br/>{t('line2')}<br/><span>{t('line3')}</span></h1>
          <p>{t('description')}</p>
          <div className="cta-row"><TrackedLink href={appLink(process.env.ROLEPLAYX_GENERAL_TRY_PATH)||'/experiences/'} eventId="hero-roleplay"><Play size={17} fill="currentColor"/>Try a Roleplay</TrackedLink><TrackedLink href="/contact/" eventId="hero-demo" variant="outline">Book a Demo</TrackedLink></div>
          <div className="hero-proof"><span><Check size={16}/> Realistic scenarios</span><span><Check size={16}/> Behavior-based feedback</span></div>
        </div>
        <div className="hero-demo">
          <Conversation/>
          <div className="hero-feedback"><span className="feature-icon"><ClipboardCheck size={21}/></span><div><strong>Behavioral feedback</strong><span>See what to practice next</span></div></div>
        </div>
      </div>
    </section>
    <div className="audience-strip"><div className="wrap audience-inner"><span>BUILT FOR TEAMS IN</span><Link href="/solutions/leadership-development/"><UsersRound size={19}/>Leadership</Link><Link href="/solutions/sales-enablement/"><Target size={19}/>Sales</Link><Link href="/solutions/customer-service/"><Headphones size={19}/>Customer Service</Link><Link href="/solutions/talent-development/"><BookOpen size={19}/>Learning & Development</Link></div></div>
    <HomeStory/>
    <section className="section"><div className="wrap">
      <div className="heading-row"><SectionHeading label="PRACTICE SCENARIOS" title="Step into the conversation." description="Rehearse real workplace situations, from difficult feedback to your next sales call."/><TrackedLink href="/experiences/" eventId="browse-scenarios" variant="ink">Browse all scenarios</TrackedLink></div>
      <div className="card-grid">{featured.map(item=><ExperienceCard item={item} key={item.slug}/>)}</div>
    </div></section>
    <section className="section tinted"><div className="wrap">
      <SectionHeading label="THE WORKPLACE CHALLENGE" title="Most teams get one shot at a high-stakes conversation." description="Rehearsal gives people time to try a response, reflect on the outcome, and improve before the next real conversation."/>
      <div className="problem-grid">
        <article><h3>Difficult feedback gets delayed.</h3><p>Practice naming the impact and staying curious when a conversation gets tense.</p></article>
        <article><h3>Objections derail good conversations.</h3><p>Rehearse what to ask when the buyer pushes back or the customer loses patience.</p></article>
        <article><h3>Coaching feedback stays too general.</h3><p>Review a specific behavior and choose one change to try next time.</p></article>
      </div>
    </div></section>
    <section className="section"><div className="wrap">
      <SectionHeading label="HOW IT WORKS" title="A repeatable way to get better."/>
      <ol className="workflow">{workflow.map(([title,copy],index)=><li key={title}><span className="step">{index+1}</span><h3>{title}</h3><p>{copy}</p></li>)}</ol>
    </div></section>
    <section className="section tinted" id="solutions"><div className="wrap"><SectionHeading label="SOLUTIONS" title="Relevant practice for every team."/><SolutionCards/></div></section>
    <section className="section" id="product"><div className="wrap"><SectionHeading label="PRODUCT WALKTHROUGH" title="See how a practice session is put together."/><ProductShowcase/></div></section>
    <section className="section ink-section"><div className="wrap feature-split">
      <div><SectionHeading label="PERSONAS & FEEDBACK" title="Different perspectives. Specific feedback." description="Practice with counterparts who bring their own priorities and reactions. Use behavioral feedback to identify what helped and what to change."/><ul className="feature-list"><li><Check size={18}/> Match the persona and level of challenge to the learner.</li><li><Check size={18}/> Review the impact of listening, tone, and follow-through.</li><li><Check size={18}/> Turn a real business situation into a reusable scenario.</li></ul><TrackedLink href="/product/ai-personas/" eventId="personas" variant="outline">Explore AI personas</TrackedLink></div>
      <Assessment/>
    </div></section>
    <section className="section" id="roi"><div className="wrap"><SectionHeading label="ROI CALCULATOR" title="Estimate the return on a roleplay pilot." description="Compare facilitator time with the cost of your pilot. Adjust the inputs to match the sessions you expect to replace."/><Roi/></div></section>
    <section className="section ink-section"><div className="wrap feature-split"><div><SectionHeading label="PILOT EVIDENCE" title="Who improved on a second attempt?" description="In this illustrative contact center pilot, 20 people completed practice. Only 16 had two comparable scores. See how that changes the question a manager can answer."/><TrackedLink href="/resources/reports/" eventId="pilot-report" variant="outline">Inspect the sample report</TrackedLink></div><div><SectionHeading label="FACILITATOR TOOL" title="Bring your own workplace challenge." description="Write the situation, define the behavior and add a change of pressure for round two. Download the brief for your next workshop."/><TrackedLink href="/experiences/build/" eventId="write-brief">Build a practice brief</TrackedLink></div></div></section>
    <section className="section tinted" id="trust"><div className="wrap"><div className="heading-row"><SectionHeading label="TRUST & SECURITY" title="Plan a pilot around your data requirements."/><TrackedLink href="/trust-security/" eventId="trust" variant="ink"><ShieldCheck size={17}/>Review data handling</TrackedLink></div><Trust/></div></section>
    <section className="section" id="pricing"><div className="wrap"><SectionHeading label="PILOT PRICING" title="Start with the scope your team needs." description="Choose a starting point and discuss the right scenarios and success criteria for your organization."/><Pricing/></div></section>
    <section className="section tinted"><div className="wrap faq-layout"><SectionHeading label="FAQ" title="Questions about running a pilot?"/><div className="faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></div></section>
    <FinalCTA/>
  </>;
}
