/* سوق العاشر: عرض الصور كاملة + خلفية بلون الكارت + توحيد البطاقات. لا يغيّر ملف الصورة. */
(function(){
var css='#app img,.pc .im img,.th img{background:var(--card,#fff)!important}'
+'#app img,.pc .im img,.th img,.sc2 .sl img,.plg img,.mc2 img,.logo img,.av img,img.logo{object-fit:contain!important}'
+'.pc .im,.th,.pic{background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important}'
+'#app .card>.ph{aspect-ratio:4/3;height:auto!important;width:100%}#app .card>.ph>img{position:absolute;inset:0;width:100%;height:100%}'
+'#app .card .cb h3{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
+'.sq-none{display:flex!important;align-items:center;justify-content:center;font-size:2.5rem;background:var(--soft,#eef2ee)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
