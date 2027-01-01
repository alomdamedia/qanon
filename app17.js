/* قانوني — app17.js : دليل المواطن — صفحة كاملة لكل نوع قضية */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function data(){ return window.QCIT || []; }
function byId(id){ var l = data(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

var cache = {};
function loadCode(id){
  if (cache[id]) return Promise.resolve(cache[id]);
  return fetch('./data/' + id + '.json').then(function (r) { return r.json(); }).then(function (d) { cache[id] = d; return d; });
}
function findArt(d, r){
  var a = d.articles || [];
  for (var i = 0; i < a.length; i++) {
    if (String(a[i].n) !== String(r.n)) continue;
    if (r.sub && String(a[i].l || '').indexOf(r.sub) < 0) continue;
    return a[i];
  }
  return null;
}

function viewList(){
  var l = data();
  $('#main').innerHTML = '<h1>دليل المواطن — أنواع القضايا</h1>' +
    '<p class="muted">لكل نوع قضية صفحة كاملة: تعريف مبسّط، الأركان اللي لازم تثبتها، الأوراق المطلوبة، الجهة اللي ترفع فيها، الرسوم والمدد، الخطوات بالترتيب، الدفوع والاحتمالات، ونموذج جاهز للطباعة. مكتوب للمواطن مش للمحامي.</p>' +
    '<div class="grid two">' + l.map(function (c) {
      return '<a class="tile" href="#/citizen/' + c.id + '"><b>' + (c.icon ? c.icon + ' ' : '') + esc(c.name) + '</b><span>' + esc(c.tag || '') + '</span></a>';
    }).join('') + '</div>' +
    '<div class="notice warn">المحتوى مرجع تنظيمي مش رأي قانوني. النصوص المعتمدة هي المنشورة في الجريدة الرسمية، وراجع محامي في واقعة حقيقية.</div>';
}

function viewOne(id){
  var c = byId(id), main = $('#main');
  if (!c) { main.innerHTML = '<p>نوع القضية غير موجود. <a href="#/citizen">ارجع للدليل</a>.</p>'; return; }

  function sec(title, items, cls){
    if (!items || !items.length) return '';
    return '<div class="card ' + (cls || '') + '"><h2 style="margin-top:0">' + title + '</h2><ul class="dolist">' +
      items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  }

  main.innerHTML = '<p class="tiny"><a href="#/">الرئيسية</a> ‹ <a href="#/citizen">دليل المواطن</a> ‹ ' + esc(c.name) + '</p>' +
    '<h1>' + (c.icon ? c.icon + ' ' : '') + esc(c.name) + '</h1>' +
    '<p class="muted">' + esc(c.tag || '') + '</p>' +
    '<div id="citSpeak" class="card noprint"></div>' +
    (c.note ? '<div class="notice warn">' + esc(c.note) + '</div>' : '') +
    '<div class="card"><h2 style="margin-top:0">تعريف مبسّط</h2><p style="line-height:1.95">' + esc(c.def) + '</p></div>' +
    sec('الأركان اللي لازم تثبتها', c.elements) +
    sec('الأوراق والمستندات المطلوبة', c.docs) +
    '<div class="card"><h2 style="margin-top:0">الجهة اللي ترفع فيها</h2><p style="line-height:1.95">' + esc(c.where || '') + '</p></div>' +
    '<div class="card"><h2 style="margin-top:0">الرسوم والمدد</h2><p style="line-height:1.95">' + esc(c.fees || '') + '</p></div>' +
    sec('الخطوات بالترتيب', c.steps, 'steps-card') +
    sec('الدفوع والاحتمالات', c.defenses, 'defs') +
    '<div class="card"><h2 style="margin-top:0">المواد القانونية</h2><div id="citArts"><p class="tiny">جارٍ التحميل…</p></div></div>' +
    (c.form ? '<div class="card"><h2 style="margin-top:0">' + esc(c.form.title) + '</h2>' +
      c.form.blocks.map(function (b) { return '<p style="line-height:1.95">' + esc(b) + '</p>'; }).join('') +
      '<div class="row noprint"><button class="btn" id="citFormPdf" type="button">نموذج PDF</button>' +
      '<button class="btn ghost" id="citFormWa" type="button">إرسال النموذج واتساب</button></div><div id="citFormHost"></div></div>' : '') +
    '<div class="row noprint"><button class="btn ghost" id="citPdf" type="button">الصفحة كلها PDF</button>' +
    '<button class="btn ghost" id="citWa" type="button">مشاركة واتساب</button><button class="btn ghost" id="citPrint" type="button">طبع</button></div>' +
    '<div class="notice warn">مرجع تنظيمي، مش رأي قانوني في واقعة معينة.</div>';

  /* المواد */
  var arts = c.arts || [];
  var groups = {};
  arts.forEach(function (r) { (groups[r.c] = groups[r.c] || []).push(r); });
  var cids = Object.keys(groups);
  Promise.all(cids.map(loadCode)).then(function (docs) {
    var html = '';
    cids.forEach(function (cid, gi) {
      var d = docs[gi], meta = d.meta || {};
      html += '<p class="tiny" style="margin:8px 0 4px">' + esc(meta.name || cid) + '</p>';
      groups[cid].forEach(function (r) {
        var a = findArt(d, r);
        if (!a) return;
        var lab = String(a.l || '').replace(/^مادة\s*/, '');
        html += '<div class="art-mini"><div class="art-mini-h"><a href="#/a/' + cid + '/' + a.k + '">مادة ' + esc(lab) + '</a>' +
          '<span class="badge">' + esc(meta.short || '') + '</span></div>' +
          (r.why ? '<p class="why">' + esc(r.why) + '</p>' : '') + '</div>';
      });
    });
    $('#citArts').innerHTML = html || '<p class="tiny">مفيش مواد مرتبطة.</p>';
  }).catch(function () { $('#citArts').innerHTML = '<p class="tiny">تعذر تحميل المواد.</p>'; });

  /* الصوت */
  if (window.QSPEAK) {
    window.QSPEAK.mount('citSpeak', function () {
      var t = [c.name, c.def].concat(c.elements || [], c.docs || [], c.steps || [], c.defenses || []);
      return t.join('. ');
    });
  }

  /* PDF / واتساب */
  function blocks(){
    var b = ['تعريف: ' + c.def, 'الأركان:'].concat((c.elements || []).map(function (x) { return '• ' + x; }));
    b.push('المستندات:'); (c.docs || []).forEach(function (x) { b.push('• ' + x); });
    b.push('الجهة: ' + (c.where || ''));
    b.push('الرسوم والمدد: ' + (c.fees || ''));
    b.push('الخطوات:'); (c.steps || []).forEach(function (x) { b.push(x); });
    b.push('الدفوع:'); (c.defenses || []).forEach(function (x) { b.push('• ' + x); });
    return b;
  }
  $('#citPrint').onclick = function () { window.print(); };
  $('#citPdf').onclick = function () {
    if (window.QPDF) window.QPDF.actionsFor({ title: c.name, meta: ['دليل المواطن — قانوني'], blocks: blocks() }, 'citFormHost');
  };
  $('#citWa').onclick = function () {
    var t = c.name + '\n' + c.def + '\n\nالخطوات:\n' + (c.steps || []).join('\n') + '\n\nمن تطبيق قانوني';
    window.open('https://wa.me/?text=' + encodeURIComponent(t.slice(0, 3500)), '_blank');
  };
  if (c.form) {
    $('#citFormPdf').onclick = function () {
      if (window.QPDF) window.QPDF.actionsFor({ title: c.form.title, meta: ['نموذج للاسترشاد — راجعه قبل التقديم'], blocks: c.form.blocks }, 'citFormHost');
    };
    $('#citFormWa').onclick = function () {
      window.open('https://wa.me/?text=' + encodeURIComponent((c.form.title + '\n\n' + c.form.blocks.join('\n')).slice(0, 3500)), '_blank');
    };
  }
}

window.QCITIZEN = { list: viewList, one: viewOne };
})();
