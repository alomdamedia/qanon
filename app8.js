/* قانوني — app8.js : قسم المواقف (لو حصل كذا اعمل إيه) */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function norm(s){
  s = String(s || '');
  s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}
function D(){ return window.QSIT_DATA || { cats: [], situations: [] }; }
function byId(id){ var l = D().situations; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
function catName(id){ var c = D().cats; for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i].name; return ''; }

var cache = {};
function loadCode(id){
  if (cache[id]) return Promise.resolve(cache[id]);
  return fetch('./data/' + id + '.json').then(function (r) { return r.json(); }).then(function (d) { cache[id] = d; return d; });
}
function findArt(d, ref){
  var a = d.articles || [];
  for (var i = 0; i < a.length; i++) {
    if (String(a[i].n) !== String(ref.n)) continue;
    if (ref.sub && String(a[i].l || '').indexOf(ref.sub) < 0) continue;
    return a[i];
  }
  return null;
}
function shortText(t){
  t = String(t || '').replace(/\s+/g, ' ').trim();
  if (t.length > 260) t = t.slice(0, 260).replace(/\s+\S*$/, '') + '…';
  return t;
}

/* ---------- قائمة المواقف ---------- */
function viewList(q){
  q = q || '';
  var all = D().situations;
  var nq = norm(q);
  var list = nq ? all.filter(function (s) {
    var hay = norm([s.t, s.sub, (s.steps || []).join(' '), (s.donts || []).join(' '), catName(s.cat)].join(' '));
    return nq.split(' ').every(function (w) { return hay.indexOf(w) >= 0; });
  }) : all;

  var cats = [{ id: '', name: 'الكل' }].concat(D().cats);
  var html = '<h1>المواقف — لو حصل كذا اعمل إيه</h1>' +
    '<p class="muted">' + arNum(all.length) + ' موقف عملي: خطوات بالترتيب، أخطاء لازم تتجنبها، والمواد الحاكمة من القوانين اللي في التطبيق. ' +
    'المواد معروضة بنصها من المصدر — ولو مفيش مادة واضحة، الخطوات العملية بس من غير رقم مادة.</p>' +
    '<form class="searchbar" id="sitSearch"><input id="sitQ" type="search" inputmode="search" placeholder="ابحث في المواقف… مثال: تفتيش، شيك، فصل" value="' + esc(q) + '" aria-label="بحث في المواقف"><button class="btn" type="submit">بحث</button></form>' +
    '<div class="chips">' + cats.map(function (c) {
      return '<button class="chip' + ((c.id === '' && !nq) ? ' on' : '') + '" type="button" data-cat="' + c.id + '">' + esc(c.name) + '</button>';
    }).join('') + '</div>' +
    '<div class="grid two" id="sitGrid">' + list.map(function (s) {
      return '<a class="tile" href="#/sit/' + s.id + '"><b>' + (s.icon ? s.icon + ' ' : '') + esc(s.t) + '</b>' +
        '<span>' + esc(s.sub || '') + '</span>' +
        '<span class="n"><span class="badge">' + arNum((s.steps || []).length) + ' خطوة · ' + arNum((s.arts || []).length) + ' مادة</span></span></a>';
    }).join('') + '</div>' +
    (list.length ? '' : '<div class="notice">مفيش موقف بالكلمة دي. جرّب كلمة تانية زي «قبض» أو «إيجار».</div>') +
    '<div class="notice warn">المواقف دي إرشاد عملي مرجعي، مش رأي قانوني في واقعة معينة. في واقعة حقيقية راجع محامي، والنص المعتمد هو المنشور في الجريدة الرسمية.</div>';
  $('#main').innerHTML = html;

  $('#sitSearch').onsubmit = function (e) { e.preventDefault(); location.hash = '#/sit?q=' + encodeURIComponent($('#sitQ').value.trim()); };
  Array.prototype.forEach.call(document.querySelectorAll('#sitGrid ~ .chips .chip'), function(){});
  Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (b) {
    b.onclick = function () {
      var c = b.getAttribute('data-cat');
      if (!c) { location.hash = '#/sit'; return; }
      location.hash = '#/sit?cat=' + encodeURIComponent(c);
    };
  });
  if (location.hash.indexOf('cat=') > 0) {
    var cid = decodeURIComponent(/cat=([^&]*)/.exec(location.hash)[1]);
    var only = all.filter(function (s) { return s.cat === cid; });
    $('#sitGrid').innerHTML = only.map(function (s) {
      return '<a class="tile" href="#/sit/' + s.id + '"><b>' + (s.icon ? s.icon + ' ' : '') + esc(s.t) + '</b>' +
        '<span>' + esc(s.sub || '') + '</span>' +
        '<span class="n"><span class="badge">' + arNum((s.steps || []).length) + ' خطوة · ' + arNum((s.arts || []).length) + ' مادة</span></span></a>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('.chip'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-cat') === cid);
    });
  }
}

/* ---------- نص المشاركة ---------- */
function shareText(s, artLines){
  var out = [s.t, ''];
  out.push('الخطوات:');
  (s.steps || []).forEach(function (x, i) { out.push(arNum(i + 1) + '. ' + x); });
  if ((s.donts || []).length) {
    out.push('', 'أخطاء ما تعملهاش:');
    (s.donts || []).forEach(function (x) { out.push('- ' + x); });
  }
  if (artLines && artLines.length) {
    out.push('', 'المواد الحاكمة:');
    artLines.forEach(function (l) { out.push('- ' + l); });
  }
  out.push('', 'من تطبيق قانوني — مرجع مش رأي قانوني: https://alomdamedia.github.io/qanon/');
  return out.join('\n');
}

/* ---------- موقف واحد ---------- */
function viewOne(id){
  var s = byId(id);
  var main = $('#main');
  if (!s) { main.innerHTML = '<p>الموقف غير موجود. <a href="#/sit">ارجع لقايمة المواقف</a>.</p>'; return; }
  main.innerHTML = '<p class="tiny"><a href="#/">الرئيسية</a> ‹ <a href="#/sit">المواقف</a> ‹ ' + esc(catName(s.cat)) + '</p>' +
    '<h1>' + (s.icon ? s.icon + ' ' : '') + esc(s.t) + '</h1>' +
    '<p class="muted">' + esc(s.sub || '') + '</p>' +
    (s.intro ? '<p style="line-height:1.9">' + esc(s.intro) + '</p>' : '') +
    '<div class="card"><h2 style="margin-top:0">الخطوات بالترتيب</h2><ol class="steps">' +
    (s.steps || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
    '<div class="card donts"><h2 style="margin-top:0">أخطاء ما تعملهاش</h2><ul>' +
    (s.donts || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
    (s.note ? '<div class="notice warn">' + esc(s.note) + '</div>' : '') +
    '<div class="card"><h2 style="margin-top:0">المواد الحاكمة</h2><div id="sitArts"><p class="tiny">جارٍ تحميل نصوص المواد…</p></div></div>' +
    ((s.def && s.def.length) ? '<div class="card defs"><h2 style="margin-top:0">دفوع قوية</h2><p class="tiny">دفوع ينفع تُدفع بيها في الحالة دي، والمواد اللي بتسندها. الدفع لازم يتظبط على وقائع الملف.</p><ol class="deflist">' +
      s.def.map(function (d) { return '<li><span>' + esc(d.t) + '</span><span class="drefs" id="dref-' + esc(d.t.length) + '"></span></li>'; }).join('') + '</ol></div>' : '') +
    '<div class="row noprint"><button class="btn" id="sitWa" type="button">مشاركة على واتساب</button>' +
    '<button class="btn ghost" id="sitPdf" type="button">PDF / صورة</button>' +
    '<button class="btn ghost" id="sitPrint" type="button">طبع</button></div>' +
    '<div id="sitPdfHost"></div>' +
    '<div class="notice warn">ده إرشاد مرجعي عام، مش رأي قانوني في واقعة بعينها. راجع محامي قبل أي إجراء.</div>';

  var arts = s.arts || [];
  var groups = {};
  arts.forEach(function (r) { (groups[r.c] = groups[r.c] || []).push(r); });
  (s.def || []).forEach(function (d) { (d.refs || []).forEach(function (r) { groups[r[0]] = groups[r[0]] || []; }); });
  var cids = Object.keys(groups);
  var artLines = [];
  Promise.all(cids.map(loadCode)).then(function (docs) {
    var html = '';
    cids.forEach(function (cid, gi) {
      var d = docs[gi], meta = d.meta || {};
      html += '<p class="tiny" style="margin:8px 0 4px">' + esc(meta.name || cid) + ' — ' + esc(meta.law || '') + '</p>';
      groups[cid].forEach(function (r) {
        var a = findArt(d, r);
        if (!a) { html += '<div class="notice warn">مادة ' + esc(String(r.n)) + ': مش موجودة في النص المحمّل.</div>'; return; }
        var lab = String(a.l || '').replace(/^مادة\s*/, '');
        artLines.push('مادة ' + lab + ' — ' + (meta.short || meta.name) + (r.why ? ' (' + r.why + ')' : ''));
        html += '<div class="art-mini"><div class="art-mini-h"><a href="#/a/' + cid + '/' + a.k + '">مادة ' + esc(lab) + '</a>' +
          '<span class="badge">' + esc(meta.short || '') + '</span></div>' +
          (r.why ? '<p class="why">' + esc(r.why) + '</p>' : '') +
          '<p class="quote">' + esc(shortText(a.t)) + '</p>' +
          '<a class="tiny" href="#/a/' + cid + '/' + a.k + '">اقرا النص كامل ←</a></div>';
      });
    });
    var dnodes = document.querySelectorAll('.deflist li');
    (s.def || []).forEach(function (d, di) {
      var host = dnodes[di] && dnodes[di].querySelector('.drefs');
      if (!host) return;
      var parts = [];
      (d.refs || []).forEach(function (r) {
        var cd = null;
        for (var ci = 0; ci < cids.length; ci++) if (cids[ci] === r[0]) cd = docs[ci];
        if (!cd) return;
        var aa = findArt(cd, { n: r[1], sub: r[2] });
        if (!aa) return;
        var lab2 = String(aa.l || '').replace(/^مادة\s*/, '');
        parts.push('<a href="#/a/' + r[0] + '/' + aa.k + '">م. ' + esc(lab2) + '</a>');
      });
      host.innerHTML = parts.length ? ' — ' + parts.join(' · ') : '';
    });
    $('#sitArts').innerHTML = html || '<p class="tiny">الموقف ده خطوات عملية بس — مفيش مادة محددة مرتبطة بيه في القوانين المتاحة.</p>';

    $('#sitWa').onclick = function () {
      var t = shareText(s, artLines);
      window.open('https://wa.me/?text=' + encodeURIComponent(t.slice(0, 3500)), '_blank');
    };
    $('#sitPrint').onclick = function () { window.print(); };
    $('#sitPdf').onclick = function () {
      if (!window.QPDF) return;
      var blocks = [];
      blocks.push('الخطوات بالترتيب:');
      (s.steps || []).forEach(function (x, i) { blocks.push(arNum(i + 1) + '. ' + x); });
      blocks.push('أخطاء ما تعملهاش:');
      (s.donts || []).forEach(function (x) { blocks.push('• ' + x); });
      if (artLines.length) { blocks.push('المواد الحاكمة:'); artLines.forEach(function (l) { blocks.push('• ' + l); }); }
      window.QPDF.actionsFor({ title: s.t, meta: ['قانوني — مواقف عملية', 'مرجع مش رأي قانوني'], blocks: blocks }, 'sitPdfHost');
    };
  }).catch(function () {
    $('#sitArts').innerHTML = '<div class="notice warn">تعذر تحميل نصوص المواد. افتح المادة من صفحة القانون.</div>';
    $('#sitWa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(shareText(s, []).slice(0, 3500)), '_blank'); };
  });
}

window.QSIT = { list: viewList, one: viewOne, byId: byId };
})();
