/* قانوني — app18.js : مواعيد بتنبيه، تشيك ليست قبل الجلسة، متابعة العميل بكود، ملف القضية PDF */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function money(n){ return (Math.round((+n||0)*100)/100).toLocaleString('en-US'); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function daysTo(iso){
  if (!iso) return null;
  var d = new Date(iso+'T00:00:00'); if (isNaN(d)) return null;
  var n = new Date(); var t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  return Math.round((d - t0)/86400000);
}
function cases(){ return Q().getCases ? Q().getCases() : []; }
function caseById(id){ var l = cases(); for (var i=0;i<l.length;i++) if (l[i].id===id) return l[i]; return null; }

/* ---------- ١) مواعيد قانونية بتنبيه ---------- */
var TYPES = [
  { id:'civil', name:'استئناف حكم مدني', days:40, ref:[['civpro',227]] },
  { id:'urgent', name:'استئناف مستعجل', days:15, ref:[['civpro',227]] },
  { id:'cass', name:'طعن بالنقض', days:60, ref:[['civpro',252]] },
  { id:'crim', name:'استئناف جنح', days:10, ref:[['crimpro',409]] },
  { id:'admin', name:'إلغاء قرار إداري', days:60, ref:[['statecouncil',24]] },
  { id:'adminsup', name:'طعن الإدارية العليا', days:60, ref:[['statecouncil',44]] },
  { id:'shufaa', name:'إعلان الرغبة في الشفعة', days:15, ref:[['civil',940]] }
];
function viewDl(){
  var list = ls('qanon.dl2', []);
  $('#main').innerHTML = '<h1>مواعيد قانونية بتنبيه</h1>' +
    '<p class="muted">احسب آخر يوم للطعن أو الإجراء، واحفظه — التطبيق ينبهك قبل الميعاد في شريط التنبيهات.</p>' +
    '<div class="card"><h3>ميعاد جديد</h3>' +
    '<div class="field"><label>نوع الميعاد</label><select id="dlT">' + TYPES.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + ' — ' + arNum(t.days) + ' يوم</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label>تاريخ الحكم أو الواقعة</label><input id="dlD" type="date" value="' + today() + '"></div>' +
    '<div class="field"><label>الموضوع / القضية</label><input id="dlN" placeholder="مثال: استئناف — قضية إيجار موكل …"></div>' +
    '<div class="field"><label>تنبيه قبل (أيام)</label><input id="dlR" type="number" value="7" min="1" max="60" inputmode="numeric"></div>' +
    '<div class="row"><button class="btn" id="dlAdd" type="button">احسب واحفظ</button></div>' +
    '<div id="dlOut" style="margin-top:8px"></div></div>' +
    '<div class="card"><h3>المواعيد المحفوظة</h3><div id="dlList"></div></div>' +
    '<div class="notice warn">الحساب تقديري: المدد بتتحسب من تاريخ الإعلان أو صدور الحكم حسب الحالة، وبتتأثر بالعطلات الرسمية والوقفات — راجع الحاسبة التفصيلية في <a href="#/calc/deadlines">حاسبة الطعون</a> قبل الإيداع.</div>';

  function render(){
    var l = ls('qanon.dl2', []).slice().sort(function (a, b) { return a.end < b.end ? -1 : 1; });
    var host = $('#dlList');
    if (!l.length) { host.innerHTML = '<p class="tiny">مفيش مواعيد محفوظة.</p>'; return; }
    host.innerHTML = l.map(function (x, i) {
      var dd = daysTo(x.end);
      var cls = dd < 0 ? 'warn' : (dd <= (x.remind || 7) ? 'warn' : 'ok');
      var txt = dd < 0 ? ('فات من ' + arNum(-dd) + ' يوم') : ('باقي ' + arNum(dd) + ' يوم');
      return '<div class="ckrow" style="align-items:center"><span style="flex:1"><b>' + esc(x.title) + '</b><br>' +
        '<span class="tiny">' + esc(x.typeName) + ' · آخر يوم ' + esc(x.end) + '</span></span>' +
        '<span class="badge ' + cls + '">' + txt + '</span>' +
        '<button class="btn ghost sm" data-del="' + i + '" type="button">حذف</button></div>';
    }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('[data-del]'), function (b) {
      b.onclick = function () {
        var idx = +b.getAttribute('data-del');
        var sorted = ls('qanon.dl2', []).slice().sort(function (a, b2) { return a.end < b2.end ? -1 : 1; });
        var target = sorted[idx];
        sv('qanon.dl2', ls('qanon.dl2', []).filter(function (y) { return y !== target; }));
        render();
      };
    });
  }
  render();

  $('#dlAdd').onclick = function () {
    var tid = $('#dlT').value, date = $('#dlD').value;
    if (!date) { $('#dlOut').innerHTML = '<div class="notice">اختار التاريخ.</div>'; return; }
    var t = null; TYPES.forEach(function (x) { if (x.id === tid) t = x; });
    var d = new Date(date + 'T00:00:00');
    d.setDate(d.getDate() + t.days);
    var end = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var rec = { id: 'd' + Date.now(), title: ($('#dlN').value || '').trim() || t.name, typeId: t.id, typeName: t.name, start: date, end: end, remind: +($('#dlR').value) || 7 };
    var l = ls('qanon.dl2', []); l.push(rec); sv('qanon.dl2', l);
    $('#dlOut').innerHTML = '<div class="notice ok"><b>آخر يوم: ' + esc(end) + '</b> — باقي ' + arNum(daysTo(end)) + ' يوم</div>';
    render();
  };
}

function dlBanner(){
  var host = document.getElementById('reminders');
  if (!host) return;
  var l = ls('qanon.dl2', []);
  var soon = l.filter(function (x) { var d = daysTo(x.end); return d !== null && d <= (x.remind || 7); });
  if (!soon.length) return;
  soon.sort(function (a, b) { return a.end < b.end ? -1 : 1; });
  var html = '<div class="rem due"><b>ميعاد قريب: ' + esc(soon[0].title) + '</b>' +
    esc(soon[0].typeName) + ' · آخر يوم ' + esc(soon[0].end) + ' (' + arNum(daysTo(soon[0].end)) + ' يوم)' +
    ' <a href="#/dl">افتح المواعيد</a></div>';
  host.hidden = false;
  host.innerHTML = html + (host.innerHTML || '');
}

/* ---------- ٢) تشيك ليست قبل الجلسة ---------- */
function packFor(c){
  var packs = window.QPACK || [];
  var t = String(c.type || '');
  var map = [['مدني', 'civil'], ['جنائ', 'criminal'], ['أسرة', 'family'], ['أحوال', 'family'], ['عمال', 'labor'], ['إيجار', 'rent'], ['تجار', 'cheque'], ['شيك', 'cheque']];
  for (var i = 0; i < map.length; i++) if (t.indexOf(map[i][0]) >= 0) {
    for (var j = 0; j < packs.length; j++) if (packs[j].id === map[i][1]) return packs[j];
  }
  return null;
}
function viewReady(caseId){
  var c = caseById(caseId);
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة. <a href="#/cases">القضايا</a></p>'; return; }
  var p = packFor(c);
  var base = (p ? p.docs : ['توكيل', 'صحيفة/مذكرة', 'مستندات الموضوع', 'إثبات الصفة']);
  var extra = c.readyExtra || [];
  var items = base.concat(extra);
  var key = 'qanon.ready.' + caseId;
  var done = ls(key, {});

  $('#main').innerHTML = '<p class="tiny"><a href="#/cases">القضايا</a> ‹ ' + esc(c.title || 'قضية') + '</p>' +
    '<h1>مستندات ناقصة قبل الجلسة</h1>' +
    '<p class="muted">' + esc(c.title || '') + ' · ' + esc(c.court || '') + (c.next ? ' · جلسة ' + esc(c.next) : '') +
    (p ? ' · قايمة ' + esc(p.name) : ' · قايمة عامة') + '</p>' +
    '<div class="card"><h3>التشيك ليست <span class="badge" id="rdProg"></span></h3><div id="rdList">' +
    items.map(function (d, i) {
      return '<label class="ckrow"><input type="checkbox" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '> <span>' + esc(d) + '</span></label>';
    }).join('') + '</div>' +
    '<div class="row" style="margin-top:8px"><input id="rdNew" placeholder="أضف مستند ناقص…" style="flex:1;min-width:140px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">' +
    '<button class="btn ghost sm" id="rdAdd" type="button">إضافة</button></div></div>' +
    '<div class="row noprint"><button class="btn" id="rdWa" type="button">إرسال القايمة واتساب</button>' +
    '<button class="btn ghost" id="rdPdf" type="button">PDF</button><button class="btn ghost" id="rdPrint" type="button">طبع</button></div>' +
    '<div id="rdHost"></div>';

  function prog(){
    var n = document.querySelectorAll('#rdList input:checked').length;
    var el2 = $('#rdProg'); if (el2) el2.textContent = arNum(n) + ' من ' + arNum(items.length);
  }
  prog();
  Array.prototype.forEach.call(document.querySelectorAll('#rdList input'), function (inp) {
    inp.onchange = function () {
      var d = ls(key, {}); d[inp.getAttribute('data-i')] = inp.checked; sv(key, d); prog();
    };
  });
  $('#rdAdd').onclick = function () {
    var v = ($('#rdNew').value || '').trim();
    if (!v) return;
    var l = cases().map(function (x) { if (x.id === caseId) { x.readyExtra = (x.readyExtra || []).concat([v]); } return x; });
    if (Q().saveCases) Q().saveCases(l);
    viewReady(caseId);
  };
  function text(){
    return 'مستندات مطلوبة — ' + (c.title || '') + '\n' + items.map(function (d, i) { return (done[i] ? '[✓] ' : '[ ] ') + d; }).join('\n');
  }
  $('#rdWa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(text().slice(0, 3000)), '_blank'); };
  $('#rdPrint').onclick = function () { window.print(); };
  $('#rdPdf').onclick = function () {
    if (window.QPDF) window.QPDF.actionsFor({ title: 'مستندات ناقصة — ' + (c.title || ''), meta: ['المحكمة: ' + (c.court || '—'), c.next ? 'الجلسة: ' + c.next : ''], blocks: items.map(function (d, i) { return (done[i] ? '[✓] ' : '[ ] ') + d; }) }, 'rdHost');
  };
}

/* ---------- ٣) متابعة العميل بكود ---------- */
function enc(obj){
  var s = JSON.stringify(obj);
  var b = btoa(unescape(encodeURIComponent(s)));
  return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function dec(code){
  try {
    var b = code.replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    return JSON.parse(decodeURIComponent(escape(atob(b))));
  } catch (e) { return null; }
}
function viewClientCode(caseId){
  var c = caseId ? caseById(caseId) : null;
  var code = '';
  if (c) {
    code = 'QC1' + enc({ t: c.title || '', co: c.court || '', n: c.caseNo || '', d: c.next || '', s: c.status || 'open', u: today() });
  }
  $('#main').innerHTML = '<h1>متابعة العميل بكود</h1>' +
    '<p class="muted">الكود بيحتوي بيانات حالة القضية جواه (من غير سيرفر)، فالعميل يفتح التطبيق ← «متابعة بكود» ← يلصق الكود ويشوف حالة قضيته. حدّث الكود كل ما الحالة تتغير.</p>' +
    (c ? '<div class="card"><h3>كود القضية: ' + esc(c.title || '') + '</h3>' +
      '<div class="field"><label>الكود</label><textarea id="ccCode" style="min-height:90px;direction:ltr">' + esc(code) + '</textarea></div>' +
      '<div class="row"><button class="btn" id="ccCopy" type="button">نسخ</button>' +
      '<button class="btn ghost" id="ccWa" type="button">إرسال للعميل واتساب</button></div>' +
      '<p class="tiny">الكود بيقرأ: موضوع القضية، المحكمة، الرقم، الجلسة القادمة، الحالة، وتاريخ آخر تحديث — ومش بيشمل مبالغ ولا ملاحظات داخلية.</p></div>' : '') +
    '<div class="card"><h3>فتح كود</h3><div class="field"><label>الصق الكود</label><textarea id="ccIn" style="min-height:80px;direction:ltr"></textarea></div>' +
    '<div class="row"><button class="btn ghost" id="ccGo" type="button">اعرض الحالة</button></div></div>' +
    '<div id="ccOut"></div>';

  if (c) {
    $('#ccCopy').onclick = function () { var ta = $('#ccCode'); ta.select(); try { document.execCommand('copy'); alert('اتنسخ.'); } catch (e) { alert('اختار النص وانسخه.'); } };
    $('#ccWa').onclick = function () {
      var t = 'متابعة قضية: ' + (c.title || '') + '\nالكود:\n' + code + '\nافتح التطبيق: https://alomdamedia.github.io/qanon/#/ccode';
      window.open('https://wa.me/?text=' + encodeURIComponent(t.slice(0, 3500)), '_blank');
    };
  }
  $('#ccGo').onclick = function () {
    var o = dec(($('#ccIn').value || '').trim().replace(/^QC1/, ''));
    if (!o) { $('#ccOut').innerHTML = '<div class="notice warn">الكود مش صحيح.</div>'; return; }
    renderClient(o);
  };
}
function renderClient(o){
  var dd = daysTo(o.d);
  var st = o.s === 'closed' ? 'منتهية' : 'قيد النظر';
  $('#ccOut').innerHTML = '<div class="card"><h3>حالة القضية</h3>' +
    '<p><b>الموضوع:</b> ' + esc(o.t || '—') + '<br><b>المحكمة:</b> ' + esc(o.co || '—') + (o.n ? '<br><b>رقم القضية:</b> ' + esc(o.n) : '') +
    '<br><b>الحالة:</b> ' + esc(st) + '</p>' +
    (o.d ? '<p><b>الجلسة القادمة:</b> ' + esc(o.d) + (dd !== null ? ' (' + (dd >= 0 ? 'باقي ' + arNum(dd) + ' يوم' : 'فاتت من ' + arNum(-dd) + ' يوم') + ')' : '') + '</p>' : '<p class="tiny">مفيش جلسة قادمة مسجلة.</p>') +
    '<p class="tiny">آخر تحديث للكود: ' + esc(o.u || '—') + '</p></div>' +
    '<div class="notice">ده تحديث من مكتب المحامي، ومش بديل عن التواصل معاه في التفاصيل.</div>';
}
function viewClientEntry(){
  viewClientCode('');
}

/* ---------- ٤) ملف القضية PDF كامل ---------- */
function idbDocs(caseId){
  return new Promise(function (res) {
    try {
      var r = indexedDB.open('qanoni', 1);
      r.onupgradeneeded = function (e) {
        var d = e.target.result;
        if (!d.objectStoreNames.contains('files')) {
          var st = d.createObjectStore('files', { keyPath: 'id' });
          st.createIndex('caseId', 'caseId', { unique: false });
        }
      };
      r.onerror = function () { res([]); };
      r.onsuccess = function (e) {
        var d = e.target.result;
        if (!d.objectStoreNames.contains('files')) { res([]); return; }
        var tx = d.transaction('files', 'readonly').objectStore('files');
        var out = [];
        var req = tx.index('caseId').openCursor(IDBKeyRange.only(caseId));
        req.onsuccess = function (ev) {
          var cur = ev.target.result;
          if (cur) { out.push(cur.value); cur.continue(); } else res(out);
        };
        req.onerror = function () { res([]); };
      };
    } catch (e) { res([]); }
  });
}
function viewCasePdf(caseId){
  var c = caseById(caseId);
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة.</p>'; return; }
  var exp = ls('qanon.caseexp', []).filter(function (x) { return x.caseId === caseId; });
  var led = ls('qanon.ledger', []).filter(function (x) { return x.caseId === caseId; });
  $('#main').innerHTML = '<p class="tiny"><a href="#/cases">القضايا</a> ‹ ' + esc(c.title || '') + '</p>' +
    '<h1>ملف القضية PDF</h1>' +
    '<p class="muted">ملف واحد جاهز للطبع: بيانات القضية، الدفوع المختارة، الجلسات، المصروفات، وقايمة المستندات اللي في الخزنة.</p>' +
    '<div class="row"><button class="btn" id="cpGo" type="button">توليد الملف</button>' +
    '<button class="btn ghost" id="cpPrint" type="button">طبع الصفحة</button></div>' +
    '<div id="cpHost"></div>' +
    '<div class="notice info">صور المستندات نفسها بتتطبع من خزنة القضية (ملف المرافعة). الملف ده بيعرض بياناتها وقايمتها.</div>';

  $('#cpPrint').onclick = function () { window.print(); };
  $('#cpGo').onclick = function () {
    if (!window.QPDF) { alert('توليد PDF مش متاح هنا.'); return; }
    idbDocs(caseId).then(function (docs) {
      var b = [];
      b.push('المحكمة: ' + (c.court || '—'));
      b.push('رقم القضية: ' + (c.caseNo || '—'));
      b.push('الموكل: ' + (c.client || '—'));
      b.push('المدعي: ' + (c.plaintiff || '—') + ' — المدعى عليه: ' + (c.defendant || '—'));
      b.push('المحامي المسؤول: ' + (c.lawyer || '—'));
      b.push('الجلسة القادمة: ' + (c.next || '—'));
      if (c.notes) { b.push('ملاحظات: ' + c.notes); }
      var defs = (window.QCONTENT && window.QCONTENT.defense) || [];
      var picked = c.defence || [];
      if (picked.length) {
        b.push('الدفوع المختارة:');
        picked.forEach(function (k) {
          defs.forEach(function (d) {
            (d.groups || []).forEach(function (g) {
              (g.items || []).forEach(function (it) {
                var key = d.id + '|' + it.t;
                if (key === k) b.push('• ' + it.t);
              });
            });
          });
        });
      }
      if (exp.length) {
        b.push('المصروفات:');
        exp.forEach(function (x) { b.push('• ' + (x.date || '') + ' — ' + money(x.amount) + ' جنيه — ' + (x.note || '')); });
        b.push('إجمالي المصروفات: ' + money(exp.reduce(function (a, x) { return a + (+x.amount || 0); }, 0)) + ' جنيه');
      }
      if (led.length) {
        var inc = led.filter(function (x) { return x.type === 'in'; }).reduce(function (a, x) { return a + (+x.amount || 0); }, 0);
        b.push('المتحصلات: ' + money(inc) + ' جنيه');
      }
      b.push('المستندات في الخزنة (' + docs.length + '):');
      if (docs.length) docs.forEach(function (d) { b.push('• ' + (d.name || d.title || 'مستند')); });
      else b.push('• مفيش مستندات محفوظة على الجهاز.');
      window.QPDF.actionsFor({ title: 'ملف القضية — ' + (c.title || ''), meta: ['قانوني — ملف قضية'], blocks: b }, 'cpHost');
    });
  };
}

window.QDL = { view: viewDl, banner: dlBanner, ready: viewReady, ccode: viewClientCode, centry: viewClientEntry, renderClient: renderClient, casePdf: viewCasePdf };
document.addEventListener('DOMContentLoaded', function () { try { dlBanner(); } catch (e) {} });
window.addEventListener('hashchange', function () { setTimeout(function () { try { dlBanner(); } catch (e) {} }, 150); });
})();
