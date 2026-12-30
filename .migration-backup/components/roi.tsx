'use client';

import {words,type Lang} from '@/lib/locales';
import {useState} from 'react';

const fields = [
  {label:'Participants', initial:100, max:100000},
  {label:'Practice sessions per person', initial:4, max:1000},
  {label:'Facilitator minutes per session', initial:25, max:480},
  {label:'Facilitator hourly cost (USD)', initial:75, max:10000},
  {label:'Share of live sessions replaced (%)', initial:50, max:100},
  {label:'Platform and setup cost (USD)', initial:1999, max:10000000},
];

export function Roi({lang}:{lang?:Lang}={}) {
  const t=(en:string,x:string)=>lang?words(lang,x):en;
  const labels=['참여 인원|参与人数|参加人数','인당 실습 횟수|人均练习次数|1人の練習回数','회당 진행 시간(분)|每次培训分钟数|1回の進行時間（分）','시간당 비용(USD)|每小时费用(USD)|時間単価（USD）','대체 비율(%)|替代比例(%)|代替率（%）','플랫폼 및 도입 비용(USD)|平台与部署费用(USD)|導入費用（USD）'];
  const [values,setValues] = useState(fields.map(field=>String(field.initial)));
  const [people,sessions,minutes,rate,replaced,cost] = values.map((value,index)=>Math.min(fields[index].max,Math.max(0,Number(value)||0)));
  const liveHours=people*sessions*minutes/60;
  const avoided=liveHours*replaced/100;
  const net=avoided*rate-cost;
  const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const percent=new Intl.NumberFormat('en-US',{style:'percent',maximumFractionDigits:0});
  return <div className="roi-layout">
    <div className="roi-controls">{fields.map((field,index)=><label key={field.label}>{t(field.label,labels[index])}<input type="number" inputMode="numeric" min={0} max={field.max} value={values[index]} onChange={event=>setValues(previous=>previous.map((value,position)=>position===index?event.target.value:value))}/></label>)}</div>
    <output className="roi-result" aria-live="polite">
      <span>{t('Estimated net savings','예상 순절감액|预计净节省|推定純削減額')}</span><strong>{currency.format(net)}</strong>
      <span>{currency.format(liveHours*rate)} {t('live-practice baseline','기존 비용|原费用|従来の費用')} · {cost>0?percent.format(net/cost)+' ROI':t('Enter a cost to calculate ROI','비용 입력 필요|请输入费用|費用を入力')}</span>
      <small>{t('Planning estimate from your inputs for one rollout. Results depend on the actual share of live sessions replaced and total delivery costs.','입력값에 따른 추정치입니다.|仅为估算值。|入力に基づく試算です。')}</small>
    </output>
  </div>;
}
