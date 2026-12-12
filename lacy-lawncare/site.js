(function(){
  "use strict";
  var PHONE="+14055644233",EMAIL="lacylawncare17@gmail.com";

  // Concept notice
  var bar=document.getElementById("concept");
  document.getElementById("concept-x").addEventListener("click",function(){
    bar.hidden=true;
    try{sessionStorage.setItem("conceptDismissed","1");}catch(e){}
  });

  // Stillwater (US Central) local time without Intl time-zone data, which costs ~60 ms to load on first use.
  // DST runs from the second Sunday in March, 2 AM, to the first Sunday in November, 2 AM.
  function nowInStillwater(){
    var d=new Date(),y=d.getUTCFullYear();
    function sunday(m,n){var wd=new Date(Date.UTC(y,m,1)).getUTCDay();return 1+(7-wd)%7+(n-1)*7;}
    var dst=d.getTime()>=Date.UTC(y,2,sunday(2,2),8)&&d.getTime()<Date.UTC(y,10,sunday(10,1),7);
    var c=new Date(d.getTime()-(dst?5:6)*3600000);
    return {day:c.getUTCDay(),min:c.getUTCHours()*60+c.getUTCMinutes(),month:c.getUTCMonth()+1};
  }

  // No set hours (by appointment). Seasonal note: overseeding and aeration in fall, holiday lights Nov–Jan.
  try{
    var m=nowInStillwater().month;
    var st=document.getElementById("status");
    if(m===11||m===12||m===1) st.textContent="By appointment. Ask about holiday light installs.";
    else if(m===9||m===10) st.textContent="By appointment. Ask about fall overseeding and aeration.";
  }catch(e){}

  // Quote form: builds a text or email. Typed values only ever reach the URL through encodeURIComponent.
  var f=document.getElementById("qform"),err=document.getElementById("q-err"),sent=document.getElementById("q-sent"),
      msg=document.getElementById("q-msg"),sentH=document.getElementById("q-sent-h");
  var FIELDS=[
    {name:"name",err:"q-name-err",text:"Enter your name so Corbin knows who’s asking."},
    {name:"address",err:"q-addr-err",text:"Enter the property address, or the nearest cross streets."}
  ];
  function val(n){var el=f.elements[n];return el&&el.value?el.value.trim():"";}
  function build(){
    var svc=[].slice.call(f.querySelectorAll('input[name="svc"]:checked')).map(function(i){return i.value;});
    var lines=["Hi Lacy Lawncare, I’d like a quote.","Name: "+val("name"),"Address: "+val("address"),
      "Property: "+f.querySelector('input[name="ptype"]:checked').value,
      "Services: "+(svc.length?svc.join(", "):"Not sure, please advise"),
      "How often: "+f.querySelector('input[name="freq"]:checked').value];
    if(val("notes")) lines.push("Notes: "+val("notes"));
    return lines.join("\n");
  }
  function setFieldError(fd,on){
    var input=f.elements[fd.name],box=document.getElementById(fd.err);
    if(on){box.textContent=fd.text;box.hidden=false;input.setAttribute("aria-invalid","true");}
    else{box.textContent="";box.hidden=true;input.removeAttribute("aria-invalid");}
  }
  FIELDS.forEach(function(fd){
    f.elements[fd.name].addEventListener("input",function(){
      if(val(fd.name)) setFieldError(fd,false);
      if(!FIELDS.some(function(x){return !val(x.name);})) err.hidden=true;
    });
  });
  window.buildQuoteMessage=build;
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var route=(e.submitter&&e.submitter.getAttribute("data-route"))||"sms";
    var bad=FIELDS.filter(function(fd){var miss=!val(fd.name);setFieldError(fd,miss);return miss;});
    if(bad.length){
      err.textContent=bad.length===1?"Fix the field marked above, then try again.":"Fix the 2 fields marked above, then try again.";
      err.hidden=false;
      f.elements[bad[0].name].focus();
      return;
    }
    err.hidden=true;
    var text=build();
    msg.value=text;
    sentH.textContent=route==="email"?"Your email is ready":"Your text is ready";
    sent.hidden=false;
    window.lastQuoteURL=route==="email"
      ?"mailto:"+EMAIL+"?subject="+encodeURIComponent("Quote request: "+val("address"))+"&body="+encodeURIComponent(text)
      :"sms:"+PHONE+"?&body="+encodeURIComponent(text);
    window.location.href=window.lastQuoteURL;
  });
  document.getElementById("q-copy").addEventListener("click",function(){
    var note=document.getElementById("q-copied");
    function done(){note.textContent="Copied. Paste it into a text to (405) 564-4233 or an email to "+EMAIL+".";}
    function fallback(){msg.select();try{document.execCommand("copy");done();}catch(x){note.textContent="Select the message and copy it by hand.";}}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(msg.value).then(done,fallback);}
    else fallback();
  });
})();
