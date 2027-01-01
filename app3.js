/* قانوني — app3.js : القاموس، العطلات، المشاركة، النسخ الاحتياطي، مبادئ النقض */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }

/* دمج النماذج الإضافية */
if (window.QCONTENT && window.QCONTENT2 && window.QCONTENT.forms) {
  window.QCONTENT.forms = window.QCONTENT.forms.concat(window.QCONTENT2.forms || []);
}

/* ---------- القاموس ---------- */
function viewGlossary(){
  var g = (window.QCONTENT2 && window.QCONTENT2.glossary) || [];
  $('#main').innerHTML = '<h1>قاموس المصطلحات</h1>'+
    '<p class="muted">عربي/إنجليزي — '+arNum(g.length)+' مصطلح. ترجمة عملية شائعة في العمل القانوني، مش ترجمة معتمدة.</p>'+
    '<form class="searchbar" id="glF"><input id="glQ" type="search" placeholder="ابحث بالعربي أو الإنجليزي…" aria-label="بحث في القاموس"><button class="btn" type="submit">بحث</button></form>'+
    '<div id="glList"></div>';
  function render(q){
    var nq = String(q||'').toLowerCase().trim();
    var rows = g.filter(function(p){ return !nq || p[0].toLowerCase().indexOf(nq)>=0 || p[1].toLowerCase().indexOf(nq)>=0; });
    $('#glList').innerHTML = rows.length
      ? '<div class="list">'+rows.map(function(p){ return '<div class="item"><span class="lab">'+esc(p[0])+'</span><span class="txt" dir="ltr" style="text-align:left">'+esc(p[1])+'</span></div>'; }).join('')+'</div>'
      : '<p class="empty">مفيش نتائج.</p>';
  }
  $('#glF').onsubmit = function(e){ e.preventDefault(); render($('#glQ').value); };
  $('#glQ').oninput = function(){ render(this.value); };
  render('');
}

/* ---------- العطلات ---------- */
function viewHolidays(){
  var H = (window.QCONTENT2 && window.QCONTENT2.holidays) || [];
  var months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var fixed = H.filter(function(h){ return h[2]==='ثابت'; }).sort(function(a,b){ return a[0]<b[0]?-1:1; });
  var movable = H.filter(function(h){ return h[2]!=='ثابت'; });
  var h = '<h1>العطلات الرسمية</h1><p class="muted">العطلات الثابتة في التاريخ الميلادي، والعطلات المتغيرة اللي بتتحدد سنويًا.</p>';
  h += '<div class="card"><h2>ثابتة</h2><div class="list">'+fixed.map(function(x){
    var m = +x[0].slice(0,2), d = +x[0].slice(3,5);
    return '<div class="item"><span class="lab">'+esc(x[1])+'</span><span class="txt">'+arNum(d)+' '+months[m-1]+'</span></div>';
  }).join('')+'</div></div>';
  h += '<div class="card"><h2>متغيرة (هجرية/قبطية)</h2><div class="list">'+movable.map(function(x){
    return '<div class="item"><span class="lab">'+esc(x[1])+'</span><span class="txt">'+esc(x[2])+'</span></div>';
  }).join('')+'</div>'+
  '<p class="tiny" style="margin-top:8px">مواعيد الأعياد المتغيرة بتعلن رسميًا كل سنة، والحاسبة بتاعة المواعيد مش بتحسبها تلقائيًا — تأكد منها قبل حساب أي ميعاد.</p></div>';
  h += '<div class="card"><h2>مواعيد المحاكم</h2>'+
  '<p>مواعيد العمل بالمحاكم ومواعيد الجلسات بتتحدد بقرارات رسمية لكل محكمة، ومفيش جدول موحّد منشور تقدر الحاسبة تعتمد عليه. اسأل قلم كتاب المحكمة المختصة، أو راجع بوابة وزارة العدل.</p>'+
  '<p><a class="btn ghost sm" href="https://www.moj.gov.eg/" target="_blank" rel="noopener">بوابة وزارة العدل</a></p></div>';
  $('#main').innerHTML = h;
}

/* ---------- المشاركة ---------- */
function shareArticle(codeId, k){
  var d = Q().cache ? Q().cache[codeId] : null;
  if (!d) { alert('المادة لسه بتتحمل.'); return; }
  var a = null;
  for (var i=0;i<d.articles.length;i++) if (String(d.articles[i].k)===String(k)) a = d.articles[i];
  if (!a) return;
  var text = a.l + '\n' + a.t + '\n\n— ' + d.meta.name + ' (' + d.meta.law + ')\nمن تطبيق قانوني';
  var url = 'https://wa.me/?text=' + encodeURIComponent(text.slice(0,1200));
  var h = '<div class="card" style="margin-top:12px"><h3>مشاركة المادة</h3>'+
    '<div class="row"><a class="btn" href="'+url+'" target="_blank" rel="noopener">واتساب (نص)</a>'+
    '<button class="btn ghost" id="shImg" type="button">مشاركة كصورة</button>'+
    '<button class="btn ghost" id="shCopy" type="button">نسخ النص</button></div>'+
    '<p class="tiny" style="margin-top:8px">الصورة بتتولد على جهازك من نص المادة.</p></div>';
  var box = document.createElement('div');
  box.innerHTML = h;
  var host = $('#shareHost');
  if (host) { host.innerHTML=''; host.appendChild(box); } else { $('#main').insertBefore(box, $('#main').firstChild.nextSibling); }
  $('#shCopy').onclick = function(){
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); alert('اتنسخ.'); } catch(e){ alert('النسخ مش متاح.'); }
    ta.remove();
  };
  $('#shImg').onclick = function(){ makeImage(a, d, text); };
}
function makeImage(a, d, text){
  var W = 900, pad = 48;
  var lines = wrap(a.t, 44);
  var H = 260 + lines.length * 46;
  var cv = document.createElement('canvas');
  cv.width = W; cv.height = Math.min(H, 2200);
  var g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle = '#123a5e'; g.fillRect(0,0,cv.width,110);
  g.direction = 'rtl'; g.textAlign = 'right';
  g.fillStyle = '#d9b46a'; g.font = 'bold 30px sans-serif';
  g.fillText('قانوني', W-pad, 66);
  g.fillStyle = '#ffffff'; g.font = '24px sans-serif';
  g.fillText(d.meta.name, W-pad-130, 66);
  g.fillStyle = '#123a5e'; g.font = 'bold 40px serif';
  g.fillText(a.l, W-pad, 190);
  g.fillStyle = '#15202b'; g.font = '28px serif';
  var y = 250;
  lines.forEach(function(l){ if (y < cv.height-120){ g.fillText(l, W-pad, y); y += 46; } });
  g.fillStyle = '#5d6a78'; g.font = '20px sans-serif';
  g.fillText(d.meta.law + ' — ' + d.meta.amend, W-pad, cv.height-48);
  cv.toBlob(function(blob){
    if (!blob) return;
    var file = new File([blob], 'article.png', {type:'image/png'});
    if (navigator.canShare && navigator.canShare({files:[file]})) {
      navigator.share({files:[file], text: text.slice(0,200)}).catch(function(){});
    } else {
      var a2 = document.createElement('a');
      a2.href = URL.createObjectURL(blob); a2.download = 'article.png';
      document.body.appendChild(a2); a2.click();
      setTimeout(function(){ URL.revokeObjectURL(a2.href); a2.remove(); }, 1500);
    }
  }, 'image/png');
}
function wrap(t, per){
  var words = String(t).split(/\s+/), lines = [], cur = '';
  words.forEach(function(w){
    if ((cur + ' ' + w).trim().length > per) { lines.push(cur.trim()); cur = w; }
    else cur += ' ' + w;
  });
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

/* ---------- النسخ الاحتياطي ---------- */
function viewBackup(){
  $('#main').innerHTML = '<h1>النسخة الاحتياطية</h1>'+
    '<p class="muted">بياناتك (القضايا، الموكلين، الفواتير، السجل، الإعدادات) محفوظة على جهازك. خد نسخة واحفظها، وارجعها في أي وقت.</p>'+
    '<div class="card"><h3>تصدير</h3><p class="tiny">ملف JSON فيه كل بياناتك.</p><button class="btn" id="bkExp" type="button">تنزيل نسخة</button></div>'+
    '<div class="card"><h3>استرجاع</h3><p class="tiny">اختار ملف النسخة. البيانات الحالية هتتستبدل.</p><input type="file" id="bkFile" accept="application/json,.json"><div class="row" style="margin-top:8px"><button class="btn ghost" id="bkImp" type="button">استرجاع</button></div></div>'+
    '<div class="card"><h3>مسح البيانات</h3><p class="tiny">يمسح كل حاجة على الجهاز (مش بيرجع).</p><button class="btn ghost" id="bkClr" type="button">مسح</button></div>';
  $('#bkExp').onclick = function(){
    var out = { _files: [] };
    for (var i=0;i<localStorage.length;i++){
      var k = localStorage.key(i);
      if (k && k.indexOf('qanon.')===0) out[k] = localStorage.getItem(k);
    }
    collectFiles().then(function(files){
      out._files = files;
      if (files.length) out._note = 'بيانات + ' + files.length + ' ملف';
      var blob = new Blob([JSON.stringify(out,null,1)], {type:'application/json'});
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'qanoni-backup-'+new Date().toISOString().slice(0,10)+'.json';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }).catch(function(){ alert('تعذر جمع الملفات.'); });
  };
  $('#bkImp').onclick = function(){
    var f = $('#bkFile').files[0];
    if (!f) { alert('اختار ملف الأول.'); return; }
    var r = new FileReader();
    r.onload = function(){
      try {
        var data = JSON.parse(r.result);
        var n = 0;
        Object.keys(data).forEach(function(k){ if (k.indexOf('qanon.')===0){ localStorage.setItem(k, data[k]); n++; } });
        var files = data._files || [];
        restoreFiles(files).then(function(m){
          alert('اتسترجع '+arNum(n)+' مجموعة بيانات و'+arNum(m)+' ملف. هيعيد التحميل.');
          location.reload();
        });
      } catch(e){ alert('الملف مش صحيح.'); }
    };
    r.readAsText(f);
  };
  $('#bkClr').onclick = function(){
    if (!confirm('مسح كل البيانات؟ مفيش رجوع.')) return;
    var ks = [];
    for (var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if (k.indexOf('qanon.')===0) ks.push(k); }
    ks.forEach(function(k){ localStorage.removeItem(k); });
    alert('اتمسحت.'); location.reload();
  };
}

/* ---------- مبادئ محكمة النقض ---------- */
function viewCassation(){
  $('#main').innerHTML = '<h1>مبادئ محكمة النقض</h1>'+
    '<div class="notice warn">القسم ده فاضي عن قصد. مفيش مصدر منشور عام لنصوص مبادئ النقض أقدر أقراه وأتحقق منه، ومش هكتب مبادئ من ذاكرتي.</div>'+
    '<div class="card"><h3>اللي تعمله دلوقتي</h3>'+
    '<ul style="padding-inline-start:18px"><li>ابحث في موقع محكمة النقض الرسمي عن الطعن أو المبدأ.</li>'+
    '<li>أو استخدم خدمة بحث المبادئ في النقابة/المكتب الفني.</li></ul>'+
    '<p><a class="btn" href="https://www.cc.gov.eg/" target="_blank" rel="noopener">موقع محكمة النقض</a></p></div>'+
    '<div class="card"><h3>لو عندك مصدر</h3><p class="tiny">لو عندك ملف مبادئ أو رابط منصة بتنشرها، ابعتلنا عليه ونضيفه بعد ما نتحقق منه.</p>'+
    '<a class="btn ghost" href="https://wa.me/201555772577?text='+encodeURIComponent('عندي مصدر لمبادئ النقض عايز أضيفه للتطبيق')+'" target="_blank" rel="noopener">ابعت على واتساب</a></div>';
}

function idbAll(){
  return new Promise(function(res, rej){
    var r = indexedDB.open('qanoni', 1);
    r.onupgradeneeded = function(e){ var d=e.target.result; if(!d.objectStoreNames.contains('files')){ var st=d.createObjectStore('files',{keyPath:'id'}); st.createIndex('caseId','caseId',{unique:false}); } };
    r.onsuccess = function(e){
      var d = e.target.result;
      try {
        var tx = d.transaction('files','readonly').objectStore('files');
        var out=[]; var rq = tx.openCursor();
        rq.onsuccess = function(ev){ var c=ev.target.result; if(c){ out.push(c.value); c.continue(); } else res(out); };
        rq.onerror = function(){ res([]); };
      } catch(e){ res([]); }
    };
    r.onerror = function(){ res([]); };
  });
}
function collectFiles(){ return idbAll(); }
function restoreFiles(files){
  if (!files || !files.length) return Promise.resolve(0);
  return new Promise(function(res){
    var r = indexedDB.open('qanoni', 1);
    r.onupgradeneeded = function(e){ var d=e.target.result; if(!d.objectStoreNames.contains('files')){ var st=d.createObjectStore('files',{keyPath:'id'}); st.createIndex('caseId','caseId',{unique:false}); } };
    r.onsuccess = function(e){
      var d = e.target.result;
      var tx = d.transaction('files','readwrite').objectStore('files');
      files.forEach(function(f){ tx.put(f); });
      tx.oncomplete = function(){ res(files.length); };
      tx.onerror = function(){ res(0); };
    };
    r.onerror = function(){ res(0); };
  });
}

window.QEXT = window.QEXT || {};
window.QEXT.glossary = viewGlossary;
window.QEXT.holidays = viewHolidays;
window.QEXT.backup = viewBackup;
window.QEXT.cassation = viewCassation;
window.QEXT.shareArticle = shareArticle;
})();
