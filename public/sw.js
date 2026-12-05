/* MR.LONG's ENGLISH HOUSE: nhận thông báo đẩy. Không lưu trang vào bộ nhớ tạm để luôn thấy bản mới. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
async function hashEp(ep){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ep));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)}
self.addEventListener('push',e=>{e.waitUntil((async()=>{
  let msgs=[];
  try{
    let ev=e.data?e.data.json():null;
    if(ev&&ev.title)msgs=[ev];
  }catch(_){}
  if(!msgs.length){
    try{
      const sub=await self.registration.pushManager.getSubscription();
      if(sub){const r=await fetch('/api/push/inbox/'+await hashEp(sub.endpoint),{cache:'no-store'});if(r.ok)msgs=(await r.json()).msgs||[]}
    }catch(_){}
  }
  if(!msgs.length)msgs=[{title:"MR.LONG's ENGLISH HOUSE",body:'Bạn có thông báo mới.',url:'/'}];
  await Promise.all(msgs.map(m=>self.registration.showNotification(m.title||"MR.LONG's ENGLISH HOUSE",{body:m.body||'',icon:'/pwa/icon-192.png',badge:'/pwa/icon-192.png',tag:'ml-'+(m.t||Date.now()),data:{url:m.url||'/'}})));
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'/';
  e.waitUntil((async()=>{const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of all){if('focus' in c){try{await c.focus();if('navigate' in c)await c.navigate(url);return}catch(_){}}}
    if(self.clients.openWindow)await self.clients.openWindow(url)})())});
