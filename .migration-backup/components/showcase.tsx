'use client';

import {useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {AudioLines,CheckCircle2,ClipboardCheck,MessageSquareText,Play,RotateCcw,SlidersHorizontal,Video} from 'lucide-react';
import {TrackedLink,track} from './integrations';

const preview = [
  {name:'Practice',icon:Video,title:'Practice a consequential conversation.',copy:'Rehearse with a persona who has their own priorities. Respond in your own words and see how the conversation develops.'},
  {name:'Build',icon:SlidersHorizontal,title:'Start with a real workplace situation.',copy:'Give participants a clear objective, a counterpart with a perspective, and a realistic decision to make.'},
  {name:'Assess',icon:ClipboardCheck,title:'Make feedback specific and actionable.',copy:'Review the observable behaviors, see what changed the conversation, and choose a concrete next step.'},
];

const responses = [
  ['“The targets were unrealistic.”',[['Restate the target','“I know what the target was. I don’t think we had enough time.”'],['Ask what got in the way','“I had competing customer requests and didn’t flag the risk early enough.”']]],
  ['“What would you want me to do differently?”',[['Agree on a checkpoint','You proposed an observable next action. Agree on a date and an owner to make it easier to follow through.'],['Ask for a general improvement','The request leaves room for interpretation. Try asking for a specific behavior and agreeing on when you’ll review it.']]],
] as const;

export function Conversation({compact=false}:{compact?:boolean}) {
  const [phase,setPhase] = useState(-1);
  const [reply,setReply] = useState('');
  const reduce = useReducedMotion();
  return <div className={compact?'conversation compact':'conversation'}>
    <div className="conversation-top"><span><AudioLines size={16}/> <strong>Roleplay session</strong></span><span className="preview-status">Illustrative preview</span></div>
    <div className="conversation-photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/portraits/maya.jpg" alt="Portrait representing Maya, the example roleplay persona"/>
      <div className="persona-label"><strong>Maya Chen</strong><span>Team member</span></div>
      <span className="photo-wave" aria-hidden="true"><AudioLines size={21}/></span>
      {phase===-1 && <button className="demo-play" aria-label="Play scenario preview" onClick={()=>{setPhase(0);track('preview_start','illustrative-preview');}}><Play size={23} fill="currentColor"/></button>}
    </div>
    <div className="conversation-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={phase} initial={reduce?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={reduce?undefined:{opacity:0}} transition={{duration:0.16}}>
          {phase===-1 && <div className="session-caption"><MessageSquareText size={17}/><div><strong>The Underperforming Star</strong><span>Coaching & performance feedback</span></div><button className="small-action" onClick={()=>{setPhase(0);track('preview_start','illustrative-preview');}}>Preview</button></div>}
          {(phase===0||phase===1) && <div className="choice-step"><p>{reply || responses[phase][0]}</p><div>{responses[phase][1].map(([choice,next])=><button key={choice} onClick={()=>{setReply(next);setPhase(phase+1);if(phase===1){track('preview_complete','illustrative-preview');track('preview_assessment_view','illustrative-preview');}}}>{choice}</button>)}</div></div>}
          {phase===2 && <div className="choice-step" role="status"><p><strong>Example feedback</strong> {reply}</p><button onClick={()=>{setReply('');setPhase(-1);}}><RotateCcw size={14}/> Restart preview</button></div>}
        </motion.div>
      </AnimatePresence>
    </div>
  </div>;
}

export function Assessment() {
  return <div className="assessment" aria-label="Illustrative behavioral assessment">
    <div className="assessment-head"><span className="feature-icon"><ClipboardCheck size={21}/></span><div><strong>Behavioral feedback</strong><small>Illustrative report · Coaching conversation</small></div></div>
    {[['Active listening',84],['Clarity of feedback',74],['Action planning',62]].map(([label,score])=><div className="metric" key={label}><div><span>{label}</span><strong>{score}/100</strong></div><meter min={0} max={100} value={score} aria-label={String(label)}/></div>)}
    <div className="assessment-insight"><CheckCircle2 size={19}/><div><strong>Suggested next step</strong><p>Close by confirming one specific action, an owner, and a follow-up date.</p></div></div>
  </div>;
}

export function ProductShowcase() {
  const [selected,setSelected] = useState(0);
  const item = preview[selected];
  return <div className="showcase">
    <div>
      <div className="filters mode-filters" role="group" aria-label="Product walkthrough">{preview.map(({name,icon:Icon},index)=><button key={name} aria-pressed={selected===index} onClick={()=>{setSelected(index);if(index===2)track('preview_assessment_view','illustrative-report');}}><Icon size={17}/>{name}</button>)}</div>
      <h3>{item.title}</h3><p>{item.copy}</p>
      <TrackedLink href={['/product/ai-roleplay/','/product/scenario-builder/','/product/behavioral-assessment/'][selected]} eventId={'showcase-'+item.name.toLowerCase()} variant="ink">Explore {item.name.toLowerCase()==='assess'?'assessment':item.name.toLowerCase()}</TrackedLink>
    </div>
    {selected===0 && <Conversation compact/>}
    {selected===1 && <div className="assessment scenario-outline"><div className="assessment-head"><span className="feature-icon"><SlidersHorizontal size={21}/></span><div><strong>Scenario brief</strong><small>Illustrative scenario · Coaching conversation</small></div></div><dl><dt>Situation</dt><dd>A strong performer has missed two deadlines.</dd><dt>Participant objective</dt><dd>Understand what happened and agree on a measurable change.</dd><dt>Behaviors to observe</dt><dd>Listen actively, explain impact, and define next steps.</dd></dl></div>}
    {selected===2 && <Assessment/>}
  </div>;
}
