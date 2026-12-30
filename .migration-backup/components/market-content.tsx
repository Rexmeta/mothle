import Link from 'next/link';
import {faqs, exampleExperiences, workflow} from '@/lib/content';
import {glossary, marketPageEntries} from '@/lib/market-pages';
import {TrackedLink} from './integrations';

type MarketPage = (typeof marketPageEntries)[number][1];

export function MarketContent({page, route}: {page:MarketPage; route:string}) {
  const scenario = exampleExperiences.find(item => item.slug === page.scenario);
  const enterprise = route === 'solutions/enterprise';
  return <>
    <div className="section-heading"><h2>{enterprise ? 'Design your pilot' : 'Example practice situations'}</h2></div>
    <div className="solution-grid">{page.examples.map(example =>
      <article key={example.title} className="solution-card">
        <h3>{example.title}</h3>
        <p>{example.situation}</p>
        <strong>{enterprise ? 'Pilot decision' : 'Behavior to practice'}</strong>
        <p>{example.behavior}</p>
      </article>
    )}</div>
    <aside className="callout market-next">
      <h3>{enterprise ? 'Scope a pilot with RoleplayX' : 'Explore a related roleplay'}</h3>
      <p>{enterprise ? 'Bring your priority scenario and intended learner group. We can discuss what to assess and how to review results.' : 'Start with a related sample, then adapt the situation and rubric to your team’s workflow.'}</p>
      <div className="cta-row">
        {enterprise
          ? <Link className="button button-ink" href="/pricing/">Compare Pilot Options</Link>
          : scenario && <Link className="button button-ink" href={'/experiences/'+scenario.slug+'/'}>{scenario.title}</Link>}
        <TrackedLink href={enterprise?'/contact/?interest=pilot':'/contact/?interest=custom'} eventId={enterprise?'enterprise-pilot':'industry-custom-scenario'}>{enterprise?'Discuss a Pilot':'Request a Custom Roleplay'}</TrackedLink>
      </div>
    </aside>
  </>;
}

export function SupportingContent({route}:{route:string}) {
  switch(route) {
    case 'resources/glossary':
      return <dl className="solution-grid glossary-grid">{glossary.map(([term,definition])=>
        <div className="solution-card" key={term}><dt>{term}</dt><dd>{definition}</dd></div>
      )}</dl>;
    case 'faq':
      return <div className="narrow faq-list">{faqs.map(([question,answer])=>
        <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>
      )}</div>;
    case 'why-roleplayx':
      return <>
        <div className="section-heading"><h2>From workplace situation to better practice</h2></div>
        <div className="solution-grid">{workflow.map(([title,description])=>
          <article className="solution-card" key={title}><h3>{title}</h3><p>{description}</p></article>
        )}</div>
        <aside className="callout market-next"><h3>See the practice and feedback side by side</h3><p>Try the conversation preview and review an example of behavior-based feedback.</p>
          <div className="cta-row"><Link className="button button-ink" href="/product/ai-roleplay/">Explore AI Roleplay</Link><Link className="button button-ink" href="/product/behavioral-assessment/">Explore Assessment</Link></div>
        </aside>
      </>;
    case 'partners':
      return <div className="detail-grid"><div className="detail-copy"><h2>Build roleplay into a training program</h2>
        <p>Training providers can discuss which workplace conversations to practice and how roleplay fits with instructor-led training, debriefing, and follow-up.</p>
        <h2>What to bring to a partner discussion</h2>
        <ul className="feature-list"><li>Your audience and typical cohort size</li><li>One scenario and the underlying learning objective</li><li>How facilitators review practice and feedback today</li></ul>
      </div><aside className="callout"><h3>Discuss a partnership</h3><p>Share your training program and which situations learners should be able to handle.</p><TrackedLink href="/contact/?interest=partner" eventId="partner-inquiry">Partner Inquiry</TrackedLink></aside></div>;
    case 'technical-requirements':
      return <article className="reading"><h2>Browsing the marketing site</h2><p>The site and scenario catalog run in a web browser. Interactive previews use JavaScript. The text and example descriptions can be read without microphone or camera access.</p>
        <h2>Preparing for a team pilot</h2><p>Confirm supported browsers and devices, your organization’s network restrictions, and any microphone permissions required by the selected experience. Test the planned roleplays on the same equipment your learners will use.</p>
        <Link className="text-link" href="/contact/?interest=pilot">Discuss pilot requirements</Link>
      </article>;
    default:
      return null;
  }
}
