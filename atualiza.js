/* Avisa quando uma versão nova do BTLOG foi publicada e oferece atualizar. Em telas de TV (baia, controle central) atualiza sozinho quando ninguém está mexendo. */
(function(){'use strict';
  var base=null,avisado=false,ultToque=Date.now(),url=location.pathname;
  ['keydown','pointerdown','touchstart'].forEach(function(e){addEventListener(e,function(){ultToque=Date.now()},{passive:true,capture:true})});
  function marca(){return fetch(url+'?_='+Date.now(),{method:'HEAD',cache:'no-store'}).then(function(r){return r.ok?(r.headers.get('etag')||r.headers.get('last-modified')||''):''}).catch(function(){return ''})}
  function tv(){return /^#(baia-|controle|tv)/.test(location.hash)}
  function aplica(){try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update()}).catch(function(){})}catch(e){}location.reload()}
  function avisa(){if(avisado)return;avisado=true;var d=document.createElement('div');d.setAttribute('role','status');
    d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));z-index:99999;background:#1d4ed8;color:#fff;border-radius:12px;padding:10px 12px 10px 16px;font:600 14px system-ui,-apple-system,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.45);display:flex;gap:12px;align-items:center;max-width:calc(100vw - 24px)';
    var s=document.createElement('span');s.textContent='Nova versão do BTLOG disponível';var b=document.createElement('button');b.type='button';b.textContent='Atualizar agora';b.style.cssText='border:0;border-radius:9px;padding:9px 13px;background:#fff;color:#1d4ed8;font:700 14px system-ui,sans-serif;cursor:pointer;white-space:nowrap';b.onclick=aplica;d.appendChild(s);d.appendChild(b);document.body.appendChild(d);
    setInterval(function(){if(tv()&&Date.now()-ultToque>90000)aplica()},20000)}
  function confere(){if(avisado||document.hidden)return;marca().then(function(m){if(!m)return;if(base===null){base=m;return}if(m!==base)avisa()})}
  setTimeout(confere,4000);setInterval(confere,180000);document.addEventListener('visibilitychange',function(){if(!document.hidden)confere()});
})();
