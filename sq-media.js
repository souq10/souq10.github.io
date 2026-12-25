/* سوق العاشر: عرض الصور كاملة + مد لون الخلفية من أطراف الصورة + توحيد البطاقات. لا يغيّر ملف الصورة. */
(function(){
var css='#app img,.pc .im img,.th img,.sc2 .sl img,.plg img,.mc2 img,.logo img,.av img,img.logo{object-fit:contain!important}'
+'.pc .im,.th,.pic{background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important}'
+'#app .card>.ph{aspect-ratio:4/3;height:auto!important;width:100%}#app .card>.ph>img{position:absolute;inset:0;width:100%;height:100%}'
+'#app .card .cb h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
+'.sq-none{display:flex!important;align-items:center;justify-content:center;font-size:2.5rem;background:var(--soft,#eef2ee)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var mem={};try{mem=JSON.parse(localStorage.getItem('sqbg1'))||{}}catch(e){}
function edges(src,done){
 if(mem[src])return done(mem[src]);
 var i=new Image();i.crossOrigin='anonymous';
 i.onload=function(){try{
  var n=32,c=document.createElement('canvas');c.width=c.height=n;var g=c.getContext('2d');g.drawImage(i,0,0,n,n);
  var d=g.getImageData(0,0,n,n).data;
  function side(f){var r=[[],[],[]];for(var k=0;k<n;k++){var p=f(k),o=(p[1]*n+p[0])*4;if(d[o+3]<200)continue;for(var j=0;j<3;j++)r[j].push(d[o+j])}
   if(!r[0].length)return null;return 'rgb('+r.map(function(a){a.sort(function(x,y){return x-y});return a[a.length>>1]}).join(',')+')'}
  var v=[side(function(k){return[k,0]}),side(function(k){return[k,n-1]}),side(function(k){return[0,k]}),side(function(k){return[n-1,k]})];
  if(v.indexOf(null)>-1)return;
  mem[src]=v;var ks=Object.keys(mem);if(ks.length>300)delete mem[ks[0]];
  try{localStorage.setItem('sqbg1',JSON.stringify(mem))}catch(e){}
  done(v);
 }catch(e){}};
 i.src=src;
}
function fill(im){
 var src=im.currentSrc||im.src;if(!src||src.indexOf('data:')===0||getComputedStyle(im).objectFit!=='contain')return;
 edges(src,function(v){
  if((im.currentSrc||im.src)!==src||!im.clientWidth||!im.clientHeight)return;
  var wide=im.naturalWidth/im.naturalHeight>im.clientWidth/im.clientHeight;
  im.style.background=wide?'linear-gradient(180deg,'+v[0]+' 50%,'+v[1]+' 50%)':'linear-gradient(90deg,'+v[2]+' 50%,'+v[3]+' 50%)';
 });
}
document.addEventListener('load',function(e){if(e.target.tagName==='IMG')fill(e.target)},true);
})();
