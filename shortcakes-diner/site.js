/* Shortcake's Diner concept site. No tracking, no network calls. */
(function(){
  "use strict";

  // Hours in minutes after midnight, Stillwater time. 0 = Sunday, null = closed.
  var HOURS = {0:[360,1260],1:[360,1260],2:[360,1260],3:[360,1260],4:[360,1260],5:[360,1260],6:[360,1260]};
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

  // Letterboard: split each line into letters for the one push-in animation.
  // Built with DOM nodes (no innerHTML); the text comes from the page itself.
  var felt = $("felt");
  if(felt){
    var n = 0, ps = felt.querySelectorAll("p");
    for(var i=0;i<ps.length;i++){
      var words = ps[i].textContent.trim().split(/\s+/);
      ps[i].textContent = "";
      for(var j=0;j<words.length;j++){
        var w = document.createElement("span"); w.className = "w";
        for(var k=0;k<words[j].length;k++){
          var lt = document.createElement("span"); lt.className = "lt";
          lt.style.setProperty("--i", n++); lt.textContent = words[j][k]; w.appendChild(lt);
        }
        ps[i].appendChild(w);
        if(j<words.length-1) ps[i].appendChild(document.createTextNode(" "));
      }
    }
  }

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
