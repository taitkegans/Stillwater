(function(){
  "use strict";
  var PHONE="+14057471674", EMAIL="Wanlesslawns@yahoo.com";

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
  var H=[null,[480,1020],[480,1020],[480,1020],[480,1020],[480,1020],null];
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

  // Quote form: builds a text or email. Typed text only ever goes through encodeURIComponent.
  var form=document.getElementById("quoteForm");
  if(!form)return;
  var result=document.getElementById("qResult");
  var fields=[
    {el:document.getElementById("qName"),err:"qNameErr",ok:function(){return this.el.value.trim().length>0;}},
    {el:document.getElementById("qAddr"),err:"qAddrErr",ok:function(){return this.el.value.trim().length>0;}},
    {el:document.getElementById("qKind"),err:"qKindErr",ok:function(){return !!form.querySelector("input[name=kind]:checked");},focus:function(){form.querySelector("input[name=kind]").focus();}},
    {el:document.getElementById("qJob"),err:"qJobErr",ok:function(){return this.el.value.trim().length>0;}}
  ];
  function setErr(f,on){
    document.getElementById(f.err).hidden=!on;
    if(on)f.el.setAttribute("aria-invalid","true");else f.el.removeAttribute("aria-invalid");
  }
  fields.forEach(function(f){
    f.el.addEventListener(f.el.tagName==="FIELDSET"?"change":"input",function(){if(f.el.getAttribute("aria-invalid")&&f.ok())setErr(f,false);});
  });
  function message(){
    var kind=form.querySelector("input[name=kind]:checked");
    return "Quote request for Evergreen Lawn & Landscape\n"+
      "Name: "+document.getElementById("qName").value.trim()+"\n"+
      "Job address: "+document.getElementById("qAddr").value.trim()+"\n"+
      "Property: "+(kind?kind.value:"")+"\n"+
      "Job: "+document.getElementById("qJob").value.trim();
  }
  function show(lead,href,linkText){
    while(result.firstChild)result.removeChild(result.firstChild);
    var p1=document.createElement("p");p1.textContent=lead;
    var p2=document.createElement("p"),a=document.createElement("a");
    a.href=href;a.textContent=linkText;p2.appendChild(a);
    result.appendChild(p1);result.appendChild(p2);result.hidden=false;
  }
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var first=null;
    fields.forEach(function(f){var bad=!f.ok();setErr(f,bad);if(bad&&!first)first=f;});
    if(first){
      result.hidden=true;
      if(first.focus)first.focus();else first.el.focus();
      return;
    }
    var via=(e.submitter&&e.submitter.value)||"sms",body=message(),href;
    if(via==="email"){
      href="mailto:"+EMAIL+"?subject="+encodeURIComponent("Quote request")+"&body="+encodeURIComponent(body);
      show("Your email app should open with the request filled in. Press send there.",href,"Nothing opened? Open the email");
    }else{
      href="sms:"+PHONE+"?&body="+encodeURIComponent(body);
      show("Your messages app should open with the request filled in. Press send there.",href,"Nothing opened? Open the text");
    }
    window.location.href=href;
  });
})();
