/* قانوني — app5.js : دليل المحامي (ملف القضية) + خزنة الملفات (IndexedDB) + مواعيد العمل */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function getCase(id){ var l = Q().getCases ? Q().getCases() : []; for (var i=0;i<l.length;i++) if (l[i].id===id) return l[i]; return null; }
function saveCase(rec){ var l = Q().getCases ? Q().getCases().slice() : []; var found=false; for (var i=0;i<l.length;i++) if (l[i].id===rec.id){ l[i]=rec; found=true; } if(!found) l.push(rec); if (Q().saveCases) Q().saveCases(l); }

/* ---------- IndexedDB ---------- */
var DB = null;
function db(){
  if (DB) return Promise.resolve(DB);
  return new Promise(function(res, rej){
    var r = indexedDB.open('qanoni', 1);
    r.onupgradeneeded = function(e){
      var d = e.target.result;
      if (!d.objectStoreNames.contains('files')) {
        var st = d.createObjectStore('files', {keyPath:'id'});
        st.createIndex('caseId', 'caseId', {unique:false});
      }
    };
    r.onsuccess = function(e){ DB = e.target.result; res(DB); };
    r.onerror = function(){ rej(r.error); };
  });
}
function dbAll(caseId){
  return db().then(function(d){
    return new Promise(function(res, rej){
      var tx = d.transaction('files', 'readonly').objectStore('files');
      var out = [];
      var req = caseId ? tx.index('caseId').openCursor(IDBKeyRange.only(caseId)) : tx.openCursor();
      req.onsuccess = function(e){
        var c = e.target.result;
        if (c) { out.push(c.value); c.continue(); } else res(out);
      };
      req.onerror = function(){ rej(req.error); };
    });
  });
}
function dbPut(rec){
  return db().then(function(d){
    return new Promise(function(res, rej){
      var tx = d.transaction('files', 'readwrite').objectStore('files');
      var rq = tx.put(rec);
      rq.onsuccess = function(){ res(rec); };
      rq.onerror = function(){ rej(rq.error); };
    });
  });
}
function dbDel(id){
  return db().then(function(d){
    return new Promise(function(res, rej){
      var tx = d.transaction('files', 'readwrite').objectStore('files');
      var rq = tx.delete(id);
      rq.onsuccess = function(){ res(true); };
      rq.onerror = function(){ rej(rq.error); };
    });
  });
}
function readFile(f){
  return new Promise(function(res, rej){
    var fr = new FileReader();
    fr.onload = function(){ res(fr.result); };
    fr.onerror = rej;
    fr.readAsDataURL(f);
  });
}

/* ---------- ملف القضية ---------- */
function viewCaseFile(caseId){
  var c = getCase(caseId);
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة. <a href="#/cases">رجوع</a></p>'; return; }
  var defs = (window.QCONTENT && window.QCONTENT.defense) || [];
  var picked = c.defence || [];
  var h = '<div class="art-head"><div class="path"><a href="#/cases">القضايا</a> ‹ ملف القضية</div><h1>'+esc(c.title||'قضية')+'</h1>'+
    '<p class="tiny">'+esc(c.court||'')+(c.caseNo?' · '+esc(c.caseNo):'')+(c.next?' · جلسة '+esc(c.next):'')+'</p></div>';
  h += '<div class="card"><h3>بيانات الملف</h3>'+
    '<div class="field"><label>المحامي المسؤول</label><input id="cfLawyer" value="'+esc(c.lawyer||'')+'" placeholder="اسم المحامي"></div>'+
    '<div class="field"><label>المدعي</label><input id="cfP" value="'+esc(c.plaintiff||'')+'"></div>'+
    '<div class="field"><label>المدعى عليه</label><input id="cfD" value="'+esc(c.defendant||'')+'"></div>'+
    '<div class="field"><label>ملاحظات الملف</label><textarea id="cfN" style="min-height:110px">'+esc(c.notes||'')+'</textarea></div>'+
    '<div class="row"><button class="btn" id="cfSave" type="button">حفظ</button><a class="btn ghost" href="#/case/'+encodeURIComponent(c.id)+'">تعديل القضية</a></div></div>';
  h += '<div class="card"><h3>الدفوع المختارة</h3><p class="tiny">اختار اللي يناسب القضية — بيتحفظ في الملف.</p>';
  defs.forEach(function(d){
    h += '<div style="margin:8px 0"><b>'+esc(d.name)+'</b><br>'+d.groups.map(function(g){
      return g.items.map(function(it){
        var key = d.id + '|' + it.t;
        var on = picked.indexOf(key)>=0;
        return '<label style="display:block;font-size:.9em;margin:3px 0"><input type="checkbox" class="cfDef" value="'+esc(key)+'"'+(on?' checked':'')+'> '+esc(it.t)+'</label>';
      }).join('');
    }).join('')+'</div>';
  });
  h += '<button class="btn ghost sm" id="cfDefSave" type="button">حفظ الدفوع</button></div>';
  h += '<div class="card"><div class="card-h"><h3 style="margin:0">المستندات</h3><button class="btn sm" id="cfUp" type="button">+ رفع ملف</button></div>'+
    '<input type="file" id="cfFile" accept="image/*,application/pdf" multiple style="display:none">'+
    '<div id="cfDocs" style="margin-top:10px"><p class="tiny">جارٍ التحميل…</p></div>'+
    '<p class="tiny" style="margin-top:8px">الملفات محفوظة على جهازك في IndexedDB. تثبيت التطبيق على الشاشة الرئيسية بيقلل احتمال مسح المتصفح للبيانات، وخد نسخة احتياطية بانتظام.</p></div>';
  h += '<div class="card"><h3>أدوات القضية</h3><div class="grid two">'+
    '<a class="tile" href="#/memo/'+encodeURIComponent(c.id)+'"><b>مذكرة دفاع</b><span>من بيانات القضية والدفوع</span></a>'+
    '<a class="tile" href="#/bundle/'+encodeURIComponent(c.id)+'"><b>ملف مرافعة PDF</b><span>بيانات + مستندات</span></a>'+
    '<a class="tile" href="#/intake/'+encodeURIComponent(c.id)+'"><b>استبيان الموكل</b><span>أسئلة نوع القضية → PDF</span></a>'+
    '<a class="tile" href="#/caseexp/'+encodeURIComponent(c.id)+'"><b>مصروفات القضية</b><span>دفتر + إحصائية</span></a>'+
    '<a class="tile" href="#/sharecase/'+encodeURIComponent(c.id)+'"><b>مشاركة مع زميل</b><span>لينك + QR</span></a>'+
    '<a class="tile" href="#/case/'+encodeURIComponent(c.id)+'"><b>تعديل القضية</b><span>المحكمة والجلسة</span></a>'+
    '</div></div>';
  $('#main').innerHTML = h;
  $('#cfSave').onclick = function(){
    c.lawyer = $('#cfLawyer').value; c.plaintiff = $('#cfP').value; c.defendant = $('#cfD').value; c.notes = $('#cfN').value;
    saveCase(c); alert('اتحفظ.');
  };
  $('#cfDefSave').onclick = function(){
    var arr = [];
    document.querySelectorAll('.cfDef').forEach(function(x){ if (x.checked) arr.push(x.value); });
    c.defence = arr; saveCase(c); alert('اتحفظت الدفوع.');
  };
  $('#cfUp').onclick = function(){ $('#cfFile').click(); };
  $('#cfFile').onchange = function(){
    var files = Array.prototype.slice.call(this.files || []);
    if (!files.length) return;
    Promise.all(files.map(function(f){
      return readFile(f).then(function(dataUrl){
        return dbPut({id:'f'+Date.now()+Math.random().toString(36).slice(2,6), caseId:c.id, name:f.name, type:f.type, size:f.size, data:dataUrl, at:today()});
      });
    })).then(function(){ renderDocs(c.id); });
    this.value = '';
  };
  renderDocs(c.id);
}
function renderDocs(caseId){
  dbAll(caseId).then(function(list){
    var box = $('#cfDocs'); if (!box) return;
    if (!list.length) { box.innerHTML = '<p class="tiny">مفيش مستندات.</p>'; return; }
    box.innerHTML = '<div class="list">' + list.map(function(f){
      var isImg = (f.type||'').indexOf('image')===0;
      return '<div class="item"><span class="lab">'+esc(f.name)+'</span><span class="sec">'+esc(f.at||'')+' · '+arNum(Math.round((f.size||0)/1024))+' كيلوبايت</span>'+
        '<div class="row" style="margin-top:6px">'+
        '<button class="btn ghost sm" data-view="'+f.id+'" type="button">معاينة</button>'+
        '<a class="btn ghost sm" href="'+f.data+'" download="'+esc(f.name)+'">تنزيل</a>'+
        '<button class="btn ghost sm" data-del="'+f.id+'" type="button">حذف</button></div>'+
        '<div id="pv-'+f.id+'"></div></div>';
    }).join('') + '</div>';
    box.querySelectorAll('[data-view]').forEach(function(b){
      b.onclick = function(){
        var id = b.getAttribute('data-view');
        var f = list.filter(function(x){return x.id===id;})[0];
        var pv = document.getElementById('pv-'+id);
        if (!f || !pv) return;
        if ((f.type||'').indexOf('image')===0) pv.innerHTML = '<img src="'+f.data+'" style="max-width:100%;border-radius:10px;margin-top:8px" alt="">';
        else if ((f.type||'').indexOf('pdf')>=0) pv.innerHTML = '<iframe src="'+f.data+'" style="width:100%;height:320px;border:1px solid var(--line);border-radius:10px;margin-top:8px"></iframe>';
        else pv.innerHTML = '<p class="tiny">النوع ده مش بيتعرض — نزّله.</p>';
      };
    });
    box.querySelectorAll('[data-del]').forEach(function(b){
      b.onclick = function(){
        if (!confirm('حذف الملف؟')) return;
        dbDel(b.getAttribute('data-del')).then(function(){ renderDocs(caseId); });
      };
    });
  }).catch(function(){ var box=$('#cfDocs'); if (box) box.innerHTML = '<p class="tiny">الخزنة مش متاحة على المتصفح ده.</p>'; });
}

/* ---------- مواعيد العمل ---------- */
function viewHours(){
  $('#main').innerHTML = '<h1>مواعيد عمل المحاكم</h1>'+
    '<div class="notice warn">مفيش جدول رسمي موحّد منشور لكل المحاكم نقراه ونعتمد عليه. اللي تحت هو العُرف العملي الشائع — مش مرجع رسمي.</div>'+
    '<div class="card"><h3>القاعدة العامة (استرشادية)</h3>'+
    '<ul style="padding-inline-start:18px"><li>أيام العمل: الأحد إلى الخميس.</li><li>الجمعة والسبت إجازة في أغلب الجهات القضائية.</li><li>ساعات العمل المعتادة: من الصباح (حوالي ٩) إلى بداية بعد الظهر (حوالي ٢)، وبعض الأقلام بتقفل قبل كده.</li><li>الجلسات بتبدأ في مواعيد محددة في الجدول، والحضور قبل الميعاد بساعة إجراء عملي شائع.</li></ul></div>'+
    '<div class="card"><h3>إزاي تتأكد</h3><p>المواعيد الرسمية لكل محكمة بتتحدد بقرارات وإعلانات منفصلة، فأي ميعاد مهم (إيداع، إعلان، جلسة) اتأكد منه من قلم كتاب المحكمة أو من بوابة وزارة العدل قبل ما تعتمد عليه.</p>'+
    '<p><a class="btn ghost sm" href="https://www.moj.gov.eg/" target="_blank" rel="noopener">بوابة وزارة العدل</a></p></div>'+
    '<div class="card"><h3>لو عندك مصدر رسمي</h3><p class="tiny">لو عندك قرار أو إعلان رسمي بمواعيد محكمة معينة، ابعته ونضيفه باسمها ومصدره.</p>'+
    '<a class="btn ghost" href="https://wa.me/201555772577?text='+encodeURIComponent('عندي مصدر رسمي بمواعيد عمل محكمة معينة')+'" target="_blank" rel="noopener">ابعت على واتساب</a></div>';
}

/* زر ملف القضية جوه صفحة القضية */
function injectCaseFileBtn(){
  if (!/^#\/case\//.test(location.hash) || location.hash.indexOf('/new')>=0) return;
  if (document.getElementById('cfBtn')) return;
  var id = decodeURIComponent(location.hash.split('/')[2] || '');
  if (!id) return;
  var bar = document.createElement('div');
  bar.className = 'row'; bar.style.margin = '0 0 10px';
  bar.innerHTML = '<a class="btn" id="cfBtn" href="#/casefile/'+encodeURIComponent(id)+'">ملف القضية الكامل (مستندات ودفوع)</a>';
  var main = $('#main'); if (main) main.insertBefore(bar, main.firstChild);
}
window.addEventListener('hashchange', function(){ setTimeout(injectCaseFileBtn, 60); });
document.addEventListener('DOMContentLoaded', function(){ setTimeout(injectCaseFileBtn, 400); });

window.QEXT = window.QEXT || {};
window.QEXT.casefile = viewCaseFile;
window.QEXT.hours = viewHours;
})();
