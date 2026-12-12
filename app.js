/*LOGIC*/
const RULES={
CA:{name:"California",kind:"certification",required:32,
notes:["California certification renews every 3 years. You need 32 hours of further electrical education relevant to your certification type, from a provider on DIR's approved list. DIR says it cannot process an application if the provider is not on its list.","Your renewal application must be postmarked on or before the expiration date on your card. DIR accepts renewals up to 1 year early, once your 32 hours are done.","DIR says a reminder notice may not be sent, so go by the date on your card.","The renewal fee is $100 per certificate, paid by check or money order to DIR - Electrician Certification Fund.","The same hours can count toward more than one certification category.","When you renew, you also certify under penalty of perjury that you worked 2,000 hours in the industry in the previous 3 years."],
sources:[["DIR electrician certification FAQs","https://dir.ca.gov/dlse/ECU/ecu_faq.htm"],["DIR electrician certification forms","https://www.dir.ca.gov/DLSE/ECU/ECUCertforms.htm"],["California Code of Regulations, Title 8, section 291.5","https://dir.ca.gov/t8/291_5.html"]]},
TX:{name:"Texas",kind:"license",required:4,
notes:["Texas requires 4 hours of CE before each license renewal, from a TDLR-registered provider.","The courses must be taken during the term of the license you are renewing. Taking the same course twice does not count.","The 4 hours must cover the National Electrical Code, Texas electrician law, Texas administrative rules, and NFPA 70E electrical safety. TDLR says 4 hours of NEC only is not enough: you need an added course of at least 1 hour in law, rules, or 70E.","Holding more than one license type does not add hours. The total is still 4.","Keep your completion certificate for one year. Your provider is responsible for reporting your hours to TDLR."],
sources:[["TDLR electrician continuing education","https://license.state.tx.us/electricians/elecce.htm"]]}
};
function parseDate(s){const p=s.split("-").map(Number);return Date.UTC(p[0],p[1]-1,p[2]);}
function todayUTC(){const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate());}
function daysBetween(a,b){return Math.round((b-a)/86400000);}
function compute(key,expStr,done,work,today){
const r=RULES[key];
return{required:r.required,remaining:Math.max(0,r.required-done),pct:Math.min(100,done/r.required*100),daysLeft:daysBetween(today,parseDate(expStr)),workShort:key==="CA"&&work!==null&&work<2000};
}
function ymd(ms){return new Date(ms).toISOString().slice(0,10).replace(/-/g,"");}
function buildIcs(key,expStr,today){
const exp=parseDate(expStr),name=RULES[key].name,kind=RULES[key].kind,ev=[];
[[90,"90 days"],[60,"60 days"],[30,"30 days"],[7,"7 days"],[0,"today"]].forEach(function(p){
const d=exp-p[0]*86400000;
if(d<today)return;
const title=p[0]===0?name+" electrician "+kind+" expires today":name+" electrician "+kind+" expires in "+p[1];
ev.push(["BEGIN:VEVENT","UID:"+ymd(d)+"-"+key+"-"+p[0]+"@ce-tracker","DTSTAMP:"+ymd(today)+"T000000Z","DTSTART;VALUE=DATE:"+ymd(d),"DTEND;VALUE=DATE:"+ymd(d+86400000),"SUMMARY:"+title,"DESCRIPTION:"+(key==="CA"?"DIR requires your renewal application to be postmarked on or before your expiration date. Mail it with time to spare.":"Check your CE hours and renew with the state agency."),"END:VEVENT"].join("\r\n"));
});
if(!ev.length)return null;
return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Electrician CE Tracker//EN","CALSCALE:GREGORIAN"].concat(ev,["END:VCALENDAR"]).join("\r\n")+"\r\n";
}
/*END*/
const $=function(i){return document.getElementById(i);};
function fmt(n){return n%1===0?String(n):n.toFixed(1);}
function plural(n,w){return n+" "+w+(n===1?"":"s");}
function syncState(){const k=$("state").value;$("workrow").classList.toggle("hide",k!=="CA");$("hint").textContent="("+RULES[k].required+" required)";}
function download(text){
const a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([text],{type:"text/calendar"}));
a.download="license-reminders.ics";
document.body.appendChild(a);a.click();a.remove();
setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
}
if(document.body.dataset.state)$("state").value=document.body.dataset.state;
$("state").addEventListener("change",syncState);
syncState();
$("f").addEventListener("submit",function(e){
e.preventDefault();
const k=$("state").value,exp=$("exp").value,done=parseFloat($("done").value);
const w=$("work").value===""?null:parseFloat($("work").value);
if(!exp||isNaN(done)||done<0){$("out").innerHTML='<p class="warn">Enter your expiration date and a number of hours, 0 or more.</p>';return;}
const today=todayUTC(),c=compute(k,exp,done,w,today),r=RULES[k],expired=c.daysLeft<0;
let head,sub;
if(expired){head="The date has passed";sub="Your date was "+plural(Math.abs(c.daysLeft),"day")+" ago.";}
else{head=c.remaining===0?"CE hours complete":plural(c.remaining,"hour")+" left";sub=(c.daysLeft===0?"Expires today":plural(c.daysLeft,"day")+" until expiration")+".";}
const warns=[];
if(expired&&k==="CA")warns.push("DIR's FAQ says a certification that has already expired cannot be renewed with CE hours. You must retake the exam and pass, with a $200 fee, and DIR says working without a valid certification is a violation. Call DIR at (510) 286-3900 to confirm your situation before you pay or sign anything.");
if(expired&&k==="TX")warns.push("Your date has passed. Check TDLR's late-renewal rules before you work under this license.");
if(!expired&&c.remaining>0&&c.daysLeft<=60)warns.push("You have 60 days or fewer and hours still to finish. Book an approved course now.");
if(c.workShort)warns.push("DIR requires 2,000 hours worked in the previous 3 years. Without them you cannot renew by CE and must retake the exam.");
const ics=buildIcs(k,exp,today),shown=Math.min(done,c.required);
$("out").innerHTML=
'<div class="panel"><p class="big">'+head+'</p><p class="sub">'+sub+'</p>'+
'<div class="meter" style="--n:'+c.required+'" role="progressbar" aria-label="CE hours completed" aria-valuemin="0" aria-valuemax="'+c.required+'" aria-valuenow="'+shown+'"><div class="fill" id="fill"></div></div>'+
'<div class="scale"><span>'+fmt(shown)+' of '+c.required+' hours done</span><span>'+c.required+'</span></div>'+
'<ul class="notes">'+r.notes.map(function(n){return"<li>"+n+"</li>";}).join("")+'</ul></div>'+
warns.map(function(t){return'<p class="warn">'+t+'</p>';}).join("")+
(ics?'<div class="actions"><button type="button" class="alt" id="ics">Add reminders to my calendar</button></div>':"")+
'<p class="src">Sources: '+r.sources.map(function(s){return'<a href="'+s[1]+'" target="_blank" rel="noopener">'+s[0]+'</a>';}).join(", ")+'.</p>';
requestAnimationFrame(function(){$("fill").style.width=c.pct+"%";});
if(ics)$("ics").addEventListener("click",function(){download(ics);});
$("out").scrollIntoView();
});
