"use strict";
var $=function(i){return document.getElementById(i)};
var GR=["O-H","N-H","Amide","Carboxylic acid","C=O","C-O","C-H (aliphatic)","C-H (aromatic)","C=C (aromatic)"];
var D={
"Paracetamol":[[3325,.5,35,"N-H","N–H مط لأميد ثانوي"],[3160,.45,120,"O-H","O–H فينولي مرتبط بهيدروجين (عريضة)"],[1650,.9,22,"Amide","C=O أميد (Amide I)"],[1565,.6,20,"Amide","انحناء N–H مع C–N (Amide II)"],[1510,.7,18,"C=C (aromatic)","C=C حلقة أروماتية"],[1260,.65,25,"C-O","C–O فينولي"],[835,.6,15,"C-H (aromatic)","انحناء C–H خارج المستوى لحلقة بارا"]],
"Aspirin":[[3000,.4,200,"Carboxylic acid","O–H حمض كربوكسيلي (عريضة جداً)"],[1750,.9,18,"C=O","C=O إستر (أسيتات)"],[1690,.85,18,"Carboxylic acid","C=O حمض كربوكسيلي"],[1605,.4,15,"C=C (aromatic)","C=C حلقة أروماتية"],[1220,.8,25,"C-O","C–O إستر"],[1190,.6,18,"C-O","C–O حمض"],[755,.5,14,"C-H (aromatic)","استبدال أورثو"]],
"Acetylsalicylic Acid":null,
"Acetanilide":[[3290,.6,30,"N-H","N–H أميد ثانوي"],[1665,.9,20,"Amide","C=O أميد I"],[1600,.4,15,"C=C (aromatic)","C=C أروماتي"],[1550,.7,20,"Amide","أميد II"],[750,.7,14,"C-H (aromatic)","استبدال أحادي"],[690,.6,12,"C-H (aromatic)","استبدال أحادي"]],
"Benzene":[[3035,.4,25,"C-H (aromatic)","C–H أروماتي مط"],[1480,.6,18,"C=C (aromatic)","C=C حلقة"],[675,1,14,"C-H (aromatic)","انحناء C–H خارج المستوى"]],
"Ethanol":[[3350,.8,220,"O-H","O–H كحول مرتبط (عريضة)"],[2975,.6,40,"C-H (aliphatic)","C–H مط"],[1380,.3,20,"C-H (aliphatic)","انحناء CH₃"],[1050,.9,40,"C-O","C–O كحول أولي"]],
"Acetone":[[2965,.25,35,"C-H (aliphatic)","C–H مط"],[1715,1,20,"C=O","C=O كيتون"],[1365,.5,15,"C-H (aliphatic)","انحناء CH₃"],[1220,.6,22,"C=O","C–C(=O)–C مط"]],
"Glucose":[[3350,.8,250,"O-H","O–H متعددة (عريضة)"],[2900,.3,50,"C-H (aliphatic)","C–H مط"],[1150,.6,40,"C-O","C–O"],[1020,.9,50,"C-O","C–O كحول/إيثر"]],
"Sodium Chloride":[],
"Water":[[3400,.9,300,"O-H","O–H مط"],[1640,.5,40,"O-H","H–O–H انحناء"]]};
D["Acetylsalicylic Acid"]=D["Aspirin"];
var EXTRA={"Sodium Chloride":"ملح أيوني: لا يمتص في MIR فيظهر الطيف شبه مسطح."};
var LV={beg:["Ethanol","Acetone","Water"],int:["Ethanol","Acetone","Water","Benzene","Glucose","Acetanilide"],adv:["Ethanol","Acetone","Benzene","Glucose","Acetanilide","Paracetamol","Aspirin"]};
var st={pw:0,warm:0,bg:0,ins:0,scan:0,ft:0,pk:0,done:0},mode="free",cur=null,real=null,showPk=true,sel=null,lvl="beg",learnN=0,spec=null,rep=null;
var STEPS=["Power","Warm-up","Background","Sample","Insert","Scans","Resolution","Start","Scanning","Interferogram","FT","Spectrum","Peaks","Groups","Report"];

// ---- UI helpers
function say(t){$("msg").textContent=t}
function scr(t){$("screen").textContent=t}
function renderSteps(){var n=!st.pw?0:!st.warm?1:!st.bg?2:!st.ins?4:!st.scan?7:!st.ft?9:!st.pk?12:!st.done?13:14;
$("steps").innerHTML=STEPS.map(function(s,i){return '<span class="'+(i<n?"d":i==n?"c":"")+'">'+(i+1)+". "+s+"</span>"}).join("")}
function name(){return $("smp").value}
function pickData(){var n=name();if(n==="Unknown Sample"){return real?D[real]:[]}return D[n]||D["Unknown Sample"]||[]}
// ---- fill selects
(function(){var s=$("smp"),c=$("cmp");Object.keys(D).concat(["Unknown Sample"]).forEach(function(k){s.add(new Option(k,k));c.add(new Option(k,k))});
s.add(new Option("مادة أخرى (إدخال يدوي)…","__custom"))})();
$("smp").onchange=function(){if(this.value==="__custom"){var v=prompt("اسم المادة:");if(v&&D[v]!==undefined){this.value=v}else{say("لا تتوفر بيانات محاكاة لهذه المادة؛ سيتم عرض طيف عام (بدون قمم). اختر مادة من القائمة للتدريب.");D["__x"]=[];var o=new Option(v||"Custom",v||"Custom");this.add(o);this.value=o.value;D[o.value]=[]}}
if(name()==="Unknown Sample"&&!real){var ks=LV.adv;real=ks[Math.floor(Math.random()*ks.length)]}
st.ins=0;st.scan=0;st.ft=0;st.pk=0;st.done=0;$("bay").textContent="Sample Compartment: فارغ";$("bay").className="bay";spec=null;draw();renderSteps()};
// ---- steps
$("bPower").onclick=function(){if(st.pw){say("الجهاز يعمل بالفعل.");return}st.pw=1;scr("Initializing...\nLaser He-Ne: warming");say("Step 2: انتظر تهيئة الجهاز (Warm-up).");renderSteps();
var i=0,iv=setInterval(function(){i+=20;scr("Initializing... "+i+"%\nLaser He-Ne: stable");if(i>=100){clearInterval(iv);st.warm=1;scr("READY\nBackground required");say("الجهاز جاهز. Step 3: نفّذ Background Scan بدون عينة.");renderSteps()}},400)};
$("bBg").onclick=function(){if(!st.warm){say("شغّل الجهاز وانتظر التهيئة أولاً.");return}if(st.ins){say("أخرج العينة قبل Background: يجب أن تكون الحجرة فارغة. (حدّث الصفحة أو غيّر العينة).");return}
scr("Scanning background...");setTimeout(function(){st.bg=1;scr("Background OK\nSelect and insert sample");say("تم قياس الخلفية. Step 4–5: اختر العينة ثم Insert Sample.");renderSteps()},900)};
$("bIns").onclick=function(){if(!st.bg){say("لا يمكن إدخال العينة قبل Background Scan، لأن الخلفية تزيل أثر CO₂ والرطوبة والبلورة.");return}
if(mode==="train"&&!cur){say("ابدأ عينة تدريب أولاً.");return}
st.ins=1;$("bay").textContent="Sample Compartment: "+(mode==="train"?"Unknown sample":name())+" ("+$("meth").value+")";$("bay").className="bay full";say("Step 6–7: اضبط Scans وResolution ثم Start Scan.");scr("Sample loaded");renderSteps()};
function sampleKey(){if(mode==="train")return cur;var n=name();return n==="Unknown Sample"?real:n}
function genSpec(){var k=sampleKey(),pk=D[k]||[],res=+$("res").value,sc=+$("scans").value,nz=+$("noise").value/100/Math.sqrt(sc/4),wf=Math.max(1,res/4)*1,out=[];
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647-.5}
for(var w=4000;w>=400;w-=2){var A=.01;pk.forEach(function(p){var ww=p[2]*(0.6+0.4*wf);A+=p[1]*Math.exp(-Math.pow((w-p[0])/ww,2))});A=Math.max(0,A+rnd()*nz);out.push([w,A])}return out}
function peaksOf(){var k=sampleKey();return(D[k]||[]).slice().sort(function(a,b){return b[0]-a[0]})}
$("bScan").onclick=function(){if(!st.pw||!st.warm){say("شغّل الجهاز أولاً.");return}if(!st.bg){say("نفّذ Background Scan أولاً.");return}if(!st.ins){say("أدخل العينة أولاً (Insert Sample).");return}
st.scan=0;spec=null;st.ft=0;var n=+$("scans").value,i=0;say("Step 9: جاري المسح...");var iv=setInterval(function(){i+=Math.ceil(n/10);scr("Scan "+Math.min(i,n)+"/"+n+"  Res "+$("res").value+" cm-1");if(i>=n){clearInterval(iv);igram()}},120)};
function igram(){say("Step 10: Interferogram (مجال المسافة).");var c=$("cv"),x=c.getContext("2d"),p=peaksOf(),N=0,iv=setInterval(function(){N+=8;x.clearRect(0,0,760,420);x.strokeStyle=getComputedStyle(document.body).getPropertyValue("--acc2");x.lineWidth=2;x.beginPath();
for(var i=0;i<N&&i<760;i++){var d=(i-380)/380,y=Math.exp(-d*d*60)*Math.cos(d*190);p.forEach(function(q){y+=.3*Math.cos(d*q[0]/18)*Math.exp(-d*d*8)});y*=.5;var Y=210-y*150;i?x.lineTo(i,Y):x.moveTo(i,Y)}x.stroke();x.fillStyle=getComputedStyle(document.body).getPropertyValue("--ink");x.font="16px sans-serif";x.fillText("Interferogram: Intensity vs Mirror Position",20,24);
if(N>=760){clearInterval(iv);setTimeout(ft,600)}},20)}
function ft(){say("Step 11: Fourier Transform: تحويل Interferogram إلى Spectrum.");scr("Applying FFT...");spec=genSpec();var f=0,iv=setInterval(function(){f+=.1;draw(f);if(f>=1){clearInterval(iv);st.scan=1;st.ft=1;scr("Spectrum ready");say("Step 12: الطيف جاهز. اضغط على القمم لتفسيرها (Step 13–14).");renderSteps();modeHook();rep=null}},100)}
// ---- drawing
var cv=$("cv"),X=cv.getContext("2d"),M={l:55,r:15,t:15,b:45},hits=[];
function ax(w){var a=+$("wmax").value,b=+$("wmin").value;return M.l+(a-w)/(a-b)*(cv.width-M.l-M.r)}
function val(A){return $("yax").value==="T"?100*Math.pow(10,-A):A}
function ay(v){var T=$("yax").value==="T";var mx=T?105:Math.max(1.2,1.1*maxA());var mn=T?0:0;var f=(v-mn)/(mx-mn);return M.t+(T?(1-f):(1-f))*(cv.height-M.t-M.b)}
function maxA(){var m=0;(spec||[]).forEach(function(p){if(p[1]>m)m=p[1]});return m}
function draw(prog){var css=getComputedStyle(document.body),acc=css.getPropertyValue("--acc"),a2=css.getPropertyValue("--acc2"),ink=css.getPropertyValue("--ink"),ln=css.getPropertyValue("--line");
X.clearRect(0,0,cv.width,cv.height);X.font="15px sans-serif";X.fillStyle=ink;X.strokeStyle=ln;X.lineWidth=1;X.textAlign="center";
var a=+$("wmax").value,b=+$("wmin").value,step=a-b>2000?500:200;for(var w=Math.ceil(b/step)*step;w<=a;w+=step){X.beginPath();X.moveTo(ax(w),M.t);X.lineTo(ax(w),cv.height-M.b);X.stroke();X.fillText(w,ax(w),cv.height-M.b+18)}
X.fillText("Wavenumber (cm⁻¹)",cv.width/2,cv.height-6);X.save();X.translate(14,cv.height/2);X.rotate(-Math.PI/2);X.fillText($("yax").value==="T"?"Transmittance (%)":"Absorbance",0,0);X.restore();
if(!spec){X.fillText("لا يوجد طيف بعد — نفّذ الخطوات",cv.width/2,cv.height/2);return}
function line(arr,col,dash){X.strokeStyle=col;X.setLineDash(dash||[]);X.lineWidth=2.2;X.beginPath();var f=1,lim=4000-(prog===undefined?1:prog)*3600;arr.forEach(function(p){if(p[0]<a+1&&p[0]>b-1&&p[0]>=lim){var x=ax(p[0]),y=ay(val(p[1]));f?(X.moveTo(x,y),f=0):X.lineTo(x,y)}});X.stroke();X.setLineDash([])}
if($("cmp").value&&$("cmp").value!==sampleKey()){var s0=sampleKey();var keep=spec;var old=D[s0];var k2=$("cmp").value;var pk=D[k2]||[];var alt=keep.map(function(p){var A=.01;pk.forEach(function(q){A+=q[1]*Math.exp(-Math.pow((p[0]-q[0])/q[2],2))});return[p[0],A]});line(alt,a2,[6,5])}
line(spec,acc);hits=[];
if(showPk&&(prog===undefined||prog>=1)){X.fillStyle=ink;peaksOf().forEach(function(p){if(p[0]<=a&&p[0]>=b){var x=ax(p[0]),y=ay(val(p[1]+.01))-6;X.fillText(p[0],x,y);hits.push([x,p])}});
if(sel){X.strokeStyle=a2;X.setLineDash([5,4]);X.beginPath();X.moveTo(ax(sel[0]),M.t);X.lineTo(ax(sel[0]),cv.height-M.b);X.stroke();X.setLineDash([])}}}
cv.onclick=function(e){if(!st.ft)return;var r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*cv.width,best=null,bd=1e9;hits.forEach(function(h){var d=Math.abs(h[0]-px);if(d<bd){bd=d;best=h[1]}});
if(best&&bd<30){sel=best;st.pk=1;if(mode==="train"){$("info").textContent=best[0]+" cm⁻¹ — سجّل ما تراه في قائمة المجموعات؛ التفسير يظهر بعد التقديم."}else{$("info").innerHTML="<b>"+best[0]+" cm⁻¹</b> — "+best[4]+"<br>المجموعة المحتملة: "+best[3]+"<br>الثقة: نموذج محاكاة تعليمي؛ لا يُعتمد التحديد على قمة واحدة بل على الطيف كاملاً ومرجع."}renderSteps()}else{$("info").textContent="لا توجد قمة قريبة. اللمس القريب من الرقم المعروض."}draw()};
["yax","wmax","wmin","cmp"].forEach(function(i){$(i).onchange=function(){if(spec)draw()}});
$("bPk").onclick=function(){showPk=!showPk;draw()};
// ---- table
function table(){var p=peaksOf();$("ptab").innerHTML="<tr><th>cm⁻¹</th><th>المجموعة المحتملة</th><th>التفسير</th></tr>"+(mode==="train"&&!st.done?'<tr><td colspan=3>يُخفى الجدول في وضع التدريب حتى تقدم إجابتك.</td></tr>':p.map(function(q){return"<tr><td>"+q[0]+"</td><td>"+q[3]+"</td><td>"+q[4]+"</td></tr>"}).join("")||"<tr><td colspan=3>لا قمم امتصاص ("+(EXTRA[sampleKey()]||"")+")</td></tr>")}
function modeHook(){table();if(mode==="learn"){learnN=0;$("info").innerHTML='وضع التعلم: <button class="btn" id="nx">القمة التالية ▶</button><div id="ln"></div>';$("nx").onclick=function(){var p=peaksOf();if(!p.length){$("ln").textContent=EXTRA[sampleKey()]||"لا قمم.";return}var q=p[learnN%p.length];learnN++;sel=q;draw();$("ln").innerHTML="<b>"+q[0]+" cm⁻¹</b> — "+q[4]+" ("+q[3]+")"}}}
// ---- modes
document.querySelectorAll(".m").forEach(function(b){b.onclick=function(){document.querySelectorAll(".m").forEach(function(x){x.classList.remove("on")});b.classList.add("on");mode=b.dataset.m;reset();
if(mode==="train")startTrain();else{$("train").hidden=true}}});
function reset(){st={pw:st.pw,warm:st.warm,bg:st.bg,ins:0,scan:0,ft:0,pk:0,done:0};spec=null;sel=null;rep=null;$("bay").textContent="Sample Compartment: فارغ";$("bay").className="bay";$("info").textContent="المس أي قمة لعرض تفسيرها.";$("ptab").innerHTML="";renderSteps();draw()}
function startTrain(){var t=$("train");t.hidden=false;t.innerHTML='<h3>Laboratory Training Mode</h3>المستوى: <select id="lv"><option value="beg">Beginner (3 عينات)</option><option value="int">Intermediate (6)</option><option value="adv">Advanced (7)</option></select> <button class="btn" id="nt">عينة مجهولة جديدة</button><div id="tq"></div>';
$("lv").value=lvl;$("lv").onchange=function(){lvl=this.value};$("nt").onclick=newTrain;newTrain()}
function newTrain(){var l=LV[lvl];cur=l[Math.floor(Math.random()*l.length)];reset();$("tq").innerHTML="<p>نفّذ الخطوات (Power → Background → Insert → Start Scan) ثم حدد المجموعات الوظيفية:</p>"+GR.map(function(g){return'<label class="ck"><input type="checkbox" value="'+g+'">'+g+"</label>"}).join("")+'<p>اسم المادة: <select id="gn"><option value="">—</option>'+LV.adv.concat(["Water"]).filter(function(v,i,a){return a.indexOf(v)==i}).map(function(n){return"<option>"+n+"</option>"}).join("")+'</select> <button class="btn pri" id="sub">تقديم التحليل</button></p><div id="tr"></div>';
$("sub").onclick=submitTrain;say("عينة مجهولة جاهزة. ابدأ.")}
function submitTrain(){if(!st.ft){say("أنهِ المسح أولاً.");return}var chosen=[].slice.call(document.querySelectorAll("#tq input:checked")).map(function(i){return i.value}),truth=[];peaksOf().forEach(function(p){if(truth.indexOf(p[3])<0)truth.push(p[3])});
var ok=chosen.filter(function(c){return truth.indexOf(c)>=0}).length,bad=chosen.length-ok,miss=truth.length-ok,g=$("gn").value===cur,den=truth.length+ (g?1:1);var sc=Math.max(0,Math.round(100*(ok-bad*.5+(g?1:0))/Math.max(1,truth.length+1)));
st.done=1;st.pk=1;table();renderSteps();$("tr").innerHTML="<b>المادة: "+cur+"</b> "+(g?"✔ اسمك صحيح":"✘ اسمك غير صحيح")+"<br>مجموعات صحيحة: "+ok+" / "+truth.length+"، خاطئة: "+bad+"<br>المجموعات الصحيحة: "+(truth.join("، ")||"لا يوجد")+"<br><b>الدرجة: "+sc+"%</b><br>"+(EXTRA[cur]||"راجع جدول القمم أدناه لفهم سبب كل مجموعة.");draw();rep={train:sc}}
// ---- export / report
$("bPng").onclick=function(){var a=document.createElement("a");a.href=cv.toDataURL("image/png");a.download="ir_spectrum.png";a.click()};
$("bCsv").onclick=function(){if(!spec){say("لا توجد بيانات.");return}var y=$("yax").value,t="Wavenumber_cm-1,"+(y==="T"?"Transmittance_pct":"Absorbance")+"\n";spec.forEach(function(p){t+=p[0]+","+val(p[1]).toFixed(4)+"\n"});var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv"}));a.download="ir_spectrum.csv";a.click()};
$("bRep").onclick=function(){if(!st.ft){say("أنهِ المسح أولاً لإنشاء التقرير.");return}if(mode==="train"&&!st.done){say("قدّم تحليلك أولاً.");return}var k=sampleKey(),p=peaksOf();
$("rep").innerHTML="<h3>Laboratory Report — IR (محاكاة تعليمية)</h3><p>التاريخ: "+new Date().toLocaleString("ar")+"<br>العينة: "+(mode==="train"?k+" (مجهولة سابقاً)":name())+"<br>الطريقة: "+$("meth").value+" | الوضع: "+mode+"<br>Scans: "+$("scans").value+" | Resolution: "+$("res").value+" cm⁻¹ | المدى: "+$("wmax").value+"–"+$("wmin").value+" cm⁻¹ | Noise: "+$("noise").value+"</p><img alt='spectrum' style='width:100%' src='"+cv.toDataURL()+"'><table><tr><th>cm⁻¹</th><th>المجموعة</th><th>التفسير</th></tr>"+p.map(function(q){return"<tr><td>"+q[0]+"</td><td>"+q[3]+"</td><td>"+q[4]+"</td></tr>"}).join("")+"</table><p><b>النتيجة:</b> "+(p.length?"المجموعات المحتملة: "+p.map(function(q){return q[3]}).filter(function(v,i,a){return a.indexOf(v)==i}).join("، "):(EXTRA[k]||"لا قمم"))+(mode==="train"?"<br>درجة التدريب: "+rep.train+"%":"")+"</p><p><i>ملاحظة: بيانات محاكاة تعليمية وليست قياساً حقيقياً؛ التأكيد يتطلب طيفاً كاملاً ومرجعاً.</i></p>";location.hash="report"};
// ---- nav & theme
$("menu").onclick=function(){$("side").classList.toggle("open")};
$("theme").onclick=function(){var d=document.body.dataset.t==="dark";document.body.dataset.t=d?"":"dark";if(spec)draw()};
function route(){var h=(location.hash||"#home").slice(1);if(!$(h))h="home";document.querySelectorAll("main>section").forEach(function(s){s.classList.toggle("on",s.id===h)});document.querySelectorAll("aside a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+h)});$("side").classList.remove("open");window.scrollTo(0,0);if(h==="sim")draw()}
window.addEventListener("hashchange",route);route();renderSteps();draw();
if(matchMedia("(prefers-color-scheme:dark)").matches)document.body.dataset.t="dark";
