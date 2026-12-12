(function(){
  "use strict";

  /* Concept notice: dismiss for this visit */
  var note=document.getElementById("concept"),noteX=document.getElementById("concept-x");
  try{if(sessionStorage.getItem("concept-dismissed")==="1")note.hidden=true;}catch(e){}
  noteX.addEventListener("click",function(){
    note.hidden=true;
    try{sessionStorage.setItem("concept-dismissed","1");}catch(e){}
    var main=document.getElementById("main");if(main)main.focus({preventScroll:true});
  });

  /* Open status, computed in Stillwater time. Minutes after midnight, index 0 = Sunday. Sun-Thu 10 AM-9 PM, Fri-Sat 10 AM-10 PM. */
  var H=[[600,1260],[600,1260],[600,1260],[600,1260],[600,1260],[600,1320],[600,1320]];
  var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function fmt(m){var h=Math.floor(m/60)%24,mm=m%60,ap=h>=12?"PM":"AM";h=h%12||12;return h+(mm?":"+(mm<10?"0":"")+mm:"")+" "+ap;}
  var FMT=null;
  function local(d){
    var p={};
    FMT=FMT||new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"short",hour:"numeric",minute:"numeric",hourCycle:"h23"});
    FMT.formatToParts(d).forEach(function(x){p[x.type]=x.value;});
    return {day:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday),min:(parseInt(p.hour,10)%24)*60+parseInt(p.minute,10)};
  }
  function status(d){
    var n=local(d),t=H[n.day],r={day:n.day,min:n.min,hours:t};
    if(t&&n.min>=t[0]&&n.min<t[1]){r.open=true;r.text=(t[1]-n.min<=30?"Open now, closing at ":"Open now until ")+fmt(t[1]);r.f=(n.min-t[0])/(t[1]-t[0]);return r;}
    r.open=false;
    if(t&&n.min<t[0]){r.text="Closed now. Opens today at "+fmt(t[0]);r.f=0;return r;}
    r.f=1;
    for(var i=1;i<=7;i++){var k=(n.day+i)%7;if(H[k]){r.text="Closed now. Opens "+(i===1?"tomorrow":DAYS[k])+" at "+fmt(H[k][0]);return r;}}
    r.text="Call for hours";return r;
  }
  window.__status=status;
  var el=document.getElementById("status");
  function paint(){
    var s=status(new Date()),t=s.hours;
    if(el.textContent!==s.text) el.textContent=s.text;
    document.body.classList.toggle("is-open",s.open);
    /* sun position on the arc: center (200,200), radius 170 */
    var a=Math.PI*(1-s.f),x=200+170*Math.cos(a),y=200-170*Math.sin(a);
    if(!s.open){x=s.f<.5?62:338;y=214;} /* set at the horizon, at the near end */
    document.getElementById("sun").setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")");
    document.getElementById("done").setAttribute("stroke-dasharray",(s.open?s.f*100:(s.f>=1?100:0)).toFixed(1)+" 100");
    if(t){document.getElementById("dial-t").textContent="Today’s hours, "+fmt(t[0])+" to "+fmt(t[1])+", drawn as the sun’s path";document.getElementById("t-open").textContent=fmt(t[0]);document.getElementById("t-close").textContent=fmt(t[1]);}
    var rows=document.querySelectorAll("#hours-rows tr");
    for(var j=0;j<rows.length;j++){var on=+rows[j].getAttribute("data-d")===s.day;rows[j].classList.toggle("today",on);if(on)rows[j].setAttribute("aria-current","date");else rows[j].removeAttribute("aria-current");}
  }
  setTimeout(function(){try{paint();setInterval(paint,60000);}catch(e){/* keep the "Hours below" fallback */}},0);

  /* Sticky mobile bar appears once the hero buttons scroll away */
  var bar=document.getElementById("mbar"),cta=document.getElementById("hero-actions");
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(e){bar.classList.toggle("show",!e[0].isIntersecting);}).observe(cta);
  }else{bar.classList.add("show");}

  /* Map facade: nothing loads from Google until the visitor asks */
  var map=document.getElementById("map"),btn=document.getElementById("map-btn"),msg=document.getElementById("map-msg");
  btn.addEventListener("click",function(){
    if(map.classList.contains("is-loading")||map.classList.contains("is-loaded")) return;
    map.classList.remove("is-failed");map.classList.add("is-loading");
    btn.setAttribute("aria-disabled","true");
    btn.querySelector(".label").textContent="Loading map…";
    msg.textContent="Loading map…";
    var f=document.createElement("iframe");
    f.title=map.getAttribute("data-title");
    f.src=map.getAttribute("data-src");
    f.width="600";f.height="400";
    f.setAttribute("referrerpolicy","strict-origin-when-cross-origin");
    var timer=setTimeout(function(){
      if(map.classList.contains("is-loaded")) return;
      map.classList.remove("is-loading");map.classList.add("is-failed");
      btn.removeAttribute("aria-disabled");
      btn.querySelector(".label").textContent="Try the map again";
      msg.textContent="The map didn’t load. Use Get directions instead, or try again.";
      if(f.parentNode) f.parentNode.removeChild(f);
    },15000);
    f.addEventListener("load",function(){
      clearTimeout(timer);
      map.classList.remove("is-loading","is-failed");map.classList.add("is-loaded");
      msg.textContent="Map loaded.";
      f.focus();
    });
    map.appendChild(f);
  });
})();
