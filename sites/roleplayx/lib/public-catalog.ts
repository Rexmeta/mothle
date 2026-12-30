import {appOrigin} from './availability.mjs';

type Catalog = {page?:string; status?:string; publicOrigin?:string; cases?:unknown};

// Only use the configured public app when the marketing host cannot establish
// the connection. Never retry denied, empty, invalid or unpublished results.
export async function resolveCatalog(data:Catalog,signal:AbortSignal,live:boolean,request:typeof fetch=fetch){
 const origin=appOrigin(data?.publicOrigin);
 if(!live||!origin||!['unreachable','timeout'].includes(data?.status||''))return {...data,direct:false};
 const res=await request(origin+'/api/scenarios/solution-catalog',{
  credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal
 });
 if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw new Error('catalog_unavailable');
 const body=await res.json();
 return {page:origin+'/home',cases:body?.cases,direct:true};
}
