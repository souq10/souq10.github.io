/* سوق العاشر: عرض الصور كاملة + خلفية بلون الكارت + توحيد البطاقات. لا يغيّر ملف الصورة. */
(function(){
var css='#app img,.pc .im img,.th img{background:var(--card,#fff)!important}'
+'#app img,.pc .im img,.th img,.sc2 .sl img,.plg img,.mc2 img,.logo img,.av img,img.logo{object-fit:contain!important}'
+'.pc .im,.th,.pic{background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important}'
+'#app .card>.ph{aspect-ratio:4/3;height:auto!important;width:100%}#app .card>.ph>img{position:absolute;inset:0;width:100%;height:100%}'
+'#app .card .cb h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
+'.sq-none{display:flex!important;align-items:center;justify-content:center;font-size:2.5rem;background:var(--soft,#eef2ee)}'
+'#app a.card[href^="#product-"]>.ph{aspect-ratio:1/1}'
+'#app .shl .shw .shm{aspect-ratio:4/3;align-self:center}'
+'#app .gl img{width:146px;height:110px}'
+'#app .svc>a:not(.sq-none){position:relative;align-self:center;aspect-ratio:4/3;height:auto;min-height:0}'
+'#app .svc>a>img{position:absolute;inset:0;width:100%;height:100%;min-height:0}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

/* ضغط فيديو التاجر مرة واحدة قبل الرفع. عند أي مشكلة يرجّع الملف الأصلي. */
window.sqVid=function(f){return new Promise(function(ok){
var M=window.MediaRecorder,type=M&&['video/mp4;codecs=avc1,mp4a'].filter(function(x){return M.isTypeSupported(x)})[0];
if(!type||f.size<5242880)return ok(f);
var v=document.createElement('video'),url=URL.createObjectURL(f),ac,rec,timer,done=false;
function end(r){if(done)return;done=true;clearTimeout(timer);try{v.pause();if(rec&&rec.state!=='inactive')rec.stop();if(ac)ac.close()}catch(e){}URL.revokeObjectURL(url);ok(r||f)}
v.playsInline=true;v.preload='auto';v.onerror=function(){end()};
v.onloadedmetadata=function(){try{
var k=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');
c.width=Math.round(v.videoWidth*k/2)*2;c.height=Math.round(v.videoHeight*k/2)*2;
var g=c.getContext('2d'),s=c.captureStream(24),parts=[];
ac=new (window.AudioContext||window.webkitAudioContext)();var d=ac.createMediaStreamDestination();
ac.createMediaElementSource(v).connect(d);d.stream.getAudioTracks().forEach(function(a){s.addTrack(a)});
rec=new M(s,{mimeType:type,videoBitsPerSecond:900000,audioBitsPerSecond:64000});
rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
v.onended=function(){rec.onstop=function(){var b=new Blob(parts,{type:'video/mp4'});end(b.size&&b.size<f.size?new File([b],'v.mp4',{type:'video/mp4'}):f)};rec.stop()};
var draw=function(){if(done)return;g.drawImage(v,0,0,c.width,c.height);requestAnimationFrame(draw)};
Promise.all([ac.resume(),v.play()]).then(function(){if(ac.state!=='running')return end();rec.start(1000);draw()}).catch(function(){end()});
}catch(e){end()}};
timer=setTimeout(function(){end()},90000);v.src=url})};
