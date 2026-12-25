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

/* ضغط الفيديو قبل الرفع (التاجر والإعلانات). الناتج MP4/H.264 فقط عشان يشتغل على أندرويد وآيفون.
   لو الضغط فشل: الملف الأصلي مايترفعش إلا بموافقة المستخدم، وفي حدود o.max. */
window.sqVid=function(f,o){
o=o||{};var max=o.max||31457280,secs=o.secs||60,small=5242880;
var mb=function(n){return (n/1048576).toFixed(1)};
var meta=function(blob){return new Promise(function(ok){var v=document.createElement('video'),u=URL.createObjectURL(blob),t=setTimeout(function(){end(0)},8000);
function end(d){clearTimeout(t);URL.revokeObjectURL(u);ok(d)}
v.preload='metadata';v.onloadedmetadata=function(){end(v.duration)};v.onerror=function(){end(0)};v.src=u})};
var original=function(){
if(f.size>max)throw new Error('الموبايل مقدرش يضغط الفيديو، وحجمه '+mb(f.size)+' ميجا (المسموح '+mb(max)+'). صوّر فيديو أقصر أو بجودة أقل');
if(!/^video\/(mp4|webm|quicktime)$/.test(f.type))throw new Error('نوع الفيديو ده مش مدعوم. ابعت MP4');
if(f.size>small&&!window.confirm('مقدرناش نضغط الفيديو على الموبايل ده.\nترفع الأصلي بحجم '+mb(f.size)+' ميجا؟ (هيستهلك نت أكتر، وممكن مايشتغلش على كل الأجهزة)'))throw new Error('تم إلغاء رفع الفيديو');
return f};
var compress=function(dur){return new Promise(function(ok){
var M=window.MediaRecorder,AC=window.AudioContext||window.webkitAudioContext;
var type=M&&M.isTypeSupported&&['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a'].filter(function(x){return M.isTypeSupported(x)})[0];
if(!type||!AC||!HTMLCanvasElement.prototype.captureStream)return ok(null);
var v=document.createElement('video'),url=URL.createObjectURL(f),ac,rec,timer,done=false,parts=[];
function hidden(){if(document.hidden)end(null)}
function end(r){if(done)return;done=true;clearTimeout(timer);document.removeEventListener('visibilitychange',hidden);
try{v.pause();if(rec&&rec.state!=='inactive')rec.stop();if(ac)ac.close()}catch(e){}URL.revokeObjectURL(url);ok(r)}
try{ac=new AC()}catch(e){return end(null)}
document.addEventListener('visibilitychange',hidden);
v.playsInline=true;v.preload='auto';v.onerror=function(){end(null)};
v.onloadedmetadata=function(){try{
var k=Math.min(1,720/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas');
c.width=Math.round(v.videoWidth*k/2)*2;c.height=Math.round(v.videoHeight*k/2)*2;
if(!c.width||!c.height)return end(null);
var g=c.getContext('2d'),s=c.captureStream(24),d=ac.createMediaStreamDestination();
ac.createMediaElementSource(v).connect(d);d.stream.getAudioTracks().forEach(function(a){s.addTrack(a)});
rec=new M(s,{mimeType:type,videoBitsPerSecond:900000,audioBitsPerSecond:64000});
rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
rec.onerror=function(){end(null)};
v.onended=function(){rec.onstop=function(){var b=new Blob(parts,{type:'video/mp4'});end(b.size>1000?b:null)};rec.stop()};
v.ontimeupdate=function(){if(o.onp&&dur)o.onp(Math.min(99,Math.round(v.currentTime/dur*100)))};
var draw=function(){if(done)return;g.drawImage(v,0,0,c.width,c.height);requestAnimationFrame(draw)};
Promise.all([ac.resume(),v.play()]).then(function(){if(ac.state!=='running')return end(null);rec.start(1000);draw()}).catch(function(){end(null)});
}catch(e){end(null)}};
timer=setTimeout(function(){end(null)},(dur||secs)*1500+20000);v.src=url})};
return meta(f).then(function(dur){
if(isFinite(dur)&&dur>secs+1)throw new Error('الفيديو أطول من دقيقة. اختار فيديو أقصر');
if(f.size<=small&&f.type==='video/mp4'&&f.size<=max)return f;
return compress(isFinite(dur)?dur:0).then(function(b){
if(!b)return original();
return meta(b).then(function(out){
/* ناتج ناقص أو أكبر من المسموح = فشل */
if(isFinite(dur)&&dur&&isFinite(out)&&out&&out<dur*.9-1)return original();
if(b.size>max||(b.size>=f.size&&f.type==='video/mp4'))return original();
return new File([b],'v.mp4',{type:'video/mp4'})})})})};
