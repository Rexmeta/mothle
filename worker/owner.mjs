const stages={new:'신규',contacted:'연락 완료',meeting:'미팅 예정',pilot:'파일럿 협의',won:'계약 완료',closed:'종료'};
const topics={demo:'기업 데모',custom:'맞춤 실습',pilot:'파일럿',partner:'파트너십',contact:'일반 문의'};
const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=`
*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#122344;font:16px/1.6 system-ui,sans-serif}header{background:#071735;color:white}main,header div{max-width:1060px;margin:auto;padding:24px}header div,nav,.line,.tools{display:flex;flex-wrap:wrap;align-items:center;gap:12px}header div{justify-content:space-between}header strong{font-size:23px;letter-spacing:-1px}a{color:#154ed7}header a{color:#c8dcff}h1{font-size:32px;margin:8px 0}nav{margin:18px 0}nav a,.tag{display:inline-block;font-size:14px;background:white;color:#274670;padding:7px 12px;border-radius:6px;text-decoration:none}nav a[aria-current],button{background:#174fdb;color:white}button{font-weight:650;cursor:pointer}input,select,textarea,button{font:inherit;padding:9px 12px;border:1px solid #c9d4e2;border-radius:7px;max-width:100%}button{border-color:transparent}input[type=search]{flex:1;min-width:0}details,.empty{background:white;border:1px solid #d8e3f0;border-radius:14px;margin:14px 0;padding:18px;overflow-wrap:anywhere}summary{cursor:pointer}summary strong{font-size:19px}summary small{display:block;padding-top:8px}small,label{color:#45617d;font-size:14px}.tag{background:#edf4ff;color:#1343ac;margin-right:10px}.late{color:#a73410}article{border-top:1px solid #e4eaf3;margin-top:16px;padding-top:12px}blockquote{white-space:pre-wrap;margin:14px 0;background:#f3f7ff;padding:14px}textarea,label{display:block;width:100%}.line label{flex:1;min-width:180px}.line input,.line select{display:block;width:100%}label{margin:8px 0}.notice{color:#116737}.tools{margin:16px 0}@media(max-width:560px){main,header div{padding:15px}nav{gap:6px}details{padding:12px}.tools input{width:100%}summary strong{font-size:17px}}`;

export async function ownerInbox(request,env){
 const url=new URL(request.url);
 const headers={'Cache-Control':'private, no-store','Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'","X-Content-Type-Options":"nosniff"};
 const output=(status,body)=>new Response(body,{status,headers});
 const owner=env.INBOX_OWNER_EMAIL?.trim().toLowerCase();
 if(!owner||!request.headers.get('oai-authenticated-user-id')||request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()!==owner)return output(404,'Not found');
 const db=env.DB;
 const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
 let search='',page=Number(url.searchParams.get('page')||0);
 if(!Number.isSafeInteger(page)||page<0||page>10000)page=0;
 const scope=url.searchParams.get('scope')||'all';
 if(!['all','due','test',...Object.keys(stages)].includes(scope))return output(400,'잘못된 필터입니다.');
 if(request.method==='POST'){
  if(request.headers.get('origin')!==url.origin)return output(403,'Forbidden');
  if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')||Number(request.headers.get('content-length'))>16384)return output(400,'Bad request');
  const form=new URLSearchParams(await request.text());
  if(form.has('search')){
   search=form.get('search').trim().slice(0,120);
  }else{
   const key=form.get('id'),stage=form.get('stage'),date=form.get('date')||'',note=form.get('note')?.trim()||'',rev=form.get('rev');
   if(!key||!Object.hasOwn(stages,stage)||!/^\d+$/.test(rev)||note.length>1000||
     (date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)))return output(400,'입력값을 확인하세요.');
   const updated=await db.prepare('UPDATE inquiries SET status=?, follow_up=?, note=?, revision=revision+1 WHERE request_id=? AND revision=?')
     .bind(stage,date||null,note||null,key,Number(rev)).run();
   if(updated.meta.changes!==1)return output(409,'다른 화면에서 변경된 문의입니다. <a href="/inbox/">다시 열기</a>');
   return new Response(null,{status:303,headers:{...headers,Location:'/inbox/?saved=1'}});
  }
 }else if(request.method!=='GET')return output(405,'Method not allowed');
 const live="lower(email) NOT LIKE '%.invalid'";
 const due="follow_up<=? AND status NOT IN ('won','closed')";
 const counts=await db.prepare(`SELECT count(*) total, sum(CASE WHEN ${due} THEN 1 ELSE 0 END) due, sum(CASE WHEN status='new' THEN 1 ELSE 0 END) fresh FROM inquiries WHERE ${live}`).bind(today).first();
 const conditions=[scope==='test'?'NOT ('+live+')':live],args=[];
 if(scope==='due'){conditions.push(due);args.push(today)}
 if(Object.hasOwn(stages,scope)){conditions.push('status=?');args.push(scope)}
 if(search){conditions.push("instr(lower(company||' '||email||' '||name||' '||coalesce(solution,'')), lower(?))>0");args.push(search)}
 const {results}=await db.prepare(`SELECT request_id,received_at,status,company,name,email,intent,team_size,solution,locale,plan,message,note,follow_up,revision FROM inquiries WHERE ${conditions.join(' AND ')} ORDER BY received_at DESC,request_id DESC LIMIT 21 OFFSET ?`).bind(...args,page*20).all();
 const e=escapeText;
 const action='/inbox/?scope='+scope;
 const paging=(n,label)=>`<form method="post" action="${action}&amp;page=${n}"><input type="hidden" name="search" value="${e(search)}"><button>${label}</button></form>`;
 return output(200,`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>문의 관리 | RoleplayX</title><style>${style}</style>
 <header><div><strong>RoleplayX</strong><a href="/ko/">사이트 보기</a></div></header><main><h1>문의 관리</h1>
 <div>전체 ${counts.total}건 · 신규 ${counts.fresh||0}건 · 오늘까지 후속 연락 ${counts.due||0}건</div><small>한국 시간 기준 · 테스트 제외</small>
 ${url.searchParams.get('saved')==='1'?'<p class="notice" role="status">변경 내용을 저장했습니다.</p>':''}
 <nav>${Object.entries({all:'전체',due:'연락 필요',...stages,test:'테스트'}).map(([k,v])=>`<a href="/inbox/?scope=${k}" ${scope===k?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
 <form class="tools" method="post" action="${action}"><input type="search" aria-label="문의 검색" placeholder="회사, 이름, 이메일, 솔루션" name="search" maxlength="120" value="${e(search)}"><button>검색</button><a href="${action}">초기화</a></form>
 ${!results.length?'<p class="empty">해당하는 문의가 없습니다.</p>':''}
 ${results.slice(0,20).map(r=>`<details><summary><span class="tag">${e(stages[r.status])}</span><strong>${e(r.company)} · ${e(r.name)}</strong> · ${e(topics[r.intent])}
 <small>${new Date(r.received_at*1000+32400000).toISOString().slice(0,16).replace('T',' ')} · ${e(r.locale)} · ${e(r.team_size)}명 ${r.follow_up?`<span class="${r.follow_up<=today?'late':''}"> · 후속 연락 ${e(r.follow_up)}</span>`:''}</small></summary>
 <article>${e(r.email)} · ${e(r.solution||r.plan||'일반 상담')}<blockquote>${e(r.message||'추가 요청 없음')}</blockquote>
 <form method="post" action="/inbox/"><input type="hidden" name="id" value="${e(r.request_id)}"><input type="hidden" name="rev" value="${r.revision}">
 <div class="line"><label>진행 상태<select name="stage">${Object.entries(stages).map(([k,v])=>`<option value="${k}" ${k===r.status?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>후속 연락일<input type="date" name="date" value="${e(r.follow_up)}"></label></div>
 <label>내부 메모<textarea name="note" rows="3" maxlength="1000">${e(r.note)}</textarea></label>
 <button>변경 저장</button> <small>고객에게 알림이 전송되지 않습니다.</small></form></article></details>`).join('')}
 <div class="line">${page?paging(page-1,'이전'):''}${results.length>20?paging(page+1,'다음'):''}</div></main></html>`);
}
