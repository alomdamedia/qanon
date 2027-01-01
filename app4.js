/* قانوني — app4.js : خريطة المحاكم والنيابات + تثبيت التطبيق + طريق التقاضي */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }

/* ---------- خريطة المحاكم والنيابات وأقسام الشرطة ---------- */
var PLACES = null, MAP = null, LAYERS = {}, ON = {'محكمة':true,'نيابة':true,'قسم شرطة':true};
var CITIES = [
  ['القاهرة',30.0444,31.2357],['الجيزة',30.0131,31.2089],['الإسكندرية',31.2001,29.9187],
  ['شبرا الخيمة',30.1286,31.2422],['المنصورة',31.0409,31.3785],['طنطا',30.7865,31.0004],
  ['المحلة الكبرى',30.9706,31.1667],['الزقازيق',30.5877,31.5020],['بورسعيد',31.2653,32.3019],
  ['السويس',29.9668,32.5498],['الإسماعيلية',30.5965,32.2715],['دمياط',31.4165,31.8133],
  ['كفر الشيخ',31.1107,30.9388],['دمنهور',31.0341,30.4682],['بنها',30.4667,31.1833],
  ['شبين الكوم',30.5503,31.0090],['الفيوم',29.3084,30.8428],['بني سويف',29.0661,31.0994],
  ['المنيا',28.1099,30.7503],['أسيوط',27.1809,31.1837],['سوهاج',26.5591,31.6957],
  ['قنا',26.1551,32.7160],['الأقصر',25.6872,32.6396],['أسوان',24.0889,32.8998],
  ['الغردقة',27.2579,33.8116],['شرم الشيخ',27.9158,34.3300],['مرسى مطروح',31.3543,27.2373],
  ['العريش',31.1316,33.7984],['الطور',28.2410,33.6222],['الخارجة',25.4390,30.5586],
  ['مرسى علم',25.0670,34.9000],['إدفو',24.9780,32.8740],['ملوي',27.7314,30.8418],
  ['أخميم',26.5620,31.7450],['دسوق',31.1339,30.6470],['بلبيس',30.4204,31.5730]
];
function haversine(a1,o1,a2,o2){
  var R=6371, dLat=(a2-a1)*Math.PI/180, dLon=(o2-o1)*Math.PI/180;
  var x=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a1*Math.PI/180)*Math.cos(a2*Math.PI/180)*Math.sin(dLon/2)*Math.sin(dLon/2);
  return 2*R*Math.asin(Math.sqrt(x));
}
function viewPlaces(){
  $('#main').innerHTML = '<h1>المحاكم والنيابات والأقسام</h1>'+
    '<p class="muted">مواقع المحاكم والنيابات وأقسام الشرطة من خرائط OpenStreetMap. التغطية مش كاملة — اللي مش موجود على الخريطة مش معناه إنه مش موجود.</p>'+
    '<div class="row" style="margin-bottom:10px">'+
      '<label class="badge"><input type="checkbox" id="tgCourt" checked> محاكم</label> '+
      '<label class="badge"><input type="checkbox" id="tgPros" checked> نيابات</label> '+
      '<label class="badge"><input type="checkbox" id="tgPolice" checked> أقسام شرطة</label>'+
    '</div>'+
    '<form class="searchbar" id="ctF"><input id="ctQ" type="search" placeholder="ابحث باسم المحكمة/القسم أو المدينة…" aria-label="بحث"><button class="btn" type="submit">بحث</button></form>'+
    '<div class="row" style="margin-bottom:10px"><button class="btn" id="nearBtn" type="button">الأقرب ليّا</button>'+
      '<input id="nearCity" placeholder="أو اكتب منطقتك" style="flex:1;min-width:120px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
      '<button class="btn ghost sm" id="nearCityBtn" type="button">احسب</button></div>'+
    '<div id="ctMap" style="height:320px;border-radius:14px;overflow:hidden;border:1px solid var(--line);margin-bottom:12px"></div>'+
    '<p class="tiny" id="ctCount">جارٍ التحميل…</p>'+
    '<div id="nearOut"></div><div id="ctList"></div>'+
    '<div class="notice info">المصدر: OpenStreetMap (ODbL) — بيانات مفتوحة بيضيفها المتطوعون، فالتغطية متفاوتة بين المحافظات، واللي ناقص يتضاف يدوي على الخريطة. بلاطات الخريطة بتحتاج إنترنت، لكن بيانات المواقع نفسها محفوظة جوه التطبيق وتشتغل أوفلاين.</div>';
  Promise.all([loadPlaces(), loadLeaflet()]).then(function(res){
    var rows = res[0];
    buildMap(rows);
    updateCount(rows, '');
    renderList(rows, '');
    $('#ctF').onsubmit = function(e){ e.preventDefault(); renderList(rows, $('#ctQ').value); };
    $('#ctQ').oninput = function(){ renderList(rows, this.value); };
    ['Court','Pros','Police'].forEach(function(id){
      var el = document.getElementById('tg'+id);
      if (el) el.onchange = function(){ toggleLayer(id, this.checked); };
    });
    $('#nearBtn').onclick = function(){ locate(rows); };
    $('#nearCityBtn').onclick = function(){
      var q = ($('#nearCity').value||'').trim();
      if (!q) { alert('اكتب اسم المنطقة.'); return; }
      var hit = CITIES.filter(function(c){ return c[0].indexOf(q)>=0 || q.indexOf(c[0])>=0; })[0];
      if (!hit) { alert('مش لاقي المنطقة دي في اللستة. جرّب اسم محافظة أو مدينة كبيرة.'); return; }
      showNearest(rows, hit[1], hit[2], hit[0]+' (إحداثيات تقريبية)');
    };
  }).catch(function(){ $('#ctCount').textContent = 'تعذر تحميل بيانات المواقع.'; });
}
function loadPlaces(){
  if (PLACES) return Promise.resolve(PLACES);
  return fetch('./data/places.json').then(function(r){ return r.json(); }).then(function(d){ PLACES = d; return d; });
}
function loadLeaflet(){
  if (window.L) return Promise.resolve(window.L);
  return new Promise(function(resolve, reject){
    if (!document.querySelector('link[data-leaflet]')) {
      var l = document.createElement('link');
      l.rel='stylesheet'; l.href='./vendor/leaflet.css'; l.setAttribute('data-leaflet','1');
      document.head.appendChild(l);
    }
    var s = document.createElement('script');
    s.src = './vendor/leaflet.js';
    s.onload = function(){ resolve(window.L); };
    s.onerror = reject;
    document.head.appendChild(s);
  });
}
function pinFor(type, r){
  if (type === 'نيابة') return {color:'#8d2b2b', shape:'circle'};
  if (type === 'قسم شرطة') return {color:'#1c6b4b', shape:'square'};
  return {color:'#123a5e', shape:'circle'};
}
function addMarker(r){
  var p = pinFor(r.type, r);
  var m;
  if (p.shape === 'square') {
    m = L.marker([r.lat, r.lon], {icon: L.divIcon({className:'', html:'<div style="width:12px;height:12px;background:'+p.color+';border:2px solid #fff;box-shadow:0 0 2px rgba(0,0,0,.5)"></div>', iconSize:[12,12], iconAnchor:[6,6]})});
  } else {
    m = L.circleMarker([r.lat, r.lon], {radius:6, color:p.color, weight:2, fillColor:p.color, fillOpacity:.55});
  }
  m.bindPopup('<b>'+esc(r.name)+'</b><br><span style="font-size:12px">'+esc(r.type)+(r.city?' · '+esc(r.city):'')+'</span><br>'+
    '<a href="'+dirUrl(r.lat,r.lon)+'" target="_blank" rel="noopener">الطريق</a>');
  m._type = r.type;
  return m;
}
function buildMap(rows){
  if (!window.L) return;
  var el = $('#ctMap'); if (!el) return;
  MAP = L.map(el, {zoomControl:true}).setView([26.8, 30.8], 6);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18, attribution: '© OpenStreetMap'}).addTo(MAP);
  ['محكمة','نيابة','قسم شرطة'].forEach(function(t){ LAYERS[t] = L.layerGroup().addTo(MAP); });
  rows.forEach(function(r){ var m = addMarker(r); if (LAYERS[r.type]) LAYERS[r.type].addLayer(m); });
}
function toggleLayer(id, on){
  var t = id==='Court'?'محكمة':(id==='Pros'?'نيابة':'قسم شرطة');
  ON[t] = on;
  if (!MAP || !LAYERS[t]) return;
  if (on) MAP.addLayer(LAYERS[t]); else MAP.removeLayer(LAYERS[t]);
}
function dirUrl(lat, lon){
  return 'https://www.google.com/maps/dir/?api=1&destination='+lat+','+lon+'&travelmode=driving';
}
function updateCount(rows, q){
  var c = { 'محكمة':0, 'نيابة':0, 'قسم شرطة':0 };
  rows.forEach(function(r){ if (c[r.type]!==undefined) c[r.type]++; });
  $('#ctCount').textContent = 'عندنا: ' + arNum(c['محكمة']) + ' محكمة · ' + arNum(c['نيابة']) + ' نيابة · ' + arNum(c['قسم شرطة']) + ' قسم شرطة' + (q ? ' — نتائج البحث: ' + arNum(rows.filter(function(r){return match(r,q);}).length) : '');
}
function match(r, q){
  if (!q) return true;
  return r.name.indexOf(q)>=0 || (r.city||'').indexOf(q)>=0 || (r.en||'').toLowerCase().indexOf(String(q).toLowerCase())>=0;
}
function renderList(rows, q){
  var nq = String(q||'').trim();
  var list = rows.filter(function(r){ return match(r, nq); });
  updateCount(rows, nq);
  if (!list.length) { $('#ctList').innerHTML = '<p class="empty">مفيش نتائج.</p>'; return; }
  $('#ctList').innerHTML = '<div class="list">' + list.slice(0, 150).map(function(r){
    return '<div class="item"><span class="lab">'+esc(r.name)+'</span><span class="sec">'+esc(r.type)+(r.city?' · '+esc(r.city):'')+'</span>'+
      '<div class="row" style="margin-top:6px"><a class="btn ghost sm" href="'+dirUrl(r.lat,r.lon)+'" target="_blank" rel="noopener">الطريق</a>'+
      '<button class="btn ghost sm ctShow" type="button" data-la="'+r.lat+'" data-lo="'+r.lon+'">على الخريطة</button></div></div>';
  }).join('') + '</div>';
  document.querySelectorAll('.ctShow').forEach(function(b){
    b.onclick = function(){ if (MAP) { MAP.setView([+b.getAttribute('data-la'), +b.getAttribute('data-lo')], 14); window.scrollTo(0,0); } };
  });
}
function locate(rows){
  if (!navigator.geolocation) { alert('جهازك مش بيدعم تحديد الموقع. اكتب منطقتك.'); return; }
  $('#nearOut').innerHTML = '<p class="tiny">بيحدد موقعك…</p>';
  navigator.geolocation.getCurrentPosition(function(pos){
    showNearest(rows, pos.coords.latitude, pos.coords.longitude, 'موقعك الحالي');
  }, function(){
    $('#nearOut').innerHTML = '<div class="notice warn">المتصفح رفض تحديد الموقع. اكتب اسم منطقتك في الخانة فوق واضغط «احسب».</div>';
  }, {timeout: 10000, maximumAge: 120000});
}
function showNearest(rows, la, lo, label){
  var groups = ['قسم شرطة','محكمة','نيابة'];
  var h = '<div class="card"><h3>الأقرب من '+esc(label)+'</h3>';
  groups.forEach(function(t){
    var near = rows.filter(function(r){ return r.type===t; })
      .map(function(r){ return {r:r, d:haversine(la, lo, r.lat, r.lon)}; })
      .sort(function(a,b){ return a.d-b.d; }).slice(0,3);
    if (!near.length) return;
    h += '<h4 style="margin:10px 0 4px">'+esc(t)+'</h4><div class="list">'+near.map(function(x){
      return '<div class="item"><span class="lab">'+esc(x.r.name)+'</span><span class="txt">'+arNum(Math.round(x.d*10)/10)+' كم</span>'+
        '<div class="row" style="margin-top:6px"><a class="btn ghost sm" href="'+dirUrl(x.r.lat,x.r.lon)+'" target="_blank" rel="noopener">أسهل طريق</a></div></div>';
    }).join('')+'</div>';
  });
  h += '<p class="tiny">المسافات بخط مستقيم (حساب haversine) مش مسافة الطريق الفعلية.</p></div>';
  $('#nearOut').innerHTML = h;
  if (MAP) MAP.setView([la, lo], 11);
}

/* ---------- تثبيت التطبيق ---------- */
var DEFERRED = null;
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); DEFERRED = e; });
function isStandalone(){
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}
function ua(){ return navigator.userAgent || ''; }
function inApp(){
  var u = ua();
  if (/WhatsApp/i.test(u)) return 'واتساب';
  if (/FBAN|FBAV|FB_IAB/i.test(u)) return 'فيسبوك';
  if (/Instagram/i.test(u)) return 'إنستجرام';
  if (/MicroMessenger/i.test(u)) return 'وي تشات';
  if (/Telegram/i.test(u)) return 'تليجرام';
  return '';
}
function isIOS(){ return /iPad|iPhone|iPod/.test(ua()) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
function isAndroid(){ return /Android/i.test(ua()); }
function shareIcon(){
  return '<svg width="18" height="22" viewBox="0 0 24 30" fill="none" stroke="#123a5e" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-3px;margin:0 3px"><path d="M12 3v16"/><path d="M6 9l6-6 6 6"/><path d="M5 15v10h14V15"/></svg>';
}
function bannerInApp(){
  var app = inApp();
  if (!app) return null;
  var el = document.createElement('div');
  el.className = 'rem due';
  el.id = 'inappBanner';
  el.innerHTML = '<b>إنت فاتح جوه '+app+'</b>التثبيت مش بيشتغل هنا. دوس زرار ⋯ (أو •••) فوق ← «فتح في Safari» أو «فتح في Chrome»، وبعدها ثبّت من هناك.'+
    '<div class="row" style="margin-top:6px"><button class="btn ghost sm" id="inappOk" type="button">فهمت</button></div>';
  return el;
}
function showInAppBanner(){
  var b = document.getElementById('inappBanner');
  if (!b) {
    b = bannerInApp();
    if (!b) return;
    var host = document.getElementById('reminders');
    if (host) { host.hidden = false; host.innerHTML = ''; host.appendChild(b); }
    else {
      var main = document.getElementById('main');
      if (main) main.insertBefore(b, main.firstChild);
    }
  }
  b.scrollIntoView({behavior:'smooth', block:'start'});
  var ok = document.getElementById('inappOk');
  if (ok) ok.onclick = function(){ b.remove(); };
}
function installFlow(){
  if (isStandalone()) { alert('التطبيق متثبت بالفعل على الشاشة الرئيسية.'); return; }
  if (inApp()) { showInAppBanner(); return; }
  if (isIOS()) { showSteps('ios'); return; }
  if (DEFERRED) {
    var d = DEFERRED; DEFERRED = null;
    var done = false;
    function fallback(){ if (done) return; done = true; showSteps(isAndroid() ? 'android' : 'desktop'); }
    setTimeout(fallback, 1500);
    try {
      d.prompt();
      d.userChoice.then(function(r){
        done = true;
        if (!r || r.outcome !== 'accepted') showSteps(isAndroid() ? 'android' : 'desktop');
      }).catch(function(){ fallback(); });
    } catch(e){ fallback(); }
    return;
  }
  showSteps(isAndroid() ? 'android' : 'desktop');
}
function showSteps(kind){
  var ios = kind === 'ios', andr = kind === 'android';
  var steps;
  if (ios) {
    steps = '<ol style="padding-inline-start:20px;line-height:2">'+
      '<li>دوس زرار المشاركة '+shareIcon()+' اللي تحت في سفاري (أو فوق في الشريط).</li>'+
      '<li>انزل في القائمة واختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>'+
      '<li>دوس <b>«إضافة»</b> فوق على الشمال.</li></ol>'+
      '<p class="tiny">لو مش لاقي «إضافة إلى الشاشة الرئيسية»، يبقى إنت مش في سفاري — افتح اللينك في سفاري الأول.</p>';
  } else if (andr) {
    steps = '<ol style="padding-inline-start:20px;line-height:2">'+
      '<li>دوس قائمة المتصفح <b>⋮</b> فوق على اليمين.</li>'+
      '<li>اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>'+
      '<li>أكد <b>«تثبيت»</b>.</li></ol>';
  } else {
    steps = '<ol style="padding-inline-start:20px;line-height:2">'+
      '<li><b>كروم أو إيدج على ويندوز/ماك:</b> أيقونة التثبيت (⊕ أو شاشة صغيرة) في شريط العنوان — أو قائمة ⋮ ← «تثبيت قانوني» / «تثبيت هذا الموقع كتطبيق».</li>'+
      '<li><b>سفاري على ماك:</b> من قائمة File ← «Add to Dock» (ماك سونوما أو أحدث).</li>'+
      '<li>بعد التثبيت هتلاقي أيقونة «قانوني» في قائمة البرامج وتفتح في نافذة لوحدها.</li></ol>';
  }
  var h = '<div class="card" id="instBox" style="margin-top:12px"><h3>تثبيت التطبيق على الشاشة</h3>'+
    steps +
    '<div class="notice info" style="margin:10px 0">التطبيق بيشتغل من المتصفح عادي بدون تثبيت. التثبيت بس بيخليه أيقونة على الشاشة ويفتح أوفلاين، وبيقلل احتمال إن المتصفح يمسح بياناتك.</div>'+
    '<div class="row"><button class="btn ghost sm" id="instClose" type="button">تمام</button></div></div>';
  var old = document.getElementById('instBox'); if (old) old.remove();
  var box = document.createElement('div');
  box.innerHTML = h;
  var main = $('#main'); main.insertBefore(box, main.firstChild.nextSibling);
  document.getElementById('instClose').onclick = function(){ box.remove(); };
  box.scrollIntoView({behavior:'smooth', block:'start'});
}
document.addEventListener('DOMContentLoaded', function(){
  if (inApp()) setTimeout(showInAppBanner, 600);
  var dl = document.getElementById('dlBtn');
  if (dl) {
    dl.onclick = function(){ installFlow(); };
    var st = document.getElementById('dlSteps');
    if (st) {
      if (inApp()) st.innerHTML = '<p><b>إنت فاتح جوه '+inApp()+'</b> — التثبيت مش بيشتغل هنا. اضغط ⋯ فوق ← «فتح في Safari/Chrome»، وبعدين اضغط الزرار تاني.</p>';
      else if (isIOS()) st.innerHTML = '<p>آيفون: اضغط زرار المشاركة '+shareIcon()+' ← «إضافة إلى الشاشة الرئيسية» ← «إضافة».</p>';
      else if (isAndroid()) st.innerHTML = '<p>أندرويد: قائمة المتصفح ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>';
      else st.innerHTML = '<p>كمبيوتر: كروم/إيدج — أيقونة التثبيت في شريط العنوان أو ⋮ ← «تثبيت». سفاري ماك — File ← «Add to Dock».</p>';
    }
  }
});

/* ---------- طريق التقاضي ---------- */
var TRACKS = [
  { id:'civil', name:'مدني', steps:[
    ['محكمة أول درجة', 'الدعوى تُرفع بصحيفة تودع قلم الكتاب، وتشتمل على بيانات محددة.', ['civpro',63]],
    ['الاستئناف', 'ميعاده ٤٠ يومًا من تاريخ صدور الحكم (أو ١٥ يومًا في المواد المستعجلة)، ويبدأ من تاريخ الصدور ما لم ينص القانون على غيره.', ['civpro',227,'civpro',213,'civpro',18]],
    ['النقض', 'ميعاده ٦٠ يومًا، ويُرفع بصحيفة يوقّعها محامٍ مقبول أمام محكمة النقض.', ['civpro',252,'civpro',253]]
  ]},
  { id:'criminal', name:'جنائي', steps:[
    ['التحقيق', 'النيابة العامة تختص دون غيرها برفع الدعوى الجنائية ومباشرتها .', ['crimpro',1]],
    ['المحاكمة', 'أمام محكمة الجنح أو الجنايات حسب نوع الجريمة والعقوبة المقررة.', []],
    ['الاستئناف', 'ميعاد الاستئناف ١٠ أيام في الجنح ولأوامر النيابة ميعاد ١٠ أيام من تاريخ صدور الأمر أو إعلانه.', ['crimpro',409,'crimpro',166]],
    ['النقض', 'ميعاده ٦٠ يومًا .', ['civpro',252]],
    ['تنبيه مهم', 'قانون الإجراءات الجنائية الجديد ١٧٤ لسنة ٢٠٢٥ يلغي القانون ١٥٠ لسنة ١٩٥٠، لكنه لا يسري إلا من ١ أكتوبر ٢٠٢٧ — راجع النسختين في التطبيق.', ['crimpro2025',6]]
  ]},
  { id:'admin', name:'إداري', steps:[
    ['التظلم', 'التظلم الإداري يقطع ميعاد رفع دعوى الإلغاء.', ['statecouncil',24]],
    ['دعوى الإلغاء', 'ميعادها ٦٠ يومًا من تاريخ نشر القرار أو إعلان صاحب الشأن به .', ['statecouncil',24]],
    ['وقف التنفيذ', 'رفع الطلب لا يوقف التنفيذ، ويجوز للمحكمة أن تأمر بوقفه إذا تعذر تدارك نتائج التنفيذ .', ['statecouncil',49]],
    ['الطعن أمام الإدارية العليا', 'ميعاده ٦٠ يومًا من تاريخ صدور الحكم .', ['statecouncil',44]]
  ]},
  { id:'family', name:'أسرة', steps:[
    ['محكمة الأسرة', 'قضايا الأحوال الشخصية لها إجراءاتها الخاصة أمام محكمة الأسرة (قانون ١ لسنة ٢٠٠٠).', ['psproc',1]],
    ['الاستئناف', 'يخضع لميعاد الطعن العام في قانون المرافعات ما لم ينص القانون على غيره .', ['civpro',227,'civpro',213]],
    ['تنفيذ الأحكام', 'أحكام النفقة والحضانة لها مسار تنفيذ خاص أمام محكمة الأسرة.', []]
  ]},
  { id:'labor', name:'عمالي', steps:[
    ['المحكمة العمالية', 'لها قلم كتاب وإدارة تنفيذ خاصة داخل دائرة اختصاصها .', ['labor',184]],
    ['الاستئناف', 'ميعاد الطعن العام ٤٠ يومًا ما لم ينص قانون العمل على غيره.', ['civpro',227]],
    ['النقض', 'ميعاده ٦٠ يومًا .', ['civpro',252]]
  ]},
  { id:'exec', name:'تنفيذ', steps:[
    ['السند التنفيذي', 'الأحكام والمحاضر والأوراق الرسمية القابلة للتنفيذ تُقدَّم لقلم التنفيذ المختص.', []],
    ['إجراءات التنفيذ', 'تبدأ بالإعلان بالسند ثم الحجز والبيع بالمزاد وفق أحكام قانون المرافعات.', []],
    ['الإشكال في التنفيذ', 'يُرفع أمام المحكمة المختصة، ويجوز معه طلب وقف التنفيذ.', []]
  ]}
];
function viewTrack(id){
  var list = TRACKS;
  if (!id) {
    $('#main').innerHTML = '<h1>طريق التقاضي</h1><p class="muted">خطوات كل نوع قضية بالترتيب، وبالمواد والمدد اللي عندنا نصها.</p>'+
      '<div class="grid">'+list.map(function(t){ return '<a class="tile" href="#/track/'+t.id+'"><b>'+esc(t.name)+'</b><span>'+arNum(t.steps.length)+' خطوات</span></a>'; }).join('')+'</div>';
    return;
  }
  var t = list.filter(function(x){return x.id===id;})[0];
  if (!t) { $('#main').innerHTML = '<p>غير موجود.</p>'; return; }
  var h = '<div class="art-head"><div class="path"><a href="#/track">طريق التقاضي</a> ‹ '+esc(t.name)+'</div><h1>'+esc(t.name)+'</h1></div>';
  h += '<div class="card">'+t.steps.map(function(s, i){
    var refs = '';
    var r = s[2] || [];
    for (var j=0;j<r.length;j+=2){
      var code = r[j], n = r[j+1];
      refs += ' <a class="ref" href="#/a/'+code+'/'+kOf(code,n)+'">م. '+arNum(n)+'</a>';
    }
    return '<div style="display:flex;gap:10px;margin-bottom:14px"><div style="flex:0 0 28px;height:28px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;font-weight:700">'+arNum(i+1)+'</div>'+
      '<div><b>'+esc(s[0])+'</b><div style="font-size:.92em">'+esc(s[1])+refs+'</div></div></div>';
  }).join('')+'</div>';
  h += '<div class="notice warn">الخطوات دي ترتيب عام. المدد والمواعيد بتتغير بحسب نوع الحكم والخصوم، ولو مفيش رقم مادة مكتوب يبقى مفيش نص محدد عندنا نبنى عليه.</div>';
  $('#main').innerHTML = h;
}
function kOf(code, n){
  var d = (window.QANON && QANON.cache) ? QANON.cache[code] : null;
  if (d && d.articles) { for (var i=0;i<d.articles.length;i++) if (d.articles[i].n===n) return d.articles[i].k; }
  return 0;
}

window.QEXT = window.QEXT || {};
window.QEXT.courts = viewPlaces;
window.QEXT.places = viewPlaces;
window.QEXT.install = installFlow;
window.QEXT.track = viewTrack;
})();
