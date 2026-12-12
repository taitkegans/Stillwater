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
