(function(){
  'use strict';
  // Minutes after midnight, Stillwater time. 0 = Sunday.
  var H={0:[],1:[[600,1080]],2:[[600,1080]],3:[[600,1080]],4:[[600,1080]],5:[[600,1080]],6:[[540,1020]]};
  var KEY='concept-adrians-barber-studio';
  var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  function fmt(m){var h=Math.floor(m/60),mm=m%60,ap=h>=12&&h<24?'PM':'AM';h=h%12||12;return h+(mm?':'+(mm<10?'0':'')+mm:'')+' '+ap;}
  function status(d,m){
    var t=H[d]||[];
    for(var i=0;i<t.length;i++){
      if(m>=t[i][0]&&m<t[i][1])return{open:true,text:'Open now until '+fmt(t[i][1])};
      if(m<t[i][0])return{open:false,text:'Closed now. Opens today at '+fmt(t[i][0])};
    }
    for(var k=1;k<=7;k++){var dd=(d+k)%7;if(H[dd].length)return{open:false,text:'Closed now. Opens '+(k===1?'tomorrow':DAYS[dd])+' at '+fmt(H[dd][0][0])};}
    return{open:false,text:'Call for hours'};
  }
  // Stillwater (US Central) time without Intl, which is slow to start on phones.
  // DST: 2nd Sunday of March 08:00 UTC to 1st Sunday of November 07:00 UTC.
  function nthSunday(y,mo,nth,hUTC){var d=new Date(Date.UTC(y,mo,1));var first=(7-d.getUTCDay())%7+1;return Date.UTC(y,mo,first+7*(nth-1),hUTC);}
  function now(){
    var t=Date.now(),y=new Date(t).getUTCFullYear();
    var dst=t>=nthSunday(y,2,2,8)&&t<nthSunday(y,10,1,7);
    var c=new Date(t+(dst?-5:-6)*3600000);
    return{d:c.getUTCDay(),m:c.getUTCHours()*60+c.getUTCMinutes()};
  }
  window.hoursStatus=status;

  var n=now(),s=status(n.d,n.m);
  document.querySelectorAll('[data-status]').forEach(function(el){el.textContent=s.text;el.setAttribute('data-open',s.open);});
  var row=document.querySelector('tr[data-day="'+n.d+'"]');
  if(row){row.classList.add('is-today');row.setAttribute('aria-current','date');}

  // Concept notice
  var cb=document.getElementById('concept');
  if(cb){cb.querySelector('button').addEventListener('click',function(){
    document.documentElement.classList.add('concept-off');
    try{sessionStorage.setItem(KEY,'off');}catch(e){}
    var b=document.querySelector('.brand');if(b)b.focus();
  });}

  // Sticky phone bar appears once the hero buttons scroll away
  var bar=document.querySelector('.bar'),ha=document.getElementById('hero-actions');
  if(bar&&ha&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){bar.classList.toggle('show',!es[0].isIntersecting);}).observe(ha);
  }else if(bar){bar.classList.add('show');}

  // Map facade: nothing loads from Google until the visitor asks
  var btn=document.querySelector('[data-map-src]');
  if(btn){
    var box=btn.closest('.map'),msg=box.querySelector('.map-msg'),label=btn.querySelector('.map-label'),timer;
    btn.addEventListener('click',function(){
      if(box.classList.contains('is-loading')||box.classList.contains('is-loaded'))return;
      box.classList.remove('is-error');
      box.classList.add('is-loading');
      btn.setAttribute('aria-busy','true');
      label.textContent='Loading map…';
      msg.textContent='Loading map…';
      var f=document.createElement('iframe');
      f.title=btn.getAttribute('data-map-title');
      f.width='600';f.height='450';
      f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
      f.addEventListener('load',function(){
        clearTimeout(timer);
        box.classList.remove('is-loading');
        box.classList.add('is-loaded');
        btn.removeAttribute('aria-busy');
        btn.hidden=true;
        msg.textContent='Map loaded.';
        f.focus();
      });
      timer=setTimeout(function(){
        if(box.classList.contains('is-loaded'))return;
        box.classList.remove('is-loading');
        box.classList.add('is-error');
        btn.removeAttribute('aria-busy');
        label.textContent='Try the map again';
        msg.textContent='The map didn’t load. Check your connection, or use Get directions.';
        if(f.parentNode)f.parentNode.removeChild(f);
      },15000);
      f.src=btn.getAttribute('data-map-src');
      box.appendChild(f);
    });
  }
})();
