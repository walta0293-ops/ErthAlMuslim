'use strict';
(function(){
function n(id,min,max){var v=parseInt(document.getElementById(id).value,10);return isNaN(v)?min:Math.min(max,Math.max(min,v));}
var t=document.getElementById('dev-tafsir');
if(t)t.addEventListener('click',function(){var s=n('dev-surah',1,114),a=n('dev-ayah',1,286);
document.getElementById('dev-tafsir-links').innerHTML='<a class="btn gold" rel="noopener" target="_blank" href="https://quranenc.com/ar/browse/arabic_moyassar/'+s+'/'+a+'">التفسير الميسر '+s+':'+a+'</a> <a class="btn" rel="noopener" target="_blank" href="https://quran.com/'+s+':'+a+'">موقع القرآن الكريم '+s+':'+a+'</a>';});
var p=document.getElementById('dev-mushaf-page');
if(p)p.addEventListener('click',function(){location.href='/mushaf.html?mode=print&page='+n('dev-page',1,604);});
function mode(html,big){var m=document.getElementById('dev-mode');m.innerHTML=html;m.style.fontSize=big?'1.6rem':'';}
var car=document.getElementById('dev-car');if(car)car.addEventListener('click',function(){mode('<a class="btn gold" href="/adhkar.html">الأذكار</a> <a class="btn gold" href="/prayer-times.html">المواقيت</a> <a class="btn gold" href="/mushaf.html">المصحف</a><p>لا تستخدم الهاتف أثناء القيادة؛ استمع فقط.</p>',true);});
var watch=document.getElementById('dev-watch');if(watch)watch.addEventListener('click',function(){mode('<strong>إرث المسلم</strong><br>'+new Date().toLocaleTimeString('ar')+'<br><a href="/prayer-times.html">الصلاة القادمة</a>',true);});
var widget=document.getElementById('dev-widget');if(widget)widget.addEventListener('click',function(){mode('<strong>إرث المسلم</strong><br><a href="/prayer-times.html">مواقيت الصلاة</a> · <a href="/adhkar.html">الأذكار</a><br>يدجت أصلي يحتاج تطبيق هاتف.',false);});
})();
