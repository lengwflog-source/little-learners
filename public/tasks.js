/* Giao bài viết / ghi âm có ảnh kèm + ảnh đính kèm khi học viên nộp */
var TKX={img:'',kind:'rec',cache:{},req:{},rc:{},rreq:{}};
/* nén ảnh về JPEG nhỏ gọn */
function tkShrink(file){return new Promise((res,rej)=>{
  if(!file||!/^image\//.test(file.type)){rej(new Error('Hãy chọn một tệp hình ảnh.'));return}
  const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{
    const mx=1200,sc=Math.min(1,mx/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
    let q=.75,d=c.toDataURL('image/jpeg',q);while(d.length>420000&&q>.3){q-=.1;d=c.toDataURL('image/jpeg',q)}
    d.length>440000?rej(new Error('Ảnh quá lớn, hãy chọn ảnh nhỏ hơn.')):res(d)};
    im.onerror=()=>rej(new Error('Không đọc được ảnh này.'));im.src=fr.result};
  fr.onerror=()=>rej(new Error('Không đọc được ảnh này.'));fr.readAsDataURL(file)})}
/* ảnh đề bài của bài giao (tải một lần rồi nhớ) */
function tkImgTag(id){
  if(TKX.cache[id]!==undefined)return TKX.cache[id]?`<img class="tkimg" src="${TKX.cache[id]}" alt="Ảnh đề bài" data-tkzoom>`:'';
  if(!TKX.req[id]){TKX.req[id]=1;API.call('GET','task/img/'+encodeURIComponent(id)).then(r=>{TKX.cache[id]=r.img||'';render()}).catch(()=>{TKX.cache[id]=''})}
  return'<div class="small muted">Đang tải ảnh…</div>'}
/* ảnh đính kèm bản thu */
function recImgsHtml(who,eid,idx,m){
  if(!m||!m.imgs||m.expired)return'';let h='';
  for(let k=0;k<Math.min(3,m.imgs);k++){const ck=who+'|'+eid+':'+idx+'|'+k;
    if(TKX.rc[ck]!==undefined){if(TKX.rc[ck])h+=`<img class="tkimg sm" src="${TKX.rc[ck]}" alt="Ảnh đính kèm" data-tkzoom>`}
    else if(!TKX.rreq[ck]){TKX.rreq[ck]=1;API.call('GET','rec/img/'+encodeURIComponent(who)+'/'+eid+'/'+idx+'/'+k).then(r=>{TKX.rc[ck]=r.img||'';render()}).catch(()=>{TKX.rc[ck]=''})}}
  return h?`<div class="tkrow" style="margin:8px 0">${h}</div>`:''}
function tkOpen(){return(S.cfg.tasks||[])}
function tkDue(a){return !a.due||String(a.due)>=today()}
function tkMine(){return tkOpen().filter(tkDue)}
function tkDone(a){
  if(a.kind==='write')return Object.entries(S.ew||{}).some(([k,e])=>e&&e.task===a.id);
  return Object.entries(S.recs||{}).some(([k,e])=>e&&e.task===a.id)}
function tkBanner(id){const a=tkOpen().find(x=>x.id===id);if(!a)return'';
  return`<div class="card tkcard" style="margin-bottom:14px"><div class="small"><b>📌 Đề bài của thầy:</b> ${esc(a.title)}</div>${a.prompt?`<p style="margin:6px 0;white-space:pre-wrap">${esc(a.prompt)}</p>`:''}${a.img?tkImgTag(a.id):''}</div>`}
/* ---------- giáo viên: giao bài ---------- */
function taskAssignCard(){
  const cl=S.cfg.classes||[],list=(S.cfg.tasks||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0));
  return`<div class="card" style="margin-top:20px"><h3 style="margin-bottom:6px">📌 Giao bài viết / ghi âm (có thể kèm ảnh)</h3>
   <p class="muted small" style="margin:0 0 12px">Học viên thấy ở Trang chủ, bấm vào để viết bài hoặc thu âm nộp lại. Học viên cũng đính được ảnh khi nộp.</p>
   <div class="grid g2" style="gap:12px"><div class="field"><label for="tk-k">Loại bài</label><select id="tk-k"><option value="rec">🎙️ Ghi âm</option><option value="write">✍️ Viết bài</option></select></div>
   <div class="field"><label for="tk-t">Tiêu đề</label><input id="tk-t" maxlength="120" placeholder="Describe your favourite food"></div></div>
   <div class="field"><label for="tk-p">Yêu cầu / hướng dẫn (không bắt buộc)</label><textarea id="tk-p" class="txt" rows="3" maxlength="1200" placeholder="Nói/viết 5–7 câu, dùng ít nhất 3 tính từ…"></textarea></div>
   <div class="field"><label>Ảnh đề bài (không bắt buộc)</label><div class="row" style="gap:10px;align-items:center"><label class="btn ghost sm" style="cursor:pointer">📷 Chọn ảnh<input type="file" accept="image/*" id="tk-f" hidden></label><span id="tk-pv">${TKX.img?`<img class="tkimg sm" src="${TKX.img}" alt=""> <button class="btn ghost sm" data-tk="rmimg">Bỏ ảnh</button>`:''}</span></div></div>
   <div class="grid g2" style="gap:12px"><div class="field"><label for="tk-c">Lớp</label><select id="tk-c">${S.isTA?'':'<option value="">Tất cả lớp</option>'}${cl.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div><div class="field"><label for="tk-d">Hạn nộp</label><input type="date" id="tk-d"></div></div>
   <button class="btn" data-tk="add">Giao bài</button>
   <div style="margin-top:16px"><b>Đã giao (${list.length})</b>${list.length?list.map(a=>`<div class="row" style="gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);align-items:flex-start"><div style="flex:1;min-width:0"><div><span class="chip ${a.kind==='write'?'sky':'good'}">${a.kind==='write'?'✍️ Viết':'🎙️ Ghi âm'}</span> <b>${esc(a.title)}</b></div><div class="small muted">${a.cls?'Lớp '+esc(a.cls):'Tất cả lớp'}${a.due?' · hạn '+esc(fmtD?fmtD(a.due):a.due):''}</div>${a.prompt?`<div class="small" style="white-space:pre-wrap;margin-top:4px">${esc(a.prompt)}</div>`:''}${a.img?`<div style="margin-top:6px">${tkImgTag(a.id)}</div>`:''}</div><div style="display:grid;gap:6px"><button class="btn sm" data-tk="share|${esc(a.id)}">📤 Gửi Zalo</button><button class="btn ghost sm" data-tk="del|${esc(a.id)}">Xóa</button></div></div>`).join(''):'<p class="muted small" style="margin:8px 0 0">Chưa giao bài nào.</p>'}</div>
   <p class="small muted" style="margin:12px 0 0">Bài ghi âm của học viên hiện ở mục <b>Bản thu âm</b>; bài viết hiện ở mục <b>Bài viết</b> (có đính ảnh nếu học viên gửi).</p></div>`}
/* ---------- học viên: danh sách bài giao ---------- */
function taskCard(){
  if(S.isT||!S.user)return'';const l=tkMine();if(!l.length)return'';
  return`<div class="wrap"><div class="card tkcard" style="margin:8px 0 14px"><h3 style="margin:0 0 8px">📌 Bài thầy giao (viết / ghi âm)</h3>${l.map(a=>{const dn=tkDone(a);
    return`<div style="padding:10px 0;border-top:1px solid var(--line)"><div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip ${a.kind==='write'?'sky':'good'}">${a.kind==='write'?'✍️ Viết bài':'🎙️ Ghi âm'}</span><b>${esc(a.title)}</b>${dn?'<span class="chip good">✓ Đã nộp</span>':''}<span class="sp"></span>${a.due?`<span class="small muted">hạn ${esc(fmtD?fmtD(a.due):a.due)}</span>`:''}</div>${a.prompt?`<p style="margin:6px 0;white-space:pre-wrap">${esc(a.prompt)}</p>`:''}${a.img?`<div style="margin:6px 0">${tkImgTag(a.id)}</div>`:''}<button class="btn sm" data-tk="do|${esc(a.id)}">${a.kind==='write'?'Viết bài':'Thu âm'}${dn?' lại':''}</button></div>`}).join('')}</div></div>`}
/* ---------- chia sẻ liên kết (Zalo) ---------- */
function tkShareSend(text,url){
  const full=text+'\n'+url;
  const copy=()=>{try{navigator.clipboard.writeText(full).then(()=>toast('Đã sao chép! Mở Zalo và dán (giữ rồi chọn Dán) để gửi cho lớp.'),()=>toast('Không sao chép được, hãy thử lại.'))}catch(e){toast('Không sao chép được, hãy thử lại.')}};
  if(navigator.share){navigator.share({text:full}).catch(er=>{if(er&&er.name!=='AbortError')copy()})}else copy()}
function tkShare(kind,id){
  const base=location.origin+location.pathname;let ti='',cls='',due='',pr='',url=base+'#home',ic='📌';
  if(kind==='task'){const a=(S.cfg.tasks||[]).find(x=>x.id===id);if(!a)return;ti=a.title;cls=a.cls;due=a.due;pr=a.prompt;ic=a.kind==='write'?'✍️ Bài viết':'🎙️ Bài ghi âm'}
  else{const a=(S.cfg.assignments||[]).find(x=>x.id===id);if(!a)return;ti=a.title;cls=a.cls;due=a.due;ic='📚 Bài tập';
    url=base+(a.ex&&a.ex.length?'#ex-'+a.ex[0]:((a.lessons||[])[0]?'#lesson-'+a.lessons[0]:'#home'))}
  const t=['Mr.LONG\'s ENGLISH HOUSE','📌 Thầy giao bài: '+ti+' ('+ic+')',cls?'Lớp: '+cls:'',due?'Hạn nộp: '+(typeof fmtD==='function'?fmtD(due):due):'',pr?'Yêu cầu: '+String(pr).slice(0,300):'','Các em đăng nhập rồi bấm vào liên kết để làm bài nhé:'].filter(Boolean).join('\n');
  tkShareSend(t,url)}
/* ---------- sự kiện ---------- */
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='tk-f'&&t.files&&t.files[0]){try{TKX.img=await tkShrink(t.files[0]);const pv=document.getElementById('tk-pv');if(pv)pv.innerHTML=`<img class="tkimg sm" src="${TKX.img}" alt=""> <button class="btn ghost sm" data-tk="rmimg">Bỏ ảnh</button>`}catch(er){toast(er.message)}t.value=''}});
document.addEventListener('click',e=>{
  const z=e.target.closest&&e.target.closest('[data-tkzoom]');
  if(z){e.preventDefault();const o=document.createElement('div');o.className='tkzoom';o.innerHTML='<img src="'+z.src+'" alt="">';o.onclick=()=>o.remove();document.body.appendChild(o);return}
  const t=e.target.closest&&e.target.closest('[data-tk]');if(!t)return;e.preventDefault();
  const[act,id]=t.dataset.tk.split('|');
  if(act==='rmimg'){TKX.img='';const pv=document.getElementById('tk-pv');if(pv)pv.innerHTML='';return}
  if(act==='add'){
    const ti=(document.getElementById('tk-t').value||'').trim(),c=document.getElementById('tk-c').value;
    if(!ti){toast('Hãy nhập tiêu đề bài giao');return}
    if(S.isTA&&!c){toast('Hãy chọn lớp bạn phụ trách');return}
    const a={id:Date.now().toString(36),kind:document.getElementById('tk-k').value,title:ti,prompt:(document.getElementById('tk-p').value||''),cls:c,due:document.getElementById('tk-d').value||''};
    t.disabled=true;cfgOp({op:'addtask',a,img:TKX.img||undefined}).then(()=>{TKX.img='';toast('Đã giao bài');render()}).catch(er=>{t.disabled=false;toast(er.message||'Chưa giao được')});return}
  if(act==='share'){tkShare('task',id);return}
  if(act==='shareas'){tkShare('as',id);return}
  if(act==='del'){askBox('Xóa bài giao này? (bài học viên đã nộp vẫn được giữ)','Xóa','🗑').then(ok=>{if(ok)cfgOp({op:'deltask',id}).then(()=>toast('Đã xóa'))});return}
  if(act==='do'){const a=tkOpen().find(x=>x.id===id);if(!a)return;
    if(a.kind==='write'){S.ewTask=a.id;S.ewDraft={t:a.title,x:''};location.hash='#ew-me'}
    else{XT.task=a.id;XT.title=a.title;XT.imgs=[];XT.msg='';location.hash='#xtra'}
    render()}
});
