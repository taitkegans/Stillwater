(function(){
  "use strict";

  // Concept notice
  var bar=document.getElementById("concept");
  document.getElementById("concept-x").addEventListener("click",function(){
    bar.hidden=true;
    try{sessionStorage.setItem("conceptDismissed","1");}catch(e){}
  });

  // Open status: W 6th Ave truck only (the other two spots have no published hours).
  // Minutes after midnight, 0 = Sunday.
  var HOURS={0:[660,1200],1:null,2:[660,1200],3:[660,1200],4:[660,1200],5:[660,1200],6:[660,1200]};
  var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var WHO="The W 6th Ave truck";
  function fmt(m){var h=Math.floor(m/60),mm=m%60,ap=h>=12?"PM":"AM";h=h%12||12;return h+(mm?":"+String(mm).padStart(2,"0"):"")+" "+ap;}
  function status(day,min){
    var t=HOURS[day];
    if(t&&min>=t[0]&&min<t[1]) return {open:true,text:WHO+" is open now until "+fmt(t[1])};
    if(t&&min<t[0]) return {open:false,text:WHO+" opens today at "+fmt(t[0])};
    for(var k=1;k<=7;k++){var d=(day+k)%7;if(HOURS[d]){
      var when=k===1?"tomorrow":DAYS[d];
      return {open:false,text:WHO+(t?" is closed for the day. ":" is closed today. ")+"Opens "+when+" at "+fmt(HOURS[d][0])};}}
    return {open:false,text:"Call for hours"};
  }
  // Stillwater (US Central) local time without Intl time-zone data, which costs ~60 ms to load on first use.
  // DST runs from the second Sunday in March, 2 AM, to the first Sunday in November, 2 AM.
  function nowInStillwater(){
    var d=new Date(),y=d.getUTCFullYear();
    function sunday(m,n){var wd=new Date(Date.UTC(y,m,1)).getUTCDay();return 1+(7-wd)%7+(n-1)*7;}
    var dst=d.getTime()>=Date.UTC(y,2,sunday(2,2),8)&&d.getTime()<Date.UTC(y,10,sunday(10,1),7);
    var c=new Date(d.getTime()-(dst?5:6)*3600000);
    return {day:c.getUTCDay(),min:c.getUTCHours()*60+c.getUTCMinutes(),month:c.getUTCMonth()+1};
  }
  window.hoursStatus=status;window.nowInStillwater=nowInStillwater;
  try{
    var n=nowInStillwater(),s=status(n.day,n.min);
    document.getElementById("status-text").textContent=s.text;
    if(s.open) document.getElementById("status").classList.add("is-open");
    var row=document.querySelector('#hours-table tr[data-day="'+n.day+'"]');
    if(row) row.classList.add("today");
  }catch(e){}

  // Map facade: nothing loads from Google until the visitor asks.
  var map=document.getElementById("map"),btn=document.getElementById("map-btn"),
      face=document.getElementById("map-face"),err=document.getElementById("map-err"),label=btn.lastChild;
  btn.hidden=false; // only offered when JS can load it
  btn.addEventListener("click",function(){
    if(btn.getAttribute("aria-busy")==="true") return;
    btn.setAttribute("aria-busy","true");
    label.textContent="Loading map…";
    err.hidden=true;
    var old=map.querySelector("iframe");if(old) old.remove();
    var f=document.createElement("iframe");
    f.src=map.getAttribute("data-src");
    f.title=map.getAttribute("data-title");
    f.width="600";f.height="400";
    f.referrerPolicy="strict-origin-when-cross-origin";
    f.className="is-loading";
    var done=false;
    var timer=setTimeout(function(){
      if(done) return;done=true;
      f.remove();
      btn.removeAttribute("aria-busy");label.textContent="Try the map again";
      err.textContent="The map didn’t load. Use Get directions instead.";err.hidden=false;
    },12000);
    f.addEventListener("load",function(){
      if(done) return;done=true;clearTimeout(timer);
      f.className="";face.hidden=true;f.focus();
    });
    map.appendChild(f);
  });
})();
