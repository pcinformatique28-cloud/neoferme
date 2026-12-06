/* Neoferme — notifications PRO : sonnerie, vibration par type, volume, ne pas déranger (vibration : Android seulement) */
(function(){
  'use strict';
  var ID='neoferme',NAME='Neoferme',ICON='assets/icone-192.png',KEY=ID+'_notif_pro';
  function def(){return{sound:true,vibration:true,volume:65,dnd:{on:false,from:'22:00',to:'07:00'}};}
  function load(){try{var s=JSON.parse(localStorage.getItem(KEY)||'{}'),d=def();return{sound:s.sound!==false,vibration:s.vibration!==false,volume:typeof s.volume==='number'?s.volume:d.volume,dnd:{on:!!(s.dnd&&s.dnd.on),from:(s.dnd&&s.dnd.from)||d.dnd.from,to:(s.dnd&&s.dnd.to)||d.dnd.to}};}catch(e){return def();}}
  var S=load();
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
    try{if('serviceWorker' in navigator&&window.caches){navigator.serviceWorker.ready.then(function(reg){return caches.open(ID+'-notif-settings').then(function(c){return c.put(reg.scope+'__notif_settings__',new Response(JSON.stringify(S),{headers:{'Content-Type':'application/json'}}));});}).catch(function(){});}}catch(e){}
  }
  function mins(h){var p=String(h||'0:0').split(':');return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0);}
  function inDnd(){if(!S.dnd.on)return false;var d=new Date(),n=d.getHours()*60+d.getMinutes(),a=mins(S.dnd.from),b=mins(S.dnd.to);return a<=b?(n>=a&&n<b):(n>=a||n<b);}
  function vol(){return Math.max(0.02,Math.min(0.5,S.volume/100*0.35));}
  var VIB={message:[120,60,120],ami:[100,50,100,50,200],paiement:[80,40,80,40,240],alert:[300,100,300,100,300,100,500],'default':[200,100,200]};
  var NOTES={message:[[880,.08,0],[1100,.1,.1],[880,.08,.22]],ami:[[523,.1,0],[659,.1,.12],[784,.15,.25]],paiement:[[440,.05,0],[880,.05,.07],[1320,.12,.15],[880,.08,.3]],alert:[[330,.15,0],[330,.15,.18],[330,.15,.36],[523,.25,.55]],'default':[[660,.07,0],[880,.12,.1]]};
  function typeDe(t){t=String(t||'').toLowerCase();if(/urgent|alerte|alert/.test(t))return'alert';if(/paiement|payment|abonnement/.test(t))return'paiement';if(/message|chat/.test(t))return'message';if(/like|aim[eé]|ami|invit/.test(t))return'ami';return'default';}
  function mode(type){var calme=inDnd()&&type!=='alert';return{sound:S.sound&&!calme,vib:S.vibration&&!calme};}
  var ctx=null;
  function unlock(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();}catch(e){}}
  document.addEventListener('touchstart',unlock,{passive:true});document.addEventListener('click',unlock);
  function jouer(type,sansVib){
    type=NOTES[type]?type:'default';var m=mode(type);
    if(m.vib&&!sansVib&&navigator.vibrate){try{navigator.vibrate(VIB[type]);}catch(e){}}
    if(!m.sound)return;
    try{unlock();if(!ctx)return;NOTES[type].forEach(function(n){var o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.type=type==='alert'?'sawtooth':'sine';var t=ctx.currentTime+n[2];o.frequency.setValueAtTime(n[0],t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol(),t+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+n[1]);o.start(t);o.stop(t+n[1]+0.02);});}catch(e){}
  }
  function afficher(titre,corps,url){
    var type=typeDe(titre+' '+corps),m=mode(type);
    if(!('Notification' in window)||Notification.permission!=='granted'){jouer(type);return;}
    if(!('serviceWorker' in navigator)){try{new Notification(titre,{body:corps});}catch(e){}jouer(type);return;}
    var ready=Promise.race([navigator.serviceWorker.ready,new Promise(function(_,r){setTimeout(r,1500);})]);
    ready.then(function(reg){
      var o={body:corps,badge:ICON||undefined,icon:ICON||undefined,tag:ID+'-'+type,renotify:true,data:{url:url||'./'}};
      if(m.vib)o.vibrate=VIB[type];
      if(!m.sound&&!m.vib)o.silent=true;
      return reg.showNotification(titre,o);
    }).then(function(){jouer(type,true);}).catch(function(){try{new Notification(titre,{body:corps});}catch(e){}jouer(type);});
  }
  window.appNotif={jouer:jouer,afficher:afficher,mode:mode,type:typeDe};
  /* ---------- réglages ---------- */
  function row(l,s,c){return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #eee;"><div><div style="font-weight:700;font-size:14px;">'+l+'</div><div style="font-size:12px;color:#666;">'+s+'</div></div>'+c+'</div>';}
  function chk(id,on){return '<input type="checkbox" id="'+id+'"'+(on?' checked':'')+' style="transform:scale(1.4);accent-color:#0f766e;">';}
  var BS='flex:1;padding:11px 6px;border-radius:12px;border:0;background:#0f766e;color:#fff;font-weight:700;font-size:12.5px;';
  function perm(){
    var d=document.getElementById('nprPerm');if(!d)return;
    if(!('Notification' in window)){d.style.color='#b45309';d.textContent="📱 iPhone : ajoutez d'abord l'appli à l'écran d'accueil (Partager → Sur l'écran d'accueil).";}
    else if(Notification.permission==='denied'){d.style.color='#b91c1c';d.textContent="🚫 Notifications bloquées : touchez le cadenas près de l'adresse → Autorisations → Notifications → Autoriser.";}
    else if(Notification.permission==='default'){d.style.color='#b45309';d.textContent='🔔 Notifications pas encore activées : touchez « Activer ».';}
    else{d.style.color='#047857';d.textContent='✅ Notifications autorisées.';}
  }
  function panel(){
    var el=document.createElement('div');el.id='nprPanel';
    el.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:85vh;overflow:auto;background:#fff;color:#111;z-index:99991;border-radius:18px 18px 0 0;padding:16px 16px 22px;box-shadow:0 -6px 30px rgba(0,0,0,.35);font-family:system-ui,sans-serif;';
    el.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:16px;">🔔 Notifications — '+NAME+'</strong><button type="button" id="nprClose" style="border:0;background:none;font-size:20px;">✕</button></div><div id="nprPerm" style="font-size:12px;margin:8px 0;"></div>'
      +row('🔊 Sonnerie','Son quand l\'appli est ouverte',chk('nprSound',S.sound))
      +row('📳 Vibration','Android uniquement',chk('nprVib',S.vibration))
      +row('🔉 Volume','<input type="range" id="nprVol" min="10" max="100" value="'+S.volume+'" style="width:140px;accent-color:#0f766e;">','')
      +row('🌙 Ne pas déranger','Sauf alertes urgentes',chk('nprDnd',S.dnd.on))
      +row('De / À','<span><input type="time" id="nprFrom" value="'+S.dnd.from+'"> <input type="time" id="nprTo" value="'+S.dnd.to+'"></span>','')
      +'<div style="display:flex;gap:8px;margin-top:12px;"><button type="button" id="nprAct" style="'+BS+'">🔔 Activer</button><button type="button" id="nprT1" style="'+BS+'">▶ Son</button><button type="button" id="nprT2" style="'+BS+'">📲 Test notif</button></div>';
    el.addEventListener('change',function(e){var t=e.target.id;
      if(t==='nprSound')S.sound=e.target.checked;else if(t==='nprVib'){S.vibration=e.target.checked;if(S.vibration&&navigator.vibrate)try{navigator.vibrate(120);}catch(x){}}
      else if(t==='nprDnd')S.dnd.on=e.target.checked;else if(t==='nprFrom')S.dnd.from=e.target.value;else if(t==='nprTo')S.dnd.to=e.target.value;
      save();});
    el.addEventListener('input',function(e){if(e.target.id==='nprVol'){S.volume=parseInt(e.target.value,10)||65;save();}});
    el.addEventListener('click',function(e){var t=e.target.id;
      if(t==='nprClose')el.remove();
      if(t==='nprT1')jouer('default');
      if(t==='nprAct'&&('Notification' in window))Notification.requestPermission().then(perm);
      if(t==='nprT2'){
        if(!('Notification' in window)){alert("Notifications non disponibles sur cet appareil.");return;}
        if(Notification.permission!=='granted'){Notification.requestPermission().then(function(p){perm();if(p==='granted')afficher(NAME+' 🔔','Test de notification — tout fonctionne !');});return;}
        afficher(NAME+' 🔔','Test de notification — tout fonctionne !');
      }
    });
    return el;
  }
  function ui(){
    if(!document.body||document.getElementById('nprBtn'))return;
    var b=document.createElement('button');b.id='nprBtn';b.type='button';b.setAttribute('aria-label','Notifications');b.textContent='🔔';
    b.style.cssText='position:fixed;right:12px;bottom:84px;width:42px;height:42px;border-radius:50%;border:0;background:#0f766e;color:#fff;font-size:19px;box-shadow:0 2px 10px rgba(0,0,0,.3);z-index:99990;opacity:.9;';
    b.onclick=function(){var p=document.getElementById('nprPanel');if(p){p.remove();return;}document.body.appendChild(panel());perm();};
    document.body.appendChild(b);
  }
  setInterval(ui,2000);ui();
  if('serviceWorker' in navigator){navigator.serviceWorker.getRegistration().then(function(r){if(!r)navigator.serviceWorker.register('./sw.js').catch(function(){});}).catch(function(){});}
  save();
})();
