import Link from 'next/link';
import {Download, FileText} from 'lucide-react';
import {editorialEntries} from '@/lib/editorial';
import {previewEntries, productPreviews} from '@/lib/product-previews';
import {EvidenceExplorer, StepPreview, Walkthrough} from './preview-panels';
import {TrackedLink} from './integrations';

export const advancedPages = [
  ...previewEntries.map(([path,item])=>[path,[item.title,item.description]] as const),
  ...editorialEntries.map(([path,item])=>[path,[item.title,item.description]] as const),
];

export function PreviewContent({route}:{route:string}) {
  const entry=previewEntries.find(([path])=>path===route)?.[1];
  if(!entry) return null;
  return <>
    <section className="advanced-intro">
      <div>
        <span className="preview-label">Interactive preview</span>
        <h2>{entry.workflow}</h2>
        <p>{entry.detail}</p>
      </div>
      <aside className="preview-brief"><strong>{entry.brief}</strong><p>{entry.boundary}</p></aside>
    </section>
    <StepPreview steps={entry.steps} status={entry.status}/>
    <section className="advanced-section">
      <div className="section-heading"><span className="eyebrow">PRODUCTION DESIGN</span><h2>What the planned workflow needs to support</h2></div>
      <div className="solution-grid">{entry.production.map(([title,description])=><article key={title} className="solution-card"><h3>{title}</h3><p>{description}</p></article>)}</div>
      <div className="cta-row advanced-actions">
        <Link className="button button-ink" href={entry.related[1]}>{entry.related[0]}</Link>
        <TrackedLink href="/contact/?interest=pilot" eventId={'preview-'+route.replace('/','-')}>Discuss a Pilot</TrackedLink>
      </div>
    </section>
  </>;
}

export function EditorialContent({route}:{route:string}) {
  const entry=editorialEntries.find(([path])=>path===route)?.[1];
  if(!entry) return null;
  return <>
    {entry.status&&<p className="availability">{entry.status}</p>}
    {route==='resources/case-studies'&&<EvidenceExplorer caseOnly/>}
    {route==='resources/reports'&&<EvidenceExplorer/>}
    {route==='resources/webinars'&&<Walkthrough panels={[
      {label:'Design the practice',body:<div className="callout"><h3>Choose one coaching target</h3><p>Use the example of a manager addressing missed handoffs. Have the learner explain the visible behavior, listen to the teammate, and confirm who will follow up.</p><Link className="text-link" href="/experiences/underperforming-star/">Read the example scenario</Link></div>},
      {label:'Review the feedback',body:<StepPreview status="Fictional attempt comparison" steps={productPreviews['product/ai-skills-coach'].steps}/>},
      {label:'Measure the pilot',body:<EvidenceExplorer caseOnly/>},
    ]}/>}
    <div className="editorial-layout">
      <article className="reading">{entry.sections.map(({heading,text,notes})=>
        <section className="editorial-section" key={heading}><h2>{heading}</h2><p>{text}</p>
          {notes&&<ul>{notes.map(note=><li key={note}>{note}</li>)}</ul>}
        </section>
      )}</article>
      {(entry.download||entry.related)&&<aside className="editorial-aside">
        {entry.download&&<div className="callout"><h3>Take the worksheet with you</h3><a className="button button-ink editorial-download" href={entry.download[1]} download><Download size={16} aria-hidden="true"/>{entry.download[0]}</a></div>}
        {entry.related&&<div className="callout"><h3>Explore next</h3><ul>{entry.related.map(([label,href])=><li key={href}><Link className="text-link" href={href}>{label}</Link></li>)}</ul></div>}
      </aside>}
    </div>
  </>;
}

export function PreviewIndex() {
  return <section className="advanced-section"><div className="section-heading"><span className="eyebrow">INTERACTIVE PREVIEWS</span><h2>Explore the planned coaching and integration workflows.</h2></div>
    <div className="solution-grid">{previewEntries.map(([path,item])=><Link className="solution-card" href={'/'+path+'/'} key={path}><span className="preview-label">Preview</span><h3>{item.label}</h3><p>{item.description}</p><span className="text-link">Open preview</span></Link>)}</div>
  </section>;
}

export function ResourceIndex() {
  const paths=['resources/blog','resources/case-studies','resources/webinars','resources/ebooks','resources/one-pagers','resources/reports'];
  return <section className="advanced-section"><div className="section-heading"><h2>Plan and evaluate a roleplay pilot</h2></div>
    <div className="solution-grid">{paths.map(path=>{
      const item=editorialEntries.find(([route])=>route===path)?.[1];
      return item&&<Link className="solution-card" href={'/'+path+'/'} key={path}><FileText size={20} aria-hidden="true"/><h3>{item.label}</h3><p>{item.description}</p><span className="text-link">Explore resource</span></Link>;
    })}</div>
  </section>;
}
