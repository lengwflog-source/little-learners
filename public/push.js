/* Cài app ra màn hình chính + thông báo đẩy */
(function(){
  var P={ready:false,on:false,busy:false,synced:'',msg:''};
  var ua=navigator.userAgent||'';
  var IOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var STANDALONE=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  var CAN=('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
  if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}
  function b64(k){var p='='.repeat((4-k.length%4)%4),s=(k+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(s),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
  function rerender(){try{render()}catch(e){}}
  async function init(){
    if(P.ready||!CAN||!S.user)return;P.ready=true;
    try{
      var reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
      if(sub&&Notification.permission==='granted'){P.on=true;
        if(P.synced!==S.user.username){P.synced=S.user.username;try{await API.call('POST','push/sub',{sub:sub.toJSON()})}catch(e){}}}
      else P.on=false;
    }catch(e){}
    rerender();
  }
  async function enable(){
    if(P.busy)return;P.busy=true;P.msg='';rerender();
    try{
      var perm=await Notification.requestPermission();
      if(perm!=='granted'){P.msg='Bạn chưa cho phép thông báo. Hãy vào Cài đặt của máy để bật lại cho trang này.';return}
      var reg=await navigator.serviceWorker.ready,k=await API.call('GET','push/key');
      var sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(k.key)});
      await API.call('POST','push/sub',{sub:sub.toJSON()});
      P.on=true;P.synced=S.user.username;
      try{reg.showNotification("MR.LONG's ENGLISH HOUSE",{body:'Đã bật thông báo thành công 🎉',icon:'/pwa/icon-192.png',tag:'ml-test'})}catch(e){}
    }catch(e){P.msg='Không bật được thông báo: '+(e&&e.message||'lỗi')}
    finally{P.busy=false;rerender()}
  }
  async function disable(){
    if(P.busy)return;P.busy=true;rerender();
    try{var reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
      if(sub){try{await API.call('POST','push/unsub',{endpoint:sub.endpoint})}catch(e){}await sub.unsubscribe()}
      P.on=false;P.synced=''}catch(e){}
    P.busy=false;rerender();
  }
  window.pushCard=function(){
    if(!S.user)return'';
    if(IOS&&!STANDALONE)return'<div class="wrap"><div class="banner">📲 <b>Cài app ra màn hình chính để nhận thông báo:</b> mở trang này bằng <b>Safari</b>, bấm nút <b>Chia sẻ</b> (hình ô vuông có mũi tên), chọn <b>Thêm vào Màn hình chính</b>, rồi mở app từ icon vừa tạo và bấm <b>Bật thông báo</b>.</div></div>';
    if(!CAN)return'';
    init();
    if(!P.ready)return'';
    var m=P.msg?'<div class="small" style="margin-top:6px;color:#b3261e">'+esc(P.msg)+'</div>':'';
    if(P.on)return'<div class="wrap"><div class="small muted" style="padding:2px 0 8px">🔔 Máy này đang nhận thông báo. <a href="#" data-pushact="off">Tắt</a></div></div>';
    if(Notification.permission==='denied')return'<div class="wrap"><div class="banner">🔕 Thông báo đang bị chặn trên máy này. Hãy vào <b>Cài đặt</b> của trình duyệt/máy, cho phép thông báo với trang này rồi tải lại.</div></div>';
    return'<div class="wrap"><div class="banner">🔔 <b>Nhận thông báo ngay trên điện thoại</b> khi có bài mới, nhận xét hoặc tin nhắn. <button class="btn sm" data-pushact="on"'+(P.busy?' disabled':'')+'>Bật thông báo</button>'+m+'</div></div>';
  };
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-pushact]');if(!t)return;e.preventDefault();e.stopPropagation();
    if(t.dataset.pushact==='on')enable();else disable()},true);
  window.pushReset=function(){P.ready=false;P.on=false;P.synced=''};
})();
