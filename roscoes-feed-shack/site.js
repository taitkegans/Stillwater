/* Roscoe's Feed Shack concept site. No tracking, no network calls.

   ===== Today's line: update this each morning =====
   Type what's in the pans between the quotes. While every list below is
   empty, the page shows "Some of what Roscoe cooks" and a button to call.
   Example:
     updated: "Tuesday, Dec 15",
     meats: ["Meatloaf", "Pork chops"],
     sides: ["Mashed potatoes", "Cabbage", "Green beans"],
     cake: "Chocolate cake"
*/
var TODAY = {
  updated: "",
  meats: [],
  sides: [],
  cake: ""
};
/* ================================================== */

(function(){
  "use strict";

  // Hours in minutes after midnight, Stillwater time. 0 = Sunday, null = closed.
  // Saturday opens at 7:30 AM for breakfast (from Visit Stillwater; owner to confirm).
  var HOURS = {0:null,1:[630,1200],2:[630,1200],3:[630,1200],4:[630,1200],5:[630,1200],6:[450,1200]};
  var DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

  function $(id){ return document.getElementById(id); }
  // Split start-up work into short tasks so the page stays responsive.
  function later(fn){ setTimeout(fn, 0); }

  // Concept notice: hide for the rest of the visit.
  later(function(){
  var close = $("concept-close");
  if(close) close.addEventListener("click", function(){
    $("concept").hidden = true;
    try{ sessionStorage.setItem("concept-hidden","1"); }catch(e){}
    var brand = document.querySelector(".brand"); if(brand) brand.focus({preventScroll:true});
  });
  });

  // Hide the mobile call bar while the hero buttons are on screen.
  later(function(){
    var bar = $("bar"), acts = $("hero-actions");
    if(bar && acts && "IntersectionObserver" in window){
      new IntersectionObserver(function(e){ bar.classList.toggle("away", e[0].isIntersecting); }).observe(acts);
    }
  });

  // Only replace the fact-based pans when the owner has typed today's food.
  // Text goes in with textContent, never innerHTML.
  later(function(){
    function clean(a){ var out=[]; for(var i=0;i<(a||[]).length;i++){ var t=String(a[i]||"").trim(); if(t) out.push(t); } return out; }
    var items = clean(TODAY.meats).concat(clean(TODAY.sides), clean([TODAY.cake]));
    if(!items.length) return;
    var ul = $("pans"); if(!ul) return; ul.textContent = "";
    for(var i=0;i<items.length;i++){
      var li = document.createElement("li"); li.className = "pan";
      var well = document.createElement("div"); well.className = "well"; well.setAttribute("aria-hidden","true");
      var tape = document.createElement("span"); tape.className = "tape"; tape.textContent = items[i];
      li.appendChild(well); li.appendChild(tape); ul.appendChild(li);
    }
    $("line-h").textContent = "On the line today";
    var u = String(TODAY.updated||"").trim();
    $("line-sub").textContent = (u ? "Updated " + u + ". " : "") + "There\u2019s no printed menu, so this changes every day.";
    $("line-foot").hidden = true;
  });

  // Live open/closed status. The HTML already shows the hours if this never runs.
  // Stillwater (US Central) time without Intl time-zone data, which is slow to load.
  // DST: second Sunday of March 2 AM to first Sunday of November 2 AM.
  function sunday(y, m, n){ var first = new Date(Date.UTC(y, m, 1)).getUTCDay(); return 1 + (7 - first) % 7 + (n - 1) * 7; }
  function localNow(d){
    var y = d.getUTCFullYear(), ms = d.getTime();
    var dst = ms >= Date.UTC(y, 2, sunday(y, 2, 2), 8) && ms < Date.UTC(y, 10, sunday(y, 10, 1), 7);
    var t = new Date(ms - (dst ? 5 : 6) * 3600000);
    return {day:t.getUTCDay(), min:t.getUTCHours()*60 + t.getUTCMinutes()};
  }
  function fmt(m){ var h=Math.floor(m/60),mm=m%60,ap=h>=12?"PM":"AM"; h=h%12||12; return h+(mm?":"+(mm<10?"0":"")+mm:"")+" "+ap; }
  function shopStatus(d){
    var n = localNow(d||new Date()), t = HOURS[n.day];
    if(t && n.min>=t[0] && n.min<t[1]) return {open:true,day:n.day,text:"Open now until "+fmt(t[1])};
    if(t && n.min<t[0]) return {open:false,day:n.day,text:"Closed now. Opens today at "+fmt(t[0])};
    for(var i=1;i<=7;i++){ var dd=(n.day+i)%7; if(HOURS[dd]) return {open:false,day:n.day,text:"Closed now. Opens "+(i===1?"tomorrow":DAYS[dd])+" at "+fmt(HOURS[dd][0])}; }
  }
  function paint(){
    var el = $("status"); if(!el) return;
    var s;
    try{ s = shopStatus(); }catch(e){ return; }
    if(!s) return;
    if(el.textContent !== s.text) el.textContent = s.text;
    el.className = "status " + (s.open ? "open" : "closed");
    var rows = document.querySelectorAll(".hours tr[data-day]");
    for(var i=0;i<rows.length;i++){ rows[i].classList.toggle("today", +rows[i].getAttribute("data-day")===s.day); }
  }
  paint(); setInterval(paint, 60000);

  // Map facade: nothing loads from Google until the visitor asks.
  later(function(){
  var mapBtn = $("map-btn"), map = $("map"), note = $("map-note");
  if(mapBtn && map){
    mapBtn.addEventListener("click", function(){
      if(mapBtn.getAttribute("aria-disabled")==="true") return;
      var hadFocus = document.activeElement === mapBtn;
      mapBtn.setAttribute("aria-disabled","true");
      map.classList.add("loading");
      map.setAttribute("aria-busy","true");
      mapBtn.querySelector(".lbl").textContent = "Loading map…";
      note.textContent = "Loading map…";
      var f = document.createElement("iframe");
      f.title = map.getAttribute("data-title");
      f.width = "600"; f.height = "450";
      f.setAttribute("allowfullscreen","");
      var slow = setTimeout(function(){
        note.textContent = "The map is slow to load. Get directions opens it in Google Maps.";
        mapBtn.querySelector(".lbl").textContent = "Still loading…";
      }, 12000);
      f.addEventListener("load", function(){
        clearTimeout(slow);
        map.classList.remove("loading");
        map.removeAttribute("aria-busy");
        var fac = $("map-facade"); if(fac) fac.parentNode.removeChild(fac);
        note.textContent = "Map loaded.";
        if(hadFocus) f.focus();
      });
      f.src = map.getAttribute("data-src");
      map.appendChild(f);
    });
  }
  });
})();
