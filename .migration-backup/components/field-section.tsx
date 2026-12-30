import {SolutionLaunch} from "./solution-launch";
import {drills} from '@/lib/drills';
import {sheets} from '@/lib/worksheets';
import {Rehearsal,Worksheet} from './field-tools';

export function FieldSection({route}:{route:string}){
 const drill=drills[route],sheet=sheets[route];
 if(!drill&&!sheet) return null;
 return <section id="exercise" className="section tinted"><div className="wrap"><SolutionLaunch route={route}/>{drill?<Rehearsal key={route} example={drill}/>:<Worksheet key={route} sheet={sheet} build={route==='experiences/build'}/>}</div></section>
}
