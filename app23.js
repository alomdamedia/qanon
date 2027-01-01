/* قانوني — app23.js : واجهة مبسّطة — تابات أفقية بدل سكرول طويل */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }

var TABS = [
  { id: 'law', name: 'القوانين' },
  { id: 'quick', name: 'مواقف ودليل' },
  { id: 'cases', name: 'قضايا وموكلين' },
  { id: 'tools', name: 'حاسبات وأدوات' },
  { id: 'gen', name: 'نماذج وعقود' }
];

var TILES = {
  law: [
    ['#/laws', 'كل القوانين والمواد', 'تاب واحد — ابحث في كل المواد'],
    ['#/s', 'بحث في النصوص', 'كلمة أو رقم مادة'],
    ['#/defense', 'الدفوع ونقاط التحضير', 'لكل نوع قضية'],
    ['#/track', 'طريق التقاضي', 'خطوات كل نوع قضية'],
    ['#/glossary', 'قاموس المصطلحات', 'عربي/إنجليزي'],
    ['#/naqd', 'أحكام النقض', 'بحث برقم الطعن والسنة والموضوع'],
    ['#/cassation', 'مصادر النقض الرسمية', 'روابط المنصة الرسمية']
  ],
  quick: [
    ['#/sit', 'المواقف العملية', 'لو حصل كذا اعمل إيه'],
    ['#/citizen', 'دليل المواطن', 'أنواع القضايا بالتفصيل'],
    ['#/ask', 'اسأل القانون', 'اكتب الموقف بكلامك'],
    ['#/vsearch', 'بحث سريع', 'اقتراحات فورية'],
    ['#/packs', 'حزم نوع القضية', 'تشيك ليست + ورقة الموكل'],
    ['#/hours', 'مواعيد المحاكم', 'القاعدة العامة'],
    ['#/courts', 'المحاكم والأقسام', 'الأقرب ليّا'],
    ['#/holidays', 'العطلات الرسمية', 'ثابتة ومتغيرة']
  ],
  cases: [
    ['#/cases', 'القضايا', 'متابعة ومواعيد'],
    ['#/clients', 'الموكلين والفواتير', 'ملف موكل وفاتورة'],
    ['#/hearings', 'مفكرة الجلسات', 'مواعيد وتصدير'],
    ['#/stale', 'قضايا بلا حركة', '٣٠ يوم من غير إجراء'],
    ['#/team', 'لوحة المكتب', 'توزيع على المحامين'],
    ['#/ccode', 'متابعة العميل بكود', 'كود يتابع بيه'],
    ['#/voice', 'ملاحظات صوتية', 'سجّل على القضية'],
    ['#/casepdf', 'ملف القضية PDF', 'من صفحة القضية']
  ],
  tools: [
    ['#/calc', 'الحاسبات', 'مواعيد · رسوم · ميراث'],
    ['#/dl', 'مواعيد بتنبيه', 'احسب آخر يوم'],
    ['#/nafaqa', 'متأخرات النفقة', 'شهر بشهر'],
    ['#/feeslegal', 'حاسبة الأتعاب', 'نسبة أو ساعات'],
    ['#/verdict', 'ملخص الحكم', 'كلام بسيط للعميل'],
    ['#/card', 'كارت أعمال', 'جاهز للمشاركة'],
    ['#/promo', 'إعلان التطبيق', 'كارت للواتساب'],
    ['#/qr', 'كود QR', 'لأي لينك'],
    ['#/scan', 'صور ← PDF', 'سكانر'],
    ['#/sign', 'التوقيع والختم', 'ارسم توقيعك'],
    ['#/enc', 'نسخة مشفرة', 'بكلمة سر'],
    ['#/backup', 'نسخة احتياطية', 'تصدير واسترجاع'],
    ['#/office', 'إحصائية المكتب', 'تحصيل ومصروفات']
  ],
  gen: [
    ['#/gen', 'مولّد إنذار وعقد', 'بيع · إيجار · عمل · مقاولة · توكيل'],
    ['#/forms', 'النماذج والعرائض', 'نماذج جاهزة للطبع'],
    ['#/packs', 'تشيك ليست الملف', 'حسب نوع القضية'],
    ['#/about', 'المصادر والتغطية', 'كل قانون ومصدره']
  ]
};

function tile(href, title, sub) {
  return '<a class="tile" href="' + href + '"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></a>';
}

function home() {
  var cur = 'law';
  var main = $('#main');
  main.innerHTML =
    '<h1 style="margin-bottom:6px">قانوني</h1>' +
    '<form class="searchbar" id="hmSearch"><input id="hmQ" type="search" inputmode="search" placeholder="ابحث بكلمة أو رقم مادة…" aria-label="بحث"><button class="btn" type="submit">بحث</button></form>' +
    '<div class="quickrow">' +
      '<a class="qbtn" href="#/sit"><span>⚖️</span>موقف حصل</a>' +
      '<a class="qbtn" href="#/citizen"><span>👤</span>دليل المواطن</a>' +
      '<a class="qbtn" href="#/laws"><span>📚</span>القوانين</a>' +
      '<a class="qbtn" href="#/calc"><span>🧮</span>حاسبة</a>' +
    '</div>' +
    '<div class="htabs" id="hTabs">' + TABS.map(function (t, i) {
      return '<button class="htab' + (i === 0 ? ' on' : '') + '" type="button" data-t="' + t.id + '">' + esc(t.name) + '</button>';
    }).join('') + '</div>' +
    '<div class="grid two" id="hGrid"></div>' +
    '<div id="hLaw" hidden></div>';

  function paint(id) {
    cur = id;
    Array.prototype.forEach.call(document.querySelectorAll('.htab'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === id); });
    $('#hGrid').innerHTML = (TILES[id] || []).map(function (x) { return tile(x[0], x[1], x[2]); }).join('');
    var lawBox = $('#hLaw');
    if (id === 'law') {
      lawBox.hidden = false;
      lawBox.innerHTML = '<p class="tiny">جارٍ تحميل قايمة القوانين…</p>';
      loadCodes().then(function (cs) {
        lawBox.innerHTML = '<h2 style="margin-top:14px">القوانين (' + arNum(cs.codes.length) + ')</h2><div class="grid" id="lawGrid">' +
          cs.codes.map(function (c) {
            var badge = /يسري|حتى/.test(c.status) ? 'warn' : 'ok';
            return '<a class="tile" href="#/c/' + c.id + '"><b>' + esc(c.name) + '</b><span>' + esc(c.law) + ' · ' + arNum(c.count) + ' مادة</span>' +
              '<span class="n"><span class="badge ' + badge + '">' + esc(c.status) + '</span></span></a>';
          }).join('') + '</div>';
      });
    } else {
      lawBox.hidden = true; lawBox.innerHTML = '';
    }
  }
  paint('law');

  Array.prototype.forEach.call(document.querySelectorAll('.htab'), function (b) {
    b.onclick = function () { paint(b.getAttribute('data-t')); };
  });

  $('#hmSearch').onsubmit = function (e) {
    e.preventDefault();
    var v = $('#hmQ').value.trim();
    location.hash = v ? '#/s?q=' + encodeURIComponent(v) : '#/s';
  };

  loadCodes().then(function (cs) {
    var fm = document.getElementById('footMeta');
    if (fm) fm.textContent = 'إجمالي المواد: ' + arNum(cs.total) + ' · روجعت المصادر في ' + cs.checked;
  });
}

var codesCache = null;
function loadCodes() {
  if (codesCache) return Promise.resolve(codesCache);
  return fetch('./data/codes.json').then(function (r) { return r.json(); }).then(function (d) { codesCache = d; return d; });
}

/* ---------- تاب «كل القوانين والمواد» ---------- */
function laws() {
  $('#main').innerHTML = '<h1>كل القوانين والمواد</h1>' +
    '<p class="muted">تاب واحد: اختار القانون، وتظهر كل مواده في نفس الصفحة مع بحث فوري — من غير ما تخرج وتدخل.</p>' +
    '<div class="card"><div class="field"><label>القانون</label><select id="lwSel" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)"><option value="">جارٍ التحميل…</option></select></div>' +
    '<div class="field"><label>بحث داخل القانون</label><input id="lwQ" placeholder="كلمة أو رقم مادة"></div>' +
    '<p class="tiny" id="lwMeta"></p></div>' +
    '<div id="lwList"><p class="tiny">اختار قانون.</p></div>';

  loadCodes().then(function (cs) {
    var sel = $('#lwSel');
    sel.innerHTML = cs.codes.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + ' — ' + arNum(c.count) + ' مادة</option>'; }).join('');
    sel.onchange = function () { show(sel.value); };
    show(cs.codes[0].id);
  });

  var current = null, filter = '';
  function show(id) {
    $('#lwList').innerHTML = '<p class="tiny">جارٍ التحميل…</p>';
    fetch('./data/' + id + '.json').then(function (r) { return r.json(); }).then(function (d) {
      current = d;
      $('#lwMeta').innerHTML = esc(d.meta.name) + ' · ' + esc(d.meta.law) +
        '<br><span class="badge ' + (/يسري|حتى/.test(d.meta.status) ? 'warn' : 'ok') + '">' + esc(d.meta.status) + '</span> ' +
        '<a class="tiny" href="#/c/' + id + '">صفحة القانون والمصدر</a>';
      render();
    });
  }
  function render() {
    if (!current) return;
    var q = filter.trim().toLowerCase();
    var all = current.articles.slice();
    /* مواد الإصدار (بدون رقم) تُعرض في قسم منفصل، والمواد المرقمة تُرتّب تصاعديًا */
    var promul = all.filter(function (a) { return a.n == null; });
    var numbered = all.filter(function (a) { return a.n != null; }).sort(function (x, y) {
      var nx = +x.n, ny = +y.n;
      if (nx !== ny) return nx - ny;
      return String(x.l).localeCompare(String(y.l), 'ar');
    });
    function match(a) {
      if (!q) return true;
      return (String(a.l) + ' ' + a.t).toLowerCase().indexOf(q) >= 0;
    }
    var pm = promul.filter(match), nm = numbered.filter(match);
    var total = pm.length + nm.length;
    function card(a) {
      return '<details class="artacc"><summary>' + esc(a.l) + '</summary><div class="artacc-b">' +
        String(a.t).split('\n').map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '<div class="row"><a class="btn ghost sm" href="#/a/' + current.meta.id + '/' + a.k + '">صفحة المادة</a>' +
        '<button class="btn ghost sm" data-speak="' + a.k + '" type="button">🔊 اسمع</button></div></div></details>';
    }
    var host = $('#lwList');
    host.innerHTML = '<p class="tiny">' + arNum(total) + ' مادة</p>' +
      (pm.length ? '<details class="artacc promul"><summary>مواد الإصدار (' + arNum(pm.length) + ')</summary><div class="artacc-b">' +
        pm.map(card).join('') + '</div></details>' : '') +
      nm.slice(0, 80).map(card).join('') +
      (nm.length > 80 ? '<p class="tiny">بيظهر أول ٨٠ مادة مرقمة — استخدم البحث لتضييق النتايج.</p>' : '');

    Array.prototype.forEach.call(host.querySelectorAll('[data-speak]'), function (b) {
      b.onclick = function (e) {
        e.preventDefault();
        var k = b.getAttribute('data-speak');
        var a = null;
        current.articles.forEach(function (x) { if (String(x.k) === String(k)) a = x; });
        if (a && window.QSPEAK) window.QSPEAK.speak(a.l + '. ' + a.t, b, null);
      };
    });
  }
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'lwQ') { filter = e.target.value; render(); }
  });
}

/* ---------- أرقام التليفون بصيغة 01xxxxxxxxx ---------- */
function fmtPhone(v) {
  var s = String(v || '').replace(/[^\d+]/g, '');
  s = s.replace(/^\+?20/, '0').replace(/^0020/, '0');
  if (/^1\d{9}$/.test(s)) s = '0' + s;
  return s;
}

window.QHOME = { home: home, laws: laws, fmtPhone: fmtPhone };
})();
