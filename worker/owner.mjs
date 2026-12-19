const stages={new:'신규',contacted:'연락 완료',meeting:'미팅 예정',pilot:'파일럿 협의',won:'계약 완료',closed:'종료'};
const topics={demo:'기업 데모',custom:'맞춤 실습',pilot:'파일럿',partner:'파트너십',contact:'일반 문의'};
const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=`
*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#122344;font:16px/1.6 system-ui,sans-serif}header{background:#071735;color:white}main,header div{max-width:1060px;margin:auto;padding:24px}header div,nav,.line,.tools{display:flex;flex-wrap:wrap;align-items:center;gap:12px}header div{justify-content:space-between}header strong{font-size:23px;letter-spacing:-1px}a{color:#154ed7}header a{color:#c8dcff}h1{font-size:32px;margin:8px 0}nav{margin:18px 0}nav a,.tag{display:inline-block;font-size:14px;background:white;color:#274670;padding:7px 12px;border-radius:6px;text-decoration:none}nav a[aria-current],button{background:#174fdb;color:white}button{font-weight:650;cursor:pointer}input,select,textarea,button{font:inherit;padding:9px 12px;border:1px solid #c9d4e2;border-radius:7px;max-width:100%}button{border-color:transparent}input[type=search]{flex:1;min-width:0}details,.empty{background:white;border:1px solid #d8e3f0;border-radius:14px;margin:14px 0;padding:18px;overflow-wrap:anywhere}summary{cursor:pointer}summary strong{font-size:19px}summary small{display:block;padding-top:8px}small,label{color:#45617d;font-size:14px}.tag{background:#edf4ff;color:#1343ac;margin-right:10px}.late{color:#a73410}article{border-top:1px solid #e4eaf3;margin-top:16px;padding-top:12px}blockquote{white-space:pre-wrap;margin:14px 0;background:#f3f7ff;padding:14px}textarea,label{display:block;width:100%}.line label{flex:1;min-width:180px}.line input,.line select{display:block;width:100%}label{margin:8px 0}.notice{color:#116737}.tools{margin:16px 0}@media(max-width:560px){main,header div{padding:15px}nav{gap:6px}details{padding:12px}.tools input{width:100%}summary strong{font-size:17px}}`;


function kst(seconds){
 return new Date(seconds*1000+32400000).toISOString().slice(0,16);
}
function clientTime(seconds,zone){
 return new Intl.DateTimeFormat('en-GB',{timeZone:zone||'Asia/Seoul',dateStyle:'medium',timeStyle:'short'}).format(seconds*1000)+' ('+(zone||'Asia/Seoul')+')';
}
function correspondence(r){
 const when=r.meeting_at?clientTime(r.meeting_at,r.timezone):'';
 const lines={
  ko:['RoleplayX 상담 일정',when?'다음 일정으로 30분간 상담을 진행할 예정입니다.':'문의해 주셔서 감사합니다. 상담 가능한 일정을 알려 주세요.'],
  en:['RoleplayX meeting',when?'Our 30-minute meeting is scheduled for the time below.':'Thank you for your inquiry. When would you be available for a call?'],
  zh:['RoleplayX 咨询安排',when?'我们安排了以下时间进行30分钟的会谈。':'感谢您的咨询。请告知方便会谈的时间。'],
  ja:['RoleplayX ご相談の日程',when?'以下の日時で30分間のご相談を予定しています。':'お問い合わせありがとうございます。ご都合の良い日時をお知らせください。']
 };
 const [subject,body]=lines[r.locale]||lines.en;
 const mail='mailto:'+encodeURIComponent(r.email).replace('%40','@')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body+'\r\n'+when);
 return `<div class="tools"><a href="${escapeText(mail)}">답장 초안 열기</a>${r.meeting_at?`<a href="/inbox/?calendar=${encodeURIComponent(r.request_id)}">캘린더 파일 저장 (.ics)</a>`:''}</div>`;
}
function calendarFile(r){
 const stamp=t=>new Date(t*1000).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//RoleplayX//Consultations//EN','BEGIN:VEVENT',
 'UID:'+r.request_id+'@roleplayx.ai','SEQUENCE:'+r.revision,'DTSTAMP:'+stamp(Date.now()/1000),
 'DTSTART:'+stamp(r.meeting_at),'DTEND:'+stamp(r.meeting_at+1800),'SUMMARY:RoleplayX meeting',
 'CLASS:PRIVATE','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}

export async function ownerInbox(request,env,readiness){
 const url=new URL(request.url);
 const headers={'Cache-Control':'private, no-store','Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'","X-Content-Type-Options":"nosniff"};
 const output=(status,body)=>new Response(body,{status,headers});
 const owner=env.INBOX_OWNER_EMAIL?.trim().toLowerCase();
 if(!owner||!request.headers.get('oai-authenticated-user-id')||request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()!==owner)return output(404,'Not found');
 if(url.searchParams.get('view')==='launch'){
  if(request.method!=='GET')return output(405,'Method not allowed');
  if(!readiness)return output(503,'연동 정보를 읽을 수 없습니다.');
  const {catalog,pilots,briefs}=await readiness();
  const languages={ko:'한국어',en:'영어',zh:'중국어',ja:'일본어'};
  const reasons={unconfigured:'운영 앱 주소 미설정 또는 형식 오류',unreachable:'연결 실패 · 운영 주소, TLS, 리디렉션 및 외부 통신 허용 여부 확인',
 timeout:'시간 초과 · 카탈로그 응답 시간 확인 (4.5초)',
 restricted:'접근 제한 · 공개 카탈로그 경로의 인증 및 방화벽 설정 확인',
 missing:'경로 없음 · 운영 앱에 /api/scenarios/solution-catalog 배포 확인',
 limited:'요청 제한 · 잠시 뒤 다시 확인',
 upstream:'운영 서버 오류 · 앱 로그와 DB 연결 확인',
 http_error:'카탈로그 요청 실패 · 앱의 HTTP 응답 확인',invalid:'응답 형식 오류',empty:'승인된 실습 없음',ok:'공개 승인 목록 수신 완료'};
  const table=(rows,link)=>`<div style="overflow:auto"><table style="width:100%;background:white;border-spacing:12px;text-align:left;white-space:nowrap"><thead><tr><th>항목</th>${Object.values(languages).map(l=>`<th>${l}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr><th>${escapeText(r.title)}</th>${Object.keys(languages).map(lang=>`<td>${link(r,lang)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const cell=(ready,path,lang)=>`<a href="/${lang==='en'?'':lang+'/'}${escapeText(path)}/">${ready?'연결 설정됨':'문의만 가능'}</a>`;
  const count=catalog.cases.reduce((sum,c)=>sum+c.languages.length,0);
  const totals=Object.values(pilots).reduce((n,v)=>n+v.length,0);
  return output(200,`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>출시 점검 | RoleplayX</title><style>${style}</style>
  <header><div><strong>RoleplayX</strong><a href="/inbox/">문의 관리</a></div></header><main>
  <h1>출시 점검</h1><p>각 항목을 누르면 해당 언어의 고객 화면이 열립니다. 연결 설정 후 실제 로그인, 실습, 평가와 테스트 결제를 별도로 확인하세요.</p>
  <h2>실습 · ${count} / ${briefs.length*4}</h2><p>${reasons[catalog.reason]}</p>
  ${table(briefs,(r,l)=>cell(catalog.cases.some(c=>c.key===r.key&&c.languages.includes(l)),r.route,l))}
  <h2>파일럿 결제 · ${totals} / 12</h2><p>운영 앱 주소와 판매 승인, USD 가격, 언어별 제공 범위, 상품별 결제 경로가 필요합니다. 이 화면은 결제 요청을 보내지 않습니다.</p>
  ${table([{id:'starter',title:'Starter Pilot'},{id:'business',title:'Business Pilot'},{id:'partner',title:'Founding Partner'}],(r,l)=>cell(pilots[l].some(p=>p.id===r.id),'pricing',l))}
  <p><a href="/inbox/?view=launch">다시 확인</a></p></main></html>`);
 }
 const db=env.DB;
 if(request.method==='GET'&&url.searchParams.has('calendar')){
  const id=url.searchParams.get('calendar');
  if(!/^[a-f0-9-]{36}$/i.test(id))return output(404,'Not found');
  const record=await db.prepare('SELECT request_id,meeting_at,revision FROM inquiries WHERE request_id=?').bind(id).first();
  if(!record?.meeting_at)return output(404,'Not found');
  return new Response(calendarFile(record),{headers:{...headers,'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="roleplayx.ics"'}});
 }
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
   const input=form.get('meeting')||'';
   const meeting=input?Date.parse(input+':00+09:00')/1000:null;
   if(input&&(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input)||!Number.isFinite(meeting)||kst(meeting)!==input))return output(400,'상담 일시를 확인하세요.');
   if(stage==='meeting'&&!meeting)return output(400,'미팅 예정 상태에는 합의한 상담 일시가 필요합니다.');
   if(meeting&&stage!=='meeting')return output(400,'일정을 등록하려면 미팅 예정 상태를 선택하세요. 다른 상태로 전환하려면 상담 일시를 비워 주세요.');
   const current=await db.prepare('SELECT meeting_at,email FROM inquiries WHERE request_id=? AND revision=?').bind(key,Number(rev)).first();
   if(!current)return output(409,'다른 화면에서 변경된 문의입니다. <a href="/inbox/">다시 열기</a>');
   if(meeting&&meeting!==current.meeting_at&&meeting<=Date.now()/1000)return output(400,'현재 이후의 일시를 입력하세요.');
   const test=current.email.toLowerCase().endsWith('.invalid');
   const updated=await db.prepare(`UPDATE inquiries SET status=?, follow_up=?, note=?, meeting_at=?, revision=revision+1
    WHERE request_id=? AND revision=? AND NOT EXISTS (
    SELECT 1 FROM inquiries AS other WHERE other.request_id<>? AND abs(other.meeting_at-?)<1800
    AND (lower(other.email) LIKE '%.invalid')=?)`)
    .bind(stage,date||null,note||null,meeting,key,Number(rev),key,meeting,test?1:0).run();
   if(updated.meta.changes!==1)return output(409,'다른 30분 상담과 겹치거나 문의가 변경되었습니다. <a href="/inbox/?scope=meeting">미팅 일정 보기</a>');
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
 const {results}=await db.prepare(`SELECT request_id,received_at,status,company,name,email,intent,team_size,solution,locale,plan,message,note,follow_up,revision,preferred_at,timezone,meeting_at FROM inquiries WHERE ${conditions.join(' AND ')} ORDER BY ${scope==='meeting'?'meeting_at ASC,':''}received_at DESC,request_id DESC LIMIT 21 OFFSET ?`).bind(...args,page*20).all();
 const e=escapeText;
 const action='/inbox/?scope='+scope;
 const paging=(n,label)=>`<form method="post" action="${action}&amp;page=${n}"><input type="hidden" name="search" value="${e(search)}"><button>${label}</button></form>`;
 return output(200,`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>문의 관리 | RoleplayX</title><style>${style}</style>
 <header><div><strong>RoleplayX</strong><a href="/inbox/?view=launch">출시 점검</a><a href="/ko/">사이트 보기</a></div></header><main><h1>문의 관리</h1>
 <div>전체 ${counts.total}건 · 신규 ${counts.fresh||0}건 · 오늘까지 후속 연락 ${counts.due||0}건</div><small>한국 시간 기준 · 테스트 제외</small>
 ${url.searchParams.get('saved')==='1'?'<p class="notice" role="status">변경 내용을 저장했습니다.</p>':''}
 <nav>${Object.entries({all:'전체',due:'연락 필요',...stages,test:'테스트'}).map(([k,v])=>`<a href="/inbox/?scope=${k}" ${scope===k?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
 <form class="tools" method="post" action="${action}"><input type="search" aria-label="문의 검색" placeholder="회사, 이름, 이메일, 솔루션" name="search" maxlength="120" value="${e(search)}"><button>검색</button><a href="${action}">초기화</a></form>
 ${!results.length?'<p class="empty">해당하는 문의가 없습니다.</p>':''}
 ${results.slice(0,20).map(r=>`<details><summary><span class="tag">${e(stages[r.status])}</span><strong>${e(r.company)} · ${e(r.name)}</strong> · ${e(topics[r.intent])}
 <small>${new Date(r.received_at*1000+32400000).toISOString().slice(0,16).replace('T',' ')} · ${e(r.locale)} · ${e(r.team_size)}명 ${r.follow_up?`<span class="${r.follow_up<=today?'late':''}"> · 후속 연락 ${e(r.follow_up)}</span>`:''} ${r.meeting_at?' · 미팅 '+kst(r.meeting_at).replace('T',' ')+' KST':r.preferred_at?' · 희망 시간 있음':''}</small></summary>
 <article>${e(r.email)} · ${e(r.solution||r.plan||'일반 상담')}<blockquote>${e(r.message||'추가 요청 없음')}</blockquote>
 ${r.preferred_at?`<p>고객 희망 일시 · ${e(clientTime(r.preferred_at,r.timezone))}<br>한국 시간 · ${kst(r.preferred_at).replace('T',' ')}</p>`:''}
 ${correspondence(r)}
 <form method="post" action="/inbox/"><input type="hidden" name="id" value="${e(r.request_id)}"><input type="hidden" name="rev" value="${r.revision}">
 <div class="line"><label>진행 상태<select name="stage">${Object.entries(stages).map(([k,v])=>`<option value="${k}" ${k===r.status?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>후속 연락일<input type="date" name="date" value="${e(r.follow_up)}"></label></div>
 <label>합의한 상담 일시 (한국 시간, 30분)<input type="datetime-local" name="meeting" value="${r.meeting_at?kst(r.meeting_at):''}"></label>
 <small>고객과 합의 후 미팅 예정으로 저장하세요. 다른 단계로 변경하려면 일시를 지우세요. 외부 캘린더는 동기화되지 않습니다.</small>
 <label>내부 메모<textarea name="note" rows="3" maxlength="1000">${e(r.note)}</textarea></label>
 <button>변경 저장</button> <small>고객에게 알림이 전송되지 않습니다.</small></form></article></details>`).join('')}
 <div class="line">${page?paging(page-1,'이전'):''}${results.length>20?paging(page+1,'다음'):''}</div></main></html>`);
}
