/* Nộp ghi âm riêng (extra) cho A1 / IELTS / TOEIC: học viên tự thu và gửi thêm cho giáo viên.
   Dùng lại đường gửi bản thu có sẵn với mã bài "xtra". */
var XG=['3','9','13','14'];
function xtraOK(){return !S.isT&&S.user&&(XG.includes(String((S.user&&S.user.grade)||S.grade))||(S.cfg&&(S.cfg.tasks||[]).some(a=>a.kind==='rec')))}
function XT_SR(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}
var XT={task:'',imgs:[],err:'',pend:false,rec:null,blob:null,url:'',tr:'',secs:0,busy:false,t0:0,title:'',msg:''};
function xtraList(){return Object.keys(S.recs||{}).filter(k=>k.startsWith('xtra:')).sort((a,b)=>S.recs[b].t-S.recs[a].t)}
function xtraView(){
  if(!xtraOK())return`<div class="wrap" style="padding-block:40px"><div class="card"><p class="muted">Mục này dành cho lớp A1, TOEIC và IELTS.</p></div></div>`;
  const ks=xtraList(),rec=!!XT.rec,has=!!XT.blob;
  return`<div class="wrap" style="padding-block:28px"><h1 style="font-size:clamp(2rem,5vw,2.8rem)">Nộp ghi âm</h1>
  ${XT.task&&typeof tkBanner==='function'?tkBanner(XT.task):''}
  <p class="muted">Bạn muốn luyện nói thêm? Thu âm rồi gửi cho thầy. Thầy sẽ nghe và nhận xét. Bản thu được lưu 7 ngày rồi tự xóa.</p>
  <div class="card" style="max-width:640px"><label class="small" for="xt-title"><b>Chủ đề / bạn nói về gì?</b> <span class="muted">(ví dụ: Introduce myself, Describe my family…)</span></label>
  <input id="xt-title" class="txt" style="width:100%;margin:6px 0 12px" maxlength="120" value="${esc(XT.title)}" placeholder="Nhập chủ đề bài nói" ${XT.busy?'disabled':''}>
  <div style="margin:0 0 12px"><label class="small"><b>📷 Ảnh đính kèm</b> <span class="muted">(tối đa 3 ảnh, không bắt buộc)</span></label><div style="margin-top:6px">${XT.imgs.map((d,i)=>`<span class="xtimg"><img src="${d}" alt=""><button type="button" data-xtimgx="${i}" aria-label="Bỏ ảnh">×</button></span>`).join('')}${XT.imgs.length<3?'<label class="btn ghost sm" style="cursor:pointer">+ Thêm ảnh<input type="file" accept="image/*" data-xtimg hidden></label>':''}</div></div>
  <div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn ${rec?'rec-on':''}" data-xrec ${XT.busy?'disabled':''}>${rec?'■ Dừng thu':has?'● Thu lại':'● Bắt đầu thu âm'}</button>${has&&!rec?`<audio controls src="${XT.url}"></audio>`:''}</div>
  ${!XT_SR()?'<div class="banner" style="margin:12px 0 0">Máy hoặc trình duyệt này không chuyển được giọng nói thành chữ, nên thầy sẽ tự nghe và nhận xét. Muốn có gợi ý tự động, hãy thu bằng <b>Chrome trên máy tính hoặc điện thoại Android</b>.</div>':''}
  ${rec?'<p class="small muted" style="margin:8px 0 0">Đang thu… nói rõ và to. Tối đa 2 phút.</p>':''}
  ${rec&&XT_SR()?'<div class="small" style="margin:8px 0 0;padding:8px 10px;border-radius:10px;background:var(--card-2,#f3f6ea)"><b>Máy đang nghe được:</b> <span id="xt-live" class="muted">…</span></div>':''}
  ${!rec&&has&&XT_SR()?(XT.pend?'<p class="small muted" style="margin:10px 0 0">⏳ Đang nhận dạng chữ…</p>':XT.tr?`<p class="small" style="margin:10px 0 0">✅ Máy nghe được: “${esc(XT.tr)}”</p>`:`<p class="small" style="margin:10px 0 0;color:#b3261e">ℹ️ Thiết bị này chưa ghi được chữ. ${esc(srWhy(XT.err))} Bạn vẫn gửi được, thầy sẽ tự nghe.<br><span class="muted" style="font-size:.78rem">Mã chẩn đoán: ${esc(XT.dg||'')}</span></p>`):''}
  ${has&&!rec?`<div class="row" style="margin-top:12px;gap:10px"><button class="btn" data-xsend ${XT.busy?'disabled':''}>${XT.busy?'Đang gửi…':'📤 Gửi cho thầy'}</button><button class="btn ghost" data-xdrop ${XT.busy?'disabled':''}>Bỏ bản này</button></div>`:''}
  ${XT.msg?`<p class="small" style="margin:10px 0 0">${esc(XT.msg)}</p>`:''}</div>
  <h2 style="margin:26px 0 10px;font-size:1.3rem">Các bản bạn đã gửi</h2>
  ${ks.length?ks.map(k=>{const m=S.recs[k],i=k.split(':')[1];return`<div class="card vcard ${hasFb(m)&&!m.seen?'new':''}"><div class="row"><div><b>${esc(m.label||'(không có chủ đề)')}</b><div class="muted small">${fmtT(m.t)}${m.secs?' · '+m.secs+' giây':''}</div></div><span class="sp"></span>${m.expired?'<span class="chip">Đã hết hạn</span>':`<span class="chip good">còn ${daysLeft(m)}</span>`}</div>
   ${typeof recImgsHtml==='function'?recImgsHtml(S.uid,'xtra',i,m):''}${m.expired?'':`<div style="margin:10px 0"><button class="btn ghost sm" data-vplay="${S.uid}|xtra|${i}">▶ Nghe lại</button></div>`}
   ${hasFb(m)?tcmHtml(m):'<p class="muted small" style="margin:6px 0 0">Chưa có nhận xét. Thầy sẽ nghe và trả lời sớm.</p>'}</div>`}).join(''):'<div class="card"><p class="muted">Bạn chưa gửi bản thu nào.</p></div>'}</div>`}
/* Nhận dạng giọng nói bền hơn: tự khởi động lại khi bị ngắt, chờ kết quả cuối cùng, ghi lại mã lỗi */
function srStart(live){
  const SRc=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SRc)return null;
  const o={tr:'',it:'',err:'',on:true,rc:null,n:0,res:null,ev:{bat_dau:0,nghe_am:0,co_tieng:0,co_loi_noi:0,ket_qua:0,ngat:0}};
  const fatal=/^(not-allowed|service-not-allowed|audio-capture|network|language-not-supported)$/;
  function boot(){
    const rc=new SRc();o.rc=rc;rc.lang='en-US';rc.continuous=true;rc.interimResults=true;
    rc.onresult=ev=>{let it='';for(let a=ev.resultIndex;a<ev.results.length;a++){if(ev.results[a].isFinal)o.tr+=' '+ev.results[a][0].transcript;else it+=ev.results[a][0].transcript}o.ev.ket_qua++;o.it=it;if(live)live((o.tr+' '+it).trim())};
    rc.onerror=e=>{o.err=(e&&e.error)||'error'};rc.onstart=()=>o.ev.bat_dau++;rc.onaudiostart=()=>o.ev.nghe_am++;rc.onsoundstart=()=>o.ev.co_tieng++;rc.onspeechstart=()=>o.ev.co_loi_noi++;
    rc.onend=()=>{o.ev.ngat++;if(o.on&&!fatal.test(o.err)&&o.n++<30){try{boot()}catch(_){}}else if(o.res)o.res()};
    try{rc.start()}catch(e){o.err=String(e&&e.name||'start-failed')}
  }
  boot();
  o.stop=()=>new Promise(res=>{o.on=false;let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(t);if(o.it)o.tr+=' '+o.it;o.it='';res((o.tr||'').replace(/\s+/g,' ').trim())};const t=setTimeout(fin,4000);o.res=fin;try{o.rc.stop()}catch(_){fin()}});
  return o;
}
function srWhy(e){return !e?'':({'not-allowed':'Trình duyệt chưa cho phép nhận dạng giọng nói (kiểm tra quyền micro của trang web).','service-not-allowed':'Trình duyệt chưa cho phép nhận dạng giọng nói.','network':'Không kết nối được dịch vụ nhận dạng chữ (kiểm tra mạng).','audio-capture':'Micro đang bị chương trình khác dùng.','no-speech':'Máy không nghe thấy tiếng nói.','language-not-supported':'Trình duyệt không hỗ trợ nhận dạng tiếng Anh.'}[e]||('Mã lỗi: '+e))}
async function xtraToggle(){
  if(XT.rec){XT.rec.mr.stop();return}
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(st);const ch=[];
    const sr=srStart(t=>{const lv=document.getElementById('xt-live');if(lv)lv.textContent=t||'…'});
    mr.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
    mr.onstop=async()=>{clearTimeout(XT.rec&&XT.rec.tm);st.getTracks().forEach(t=>t.stop());if(XT.url)URL.revokeObjectURL(XT.url);XT.blob=new Blob(ch,{type:mr.mimeType||'audio/webm'});XT.url=URL.createObjectURL(XT.blob);XT.secs=Math.round((Date.now()-XT.t0)/1000);XT.rec=null;XT.msg='';XT.tr='';XT.err='';XT.pend=!!sr;render();if(sr){XT.tr=await sr.stop();XT.err=sr.err;XT.dg=JSON.stringify(sr.ev);XT.pend=false;render()}};
    XT.t0=Date.now();XT.rec={mr,tm:setTimeout(()=>{try{mr.state!=='inactive'&&mr.stop()}catch(_){}},120000)};XT.msg='';mr.start();try{window.SFX&&SFX.start()}catch(_){};render()}
  catch(e){XT.rec=null;toast('Không mở được micro. Hãy bấm "Cho phép" khi trình duyệt hỏi quyền dùng micro.')}}
async function xtraSend(){
  const ti=document.getElementById('xt-title');XT.title=(ti?ti.value:XT.title).trim();
  if(XT.pend){XT.msg='Đợi 1–2 giây để máy nhận dạng chữ rồi bấm Gửi.';render();return}
  if(!XT.blob)return;if(!XT.title){XT.msg='Hãy nhập chủ đề bài nói trước khi gửi.';render();return}
  if(S.local){XT.msg='Chế độ thử: bản thu không được gửi.';render();return}
  let idx=0;xtraList().forEach(k=>{idx=Math.max(idx,+k.split(':')[1]+1)});if(idx>999)idx=0;
  XT.busy=true;XT.msg='';render();
  try{const r=await fetch('/api/rec/audio/xtra/'+idx,{method:'PUT',headers:{authorization:'Bearer '+API.tok,'content-type':XT.blob.type||'audio/webm','x-task':XT.task||'','x-label':encodeURIComponent(XT.title.slice(0,200)),'x-transcript':encodeURIComponent((XT.tr||'').slice(0,900)),'x-target':encodeURIComponent(''),'x-secs':String(XT.secs||0)},body:XT.blob});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('Lỗi '+r.status));
    S.recs['xtra:'+idx]=j.meta;
    if(XT.imgs.length){let n=0;for(let k=0;k<XT.imgs.length;k++){try{const ri=await API.call('PUT','rec/img/xtra/'+idx+'/'+k,{img:XT.imgs[k]});n=ri.imgs||n}catch(_){}}S.recs['xtra:'+idx].imgs=n;XT.msg=n<XT.imgs.length?'Đã gửi bản thu, nhưng có ảnh chưa gửi được.':''}
    XT.imgs=[];XT.task='';if(XT.url)URL.revokeObjectURL(XT.url);XT.blob=null;XT.url='';XT.tr='';XT.title='';XT.msg=XT.msg||'✅ Đã gửi cho thầy. Cảm ơn bạn!'}
  catch(e){XT.msg='Chưa gửi được: '+e.message+'. Bấm Gửi để thử lại.'}
  XT.busy=false;render()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-xrec],[data-xsend],[data-xdrop]');if(!t)return;e.preventDefault();
  if(t.hasAttribute('data-xrec')){const ti=document.getElementById('xt-title');if(ti)XT.title=ti.value;xtraToggle()}
  else if(t.hasAttribute('data-xsend'))xtraSend();
  else{if(XT.url)URL.revokeObjectURL(XT.url);XT.blob=null;XT.url='';XT.tr='';XT.msg='';render()}});

document.addEventListener('change',async e=>{const t=e.target;if(!t.matches||!t.matches('input[data-xtimg]')||!t.files||!t.files[0])return;
  const ti=document.getElementById('xt-title');if(ti)XT.title=ti.value;
  try{XT.imgs.push(await tkShrink(t.files[0]));render()}catch(er){toast(er.message)}t.value=''});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-xtimgx]');if(!t)return;e.preventDefault();const ti=document.getElementById('xt-title');if(ti)XT.title=ti.value;XT.imgs.splice(+t.dataset.xtimgx,1);render()});
