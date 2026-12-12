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

  /* Open status, computed in Stillwater time. Minutes after midnight, index 0 = Sunday. Daily 10:30 AM to 9 PM. */
  var H=[[630,1260],[630,1260],[630,1260],[630,1260],[630,1260],[630,1260],[630,1260]];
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
    var n=local(d),t=H[n.day];
    if(t&&n.min>=t[0]&&n.min<t[1]) return {open:true,day:n.day,board:"OPEN TIL "+fmt(t[1]),text:(t[1]-n.min<=30?"Open now, closing at ":"Open now until ")+fmt(t[1])};
    if(t&&n.min<t[0]) return {open:false,day:n.day,board:"OPENS "+fmt(t[0]),text:"Closed now. Opens today at "+fmt(t[0])};
    for(var i=1;i<=7;i++){var k=(n.day+i)%7;if(H[k]) return {open:false,day:n.day,board:"OPENS "+fmt(H[k][0]),text:"Closed now. Opens "+(i===1?"tomorrow":DAYS[k])+" at "+fmt(H[k][0])};}
    return {open:false,day:n.day,board:"CALL US",text:"Call for hours"};
  }
  window.__status=status;
  function tiles(el,txt){
    if(el.getAttribute("data-shown")===txt) return;
    el.textContent="";el.setAttribute("data-shown",txt);
    for(var i=0;i<txt.length;i++){var s=document.createElement("span");if(txt[i]===" ")s.className="sp";else s.textContent=txt[i];el.appendChild(s);}
  }
  var el=document.getElementById("status"),live=document.getElementById("board-live");
  function paint(){
    var s=status(new Date());
    if(el.textContent!==s.text) el.textContent=s.text;
    tiles(live,s.board);
    document.body.classList.toggle("is-open",s.open);
    var rows=document.querySelectorAll("#hours-rows tr");
    for(var j=0;j<rows.length;j++){var on=+rows[j].getAttribute("data-d")===s.day;rows[j].classList.toggle("today",on);if(on)rows[j].setAttribute("aria-current","date");else rows[j].removeAttribute("aria-current");}
  }
  try{
    var lines=document.querySelectorAll(".line[data-t]");
    for(var i=0;i<lines.length;i++) tiles(lines[i],lines[i].getAttribute("data-t"));
    setTimeout(function(){try{paint();setInterval(paint,60000);}catch(e){}},0);
  }catch(e){/* keep the "Hours below" fallback */}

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
