(function(){
  "use strict";

  // Concept notice: dismissed for this browser session.
  var notice=document.getElementById("notice");
  try{if(sessionStorage.getItem("conceptNoticeDismissed")==="1")notice.hidden=true;}catch(e){}
  notice.querySelector("button").addEventListener("click",function(){
    notice.hidden=true;
    try{sessionStorage.setItem("conceptNoticeDismissed","1");}catch(e){}
    document.querySelector(".mark").focus();
  });

  // Mobile bar only once the hero buttons scroll away.
  var mbar=document.getElementById("mbar"),ha=document.getElementById("heroActions");
  if("IntersectionObserver" in window){
    new IntersectionObserver(function(es){mbar.classList.toggle("away",es[0].isIntersecting);}).observe(ha);
  }

  // Hours by weekday, 0 = Sunday. [open, close] in minutes after midnight, Central Time.
  var H=[null,null,[600,1020],[600,1020],[600,1020],[600,1020],[600,1020]];
  var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function fmt(m){var h=Math.floor(m/60),mm=m%60,ap=h>=12?"PM":"AM";h=h%12||12;return h+(mm?":"+(mm<10?"0":"")+mm:"")+" "+ap;}
  function status(d,m){
    var t=H[d];
    if(t&&m>=t[0]&&m<t[1])return{open:true,text:"Open now until "+fmt(t[1])};
    if(t&&m<t[0])return{open:false,text:"Closed now. Opens today at "+fmt(t[0])};
    for(var i=1;i<=7;i++){var n=(d+i)%7;if(H[n])return{open:false,text:"Closed now. Opens "+(i===1?"tomorrow":DAYS[n])+" at "+fmt(H[n][0])};}
    return{open:false,text:"Call for hours"};
  }
  function nowCT(){
    var p=new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"short",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date()),o={};
    p.forEach(function(x){o[x.type]=x.value;});
    return{d:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(o.weekday),m:(+o.hour%24)*60+(+o.minute)};
  }
  function paint(){
    var n=nowCT(),s=status(n.d,n.m),el=document.getElementById("status"),sp=el.querySelector("span");
    el.className="status"+(s.open?" open":"");
    if(sp.textContent!==s.text)sp.textContent=s.text;
    var rows=document.querySelectorAll("#hours tr");
    for(var i=0;i<rows.length;i++){rows[i].classList.toggle("today",+rows[i].getAttribute("data-d")===n.d);}
  }
  try{paint();setInterval(paint,60000);}catch(e){}

  // Map facade: nothing is requested from Google until the visitor asks for the map.
  var map=document.getElementById("map"),btn=document.getElementById("mapBtn"),note=document.getElementById("mapNote");
  if(map&&btn){
    var label=btn.querySelector("span"),timer=null;
    btn.addEventListener("click",function(){
      if(btn.disabled)return;
      btn.disabled=true;btn.setAttribute("aria-busy","true");
      label.textContent="Loading map…";
      note.textContent="Loading the map from Google…";
      var old=map.querySelector("iframe");if(old)old.parentNode.removeChild(old);
      var f=document.createElement("iframe");
      f.title=btn.getAttribute("data-title");
      f.width="600";f.height="400";
      f.setAttribute("referrerpolicy","strict-origin-when-cross-origin");
      f.addEventListener("load",function(){
        clearTimeout(timer);
        map.classList.add("loaded");
        btn.removeAttribute("aria-busy");
        f.focus();
      });
      timer=setTimeout(function(){
        if(map.classList.contains("loaded"))return;
        btn.disabled=false;btn.removeAttribute("aria-busy");
        label.textContent="Try the map again";
        note.textContent="The map didn’t load. Check your connection, or use Get directions.";
      },12000);
      f.src=btn.getAttribute("data-src");
      map.insertBefore(f,map.firstChild);
    });
  }
})();
