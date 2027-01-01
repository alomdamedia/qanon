/* قانوني — app6.js : كارت الإعلان، وضع القاعة، حاسبة التكلفة، QR، السكانر، مشاركة القضية، مصروفات القضية */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function money(n){ var v=Math.round((+n||0)*100)/100; return arNum(v.toLocaleString('en-US',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
var WA = '201555772577';

/* ---------- ١) كارت الإعلان ---------- */
function viewPromo(){
  $('#main').innerHTML = '<h1>إعلان التطبيق</h1>'+
    '<p class="muted">كارت جاهز للتحويل على واتساب — صورة واحدة فيها اللي التطبيق بيعمله واللينك.</p>'+
    '<div id="promoPrev" style="margin:10px 0"></div>'+
    '<div class="row"><button class="btn" id="promoDl" type="button">تنزيل الصورة</button>'+
    '<button class="btn ghost" id="promoShare" type="button">إرسال على واتساب</button></div>'+
    '<p class="tiny" id="promoMsg"></p>';
  loadCounts().then(function(n){ var cv = promoCanvas(n); mountPromo(cv); });
}
function loadCounts(){
  var cached = Q().codes && Q().codes();
  if (cached && cached.codes) {
    return Promise.resolve({ codes: cached.codes.length, arts: cached.total, forms: (window.QCONTENT && window.QCONTENT.forms ? window.QCONTENT.forms.length : 0) });
  }
  return fetch('./data/codes.json').then(function(r){ return r.json(); }).then(function(d){
    return { codes: d.codes.length, arts: d.total, forms: (window.QCONTENT && window.QCONTENT.forms ? window.QCONTENT.forms.length : 0) };
  }).catch(function(){ return { codes: 28, arts: 6100, forms: (window.QCONTENT && window.QCONTENT.forms ? window.QCONTENT.forms.length : 0) }; });
}
function mountPromo(cv){
  var box = $('#promoPrev'); box.innerHTML = '';
  box.appendChild(cv);
  cv.style.maxWidth = '100%'; cv.style.borderRadius = '14px';
  $('#promoDl').onclick = function(){
    window.QPDF.canvasToBlob(cv, 'image/png').then(function(b){ download(b, 'qanoni-promo.png'); });
  };
  $('#promoShare').onclick = function(){
    window.QPDF.canvasToBlob(cv, 'image/png').then(function(b){
      window.QPDF.shareOrDownload(b, 'qanoni-promo.png', 'تطبيق قانوني');
    });
  };
}
function promoCanvas(n){
  n = n || { codes: 28, arts: 6100, forms: 19 };
  var W = 1080, H = 1350;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var g = cv.getContext('2d');
  var grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#123a5e'); grad.addColorStop(1, '#0b2440');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.direction = 'rtl'; g.textAlign = 'right';
  g.fillStyle = '#d9b46a'; g.font = 'bold 96px "Noto Naskh Arabic", serif';
  g.fillText('قانوني', W - 90, 190);
  g.fillStyle = '#ffffff'; g.font = '40px sans-serif';
  g.fillText('قوانين مصر في جيبك', W - 90, 260);
  var lines = [
    arNum(n.codes) + ' قانون بالنص — ' + arNum(n.arts) + ' مادة: مدني، عقوبات، إجراءات، مرافعات، تجارة، عمل، أسرة، إدارى…',
    'بحث في كل المواد بكلمة أو برقم المادة',
    arNum(n.forms) + ' نموذج عريضة وعقد جاهزين للطبع والـPDF',
    'دفوع ونقاط تحضير لكل نوع قضية',
    'مواعيد الطعون والرسوم والميراث بحاسبة',
    'ملف قضية ومستندات وخريطة محاكم وأقسام'
  ];
  g.font = '38px sans-serif'; g.fillStyle = '#e9e5da';
  var y = 370;
  lines.forEach(function(l){
    g.fillStyle = '#d9b46a'; g.beginPath(); g.arc(W - 105, y - 12, 7, 0, 7); g.fill();
    g.fillStyle = '#e9e5da';
    wrap(g, l, W - 260).forEach(function(x){ g.fillText(x, W - 135, y); y += 52; });
    y += 22;
  });
  g.fillStyle = '#ffffff'; g.fillRect(70, H - 300, W - 140, 3);
  g.fillStyle = '#d9b46a'; g.font = 'bold 52px sans-serif';
  g.fillText('alomdamedia.github.io/qanon', W - 90, H - 200);
  g.fillStyle = '#ffffff'; g.font = '40px sans-serif';
  g.fillText('واتساب: ٠١٥٥٥٧٧٢٥٧٧', W - 90, H - 130);
  g.fillStyle = '#9fb0c0'; g.font = '32px sans-serif';
  g.fillText('يفتح من المتصفح · يتحمّل على الشاشة · يشتغل أوفلاين', W - 90, H - 70);
  return cv;
}
function wrap(g, text, maxW){
  var words = String(text).split(/\s+/), out = [], cur = '';
  words.forEach(function(w){
    var t = (cur ? cur + ' ' : '') + w;
    if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t;
  });
  if (cur) out.push(cur);
  return out;
}
function download(blob, name){
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

/* ---------- ٢) وضع قاعة المحكمة ---------- */
function applyCourt(on){
  var root = document.documentElement;
  if (on) {
    if (!root.getAttribute('data-fs-before')) root.setAttribute('data-fs-before', root.style.getPropertyValue('--fs') || '17px');
    root.classList.add('courtmode');
    root.style.setProperty('--fs', '26px');
  } else {
    root.classList.remove('courtmode');
    var prev = root.getAttribute('data-fs-before') || '17px';
    root.style.setProperty('--fs', prev);
    root.removeAttribute('data-fs-before');
  }
}
function toggleCourtMode(){
  var on = !document.documentElement.classList.contains('courtmode');
  applyCourt(on);
  try { localStorage.setItem('qanon.court', on ? '1' : ''); } catch(e){}
  alert(on ? 'وضع قاعة المحكمة اتفعّل: خط كبير وواجهة أبسط.' : 'اتقفل.');
}
function initCourtMode(){
  try { if (localStorage.getItem('qanon.court') === '1') applyCourt(true); } catch(e){}
}

/* ---------- ٣) حاسبة تكلفة الدعوى ---------- */
function viewCost(){
  $('#main').innerHTML = '<div class="art-head"><div class="path"><a href="#/calc">الحاسبات</a> ‹ تكلفة الدعوى</div><h1>حاسبة تكلفة الدعوى</h1>'+
    '<p class="tiny">تقدير إجمالي المصاريف المتوقعة. الرسوم محسوبة من نص القانون، والباقي تقديري.</p></div>'+
    '<div class="card">'+
    '<div class="field"><label>قيمة الدعوى (جنيه)</label><input id="cVal" type="number" min="0" step="100" placeholder="50000"></div>'+
    '<div class="field"><label>إعلان صحيفة الدعوى (جنيه)</label><input id="cNotice" type="number" min="0" step="10" value="0"></div>'+
    '<div class="field"><label>أتعاب خبير (تقديري — جنيه)</label><input id="cExpert" type="number" min="0" step="100" value="0"></div>'+
    '<div class="field"><label>أتعاب محاماة متوقعة (تقديري — جنيه)</label><input id="cFee" type="number" min="0" step="100" value="0"></div>'+
    '<div class="field"><label>مصاريف أخرى (انتقالات/صور/دمغات)</label><input id="cOther" type="number" min="0" step="50" value="0"></div>'+
    '<div class="row"><button class="btn" id="cGo" type="button">احسب</button></div></div><div id="cOut"></div>';
  $('#cGo').onclick = function(){
    var v = parseFloat($('#cVal').value) || 0;
    var notice = parseFloat($('#cNotice').value) || 0;
    var expert = parseFloat($('#cExpert').value) || 0;
    var fee = parseFloat($('#cFee').value) || 0;
    var other = parseFloat($('#cOther').value) || 0;
    var courtFee = 0;
    if (v > 0) {
      var bands = [[250,0.02],[2000,0.03],[4000,0.04],[Infinity,0.05]], prev = 0, rest = v;
      for (var i=0;i<bands.length;i++){
        var slice = Math.min(rest, bands[i][0]-prev);
        if (slice <= 0) break;
        courtFee += slice*bands[i][1]; rest -= slice; prev = bands[i][0];
        if (rest <= 0) break;
      }
      courtFee = Math.min(courtFee, 1000);
    }
    var total = courtFee + notice + expert + fee + other;
    $('#cOut').innerHTML = '<div class="card"><h2>التقدير</h2><table class="codes"><tbody>'+
      '<tr><td>الرسم القضائي النسبي (م. ١ و٩ — بحد أقصى ١٠٠٠ج)</td><td>'+money(courtFee)+' جنيه</td></tr>'+
      '<tr><td>إعلان صحيفة الدعوى</td><td>'+money(notice)+' جنيه</td></tr>'+
      '<tr><td>أتعاب الخبير (تقديري)</td><td>'+money(expert)+' جنيه</td></tr>'+
      '<tr><td>أتعاب المحاماة (تقديري)</td><td>'+money(fee)+' جنيه</td></tr>'+
      '<tr><td>مصاريف أخرى</td><td>'+money(other)+' جنيه</td></tr>'+
      '<tr><td><b>الإجمالي التقديري</b></td><td><b>'+money(total)+' جنيه</b></td></tr>'+
      '</tbody></table>'+
      '<p class="tiny">الرسم القضائي محسوب من نص المادتين ١ و٩ من قانون الرسوم القضائية ٩٠ لسنة ١٩٤٤. باقي البنود تقديرية بتدخلها إنت، وممكن تختلف من محكمة لمحكمة (رسوم إعلان، خبرة، دمغات).</p></div>';
  };
}

/* ---------- ٤) QR ---------- */
function qrCanvas(text, size){
  if (typeof qrcode !== 'function') return null;
  var qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  var count = qr.getModuleCount();
  var cell = Math.max(2, Math.floor((size || 320) / count));
  var cv = document.createElement('canvas');
  cv.width = cv.height = cell * count + 24;
  var g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle = '#123a5e';
  for (var r=0;r<count;r++) for (var c=0;c<count;c++) if (qr.isDark(r,c)) g.fillRect(12 + c*cell, 12 + r*cell, cell, cell);
  return cv;
}
function viewQr(){
  var hash = location.hash;
  var q = '';
  var m = /[?&]u=([^&]+)/.exec(hash);
  if (m) q = decodeURIComponent(m[1]);
  var full = q || (location.origin + location.pathname);
  $('#main').innerHTML = '<h1>كود QR</h1><p class="muted">امسح الكود يفتح اللينك على الموبايل — مناسب للمحاضرات واللافتات والمشاركة السريعة.</p>'+
    '<div class="card"><div class="field"><label>اللينك</label><input id="qrIn" value="'+esc(full)+'"></div>'+
    '<div class="row"><button class="btn" id="qrGo" type="button">توليد</button><button class="btn ghost" id="qrDl" type="button">تنزيل الصورة</button></div></div>'+
    '<div id="qrBox" style="text-align:center;padding:10px"></div>';
  function draw(){
    var t = $('#qrIn').value.trim();
    if (!t) return;
    var cv = qrCanvas(t, 480);
    $('#qrBox').innerHTML = '';
    if (!cv) { $('#qrBox').textContent = 'مكتبة QR مش متاحة.'; return; }
    cv.style.maxWidth = '100%'; cv.style.background = '#fff'; cv.style.borderRadius = '12px';
    $('#qrBox').appendChild(cv);
    $('#qrDl').onclick = function(){ window.QPDF.canvasToBlob(cv, 'image/png').then(function(b){ download(b, 'qr.png'); }); };
  }
  $('#qrGo').onclick = draw;
  draw();
}

/* ---------- ٥) سكانر صور ← PDF ---------- */
function viewScan(){
  $('#main').innerHTML = '<h1>صور ← PDF</h1><p class="muted">صوّر المستند بكاميرا الموبايل أو اختار صور، ورتبهم، وطلع PDF واحد.</p>'+
    '<div class="card"><input type="file" id="scFiles" accept="image/*" multiple>'+
    '<div id="scList" style="margin-top:10px"></div>'+
    '<div class="row" style="margin-top:10px"><button class="btn" id="scPdf" type="button">توليد PDF</button>'+
    '<button class="btn ghost" id="scShare" type="button">إرسال على واتساب</button></div>'+
    '<p class="tiny" id="scMsg"></p></div>';
  var pages = [];
  $('#scFiles').onchange = function(){
    var files = Array.prototype.slice.call(this.files || []);
    pages = [];
    var loaded = 0;
    files.forEach(function(f, i){
      var url = URL.createObjectURL(f);
      var img = new Image();
      img.onload = function(){
        pages[i] = img;
        loaded++;
        if (loaded === files.length) render();
      };
      img.src = url;
    });
    function render(){
      $('#scList').innerHTML = pages.filter(Boolean).map(function(im, i){
        return '<div style="display:inline-block;margin:4px;text-align:center"><img src="'+im.src+'" style="width:90px;height:120px;object-fit:cover;border-radius:8px;border:1px solid var(--line)"><div class="tiny">'+arNum(i+1)+'</div></div>';
      }).join('');
    }
  };
  function build(){
    var list = pages.filter(Boolean);
    if (!list.length) return null;
    var jpegs = list.map(function(im){
      var cv = document.createElement('canvas');
      var maxW = 1240;
      var scale = Math.min(1, maxW / im.width);
      cv.width = Math.round(im.width*scale); cv.height = Math.round(im.height*scale);
      var g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0,0,cv.width,cv.height);
      g.drawImage(im, 0, 0, cv.width, cv.height);
      return { data: cv.toDataURL('image/jpeg', 0.85), w: cv.width, h: cv.height };
    });
    return buildMultiPdf(jpegs);
  }
  $('#scPdf').onclick = function(){
    var blob = build();
    if (!blob) { $('#scMsg').textContent = 'اختار صور الأول.'; return; }
    download(blob, 'scan.pdf');
    $('#scMsg').textContent = 'اتنزل PDF بعدد ' + arNum(pages.filter(Boolean).length) + ' صفحة.';
  };
  $('#scShare').onclick = function(){
    var blob = build();
    if (!blob) { $('#scMsg').textContent = 'اختار صور الأول.'; return; }
    window.QPDF.shareOrDownload(blob, 'scan.pdf', 'مستند ممسوح');
  };
}
function b64ToBytes(dataUrl){
  var b64 = String(dataUrl).split(',')[1];
  var bin = atob(b64), out = new Uint8Array(bin.length);
  for (var i=0;i<bin.length;i++) out[i] = bin.charCodeAt(i);
  return out;
}
function buildMultiPdf(pages){
  var enc = new TextEncoder(), parts = [], offsets = [], len = 0;
  function push(x){ var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
  function obj(n, body){ offsets[n] = len; push(n + ' 0 obj\n' + body + '\nendobj\n'); }
  push('%PDF-1.4\n');
  var kids = [];
  pages.forEach(function(p, i){ kids.push((3 + i*3) + ' 0 R'); });
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pages.length + ' >>');
  pages.forEach(function(p, i){
    var pageN = 3 + i*3, imgN = pageN + 1, contN = pageN + 2;
    var bytes = b64ToBytes(p.data);
    obj(pageN, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ' + imgN + ' 0 R >> >> /Contents ' + contN + ' 0 R >>');
    offsets[imgN] = len;
    push(imgN + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h +
         ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
    push(bytes); push('\nendstream\nendobj\n');
    var content = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
    obj(contN, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
  });
  var total = 3 + pages.length*3;
  var xref = len;
  var x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
  for (var i = 1; i < total; i++) x += ('0000000000' + (offsets[i]||0)).slice(-10) + ' 00000 n \n';
  push(x);
  push('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  var out = new Uint8Array(len), p2 = 0;
  parts.forEach(function(b){ out.set(b, p2); p2 += b.length; });
  return new Blob([out], {type:'application/pdf'});
}

/* ---------- ٦) مشاركة القضية ---------- */
function viewShareCase(caseId){
  var c = Q().getCaseById ? Q().getCaseById(caseId) : null;
  if (!c) { var l = Q().getCases ? Q().getCases() : []; for (var i=0;i<l.length;i++) if (l[i].id===caseId) c = l[i]; }
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة.</p>'; return; }
  var slim = {t:c.title, co:c.court, n:c.caseNo, d:c.next, p:c.plaintiff, df:c.defendant, cl:c.client, no:c.notes};
  var payload = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(slim)))));
  var link = location.origin + location.pathname + '#/shared/' + payload;
  $('#main').innerHTML = '<h1>مشاركة القضية</h1><p class="muted">لينك بيقرأه زميلك ويفتحه في التطبيق — من غير أي سيرفر.</p>'+
    '<div class="card"><div class="field"><label>اللينك</label><textarea id="shLink" style="min-height:90px">'+esc(link)+'</textarea></div>'+
    '<div class="row"><button class="btn" id="shCopy" type="button">نسخ</button><a class="btn ghost" id="shWa" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent('قضية: '+(c.title||'')+'\n'+link)+'">إرسال على واتساب</a></div>'+
    '<div id="shQr" style="text-align:center;margin-top:12px"></div></div>';
  $('#shCopy').onclick = function(){
    var ta = $('#shLink'); ta.select();
    try { document.execCommand('copy'); alert('اتنسخ.'); } catch(e){ alert('النسخ مش متاح — اختار النص وانسخه.'); }
  };
  var cv = qrCanvas(link, 420);
  if (cv) { cv.style.maxWidth = '100%'; cv.style.background='#fff'; $('#shQr').appendChild(cv); }
}
function viewShared(payload){
  var c = null;
  try { c = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(payload))))); } catch(e){}
  if (!c) { $('#main').innerHTML = '<p>اللينك مش صحيح.</p>'; return; }
  $('#main').innerHTML = '<div class="art-head"><div class="path">قضية مشتركة</div><h1>'+esc(c.t||'قضية')+'</h1></div>'+
    '<div class="card"><table class="codes"><tbody>'+
    '<tr><td>المحكمة</td><td>'+esc(c.co||'—')+'</td></tr>'+
    '<tr><td>رقم القضية</td><td>'+esc(c.n||'—')+'</td></tr>'+
    '<tr><td>الجلسة</td><td>'+esc(c.d||'—')+'</td></tr>'+
    '<tr><td>الخصوم</td><td>'+esc((c.p||'')+' / '+(c.df||''))+'</td></tr>'+
    '<tr><td>الموكل</td><td>'+esc(c.cl||'—')+'</td></tr>'+
    '<tr><td>ملاحظات</td><td>'+esc(c.no||'—')+'</td></tr></tbody></table>'+
    '<div class="row" style="margin-top:10px"><button class="btn" id="shAdd" type="button">إضافة عندي</button></div></div>';
  $('#shAdd').onclick = function(){
    var l = Q().getCases ? Q().getCases().slice() : [];
    var rec = {id:'c'+Date.now(), title:c.t, court:c.co, caseNo:c.n, next:c.d, plaintiff:c.p, defendant:c.df, client:c.cl, notes:c.no, status:'open'};
    l.push(rec); Q().saveCases(l); alert('اتضافت في قضاياك.'); location.hash = '#/cases';
  };
}

/* ---------- ٧) مصروفات القضية ---------- */
function viewCaseExpenses(caseId){
  var l = Q().getCases ? Q().getCases() : [];
  var c = null; for (var i=0;i<l.length;i++) if (l[i].id===caseId) c = l[i];
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة.</p>'; return; }
  var all = ls('qanon.caseexp', []);
  var mine = all.filter(function(x){ return x.caseId===caseId; });
  var total = mine.reduce(function(a,x){ return a + (+x.amount||0); }, 0);
  var byMonth = {};
  mine.forEach(function(x){ var m = (x.date||'').slice(0,7); byMonth[m] = (byMonth[m]||0) + (+x.amount||0); });
  $('#main').innerHTML = '<div class="art-head"><div class="path"><a href="#/cases">القضايا</a> ‹ مصروفات</div><h1>مصروفات: '+esc(c.title||'قضية')+'</h1></div>'+
    '<div class="card"><div class="row"><input id="exAmt" type="number" placeholder="المبلغ" style="width:120px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
    '<input id="exNote" placeholder="البيان" style="flex:1;min-width:120px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
    '<input id="exDate" type="date" value="'+today()+'" style="padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
    '<button class="btn sm" id="exAdd" type="button">إضافة</button></div></div>'+
    '<div class="card"><h3>الإجمالي: '+money(total)+' جنيه</h3>'+
    (mine.length? '<div class="list">'+mine.slice().reverse().map(function(x){
      return '<div class="item"><span class="lab">'+money(x.amount)+' جنيه</span><span class="sec">'+esc(x.date||'')+'</span><span class="txt">'+esc(x.note||'')+'</span></div>';
    }).join('')+'</div>' : '<p class="tiny">مفيش مصروفات مسجلة.</p>')+'</div>'+
    '<div class="card"><h3>إحصائية شهرية</h3><table class="codes"><tbody>'+Object.keys(byMonth).sort().reverse().map(function(m){
      return '<tr><td>'+esc(m)+'</td><td>'+money(byMonth[m])+' جنيه</td></tr>';
    }).join('')+'</tbody></table></div>';
  $('#exAdd').onclick = function(){
    var amt = parseFloat($('#exAmt').value)||0;
    if (!amt) { alert('اكتب المبلغ.'); return; }
    var list = ls('qanon.caseexp', []);
    list.push({caseId:caseId, amount:amt, note:$('#exNote').value, date:$('#exDate').value||today()});
    save('qanon.caseexp', list); location.reload();
  };
}
function viewOfficeStats(){
  var all = ls('qanon.caseexp', []);
  var byMonth = {};
  all.forEach(function(x){ var m=(x.date||'').slice(0,7); byMonth[m]=(byMonth[m]||0)+(+x.amount||0); });
  var led = ls('qanon.ledger', []);
  var inByMonth = {};
  led.forEach(function(x){ if (x.type!=='in') return; var m=(x.date||'').slice(0,7); inByMonth[m]=(inByMonth[m]||0)+(+x.amount||0); });
  var months = Array.from(new Set(Object.keys(byMonth).concat(Object.keys(inByMonth)))).sort().reverse();
  $('#main').innerHTML = '<h1>إحصائية المكتب</h1><p class="muted">التحصيل والمصروفات شهريًا من السجلات اللي عندك.</p>'+
    '<div class="card"><table class="codes"><thead><tr><th>الشهر</th><th>تحصيل</th><th>مصروفات قضايا</th><th>الصافي</th></tr></thead><tbody>'+
    (months.length? months.map(function(m){
      var i2 = inByMonth[m]||0, e2 = byMonth[m]||0;
      return '<tr><td>'+esc(m)+'</td><td>'+money(i2)+'</td><td>'+money(e2)+'</td><td>'+money(i2-e2)+'</td></tr>';
    }).join('') : '<tr><td colspan="4">مفيش بيانات لسه.</td></tr>')+
    '</tbody></table></div>';
}

window.QEXT = window.QEXT || {};
window.QEXT.promo = viewPromo;
window.QEXT.cost = viewCost;
window.QEXT.qr = viewQr;
window.QEXT.scan = viewScan;
window.QEXT.sharecase = viewShareCase;
window.QEXT.shared = viewShared;
window.QEXT.caseexp = viewCaseExpenses;
window.QEXT.office = viewOfficeStats;
window.QEXT.courtmode = toggleCourtMode;
initCourtMode();
})();
