import assert from 'node:assert/strict';
import {resolveCatalog} from '../lib/public-catalog';
import {approvedLaunch} from '../lib/launch';

async function run(){
 const signal=new AbortController().signal;
 const publicOrigin='https://augur.kr';
 let calls=0;
 const request:typeof fetch=async(url,init)=>{
  calls++;
  assert.equal(url,publicOrigin+'/api/scenarios/solution-catalog');
  assert.equal(init?.credentials,'omit');
  assert.equal(init?.redirect,'error');
  return Response.json({cases:[{key:'insurance',scenarioId:'sc1',versionId:'ver1',languages:['ko']}]});
 };
 for(const status of ['restricted','empty','invalid','missing','limited','upstream']){
  assert.equal((await resolveCatalog({status,publicOrigin},signal,true,request)).direct,false);
 }
 assert.equal(calls,0);
 const data=await resolveCatalog({status:'unreachable',publicOrigin},signal,true,request);
 assert.equal(data.direct,true);
 assert.equal(approvedLaunch(data.page!,data,'insurance','ja'),undefined);
 assert.equal(approvedLaunch(data.page!,data,'insurance','ko'),'https://augur.kr/home?scenarioId=sc1&lang=ko&versionId=ver1&solutionKey=insurance');
 console.log('Public fallback checks passed');
}
run().catch(e=>{console.error(e);process.exitCode=1});
