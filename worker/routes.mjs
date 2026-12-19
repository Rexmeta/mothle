// The build embeds public files only. Each compressed block is read independently.
const types={html:'text/html',txt:'text/plain',xml:'application/xml',js:'text/javascript',css:'text/css',woff2:'font/woff2',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',csv:'text/csv',md:'text/markdown'};
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  let path;
  try{path=decodeURIComponent(url.pathname)}catch{return new Response(null,{status:400})}
  if(path==='/api/launch/'||path==='/api/launch'){
   if(request.method!=='GET')return new Response(null,{status:405});
   const target=await handoff(env,solutions,url.searchParams);
   if(!target)return new Response(null,{status:400});
   return new Response(null,{status:302,headers:{Location:target,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'}});
  }
  if(path==='/api/availability/'||path==='/api/availability'){
   if(request.method!=='GET')return new Response(null,{status:405});
   const result=await publicAvailability(env,solutions,url.searchParams.get('offers'));
   return Response.json(result,{headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  if(path==='/inbox/'||path==='/inbox')return ownerInbox(request,env,async()=>({
   briefs,catalog:await readCatalog(env,solutions),
   pilots:Object.fromEntries(['ko','en','ja','zh'].map(lang=>[lang,offersFor(env,lang)]))
  }));
  if(path==='/api/lead/'||path==='/api/lead')return acceptInquiry(request,env.DB,solutions);
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
  if(!path.endsWith('/') && Object.hasOwn(files,path+'/index.html')){
   url.pathname+='/';
   return Response.redirect(url.href,308);
  }
  if(path.endsWith('/'))path+='index.html';
  const found=Object.hasOwn(files,path);
  if(!found)path='/404.html';
  const [index,offset,length]=files[path];
  const ext=path.split('.').pop();
  const headers={'content-type':types[ext]||'application/octet-stream','x-content-type-options':'nosniff',
   'cache-control':path.startsWith('/_next/static/')?'public,max-age=31536000,immutable':'no-cache'};
  if(headers['content-type'].startsWith('text/'))headers['content-type']+='; charset=utf-8';
  if(request.method==='HEAD')return new Response(null,{status:found?200:404,headers});
  const compressed=Uint8Array.from(atob(blocks[index]),c=>c.charCodeAt(0));
  const stream=new Response(compressed).body.pipeThrough(new DecompressionStream('gzip'));
  const bytes=await new Response(stream).arrayBuffer();
  return new Response(new Uint8Array(bytes,offset,length),{status:found?200:404,headers});
 }
};
