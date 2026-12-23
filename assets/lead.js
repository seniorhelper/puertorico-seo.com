/* Lead capture: spam layers + own lead server. Endpoint is assembled at submit time, never present in markup. */
(function(){
  'use strict';
  var D=document;
  function endpoint(){return ['https://clients','.eyetoad.com','/lead/','send.php'].join('');}
  function es(){return (D.documentElement.getAttribute('lang')||'en').toLowerCase().indexOf('es')===0;}
  var MSG={
    en:{req:'Please fill in every required field before sending.',wait:'Please take a moment to review your message, then send again.',fail:'We could not confirm that your message went through. Please call 1-800-481-8638.',sending:'Sending…'},
    es:{req:'Por favor completa todos los campos requeridos antes de enviar.',wait:'Revisa tu mensaje un momento y vuelve a enviarlo.',fail:'No pudimos confirmar el envío. Por favor llama al 1-800-481-8638.',sending:'Enviando…'}
  };
  function t(k){return (es()?MSG.es:MSG.en)[k];}
  var SPAM=['viagra','casino','crypto','bitcoin','payday','loan offer','backlink','link building','guest post','http://','https://','.ru','.cn','click here','free money','best rates','make money','earn extra','telegram','whatsapp group'];
  /* The visitor's own website field may hold a web address; it still gets every other check. */
  function siteOnly(v){return (v||'').replace(/https?:\/\//gi,'').replace(/\.(ru|cn)\b/gi,'');}
  function spammy(s){s=(s||'').toLowerCase();for(var i=0;i<SPAM.length;i++){if(s.indexOf(SPAM[i])>-1)return true;}return false;}
  function automated(s){s=s||'';if(/[Ѐ-ӿ一-鿿؀-ۿ]/.test(s))return true;if(s.length>1200)return true;return false;}
  var TRAPS=['_honey','winnie','contact_email_confirm','website_url'];

  /* mailto assembled in the browser for bot-protected links */
  D.addEventListener('click',function(ev){
    var a=ev.target&&ev.target.closest?ev.target.closest('a.eml'):null;if(!a)return;
    var u,d;try{u=atob(a.getAttribute('data-a'));d=atob(a.getAttribute('data-b'));}catch(x){return;}
    ev.preventDefault();window.location.href='mai'+'lto:'+u+String.fromCharCode(64)+d+(a.getAttribute('data-q')||'');
  });

  function init(form){
    var started=Date.now();
    var jc=form.querySelector('.js-check');if(jc)jc.value='human-js-ok';
    var ts=form.querySelector('input[name="_t"]');if(ts)ts.value=started;
    var box=form.closest('[data-lead-box]')||form.parentNode;
    var ok=box.querySelector('[data-lead-ok]');
    var err=form.querySelector('[data-lead-err]');
    function say(m){if(err){err.textContent=m;err.hidden=false;}}
    function clear(){if(err){err.textContent='';err.hidden=true;}}
    form.addEventListener('submit',function(e){
      e.preventDefault();clear();
      for(var i=0;i<TRAPS.length;i++){var f=form.querySelector('input[name="'+TRAPS[i]+'"]');if(f&&f.value.trim()!=='')return false;}
      var j=form.querySelector('.js-check');if(!j||j.value!=='human-js-ok')return false;
      if(!form.checkValidity()){say(t('req'));if(form.reportValidity)form.reportValidity();return false;}
      if((Date.now()-started)/1000<4){say(t('wait'));return false;}
      var text='';Array.prototype.forEach.call(form.querySelectorAll('input[type=text],input[type=email],input[type=tel],input[type=url],textarea,select'),function(el){if(TRAPS.indexOf(el.name)<0)text+=' '+(el.name==='website'?siteOnly(el.value):el.value);});
      if(spammy(text)||automated(text))return false;
      var data=new FormData(form);
      TRAPS.forEach(function(k){data.delete(k);});
      var fn=data.get('first_name'),ln=data.get('last_name');
      if(fn!==null&&!data.get('name')){data.set('name',((fn||'')+' '+(ln||'')).trim());}
      var extra=[];
      ['business','business_name','business_type','city','website','service_interest','customers_per_week'].forEach(function(k){var v=data.get(k);if(v)extra.push(k.replace(/_/g,' ')+': '+v);});
      var msg=(data.get('message')||'');
      if(extra.length)data.set('message',(msg?msg+'\n\n':'')+extra.join(' | '));
      if(!data.get('phone')){var w=data.get('whatsapp');if(w)data.set('phone',w);}
      var host=location.hostname.replace(/^www\./,'');
      data.set('site',host);data.set('page',location.pathname.slice(0,300));
      data.set('_subject','New lead - '+host);
      data.set('lead_device',window.innerWidth<760?'phone':'desktop');
      var btn=form.querySelector('[type=submit]');var html=btn?btn.innerHTML:'';
      if(btn){btn.disabled=true;btn.textContent=t('sending');}
      fetch(endpoint(),{method:'POST',body:data,headers:{'Accept':'application/json'},credentials:'omit'})
        .then(function(r){return r.json().catch(function(){return {};}).then(function(o){if(!r.ok||!o||!o.ok)throw new Error('x');});})
        .then(function(){form.hidden=true;form.style.display='none';if(ok){ok.hidden=false;ok.style.display='block';}})
        .catch(function(){if(btn){btn.disabled=false;btn.innerHTML=html;}say(t('fail'));});
      return false;
    });
  }
  Array.prototype.forEach.call(D.querySelectorAll('form[data-lead]'),init);
})();
