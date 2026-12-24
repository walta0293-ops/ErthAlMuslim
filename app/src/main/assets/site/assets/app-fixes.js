/* إصلاحات نسخة التطبيق المرآة */
(function(){
  // 6) صورة الظهر نهارية بلا هلال + تسمية مطابقة
  function dayImage(){
    var label=document.getElementById('pc-art-label');
    var img=document.querySelector('.pc-art img');
    if(!label||!img) return;
    if(/الظهر|العصر|الشروق|الفجر/.test(label.textContent)){
      if(!img.dataset.appDay){img.dataset.appDay='1';img.src='/assets/app-home-day.webp';}
    }
  }
  // 8) تلميح سديم كامل غير مقصوص
  function sadeemTip(){
    document.querySelectorAll('input[placeholder*="سديم"],textarea[placeholder*="سديم"]').forEach(function(el){
      el.placeholder='اسأل سديم…'; el.title='اسأل سديم عن معلومة أو قسم';
    });
  }
  // 2) ملء الشاشة: زر واحد فقط
  function fullBtns(){
    var full=document.body.classList.contains('mu-full')||!!document.fullscreenElement;
    ['mu-full-enter','mu-print-full'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display=full?'none':'';});
    var ex=document.getElementById('mu-exit-full'); if(ex)ex.style.display=full?'':'none';
  }
  // 9) أسهم لوحة المفاتيح تقلب صفحة المطبوع
  document.addEventListener('keydown',function(e){
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    var next=document.getElementById('mu-print-next'),prev=document.getElementById('mu-print-prev');
    if(!next&&!prev)return;
    if(e.key==='ArrowLeft'){e.preventDefault();(next||prev).click();}
    else if(e.key==='ArrowRight'){e.preventDefault();(prev||next).click();}
  });
  // صفحة المصحف الليلية أصلية مضمّنة، فلا عكس لوني
  function darkPage(){
    var img=document.getElementById('mu-print-img'); if(!img)return;
    img.style.filter='';
  }
  // مساجد Overpass: عند غياب النت تُستخدم لقطة مساجد اليمن المضمّنة
  if(!window.__appOverpass){
    window.__appOverpass=1;
    var origFetch=window.fetch;
    window.fetch=function(url,opts){
      if(String(url).indexOf('overpass-api.de')>-1){
        return origFetch(url,opts).catch(function(){
          var body=(opts&&opts.body)||'';
          var m=decodeURIComponent(body).match(/around:(\d+),([\d.]+),([\d.]+)/);
          var rad=m?Number(m[1]):5000, lat=m?Number(m[2]):0, lng=m?Number(m[3]):0;
          return origFetch('/external/mosques-yemen.json').then(function(r){return r.json();}).then(function(d){
            function dist(e){
              var la=e.lat||(e.center&&e.center.lat), lo=e.lon||(e.center&&e.center.lon);
              if(la==null||lo==null)return 1e12;
              var R=6371000, p=Math.PI/180;
              var a=Math.sin((la-lat)*p/2)**2+Math.cos(lat*p)*Math.cos(la*p)*Math.sin((lo-lng)*p/2)**2;
              return 2*R*Math.asin(Math.sqrt(a));
            }
            var els=(d.elements||[]).filter(function(e){return dist(e)<=rad;})
              .sort(function(a,b){return dist(a)-dist(b);}).slice(0,30);
            return new Response(JSON.stringify({elements:els}),{status:200,headers:{'Content-Type':'application/json'}});
          });
        });
      }
      return origFetch(url,opts);
    };
  }
  function run(){dayImage();sadeemTip();fullBtns();darkPage();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  new MutationObserver(run).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-theme','data-page']});
  document.addEventListener('fullscreenchange',fullBtns);
  setInterval(run,2000);
})();
