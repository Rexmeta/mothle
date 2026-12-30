'use client';

import {useId, useState, type ReactNode} from 'react';
import type {PreviewStep} from '@/lib/product-previews';

export function StepPreview({steps,status}:{steps:PreviewStep[];status:string}) {
  const [selected,setSelected]=useState(0);
  const contentId=useId();
  const step=steps[selected];
  return <div className="preview-lab">
    <div className="preview-actions" role="group" aria-label="Preview steps">
      {steps.map((entry,index)=><button key={entry.action} type="button" aria-pressed={index===selected} aria-controls={contentId} onClick={()=>setSelected(index)}>
        {entry.action}
      </button>)}
    </div>
    <div id={contentId} className="preview-result" aria-live="polite">
      <span className="preview-label">{step.status ?? status}</span>
      <div className="preview-evidence"><h3>Sample evidence</h3><p>{step.evidence}</p></div>
      <div><h3>What the example shows</h3><p>{step.outcome}</p></div>
      <div className="preview-next"><h3>Next action</h3><p>{step.next}</p></div>
    </div>
  </div>;
}

const datasets = [
  {name:'Contact center',eligible:24,completed:20,scores:[
    [54,64],[63,66],[57,67],[70,76],[65,62],[58,72],[64,70],[68,72],
    [55,66],[70,74],[60,65],[59,68],[61,61],[72,75],[62,70],[69,77],
  ]},
  {name:'Sales discovery',eligible:40,completed:32,scores:[
    [61,69],[64,75],[58,60],[71,70],[66,73],[58,63],[68,70],[65,67],
    [63,63],[60,72],[57,68],[65,70],[65,73],[61,66],[72,81],[68,73],
    [57,59],[59,64],[67,74],[70,75],[50,66],[63,67],[66,68],[71,73],
  ]},
];

export function EvidenceExplorer({caseOnly=false}:{caseOnly?:boolean}) {
  const [index,setIndex]=useState(0);
  const [showPairs,setShowPairs]=useState(false);
  const pairId=useId();
  const dataset=datasets[index];
  const pairs=dataset.scores.length;
  const mean=(column:number)=>dataset.scores.reduce((sum,row)=>sum+row[column],0)/pairs;
  const percent=(part:number)=>Math.round(part/dataset.eligible*100)+'%';
  const delta=mean(1)-mean(0);
  const shifted=new Intl.NumberFormat('en-US',{maximumFractionDigits:1,minimumFractionDigits:1,signDisplay:'exceptZero'}).format(delta);
  return <section className="evidence-panel" aria-label="Illustrative evaluation explorer">
    <div className="evidence-heading"><div><span className="preview-label">Synthetic dataset</span><h2>Read the pilot scorecard</h2></div>
      {!caseOnly&&<label>Example cohort <select value={index} onChange={event=>setIndex(Number(event.target.value))}>{datasets.map((item,value)=><option value={value} key={item.name}>{item.name}</option>)}</select></label>}
    </div>
    <div className="evidence-metrics" aria-live="polite">
      <div><span>Follow-up completion</span><strong>{percent(dataset.completed)}</strong><p>{dataset.completed} of {dataset.eligible} eligible learners</p></div>
      <div><span>Matched coverage</span><strong>{percent(pairs)}</strong><p>{pairs} comparable pairs of {dataset.eligible} eligible learners</p></div>
      <div><span>Matched score change</span><strong>{shifted} pts</strong><p>Mean follow-up minus baseline on a 0–100 scale</p></div>
    </div>
    <p className="evidence-note">{dataset.eligible-pairs} eligible learners are outside the matched comparison. Positive change among matched learners does not establish an effect for the full cohort.</p>
    <button type="button" className="button button-ink" aria-expanded={showPairs} aria-controls={pairId} onClick={()=>setShowPairs(value=>!value)}>{showPairs?'Hide paired scores':'Inspect paired scores'}</button>
    <div id={pairId} className="preview-table" hidden={!showPairs}>
      <table><caption>{dataset.name} example, matched attempts</caption><thead><tr><th scope="col">Example learner</th><th scope="col">Baseline</th><th scope="col">Follow-up</th><th scope="col">Change</th></tr></thead>
        <tbody>{dataset.scores.map(([before,after],position)=><tr key={position}><th scope="row">{position+1}</th><td>{before}</td><td>{after}</td><td>{after-before}</td></tr>)}</tbody>
      </table>
    </div>
  </section>;
}

export function Walkthrough({panels}:{panels:{label:string;body:ReactNode}[]}) {
  const [chapter,setChapter]=useState(0);
  const panelId=useId();
  return <section className="learning-walkthrough" aria-label="Self-guided pilot walkthrough">
    <div className="preview-actions" role="group" aria-label="Walkthrough chapters">
      {panels.map(({label},index)=><button key={label} type="button" aria-pressed={index===chapter} aria-controls={panelId} onClick={()=>setChapter(index)}>{label}</button>)}
    </div>
    <div id={panelId} className="walkthrough-body">{panels[chapter].body}</div>
  </section>;
}
