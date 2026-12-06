/* Dragon's Booster Camp – thi đua điểm, rồng lớn dần: Trứng → Rồng con → Rồng bay → Rồng lửa → Vua rồng */
"use strict";
var CMP={d:null,t:0,busy:false,sel:{},draft:null,set:false,err:''};
const CLV=[['🥚','Trứng rồng'],['🐣','Rồng con'],['🪽','Rồng bay'],['🔥','Rồng lửa'],['👑','Vua rồng']];
function cLv(p,L){L=L||[0,30,60,90,120];let i=0;for(let k=0;k<5;k++)if(p>=L[k])i=k;return i}
function cArt(i,w){return`<div class="cdrw" style="width:${w}px">${(typeof CAMP_ART!=='undefined'&&CAMP_ART[i])||''}</div>`}
function cLoad(force){
  if(CMP.busy||(!force&&CMP.d&&Date.now()-CMP.t<30000))return;CMP.busy=true;
  API.call('GET','camp').then(r=>{CMP.d=r;CMP.t=Date.now();CMP.err='';CMP.busy=false;if(/^(t-)?camp$/.test(route()))render()}).catch(e=>{CMP.busy=false;CMP.t=Date.now();CMP.err=e.message||'Không tải được';if(/^(t-)?camp$/.test(route()))render()})}
function cNext(p,L){const i=cLv(p,L);if(i>=4)return{top:true,pct:100,left:0,name:''};const a=L[i],b=L[i+1];return{top:false,pct:Math.max(4,Math.round((p-a)/(b-a)*100)),left:b-p,name:CLV[i+1][1]}}
const cTime=t=>new Date(t).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function cHead(d,sub){return`<div class="cp-hero card"><div class="cp-title"><span>Dragon’s</span> <b>Booster</b> Camp</div><div class="muted small">Mùa ${d.cfg.season}${d.cfg.since?' · từ '+new Date(d.cfg.since).toLocaleDateString('vi-VN'):''} ${sub||''}</div></div>`}
function cLast(d){const l=d.cfg.last||[];return l.length?`<div class="card" style="margin-top:14px"><b>🏆 Top mùa trước (mùa ${d.cfg.season-1})</b><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${l.map((x,i)=>`<span class="chip">${['🥇','🥈','🥉'][i]} ${esc(x.name)} · ${x.pts}đ${x.cls?' · '+esc(x.cls):''}</span>`).join('')}</div></div>`:''}
function cPodium(rows,L,mine){const t=rows.slice(0,3);if(!t.length||!t[0].pts)return'';const order=[t[1],t[0],t[2]].filter(Boolean),hh={0:150,1:112,2:86};
  return`<div class="cp-pod">${order.map(r=>{const k=t.indexOf(r);return`<div class="cp-pc k${k}${r.me?' me':''}">${cArt(cLv(r.pts,L),k===0?112:84)}<b>${esc(r.name)}</b><span>${r.pts}đ</span><div class="cp-bar" style="height:${hh[k]*.55}px">${['🥇','🥈','🥉'][k]}</div></div>`}).join('')}</div>`}
function cRank(rows,L,tch){return`<div class="cp-rank">${rows.map((r,i)=>{const lv=cLv(r.pts,L);return`<div class="cp-r${r.me?' me':''}"><span class="cp-n">${i+1}</span>${cArt(lv,44)}<div class="cp-nm"><b>${esc(r.name)}</b><span class="small muted">${CLV[lv][0]} ${CLV[lv][1]}${tch&&r.cls?' · '+esc(r.cls):''}</span></div><b class="cp-pt">${r.pts}đ</b></div>`}).join('')}</div>`}
/* ---------------- học sinh ---------------- */
function campView(){
  cLoad();const d=CMP.d;
  if(!d)return`<div class="wrap" style="padding-block:28px"><h1 style="font-size:clamp(2rem,5vw,2.6rem)">Booster Camp</h1>${CMP.err?`<div class="banner err">${esc(CMP.err)}</div><button class="btn ghost sm" onclick="CMP.t=0;cLoad(true)">Thử lại</button>`:'<div class="sk"></div>'}</div>`;
  const L=d.cfg.levels,me=d.me||{pts:0,log:[]},lv=cLv(me.pts,L),nx=cNext(me.pts,L);
  return`<div class="wrap" style="padding-block:24px">${cHead(d,'· ai nhiều điểm nhất sẽ lên Vua rồng!')}
  <div class="card cp-me"><div class="cp-medr">${cArt(lv,190)}</div><div class="cp-mei"><div class="chip good">${CLV[lv][0]} ${CLV[lv][1]}</div><div class="cp-big">${me.pts} <small>điểm</small></div>
   <div class="cp-prog"><i style="width:${nx.pct}%"></i></div><div class="small">${nx.top?'🎉 Em đã là <b>Vua rồng</b>! Hãy giữ vững ngôi nhé.':`Còn <b>${nx.left}</b> điểm nữa để lên <b>${nx.name}</b>`}</div>
   <div class="small muted" style="margin-top:8px">Cách có điểm: làm bài thầy giao, tham gia tích cực trên lớp. Làm đủ bài giao sẽ tự được cộng điểm.</div></div></div>
  <div class="card" style="margin-top:14px"><b style="font-size:1.1rem">🏅 Bảng xếp hạng lớp</b>${cPodium(d.board,L)}${d.board.length?cRank(d.board,L):'<p class="muted">Chưa có bạn nào.</p>'}</div>
  <div class="grid g2" style="margin-top:14px;align-items:start"><div class="card"><b style="font-size:1.1rem">🐲 Cấp bậc rồng</b>${CLV.map((v,i)=>`<div class="row cp-lvr${i===lv?' on':''}">${cArt(i,48)}<b style="flex:1">${v[1]}</b><span class="chip">từ ${L[i]}đ</span></div>`).join('')}</div>
   <div style="display:grid;gap:14px"><div class="card"><b style="font-size:1.1rem">🎁 Đổi quà</b><p class="small muted" style="margin:4px 0 8px">Muốn đổi quà, em báo thầy để thầy trừ điểm nhé.</p>${(d.cfg.rewards||[]).length?d.cfg.rewards.map(x=>`<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span style="flex:1">${esc(x.t)}</span><span class="chip ${me.pts>=x.pts?'good':''}">${x.pts}đ${me.pts>=x.pts?' · đủ điểm ✓':''}</span></div>`).join(''):'<p class="muted small">Thầy chưa thêm quà.</p>'}</div>
   <div class="card"><b style="font-size:1.1rem">🕒 Điểm gần đây</b>${me.log.length?me.log.map(x=>`<div class="row small" style="padding:5px 0;border-top:1px solid var(--line)"><b class="${x.d>0?'cp-up':'cp-dn'}" style="width:44px">${x.d>0?'+':''}${x.d}</b><span style="flex:1">${esc(x.w||'')}</span><span class="muted">${cTime(x.t)}</span></div>`).join(''):'<p class="muted small">Chưa có điểm nào.</p>'}</div></div></div>${cLast(d)}</div>`}
/* ---------------- giáo viên ---------------- */
function campTeacher(){
  cLoad();const d=CMP.d;
  if(!d)return`<div class="wrap" style="padding-block:28px"><h1 style="font-size:clamp(2rem,5vw,2.6rem)">Booster Camp</h1>${CMP.err?`<div class="banner err">${esc(CMP.err)}</div><button class="btn ghost sm" onclick="CMP.t=0;cLoad(true)">Thử lại</button>`:'<div class="sk"></div>'}</div>`;
  const L=d.cfg.levels,cl=S.cfg.classes||[];let rows=d.board.filter(r=>!S.cls||r.cls===S.cls);
  const selN=rows.filter(r=>CMP.sel[r.user]).length;
  const crit=(d.cfg.crit||[]),rw=(d.cfg.rewards||[]);
  return`<div class="wrap" style="padding-block:24px">${cHead(d,'')}
  <div class="row" style="margin:12px 0;gap:8px;flex-wrap:wrap">${cl.length?`<select class="sel-in" onchange="S.cls=this.value;CMP.sel={};render()"><option value="">Tất cả lớp</option>${cl.map(c=>`<option ${c===S.cls?'selected':''}>${esc(c)}</option>`).join('')}</select>`:''}<button class="btn ghost sm" data-cp="all">☑ Chọn tất cả</button><button class="btn ghost sm" data-cp="none">Bỏ chọn</button><button class="btn ghost sm" data-cp="reload">↻ Tải lại</button><span class="sp"></span>${S.isTA?'':'<button class="btn ghost sm" data-cp="set">⚙ Cài đặt</button><button class="btn danger sm" data-cp="reset">🔄 Reset mùa mới</button>'}</div>
  ${CMP.set&&!S.isTA?cSettings(d):''}
  <div class="card"><b style="font-size:1.1rem">✨ Chấm điểm nhanh</b> <span class="small muted">· tick học sinh bên dưới (đang chọn <b class="cp-sn">${selN}</b>), rồi bấm tiêu chí</span>
   <div style="margin:10px 0">${crit.map(c=>`<button class="btn sm ${c.p<0?'danger':''}" style="margin:3px" data-cp="crit|${esc(c.id)}">${esc(c.t)} ${c.p>0?'+':''}${c.p}</button>`).join('')||'<span class="muted small">Chưa có tiêu chí. Vào ⚙ Cài đặt để thêm.</span>'}</div>
   ${rw.length?`<div class="small muted">🎁 Đổi quà (trừ điểm):</div><div style="margin-top:4px">${rw.map(x=>`<button class="btn ghost sm" style="margin:3px" data-cp="gift|${esc(x.id)}">🎁 ${esc(x.t)} −${x.pts}</button>`).join('')}</div>`:''}</div>
  <div class="card" style="margin-top:14px"><b style="font-size:1.1rem">🏅 Bảng xếp hạng</b>${cPodium(rows,L)}
   ${rows.length?rows.map((r,i)=>{const lv=cLv(r.pts,L),nx=cNext(r.pts,L);return`<div class="cp-r"><label class="cp-ck"><input type="checkbox" data-cpk="${esc(r.user)}" ${CMP.sel[r.user]?'checked':''}></label><span class="cp-n">${i+1}</span>${cArt(lv,44)}<div class="cp-nm"><b>${esc(r.name)}</b><span class="small muted">${CLV[lv][0]} ${CLV[lv][1]}${r.cls?' · '+esc(r.cls):''}</span><div class="cp-prog sm"><i style="width:${nx.pct}%"></i></div></div><b class="cp-pt">${r.pts}đ</b><button class="btn sm" data-cp="q|${esc(r.user)}|1">＋1</button><button class="btn danger sm" data-cp="q|${esc(r.user)}|-1">－1</button></div>`}).join(''):'<p class="muted">Chưa có học sinh.</p>'}</div>${cLast(d)}</div>`}
function cSettings(d){const c=CMP.draft||(CMP.draft=JSON.parse(JSON.stringify({crit:d.cfg.crit,levels:d.cfg.levels,rewards:d.cfg.rewards,auto:d.cfg.auto})));
  const inp=(cls,v,ph,w)=>`<input class="${cls}" value="${esc(String(v))}" placeholder="${ph}" style="${w?'width:'+w:''}">`;
  return`<div class="card" style="margin-bottom:14px;border:2px solid var(--leaf)"><b style="font-size:1.1rem">⚙ Cài đặt Booster Camp</b>
  <div class="small muted" style="margin:10px 0 4px"><b>Tiêu chí cộng / trừ điểm</b> (điểm âm = trừ)</div>${c.crit.map((x,i)=>`<div class="row cp-set" style="gap:8px;margin:4px 0">${inp('cs-ct',x.t,'Tên tiêu chí')}${inp('cs-cp',x.p,'Điểm','72px')}<button class="btn ghost sm" data-cp="dcrit|${i}">Xóa</button></div>`).join('')}<button class="btn ghost sm" data-cp="acrit">+ Thêm tiêu chí</button>
  <div class="small muted" style="margin:14px 0 4px"><b>Điểm để lên cấp</b> (Trứng luôn từ 0)</div><div class="row" style="gap:8px;flex-wrap:wrap">${[1,2,3,4].map(i=>`<label class="small">${CLV[i][1]} từ <input class="cs-lv" type="number" min="1" value="${c.levels[i]}" style="width:76px"> đ</label>`).join('')}</div>
  <div class="small muted" style="margin:14px 0 4px"><b>Quà đổi</b></div>${c.rewards.map((x,i)=>`<div class="row cp-set" style="gap:8px;margin:4px 0">${inp('cs-rt',x.t,'Tên quà')}${inp('cs-rp',x.pts,'Điểm','72px')}<button class="btn ghost sm" data-cp="drw|${i}">Xóa</button></div>`).join('')}<button class="btn ghost sm" data-cp="arw">+ Thêm quà</button>
  <div class="small muted" style="margin:14px 0 4px"><b>Tự động cộng điểm</b> (0 = tắt)</div><div class="row" style="gap:12px;flex-wrap:wrap"><label class="small">Hoàn thành 1 bài giao: <input id="cs-aa" type="number" min="0" max="50" value="${c.auto.assign}" style="width:64px"> đ</label><label class="small">Nộp bài viết/ghi âm thầy giao: <input id="cs-at" type="number" min="0" max="50" value="${c.auto.task}" style="width:64px"> đ</label></div>
  <div class="row" style="margin-top:14px;gap:8px"><button class="btn" data-cp="save">Lưu cài đặt</button><button class="btn ghost" data-cp="set">Đóng</button></div></div>`}
function cRead(){const c=CMP.draft;if(!c||!document.querySelector('.cs-ct,.cs-lv'))return;
  c.crit=[...document.querySelectorAll('.cs-ct')].map((e,i)=>({id:(c.crit[i]||{}).id,t:e.value,p:+document.querySelectorAll('.cs-cp')[i].value||0}));
  const lv=[...document.querySelectorAll('.cs-lv')].map(e=>+e.value||0);if(lv.length===4)c.levels=[0].concat(lv);
  c.rewards=[...document.querySelectorAll('.cs-rt')].map((e,i)=>({id:(c.rewards[i]||{}).id,t:e.value,pts:+document.querySelectorAll('.cs-rp')[i].value||0}));
  const aa=document.getElementById('cs-aa'),at=document.getElementById('cs-at');if(aa)c.auto={assign:+aa.value||0,task:at?+at.value||0:c.auto.task}}
function cGive(users,d,why,btn){if(!users.length){toast('Hãy tick ít nhất một học sinh.');return}
  API.call('POST','camp/pts',{users,delta:d,why}).then(()=>{toast((d>0?'Đã cộng ':'Đã trừ ')+Math.abs(d)+' điểm cho '+users.length+' học sinh');cLoad(true)}).catch(e=>toast(e.message||'Chưa lưu được'))}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.cpk!==undefined){if(t.checked)CMP.sel[t.dataset.cpk]=1;else delete CMP.sel[t.dataset.cpk];const sn=document.querySelector('.cp-sn');if(sn)sn.textContent=Object.keys(CMP.sel).length}});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cp]');if(!t)return;e.preventDefault();
  const[act,a,b]=t.dataset.cp.split('|'),d=CMP.d;const rows=d?d.board.filter(r=>!S.cls||r.cls===S.cls):[];
  if(act==='all'){rows.forEach(r=>CMP.sel[r.user]=1);render();return}
  if(act==='none'){CMP.sel={};render();return}
  if(act==='reload'){cLoad(true);return}
  if(act==='set'){CMP.set=!CMP.set;CMP.draft=null;render();return}
  if(act==='crit'){const c=(d.cfg.crit||[]).find(x=>x.id===a);if(!c)return;cGive(rows.filter(r=>CMP.sel[r.user]).map(r=>r.user),c.p,c.t);return}
  if(act==='gift'){const g=(d.cfg.rewards||[]).find(x=>x.id===a);if(!g)return;const us=rows.filter(r=>CMP.sel[r.user]);if(!us.length){toast('Hãy tick học sinh cần đổi quà.');return}
    const low=us.filter(r=>r.pts<g.pts);if(low.length){toast(low.map(r=>r.name).join(', ')+' chưa đủ '+g.pts+' điểm.');return}
    askBox('Đổi “'+g.t+'” cho '+us.length+' học sinh (trừ '+g.pts+' điểm mỗi bạn)?','Đổi quà','🎁').then(ok=>{if(ok)cGive(us.map(r=>r.user),-g.pts,'Đổi quà: '+g.t)});return}
  if(act==='q'){cGive([a],+b,b>0?'Cộng nhanh':'Trừ nhanh');return}
  if(act==='reset'){askBox('Reset mùa mới: toàn bộ điểm của mọi học sinh về 0 (lưu top 3 mùa này). Không hoàn lại được. Chắc chắn chứ?','Reset','🔄').then(ok=>{if(ok)API.call('POST','camp/reset',{}).then(()=>{toast('Đã bắt đầu mùa mới');CMP.sel={};cLoad(true)}).catch(er=>toast(er.message))});return}
  if(act==='acrit'||act==='arw'||act==='dcrit'||act==='drw'){cRead();const c=CMP.draft;if(!c)return;
    if(act==='acrit')c.crit.push({t:'',p:1});else if(act==='arw')c.rewards.push({t:'',pts:30});else if(act==='dcrit')c.crit.splice(+a,1);else c.rewards.splice(+a,1);render();return}
  if(act==='save'){cRead();API.call('PUT','camp/cfg',CMP.draft).then(()=>{toast('Đã lưu cài đặt');CMP.set=false;CMP.draft=null;cLoad(true)}).catch(er=>toast(er.message||'Chưa lưu được'));return}
});
