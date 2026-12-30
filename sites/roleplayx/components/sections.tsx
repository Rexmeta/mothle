import Link from 'next/link';
import {BadgeCheck,BookOpen,ChartNoAxesCombined,Handshake,Headphones,MessageSquareText,ShieldCheck,Target,UsersRound} from 'lucide-react';
import {PilotGrid} from './pilot-grid';
import {solutions} from '@/lib/content';
import {TrackedLink} from './integrations';

export function SectionHeading({label,title,description}:{label?:string;title:string;description?:string}) {
  return <div className="section-heading">{label && <span className="eyebrow">{label}</span>}<h2>{title}</h2>{description && <p>{description}</p>}</div>;
}

const icons = {leadership:UsersRound,sales:Target,service:Headphones,talent:ChartNoAxesCombined,onboarding:BookOpen,training:Handshake};

export function SolutionCards() {
  return <div className="solution-grid">{solutions.map(item=>{
    const Icon=icons[item.icon as keyof typeof icons];
    return <Link href={'/solutions/'+item.slug+'/'} key={item.slug} className="solution-card"><span className="feature-icon"><Icon size={20}/></span><h3>{item.title}</h3><p>{item.copy}</p><span className="text-link">Explore solution</span></Link>;
  })}</div>;
}

export function Pricing() {
  return <PilotGrid/>;
}

export function Trust() {
  return <div className="trust-grid">
    <div><span className="feature-icon"><ShieldCheck size={21}/></span><h3>Marketing and simulation data</h3><p>Marketing analytics are designed around campaign and conversion events. Conversation content, audio, and individual feedback belong in the simulation environment.</p></div>
    <div><span className="feature-icon"><BadgeCheck size={21}/></span><h3>Review pilot requirements</h3><p>Discuss data processing, retention, and your organization’s requirements before a pilot begins.</p></div>
    <div><span className="feature-icon"><MessageSquareText size={21}/></span><h3>Evaluate with your own team</h3><p>Use a scoped pilot to measure observable behaviors and decide whether to expand.</p></div>
  </div>;
}

export function FinalCTA() {
  return <section className="final-cta"><div className="wrap"><h2>Get ready for the conversations that matter.</h2><p>Explore a scenario or talk to us about running a pilot with your team.</p><div className="cta-row"><TrackedLink href="/experiences/" eventId="final-roleplay" variant="light">Try a Roleplay</TrackedLink><TrackedLink href="/contact/" eventId="final-demo" variant="outline">Book a Demo</TrackedLink></div></div></section>;
}
