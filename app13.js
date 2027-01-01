/* قانوني — app13.js : اسأل القانون — يكتب الموقف بلغته ويطلع المواد والخطوات والدفوع */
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
  return s.toLowerCase().replace(/[^\w\u0600-\u06FF ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
var STOP = ('من في على عن الي الى مع هذا هذه ذلك التي الذي اللي كان كانت يكون هو هي انا انت احنا هم ما لا لم لن قد كل بعد قبل عند لدي عندي عايز عاوز ايه ايش ازاي كيف امتى متى ليه لماذا و او ثم لكن بس كمان جدا ممكن ضروري محتاج محتاجة اريد أريد اود اود اعمل اروح اذهب').split(/\s+/);
function terms(q){
  return norm(q).split(' ').filter(function (w) { return w.length >= 3 && STOP.indexOf(w) < 0; });
}

var cache = null, loading = null;
function loadAll(progress){
  if (cache) return Promise.resolve(cache);
  if (loading) return loading;
  loading = fetch('./data/codes.json').then(function (r) { return r.json(); }).then(function (meta) {
    var codes = meta.codes || [];
    var out = [];
    var i = 0;
    function next() {
      if (i >= codes.length) { cache = out; return out; }
      var c = codes[i++];
      if (progress) progress(i, codes.length, c.short || c.name);
      return fetch('./data/' + c.id + '.json').then(function (r) { return r.json(); }).then(function (d) {
        out.push({ id: c.id, name: c.name, short: c.short, law: c.law, src: c.src, articles: d.articles || [] });
        return next();
      }).catch(function () { return next(); });
    }
    return next();
  });
  return loading;
}

function scoreText(hay, ts){
  var h = norm(hay), n = 0;
  ts.forEach(function (t) { if (h.indexOf(t) >= 0) n++; });
  return n;
}

function viewAsk(q){
  q = q || '';
  $('#main').innerHTML = '<h1>اسأل القانون</h1>' +
    '<p class="muted">اكتب الموقف بكلامك العادي — «اتقبض عليّا في تلبس ومفتشوش بحضور حد» — والتطبيق يدوّر في المواقف والمواد ويرجّع اللي يخصّك، مع الخطوات والدفوع.</p>' +
    '<form class="searchbar" id="askF"><input id="askQ" type="search" placeholder="اكتب الموقف…" value="' + esc(q) + '" aria-label="اكتب الموقف"><button class="btn" type="submit">اسأل</button></form>' +
    '<div class="chips">' + ['اتقبض عليّا', 'شيك مرتجع', 'اتفصلت من الشغل', 'تفتيش البيت', 'اعتراف بالإكراه', 'خلاف إيجار', 'سب وقذف على فيسبوك', 'حبس احتياطي', 'إيصال أمانة'].map(function (x) {
      return '<button class="chip" type="button" data-ex="' + esc(x) + '">' + esc(x) + '</button>';
    }).join('') + '</div>' +
    '<div id="askOut">' + (q ? '<p class="tiny">جارٍ البحث…</p>' : '') + '</div>' +
    '<div class="notice warn">النتايج مرجع للبحث، مش رأي قانوني في واقعة. راجع النص كامل والمادة قبل الاستخدام.</div>';

  $('#askF').onsubmit = function (e) { e.preventDefault(); location.hash = '#/ask?q=' + encodeURIComponent($('#askQ').value.trim()); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-ex]'), function (b) {
    b.onclick = function () { location.hash = '#/ask?q=' + encodeURIComponent(b.getAttribute('data-ex')); };
  });
  if (q) run(q);
}

function run(q){
  var ts = terms(q);
  var out = $('#askOut');
  if (!ts.length) { out.innerHTML = '<div class="notice">اكتب كلمتين على الأقل عن الموقف.</div>'; return; }

  var sits = (window.QSIT_DATA ? window.QSIT_DATA.situations : []).map(function (s) {
    var hay = [s.t, s.sub, (s.steps || []).join(' '), (s.donts || []).join(' '), (s.def || []).map(function (d) { return d.t; }).join(' ')].join(' ');
    return { s: s, score: scoreText(hay, ts) };
  }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3);

  out.innerHTML = '<p class="tiny" id="askProg">جارٍ تحميل نصوص القوانين للبحث…</p>';
  loadAll(function (i, n, nm) {
    var el2 = $('#askProg'); if (el2) el2.textContent = 'بيدوّر… ' + arNum(i) + ' من ' + arNum(n) + ' (' + nm + ')';
  }).then(function (codes) {
    var boost = {};
    sits.forEach(function (x) {
      (x.s.arts || []).forEach(function (r) { boost[r.c + '#' + r.n] = 1; });
      (x.s.def || []).forEach(function (d) { (d.refs || []).forEach(function (r) { boost[r[0] + '#' + r[1]] = 1; }); });
    });
    var hits = [];
    codes.forEach(function (c) {
      (c.articles || []).forEach(function (a) {
        var t = a.t || '';
        if (t.length < 20) return;
        var sc = 0;
        var h = norm(t);
        ts.forEach(function (w) { if (h.indexOf(w) >= 0) sc++; });
        var bo = boost[c.id + '#' + a.n] ? 1 : 0;
        if (bo || sc >= 2) hits.push({ c: c, a: a, sc: sc, bo: bo });
      });
    });
    hits.sort(function (x, y) { return (y.bo - x.bo) || (y.sc - x.sc) || (y.a.t.length - x.a.t.length); });
    var top = hits.slice(0, 12);

    var sitHtml = sits.length ? '<div class="card"><h2 style="margin-top:0">مواقف قريبة من سؤالك</h2>' +
      sits.map(function (x) {
        return '<a class="tile" style="margin-bottom:8px" href="#/sit/' + x.s.id + '"><b>' + (x.s.icon ? x.s.icon + ' ' : '') + esc(x.s.t) + '</b><span>' + esc(x.s.sub || '') + '</span></a>';
      }).join('') + '</div>' : '';

    var artHtml = '<div class="card"><h2 style="margin-top:0">مواد قريبة (' + arNum(top.length) + ')</h2>' +
      (top.length ? top.map(function (h) {
        var lab = String(h.a.l || '').replace(/^مادة\s*/, '');
        var snip = String(h.a.t).replace(/\s+/g, ' ').slice(0, 220);
        return '<div class="art-mini"><div class="art-mini-h"><a href="#/a/' + h.c.id + '/' + h.a.k + '">مادة ' + esc(lab) + '</a>' +
          '<span class="badge">' + esc(h.c.short || h.c.name) + '</span></div>' +
          '<p class="quote">' + esc(snip) + '…</p></div>';
      }).join('') : '<p class="tiny">مفيش مواد فيها نفس الكلمات. جرّب كلمات تانية زي «تفتيش» أو «اعتراف».</p>') + '</div>';

    out.innerHTML = sitHtml + artHtml +
      '<div class="row noprint"><button class="btn" id="askWa" type="button">مشاركة النتيجة واتساب</button>' +
      '<button class="btn ghost" id="askPdf" type="button">PDF / صورة</button></div><div id="askHost"></div>';

    var lines = ['نتيجة البحث: ' + q, ''];
    sits.forEach(function (x) { lines.push('موقف: ' + x.s.t); });
    top.slice(0, 8).forEach(function (h) {
      lines.push('م. ' + String(h.a.l || '').replace(/^مادة\s*/, '') + ' — ' + (h.c.short || h.c.name));
    });
    lines.push('', 'من تطبيق قانوني — مرجع مش رأي قانوني');
    $('#askWa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(lines.join('\n').slice(0, 3500)), '_blank'); };
    $('#askPdf').onclick = function () {
      if (!window.QPDF) return;
      window.QPDF.actionsFor({ title: 'اسأل القانون', meta: [q], blocks: lines }, 'askHost');
    };
  }).catch(function () {
    out.innerHTML = '<div class="notice warn">تعذر تحميل نصوص القوانين. جرّب تاني، أو استخدم صفحة البحث.</div>';
  });
}

window.QASK = { view: viewAsk };
})();
