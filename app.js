/* قانوني — app.js  (no dependencies, iOS 15 safe) */
(function () {
'use strict';

var DATA = './data/';
var S = {
  codes: null,
  cache: {},
  index: null,
  cases: null,
  q: '',
  settings: { theme: 'auto', font: 17 }
};

/* ---------- storage ---------- */
function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

/* ---------- helpers ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}
var ARD = '٠١٢٣٤٥٦٧٨٩';
function arNum(n) { return String(n).split('').map(function (c) { return /\d/.test(c) ? ARD[+c] : c; }).join(''); }
function norm(s) {
  s = String(s || '');
  s = s.replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '');
  s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  s = s.replace(/[٠-٩]/g, function (d) { return String(ARD.indexOf(d)); });
  s = s.replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); });
  s = s.replace(/[أ-ي]/g, function (c) { return c; });
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}
function fmtDate(iso) {
  if (!iso) return '';
  var d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  var days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return days[d.getDay()] + ' ' + arNum(d.getDate()) + ' ' + months[d.getMonth()] + ' ' + arNum(d.getFullYear());
}
function daysTo(iso) {
  if (!iso) return null;
  var t = new Date(iso + 'T00:00:00').getTime();
  var now = new Date(); var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((t - today) / 86400000);
}
function relDay(iso) {
  var n = daysTo(iso);
  if (n === null) return '';
  if (n === 0) return 'النهاردة';
  if (n === 1) return 'بكرة';
  if (n === 2) return 'بعد بكرة';
  if (n > 1) return 'باقي ' + arNum(n) + ' يوم';
  if (n === -1) return 'فاتت امبارح';
  return 'فاتت من ' + arNum(-n) + ' يوم';
}

/* ---------- data ---------- */
function loadCodes() {
  if (S.codes) return Promise.resolve(S.codes);
  return fetch(DATA + 'codes.json').then(function (r) { return r.json(); }).then(function (d) { S.codes = d; return d; });
}
function loadCode(id) {
  if (S.cache[id]) return Promise.resolve(S.cache[id]);
  return fetch(DATA + id + '.json').then(function (r) { return r.json(); }).then(function (d) { S.cache[id] = d; return d; });
}
function buildIndex() {
  if (S.index) return Promise.resolve(S.index);
  return loadCodes().then(function (cs) {
    return Promise.all(cs.codes.map(function (c) { return loadCode(c.id); }));
  }).then(function (all) {
    var idx = [];
    all.forEach(function (d) {
      var cid = d.meta.id;
      d.articles.forEach(function (a) {
        idx.push({ c: cid, k: a.k, n: a.n, l: a.l, t: norm(a.t), raw: a.t, p: a.p });
      });
    });
    S.index = idx;
    return idx;
  });
}

/* ---------- theme / font ---------- */
function applySettings() {
  var th = S.settings.theme;
  var dark = th === 'dark' || (th === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  document.documentElement.style.setProperty('--fs', S.settings.font + 'px');
  var meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', dark ? '#0b2a45' : '#123a5e');
}
function initSettings() {
  S.settings = lsGet('qanon.settings', { theme: 'auto', font: 17 });
  applySettings();
  $('#themeBtn').onclick = function () {
    var order = ['auto', 'light', 'dark'];
    S.settings.theme = order[(order.indexOf(S.settings.theme) + 1) % 3];
    lsSet('qanon.settings', S.settings); applySettings();
    this.title = 'الوضع: ' + ({ auto: 'تلقائي', light: 'نهاري', dark: 'ليلي' })[S.settings.theme];
  };
  $('#fontBtn').onclick = function () {
    S.settings.font = S.settings.font >= 21 ? 15 : S.settings.font + 1;
    lsSet('qanon.settings', S.settings); applySettings();
  };
}

/* ---------- cases ---------- */
function getCases() {
  if (!S.cases) S.cases = lsGet('qanon.cases', []);
  return S.cases;
}
function saveCases(list) { S.cases = list; lsSet('qanon.cases', list); }
function caseById(id) { var l = getCases(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

function renderReminders() {
  var box = $('#reminders'); if (!box) return;
  var list = getCases().filter(function (c) { return c.next && c.status !== 'closed'; });
  var soon = list.filter(function (c) { var n = daysTo(c.next); return n !== null && n <= 7; })
    .sort(function (a, b) { return a.next < b.next ? -1 : 1; });
  if (!soon.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = soon.slice(0, 3).map(function (c) {
    var n = daysTo(c.next);
    return '<div class="rem' + (n < 0 ? ' due' : '') + '">' +
      '<b>' + (n < 0 ? 'جلسة فاتت: ' : 'جلسة قريبة: ') + esc(c.title || 'قضية') + '</b>' +
      esc(c.court || '') + (c.caseNo ? ' · رقم ' + esc(c.caseNo) : '') + ' · ' + fmtDate(c.next) +
      ' <a href="#/case/' + encodeURIComponent(c.id) + '">افتح</a></div>';
  }).join('');
}

/* ---------- views ---------- */
function viewHome() {
  var q = S.q || '';
  var html = '<h1>قانوني</h1>' +
    '<p class="muted">مواد القوانين المصرية بالنص، بحث، نماذج عرائض جاهزة للطبع، دفوع لكل نوع قضية، ومتابعة جلسات.</p>' +
    '<form class="searchbar" id="homeSearch"><input id="homeQ" type="search" inputmode="search" placeholder="ابحث بكلمة أو رقم مادة… مثال: إيجار، ٣٨٨، تقادم" value="' + esc(q) + '" aria-label="بحث"><button class="btn" type="submit">بحث</button></form>' +
    '<div class="grid two">' +
      tile('#/forms', 'النماذج والعرائض', 'عريضة دعوى · إنذار · توكيل · عقد بيع · إيصال أمانة') +
      tile('#/calc', 'الحاسبات', 'مواعيد الطعون · الرسوم القضائية · الميراث') +
      tile('#/clients', 'الموكلين والفواتير', 'ملف موكل · فاتورة أتعاب · تحصيل ومصاريف') +
      tile('#/hearings', 'مفكرة الجلسات', 'مواعيد الجلسات · تنبيه · تصدير للتقويم') +
      tile('#/courts', 'المحاكم والأقسام', 'خريطة · الأقرب ليّا · الطريق') +
      tile('#/track', 'طريق التقاضي', 'خطوات كل نوع قضية بالمدد والمواد') +
      tile('#/hours', 'مواعيد عمل المحاكم', 'القاعدة العامة وإزاي تتأكد') +
      tile('#/memo', 'مذكرة من القضية', 'تتولد من بيانات القضية والدفوع') +
      tile('#/sit', 'المواقف العملية', 'لو حصل كذا اعمل إيه — خطوات وأخطاء ومواد') +
      tile('#/packs', 'حزم نوع القضية', 'تشيك ليست الملف · ورقة الموكل · الرسوم والمواعيد') +
      tile('#/voice', 'ملاحظات صوتية', 'سجّل ملاحظتك على القضية') +
      tile('#/vsearch', 'بحث سريع', 'اقتراحات فورية من المواد والمواقف') +
      tile('#/verdict', 'ملخص الحكم للعميل', 'كلام بسيط يتبعت واتساب أو PDF') +
      tile('#/card', 'كارت أعمال', 'كارت للمحامي جاهز للمشاركة') +
      tile('#/nafaqa', 'متأخرات النفقة', 'حساب المتأخرات شهر بشهر') +
      tile('#/feeslegal', 'حاسبة الأتعاب', 'نسبة أو ساعات + مصاريف وضريبة') +
      tile('#/dl', 'مواعيد بتنبيه', 'احسب آخر يوم للطعن — ونبّهك قبله') +
      tile('#/ccode', 'متابعة العميل بكود', 'كود العميل يتابع بيه قضيته') +
      tile('#/citizen', 'دليل المواطن', 'أنواع القضايا بالتفصيل — للمواطن مش للمحامي') +
      tile('#/ask', 'اسأل القانون', 'اكتب الموقف بكلامك — نطلّع المواد والخطوات') +
      tile('#/stale', 'قضايا بلا حركة', '٣٠ يوم من غير إجراء — وتذكير جلسات بكرة') +
      tile('#/gen', 'مولّد إنذار وعقد', 'جاوب ٥ أسئلة واطلع المستند') +
      tile('#/presc', 'تنبيه التقادم', 'احسب آخر يوم وحدّرك قبله') +
      tile('#/team', 'لوحة المكتب', 'توزيع القضايا على المحامين وحمل كل واحد') +
      tile('#/enc', 'نسخة مشفرة', 'ملف مقفول بكلمة سر') +
      tile('#/defense', 'الدفوع ونقاط التحضير', 'لكل نوع قضية، مع ربط بالمواد') +
      tile('#/cases', 'متابعة القضايا', 'مواعيد الجلسات والتنبيهات والتصدير') +
      tile('#/glossary', 'قاموس المصطلحات', 'عربي/إنجليزي ببحث') +
      tile('#/holidays', 'العطلات الرسمية', 'ثابتة ومتغيرة') +
      tile('#/promo', 'إعلان التطبيق', 'كارت جاهز للتحويل على واتساب') +
      tile('#/scan', 'صور ← PDF', 'سكانر متعدد الصفحات') +
      tile('#/qr', 'كود QR', 'لأي لينك أو مادة أو نموذج') +
      tile('#/office', 'إحصائية المكتب', 'تحصيل ومصروفات شهريًا') +
      tile('#/sign', 'التوقيع والختم', 'ارسم توقيعك مرة ويتحط على المصدّرات') +
      tile('#/backup', 'نسخة احتياطية', 'تصدير واسترجاع بياناتك') +
      tile('#/about', 'المصادر والتغطية', 'كل قانون ومصدره وآخر تعديل') +
    '</div>' +
    '<h2 style="margin-top:18px">القوانين</h2><div class="grid" id="codeGrid"><p class="tiny">جارٍ التحميل…</p></div>';
  $('#main').innerHTML = html;
  $('#homeSearch').onsubmit = function (e) {
    e.preventDefault();
    var v = $('#homeQ').value.trim();
    location.hash = '#/s?q=' + encodeURIComponent(v);
  };
  loadCodes().then(function (cs) {
    var g = $('#codeGrid'); if (!g) return;
    g.innerHTML = cs.codes.map(function (c) {
      var badge = /يسري|حتى/.test(c.status) ? 'warn' : 'ok';
      return '<a class="tile" href="#/c/' + c.id + '"><b>' + esc(c.name) + '</b>' +
        '<span>' + esc(c.law) + ' · ' + arNum(c.count) + ' مادة</span>' +
        '<span class="n"><span class="badge ' + badge + '">' + esc(c.status) + '</span></span></a>';
    }).join('');
    $('#footMeta').textContent = 'إجمالي المواد: ' + arNum(cs.total) + ' · روجعت المصادر في ' + cs.checked;
  });
}
function tile(href, title, sub) {
  return '<a class="tile" href="' + href + '"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></a>';
}

function viewCode(id) {
  var main = $('#main');
  main.innerHTML = '<p class="tiny">جارٍ التحميل…</p>';
  Promise.all([loadCodes(), loadCode(id)]).then(function (res) {
    var meta = res[1].meta, arts = res[1].articles;
    var body = arts.filter(function (a) { return !a.i; });
    var intro = arts.filter(function (a) { return a.i; });
    main.innerHTML =
      '<div class="art-head"><div class="path"><a href="#/">الرئيسية</a> ‹ ' + esc(meta.name) + '</div>' +
      '<h1>' + esc(meta.name) + '</h1>' +
      '<p class="tiny">' + esc(meta.law) + ' · ' + arNum(meta.count) + ' مادة · <span class="badge ' + (/يسري|حتى/.test(meta.status) ? 'warn' : 'ok') + '">' + esc(meta.status) + '</span></p>' +
      '<p class="tiny">' + esc(meta.force) + '</p></div>' +
      '<form class="searchbar" id="inCode"><input id="inQ" type="search" placeholder="ابحث داخل ' + esc(meta.short) + '…" aria-label="بحث داخل القانون"><button class="btn ghost sm" type="submit">بحث</button></form>' +
      '<div id="codeList"></div>';
    var listBox = $('#codeList');
    function renderList(filter) {
      var f = filter ? norm(filter) : '';
      var items = body.filter(function (a) { return !f || norm(a.t).indexOf(f) >= 0 || norm(a.l).indexOf(f) >= 0; });
      var chunk = items.slice(0, 40);
      var h = '';
      if (intro.length) {
        h += '<div class="secttl">مواد الإصدار</div><div class="list">' + intro.map(function (a) {
          return '<a class="item" href="#/a/' + id + '/' + a.k + '"><span class="lab">' + esc(a.l) + '</span><span class="txt">' + esc(a.t.slice(0, 120)) + '</span></a>';
        }).join('') + '</div>';
      }
      h += '<div class="secttl">' + (f ? 'نتائج داخل القانون (' + arNum(items.length) + ')' : 'المواد') + '</div>';
      h += '<div class="list" id="bigList">' + chunk.map(itemHtml(id)).join('') + '</div>';
      if (items.length > chunk.length) h += '<p class="row noprint" style="margin-top:10px"><button class="btn ghost" id="moreBtn" type="button">عرض المزيد (' + arNum(items.length - chunk.length) + ')</button></p>';
      listBox.innerHTML = h;
      var more = $('#moreBtn');
      if (more) more.onclick = function () {
        var shown = listBox.querySelectorAll('#bigList .item').length;
        var next = items.slice(shown, shown + 40);
        $('#bigList').insertAdjacentHTML('beforeend', next.map(itemHtml(id)).join(''));
        if (shown + next.length >= items.length) more.remove();
        else more.textContent = 'عرض المزيد (' + arNum(items.length - shown - next.length) + ')';
      };
    }
    renderList('');
    $('#inCode').onsubmit = function (e) { e.preventDefault(); renderList($('#inQ').value.trim()); };
  }).catch(function () {
    main.innerHTML = '<div class="notice warn">تعذر تحميل نصوص هذا القانون. تأكد من الاتصال بالإنترنت وجرّب تاني.</div><p><a class="btn ghost" href="#/">رجوع</a></p>';
  });
}
function itemHtml(codeId) {
  return function (a) {
    var path = a.p && a.p.length ? '<span class="sec">' + esc(a.p.slice(-2).join(' › ')) + '</span>' : '';
    return '<a class="item" href="#/a/' + codeId + '/' + a.k + '"><span class="lab">' + esc(a.l) + '</span>' +
      path + '<span class="txt">' + esc(a.t.slice(0, 150)) + '</span></a>';
  };
}

function viewArticle(codeId, k) {
  var main = $('#main');
  main.innerHTML = '<p class="tiny">جارٍ التحميل…</p>';
  Promise.all([loadCodes(), loadCode(codeId)]).then(function (res) {
    var d = res[1], meta = d.meta, arts = d.articles;
    var a = null; for (var i = 0; i < arts.length; i++) if (String(arts[i].k) === String(k)) a = arts[i];
    if (!a) { main.innerHTML = '<p>المادة غير موجودة.</p>'; return; }
    var i2 = arts.indexOf(a);
    var prev = arts[i2 - 1], next = arts[i2 + 1];
    main.innerHTML =
      '<div class="art-head"><div class="path"><a href="#/">الرئيسية</a> ‹ <a href="#/c/' + codeId + '">' + esc(meta.name) + '</a>' +
      (a.p && a.p.length ? ' ‹ ' + esc(a.p.join(' › ')) : '') + '</div>' +
      '<h1>' + esc(a.l) + '</h1><p class="tiny">' + esc(meta.law) + ' · <span class="badge ' + (/يسري|حتى/.test(meta.status) ? 'warn' : 'ok') + '">' + esc(meta.status) + '</span></p></div>' +
      '<div class="art-body">' + a.t.split('\n').map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      '<div class="src"><b>المصدر:</b> ' + esc(meta.src.replace(/^https?:\/\//, '')) + ' — <a href="' + esc(meta.src) + '" target="_blank" rel="noopener">افتح النص الأصلي</a><br>' +
      esc(meta.amend) + ' · روجعت في ' + esc(meta.checked) + '</div>' +
      '<div id="penCard"></div>' +
      '<div class="row noprint" style="margin-top:10px"><button class="btn ghost sm" id="shareBtn" type="button">مشاركة المادة</button></div>' +
      '<div id="shareHost"></div>' +
      '<div class="pager noprint">' + (prev ? '<a class="btn ghost sm" href="#/a/' + codeId + '/' + prev.k + '">→ السابقة</a>' : '<span></span>') +
      (next ? '<a class="btn ghost sm" href="#/a/' + codeId + '/' + next.k + '">التالية ←</a>' : '<span></span>') + '</div>';
    if (window.QPEN) { try { window.QPEN.card(codeId, k); } catch (e) {} }
    var sb = document.getElementById('shareBtn');
    if (sb && window.QEXT && window.QEXT.shareArticle) sb.onclick = function(){ window.QEXT.shareArticle(codeId, k); };
  }).catch(function () {
    main.innerHTML = '<div class="notice warn">تعذر تحميل نص المادة. جرّب تاني بعد لحظة.</div>';
  });
}

function viewSearch(q) {
  var main = $('#main');
  main.innerHTML = '<form class="searchbar" id="sf"><input id="sq" type="search" value="' + esc(q) + '" placeholder="كلمة، موضوع، أو رقم مادة" aria-label="بحث"><button class="btn" type="submit">بحث</button></form><div id="sres"><p class="tiny">جارٍ تحميل نصوص القوانين للبحث…</p></div>';
  $('#sf').onsubmit = function (e) { e.preventDefault(); location.hash = '#/s?q=' + encodeURIComponent($('#sq').value.trim()); };
  if (!q) { $('#sres').innerHTML = '<p class="tiny">اكتب كلمة أو رقم مادة. البحث بيشتغل في كل القوانين مرة واحدة.</p>'; return; }
  buildIndex().then(function (idx) {
    var nq = norm(q);
    var numQ = /^\d+$/.test(nq) ? parseInt(nq, 10) : null;
    var terms = nq.split(' ').filter(Boolean);
    var hits = [];
    for (var i = 0; i < idx.length; i++) {
      var it = idx[i], score = 0;
      if (numQ !== null) { if (it.n === numQ) { score = 100; } else continue; }
      else {
        var ok = true;
        for (var j = 0; j < terms.length; j++) { if (it.t.indexOf(terms[j]) < 0) { ok = false; break; } }
        if (!ok) continue;
        score = 10;
        if (norm(it.l).indexOf(nq) >= 0) score += 30;
        score += Math.min(10, (it.t.split(nq).length - 1) * 2);
      }
      hits.push({ it: it, score: score });
    }
    hits.sort(function (a, b) { return b.score - a.score; });
    var box = $('#sres');
    if (!hits.length) { box.innerHTML = '<p class="empty">مفيش نتائج لـ «' + esc(q) + '». جرّب كلمة أقصر أو رقم مادة.</p>'; return; }
    var top = hits.slice(0, 60);
    box.innerHTML = '<p class="tiny">' + arNum(hits.length) + ' نتيجة' + (hits.length > top.length ? ' — أول ' + arNum(top.length) : '') + '</p>' +
      '<div class="list">' + top.map(function (h) {
        var it = h.it;
        var snip = snippet(it.raw, nq, terms);
        return '<a class="item" href="#/a/' + it.c + '/' + it.k + '"><span class="lab">' + esc(it.l) + ' — ' + esc(codeName(it.c)) + '</span>' +
          '<span class="txt">' + snip + '</span></a>';
      }).join('') + '</div>';
  });
}
function snippet(raw, nq, terms) {
  var parts = raw.replace(/([.؟!])\s+/g, '$1\u0001').split(/\u0001|\n/);
  var found = null;
  for (var i = 0; i < parts.length; i++) {
    var np = norm(parts[i]);
    for (var j = 0; j < terms.length; j++) { if (np.indexOf(terms[j]) >= 0) { found = parts[i]; break; } }
    if (found) break;
  }
  var s = (found || raw).slice(0, 220);
  var e = esc(s);
  terms.forEach(function (t) {
    if (t.length < 2) return;
    try { e = e.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>'); } catch (x) {}
  });
  return e;
}
function codeName(id) {
  if (!S.codes) return id;
  for (var i = 0; i < S.codes.codes.length; i++) if (S.codes.codes[i].id === id) return S.codes.codes[i].short;
  return id;
}

/* ---------- router ---------- */
function route() {
  var h = location.hash.replace(/^#/, '') || '/';
  var qm = h.indexOf('?');
  var path = qm >= 0 ? h.slice(0, qm) : h;
  var qs = qm >= 0 ? h.slice(qm + 1) : '';
  var seg = path.split('/').filter(Boolean);
  document.querySelectorAll('.tabbar a').forEach(function (a) { a.classList.remove('on'); });
  function tab(name) { var a = document.querySelector('.tabbar a[data-tab=' + name + ']'); if (a) a.classList.add('on'); }
  window.scrollTo(0, 0);
  renderReminders();
  if (seg.length === 0) { tab('home'); (window.QHOME ? window.QHOME.home() : viewHome()); return; }
  if (seg[0] === 'laws') { window.QHOME ? window.QHOME.laws() : viewHome(); return; }
  if (seg[0] === 'c' && seg[1]) { viewCode(seg[1]); return; }
  if (seg[0] === 'a' && seg[1] && seg[2]) { viewArticle(seg[1], seg[2]); return; }
  if (seg[0] === 's') { tab('search'); var m = /(?:^|&)q=([^&]*)/.exec(qs); viewSearch(m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''); return; }
  if (seg[0] === 'forms') { tab('forms'); if (seg[1]) viewForm(seg[1]); else viewForms(); return; }
  if (seg[0] === 'defense') { if (seg[1]) viewDefense(seg[1]); else viewDefenseList(); return; }
  if (seg[0] === 'cases') { tab('cases'); if (seg[1] === 'new') viewCaseEdit(null); else if (seg[1]) viewCaseEdit(seg[1]); else viewCases(); return; }
  if (seg[0] === 'calc') {
    var C = window.QCALC || {};
    if (seg[1] === 'deadlines' && C.viewDeadlines) { C.viewDeadlines(); return; }
    if (seg[1] === 'fees' && C.viewFees) { C.viewFees(); return; }
    if (seg[1] === 'inherit' && C.viewInherit) { C.viewInherit(); return; }
    if (seg[1] === 'cost' && window.QEXT && window.QEXT.cost) { window.QEXT.cost(); return; }
    viewCalcList(); return;
  }
  if (window.QNAQD && seg[0] === 'naqd') { window.QNAQD.view(); return; }
  if (window.QCASS && seg[0] === 'cassation') { window.QCASS.view(); return; }
  if (window.QEXT) {
    if (seg[0] === 'clients') { window.QEXT.clients(); return; }
    if (seg[0] === 'client' && seg[1]) { window.QEXT.client(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'invoice' && seg[1]) { window.QEXT.invoice(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'hearings') { window.QEXT.hearings(); return; }
    if (seg[0] === 'memo') { window.QEXT.memo(seg[1] ? decodeURIComponent(seg[1]) : ''); return; }
    if (seg[0] === 'glossary') { window.QEXT.glossary(); return; }
    if (seg[0] === 'holidays') { window.QEXT.holidays(); return; }
    if (seg[0] === 'backup') { window.QEXT.backup(); return; }
    if (seg[0] === 'cassation') { window.QEXT.cassation(); return; }
    if (seg[0] === 'courts' || seg[0] === 'places') { window.QEXT.places(); return; }
    if (seg[0] === 'track') { window.QEXT.track(seg[1] || ''); return; }
    if (seg[0] === 'casefile' && seg[1]) { window.QEXT.casefile(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'hours') { window.QEXT.hours(); return; }
    if (seg[0] === 'promo') { window.QEXT.promo(); return; }
    if (seg[0] === 'qr') { window.QEXT.qr(); return; }
    if (seg[0] === 'scan') { window.QEXT.scan(); return; }
    if (seg[0] === 'office') { window.QEXT.office(); return; }
    if (seg[0] === 'caseexp' && seg[1]) { window.QEXT.caseexp(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'sharecase' && seg[1]) { window.QEXT.sharecase(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'shared' && seg[1]) { window.QEXT.shared(seg[1]); return; }
    if (seg[0] === 'sign') { window.QEXT.sign(); return; }
    if (seg[0] === 'bundle' && seg[1]) { window.QEXT.bundle(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'intake' && seg[1]) { window.QEXT.intake(decodeURIComponent(seg[1])); return; }
  }
  if (window.QVOICE) {
    if (seg[0] === 'voice') { window.QVOICE.notes(seg[1] ? decodeURIComponent(seg[1]) : ''); return; }
    if (seg[0] === 'vsearch') { window.QVOICE.search(); return; }
  }
  if (window.QCARD) {
    if (seg[0] === 'verdict') { window.QCARD.verdict(); return; }
    if (seg[0] === 'card') { window.QCARD.card(); return; }
  }
  if (window.QMONEY) {
    if (seg[0] === 'nafaqa') { window.QMONEY.nafaqa(); return; }
    if (seg[0] === 'feeslegal') { window.QMONEY.fees(); return; }
  }
  if (window.QDL) {
    if (seg[0] === 'dl') { window.QDL.view(); return; }
    if (seg[0] === 'ready' && seg[1]) { window.QDL.ready(decodeURIComponent(seg[1])); return; }
    if (seg[0] === 'ccode') { if (seg[1]) window.QDL.ccode(decodeURIComponent(seg[1])); else window.QDL.centry(); return; }
    if (seg[0] === 'casepdf' && seg[1]) { window.QDL.casePdf(decodeURIComponent(seg[1])); return; }
  }
  if (window.QCITIZEN && seg[0] === 'citizen') {
    if (seg[1]) window.QCITIZEN.one(seg[1]); else window.QCITIZEN.list();
    return;
  }
  if (window.QSTALE && seg[0] === 'stale') { window.QSTALE.view(); return; }
  if (window.QASK && seg[0] === 'ask') {
    var maq = /(?:^|&)q=([^&]*)/.exec(qs);
    window.QASK.view(maq ? decodeURIComponent(maq[1].replace(/\+/g, ' ')) : '');
    return;
  }
  if (window.QENC) {
    if (seg[0] === 'enc') { window.QENC.backup(); return; }
    if (seg[0] === 'presc') { window.QENC.presc(); return; }
  }
  if (window.QGEN) {
    if (seg[0] === 'gen') { window.QGEN.list(seg[1] || ''); return; }
    if (seg[0] === 'creport' && seg[1]) { window.QGEN.report(decodeURIComponent(seg[1])); return; }
  }
  if (window.QTEAM && seg[0] === 'team') { window.QTEAM.view(); return; }
  if (window.QPACKS) {
    if (seg[0] === 'packs') { window.QPACKS.list(); return; }
    if (seg[0] === 'pack' && seg[1]) { window.QPACKS.one(seg[1]); return; }
    if (seg[0] === 'tables') { window.QPACKS.tables(); return; }
  }
  if (window.QSIT && seg[0] === 'sit') {
    if (seg[1]) { window.QSIT.one(seg[1]); return; }
    var msq = /(?:^|&)q=([^&]*)/.exec(qs);
    window.QSIT.list(msq ? decodeURIComponent(msq[1].replace(/\+/g, ' ')) : '');
    return;
  }
  if (seg[0] === 'about') { viewAbout(); return; }
  viewHome();
}


/* ---------- forms ---------- */
function C() { return window.QCONTENT || { forms: [], defense: [], portals: [] }; }

function viewForms() {
  var forms = C().forms;
  $('#main').innerHTML = '<h1>النماذج والعرائض</h1>' +
    '<p class="muted">املا البيانات، شوف الصيغة جاهزة، واطبعها على A4.</p>' +
    '<div class="grid">' + forms.map(function (f) {
      return '<a class="tile" href="#/forms/' + f.id + '"><b>' + esc(f.name) + '</b><span>' + esc(f.sub) + '</span></a>';
    }).join('') + '</div>' +
    '<div class="notice info">النماذج استرشادية للصياغة. راجع البيانات والإجراءات مع محامٍ قبل الإيداع أو الإعلان.</div>';
}

function viewForm(id) {
  var f = null, forms = C().forms;
  for (var i = 0; i < forms.length; i++) if (forms[i].id === id) f = forms[i];
  if (!f) { $('#main').innerHTML = '<p>النموذج غير موجود.</p>'; return; }
  var vals = {};
  var html = '<div class="noprint"><div class="art-head"><div class="path"><a href="#/forms">النماذج</a> ‹ ' + esc(f.name) + '</div>' +
    '<h1>' + esc(f.name) + '</h1><p class="tiny">' + esc(f.note || '') + '</p></div>' +
    '<div class="card">' + f.fields.map(function (fd) {
      var inp = fd.type === 'textarea'
        ? '<textarea data-k="' + fd.k + '" placeholder="' + esc(fd.ph || '') + '"></textarea>'
        : '<input data-k="' + fd.k + '" type="text" placeholder="' + esc(fd.ph || '') + '">';
      return '<div class="field"' + (fd.wide ? ' style="grid-column:1/-1"' : '') + '><label>' + esc(fd.label) + '</label>' + inp + '</div>';
    }).join('') + '</div>' +
    '<div class="row" style="margin:10px 0 4px"><button class="btn" id="printBtn" type="button">طبع / PDF</button>' +
    '<button class="btn ghost" id="clearBtn" type="button">تفريغ</button></div></div>' +
    '<div id="paperBox"></div>';
  $('#main').innerHTML = html;
  function paint() {
    var d = f.doc(vals);
    var h = '<div class="paper"><h2>' + esc(d.title) + '</h2>';
    if (d.meta && d.meta.length) h += '<div class="meta">' + d.meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>';
    h += d.blocks.map(function (b) { return '<p>' + b + '</p>'; }).join('');
    if (d.sig && d.sig.length) h += '<div class="sig">' + d.sig.map(function (s) { return '<div>' + s + '</div>'; }).join('') + '</div>';
    h += '</div>';
    $('#paperBox').innerHTML = h;
  }
  $('#main').querySelectorAll('[data-k]').forEach(function (inp) {
    inp.oninput = function () { vals[inp.getAttribute('data-k')] = inp.value; paint(); };
  });
  $('#printBtn').onclick = function () {
    var d = f.doc(vals);
    try { localStorage.setItem('qanon.print', JSON.stringify(d)); } catch (e) {}
    var w = window.open('./print.html', '_blank');
    if (!w) window.print();
  };
  $('#clearBtn').onclick = function () {
    $('#main').querySelectorAll('[data-k]').forEach(function (i) { i.value = ''; });
    vals = {}; paint();
  };
  paint();
}

/* ---------- defence ---------- */
function refMap(codes, cb) {
  Promise.all(codes.map(function (c) { return loadCode(c); })).then(function (all) {
    var map = {};
    all.forEach(function (d) {
      d.articles.forEach(function (a) { if (a.n) map[d.meta.id + ':' + a.n] = a.k; });
    });
    cb(map);
  });
}
function viewDefenseList() {
  var list = C().defense;
  $('#main').innerHTML = '<h1>الدفوع ونقاط التحضير</h1>' +
    '<p class="muted">قوايم تحضير لكل نوع قضية. دي أدوات تحضير، مش رأي قانوني في واقعة معينة.</p>' +
    '<div class="grid">' + list.map(function (d) {
      return '<a class="tile" href="#/defense/' + d.id + '"><b>' + esc(d.name) + '</b><span>' + esc(d.sub) + '</span></a>';
    }).join('') + '</div>';
}
function viewDefense(id) {
  var d = null, list = C().defense;
  for (var i = 0; i < list.length; i++) if (list[i].id === id) d = list[i];
  if (!d) { $('#main').innerHTML = '<p>غير موجود.</p>'; return; }
  var codes = [];
  d.groups.forEach(function (g) { g.items.forEach(function (it) { if (it.r) codes.push(it.r[0]); }); });
  codes = codes.filter(function (c, i) { return codes.indexOf(c) === i; });
  var paint = function (map) {
    $('#main').innerHTML = '<div class="art-head"><div class="path"><a href="#/defense">الدفوع</a> ‹ ' + esc(d.name) + '</div><h1>' + esc(d.name) + '</h1><p class="tiny">' + esc(d.sub) + '</p></div>' +
      '<div class="def card">' + d.groups.map(function (g) {
        return '<h3>' + esc(g.t) + '</h3><ul>' + g.items.map(function (it) {
          var ref = '';
          if (it.r && map[it.r[0] + ':' + it.r[1]] != null) {
            ref = ' <a class="ref" href="#/a/' + it.r[0] + '/' + map[it.r[0] + ':' + it.r[1]] + '">المادة ' + arNum(it.r[1]) + '</a>';
          }
          return '<li>' + esc(it.t) + ref + '</li>';
        }).join('') + '</ul>';
      }).join('') + '</div>' +
      '<div class="notice warn">الدفوع دي نقاط للتحضير والمراجعة، وليست رأيًا قانونيًا في واقعة بعينها. كل قضية ليها ظروفها ومستنداتها.</div>';
  };
  if (!codes.length) { paint({}); return; }
  refMap(codes, paint);
}

/* ---------- cases ---------- */
function viewCases() {
  var list = getCases().slice().sort(function (a, b) {
    if (!a.next && !b.next) return 0;
    if (!a.next) return 1; if (!b.next) return -1;
    return a.next < b.next ? -1 : 1;
  });
  var open = list.filter(function (c) { return c.status !== 'closed'; });
  var closed = list.filter(function (c) { return c.status === 'closed'; });
  var html = '<h1>متابعة القضايا</h1>' +
    '<p class="muted">سجّل القضية والمحكمة ورقمها وموعد الجلسة، والتطبيق ينبهك قبل الجلسة.</p>';
  if (!list.length) {
    html += '<div class="empty">مفيش قضايا مسجلة.<br>ابدأ بإضافة أول قضية.</div>';
  } else {
    html += open.map(caseCard).join('');
    if (closed.length) html += '<h2 style="margin-top:16px">مقفولة</h2>' + closed.map(caseCard).join('');
  }
  html += '<div class="row" style="margin-top:12px">' +
    '<button class="btn" id="addCase" type="button">+ قضية جديدة</button>' +
    (list.length ? '<button class="btn ghost" id="expJson" type="button">تصدير JSON</button><button class="btn ghost" id="expCsv" type="button">تصدير CSV</button>' : '') +
    '</div>' +
    '<div class="card" style="margin-top:14px"><h3>روابط رسمية</h3><p class="tiny">التطبيق مش بيسحب رول القضايا آليًا — مفيش مصدر عام منشور بيتحدث لحظيًا. سجّل المواعيد هنا، واستخدم الروابط دي للمتابعة الرسمية.</p>' +
    '<ul style="padding-inline-start:18px;margin:0">' + C().portals.map(function (p) {
      return '<li><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.name) + '</a> — <span class="tiny">' + esc(p.note) + '</span></li>';
    }).join('') + '</ul></div>';
  $('#main').innerHTML = html;
  $('#addCase').onclick = function () { location.hash = '#/cases/new'; };
  var j = $('#expJson'), c = $('#expCsv');
  if (j) j.onclick = function () { download('cases.json', JSON.stringify(list, null, 2), 'application/json'); };
  if (c) c.onclick = function () { download('cases.csv', toCsv(list), 'text/csv'); };
}
function caseCard(c) {
  var n = daysTo(c.next);
  var when = c.next ? '<span class="when' + (n !== null && n <= 3 && n >= 0 ? ' soon' : '') + '">' + fmtDate(c.next) + ' · ' + relDay(c.next) + '</span>' : '<span class="when">بدون جلسة</span>';
  return '<a class="case" href="#/case/' + encodeURIComponent(c.id) + '"><span class="t">' + esc(c.title || 'قضية بدون عنوان') + '</span>' +
    '<span class="m">' + esc(c.court || '') + (c.caseNo ? ' · رقم ' + esc(c.caseNo) : '') + (c.type ? ' · ' + esc(c.type) : '') + '</span><br>' + when + '</a>';
}
function toCsv(list) {
  var head = ['العنوان', 'المحكمة', 'رقم القضية', 'النوع', 'المدعي', 'المدعى عليه', 'الموكل', 'الجلسة القادمة', 'ملاحظات', 'الحالة'];
  var rows = list.map(function (c) {
    return [c.title, c.court, c.caseNo, c.type, c.plaintiff, c.defendant, c.client, c.next, c.notes, c.status === 'closed' ? 'مقفولة' : 'مفتوحة'];
  });
  var esc2 = function (x) { x = String(x == null ? '' : x); return '"' + x.replace(/"/g, '""') + '"'; };
  return '\ufeff' + [head].concat(rows).map(function (r) { return r.map(esc2).join(','); }).join('\r\n');
}
function download(name, text, mime) {
  try {
    var blob = new Blob([text], { type: mime + ';charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  } catch (e) { alert('التصدير مش متاح هنا.'); }
}
function viewCaseEdit(id) {
  var c = id ? caseById(id) : null;
  var isNew = !c;
  if (!c) c = { id: 'c' + Date.now(), title: '', court: '', caseNo: '', type: '', plaintiff: '', defendant: '', client: '', next: '', notes: '', status: 'open' };
  var F = [
    { k: 'title', l: 'موضوع القضية', ph: 'مثال: نزاع إيجار — موكلي المستأجر', wide: true },
    { k: 'court', l: 'المحكمة', ph: 'محكمة … الابتدائية / مجلس الدولة / …' },
    { k: 'caseNo', l: 'رقم القضية', ph: 'مثال: ١٢٣٤ لسنة ٢٠٢٦' },
    { k: 'type', l: 'نوع القضية', ph: 'مدني / جنائي / عمالي / أسرة / تجاري / إداري / تنفيذ' },
    { k: 'client', l: 'الموكل', ph: 'اسم الموكل وصفته' },
    { k: 'plaintiff', l: 'المدعي', ph: '' },
    { k: 'defendant', l: 'المدعى عليه', ph: '' },
    { k: 'next', l: 'تاريخ الجلسة القادمة', ph: '', type: 'date' },
    { k: 'lastMove', l: 'آخر حركة في القضية', ph: '', type: 'date' },
    { k: 'notes', l: 'ملاحظات', ph: 'مطلوب في الجلسة…', type: 'textarea', wide: true }
  ];
  $('#main').innerHTML = '<div class="art-head"><div class="path"><a href="#/cases">القضايا</a> ‹ ' + (isNew ? 'قضية جديدة' : 'تعديل') + '</div><h1>' + (isNew ? 'قضية جديدة' : 'تعديل القضية') + '</h1></div>' +
    '<div class="card">' + F.map(function (f) {
      var val = c[f.k] || '';
      var inp = f.type === 'textarea' ? '<textarea data-k="' + f.k + '">' + esc(val) + '</textarea>'
        : '<input data-k="' + f.k + '" type="' + (f.type || 'text') + '" value="' + esc(val) + '" placeholder="' + esc(f.ph || '') + '">';
      return '<div class="field"><label>' + esc(f.l) + '</label>' + inp + '</div>';
    }).join('') +
    '<label class="row" style="gap:8px"><input type="checkbox" id="closedChk"' + (c.status === 'closed' ? ' checked' : '') + '> <span>مقفولة</span></label>' +
    '</div>' +
    '<div class="row"><button class="btn" id="saveCase" type="button">حفظ</button>' +
    (isNew ? '' : '<button class="btn ghost" id="delCase" type="button">حذف</button>') +
    '<a class="btn ghost" href="#/cases">رجوع</a></div>';
  var vals = {};
  $('#main').querySelectorAll('[data-k]').forEach(function (i) { vals[i.getAttribute('data-k')] = i.value; i.oninput = function () { vals[i.getAttribute('data-k')] = i.value; }; });
  $('#saveCase').onclick = function () {
    var list = getCases();
    var rec = { id: c.id };
    for (var k in vals) rec[k] = vals[k];
    rec.status = $('#closedChk').checked ? 'closed' : 'open';
    var found = false;
    for (var i = 0; i < list.length; i++) if (list[i].id === rec.id) { list[i] = rec; found = true; }
    if (!found) list.push(rec);
    saveCases(list);
    location.hash = '#/cases';
    setTimeout(renderReminders, 50);
  };
  var d = $('#delCase');
  if (d) d.onclick = function () {
    if (!confirm('حذف القضية؟')) return;
    saveCases(getCases().filter(function (x) { return x.id !== c.id; }));
    location.hash = '#/cases';
  };
}

/* ---------- calculators ---------- */
function viewCalcList() {
  $('#main').innerHTML = '<h1>الحاسبات</h1>' +
    '<p class="muted">حسابات بتوفر وقت في الشغل اليومي، وكل واحدة مكتوب تحتها المادة اللي اتبنت عليها.</p>' +
    '<div class="grid">' +
      tile('#/calc/deadlines', 'مواعيد الطعون', 'استئناف ٤٠ يوم · نقض ٦٠ يوم · جنح ١٠ أيام · مع العطلات') +
      tile('#/calc/fees', 'الرسوم القضائية', 'الرسم النسبي على قيمة الدعوى بالفئات') +
      tile('#/calc/inherit', 'الميراث', 'الأنصبة بالفرائض والتعصيب على الحالات الشائعة') +
      tile('#/calc/cost', 'تكلفة الدعوى', 'رسم + إعلان + خبرة + أتعاب (تقديري)') +
    '</div>';
}

/* ---------- about ---------- */
function viewAbout() {
  loadCodes().then(function (cs) {
    var rows = cs.codes.map(function (c) {
      return '<tr><td><b>' + esc(c.name) + '</b><br><span class="tiny">' + esc(c.law) + '</span></td>' +
        '<td>' + arNum(c.count) + '</td>' +
        '<td><span class="badge ' + (/يسري|حتى/.test(c.status) ? 'warn' : 'ok') + '">' + esc(c.status) + '</span></td>' +
        '<td class="tiny">' + esc(c.amend) + '</td>' +
        '<td class="tiny"><a href="' + esc(c.src) + '" target="_blank" rel="noopener">المصدر</a></td></tr>';
    }).join('');
    $('#main').innerHTML = '<h1>المصادر والتغطية</h1>' +
      '<div class="notice info">كل مادة هنا منقولة من نص منشور، ومصدرها مذكور مع القانون. اللي مش متأكد منه مش موجود. النص المعتمد قانونًا هو المنشور في الجريدة الرسمية.</div>' +
      '<div class="card"><h2>القوانين المشمولة</h2><table class="codes"><thead><tr><th>القانون</th><th>المواد</th><th>الحالة</th><th>آخر تعديل</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="tiny" style="margin-top:8px">إجمالي المواد: ' + arNum(cs.total) + ' — روجعت المصادر في ' + cs.checked + '.</p></div>' +
      '<div class="card"><h2>اللي مش موجود في النسخة دي</h2><ul style="padding-inline-start:18px">' +
      '<li>رول القضايا الآلي: مفيش مصدر عام منشور بيتحدث لحظيًا، والمنصات اللي بتنزل الرول محتاجة حساب لكل محكمة. الموجود: تسجيل يدوي + تنبيهات + روابط رسمية.</li>' +
      '<li>اللوائح والقرارات الوزارية المنفذة للقوانين (مثل قرارات وزارة العمل) — لسه.</li>' +
      '<li>اللوائح والقرارات الوزارية المنفذة (مثل قرارات وزارة العمل والعدل) — لسه.</li>' +
      '<li>مبادئ محكمة النقض — القسم موجود بس فاضي: مفيش مصدر منشور عام نقراه، ومش بنكتب مبادئ من الذاكرة.</li>' +
      '<li>المواد الملغاة مش معروضة، وأرقامها ظاهرة كفجوة في ترقيم القانون.</li>' +
      '</ul></div>' +
      '<div class="card"><h2>حدود الاستخدام</h2><p>التطبيق مرجع ومساعد صياغة. مش بيقدّم رأيًا قانونيًا، ومش بديل عن محامٍ يدرس الوقائع والمستندات. النماذج والدفوع استرشادية.</p></div>' +
      '<div class="card"><h2>روابط رسمية</h2><ul style="padding-inline-start:18px;margin:0">' + C().portals.map(function (p) {
        return '<li><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.name) + '</a> <span class="tiny">' + esc(p.note) + '</span></li>';
      }).join('') + '</ul></div>';
  });
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', function () {
  initSettings();
  window.addEventListener('hashchange', route);
  loadCodes().then(function () { route(); }).catch(function () { route(); });
  var cb = document.getElementById('courtBtn');
  if (cb) cb.onclick = function(){ if (window.QEXT && window.QEXT.courtmode) window.QEXT.courtmode(); };
  var ib = document.getElementById('instBtn');
  if (ib) ib.onclick = function(){ if (window.QEXT && window.QEXT.install) window.QEXT.install(); };
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
  }
});
window.QANON = {
  cache: S.cache,
  codes: function(){ return S.codes; },
  getCases: getCases, saveCases: saveCases, caseById: caseById, renderReminders: renderReminders,
  esc: esc, arNum: arNum, fmtDate: fmtDate, relDay: relDay, daysTo: daysTo, $: $, el: el, route: route
};
})();
