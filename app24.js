/* قانوني — app24.js : تاب أحكام محكمة النقض (مبادئ منشورة + بحث + إضافة) */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function norm(s){
  s = String(s || '');
  s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

var CATS = [
  { id: 'civil', name: 'مدني' },
  { id: 'commercial', name: 'تجاري' },
  { id: 'criminal', name: 'جنائي' },
  { id: 'family', name: 'أحوال شخصية' },
  { id: 'rent', name: 'إيجارات' },
  { id: 'labor', name: 'عمال' },
  { id: 'admin', name: 'إداري' },
  { id: 'other', name: 'أخرى' }
];
var LINKS = [
  ['البحث في أحكام النقض (رسمي)', 'https://cc.gov.eg/judgments_search/'],
  ['المكتبة القانونية التراثية', 'https://cc.gov.eg/heritage'],
  ['موقع محكمة النقض', 'https://cc.gov.eg/']
];

var BUNDLED = [], META = {}, loaded = false, failed = false;

function local(){ return ls('qanon.naqd', []); }
function rows(){
  var a = BUNDLED.slice();
  local().forEach(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y._local = true; a.push(y); });
  return a;
}
var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fmtDate(d){
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d||''));
  if (!m) return d || 'غير مذكورة';
  return arNum(String(parseInt(m[3],10))) + ' ' + MONTHS[parseInt(m[2],10)-1] + ' ' + arNum(m[1]);
}
function catName(id){ var n = ''; CATS.forEach(function (c) { if (c.id === id) n = c.name; }); return n; }

function loadBundled(cb){
  if (loaded) { cb(); return; }
  var done = function (d) {
    try {
      if (d && d.items) { BUNDLED = d.items; META = d.meta || {}; loaded = true; }
    } catch (e) {}
    cb();
  };
  if (window.fetch) {
    fetch('data/naqd.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
      .then(done).catch(function () { failed = true; cb(); });
  } else { failed = true; cb(); }
}

function view(){
  $('#main').innerHTML = '<h1>أحكام محكمة النقض</h1>' +
    '<p class="muted">قسم مستقل: بحث بالكلمات أو برقم الطعن أو السنة، وتقسيم بالموضوع، وكل مبدأ بصياغته + رقم الطعن + سنة الطعن + تاريخ الجلسة + مصدره.</p>' +
    '<div class="card">' +
    '<form class="searchbar" id="nqF"><input id="nqQ" type="search" placeholder="كلمة، رقم طعن، أو سنة" aria-label="بحث في الأحكام"><button class="btn" type="submit">بحث</button></form>' +
    '<div class="chips" id="nqCats">' + [{ id: '', name: 'الكل' }].concat(CATS).map(function (c) {
      return '<button class="chip' + (c.id === '' ? ' on' : '') + '" type="button" data-c="' + c.id + '">' + esc(c.name) + '</button>';
    }).join('') + '</div>' +
    '<div class="field" style="margin-top:8px"><label>الموضوع</label><select id="nqSubj"><option value="">كل المواضيع</option></select></div>' +
    '<p class="tiny" id="nqCount">بيت حمّل…</p></div>' +
    '<div id="nqList"></div>' +
    '<div class="card"><h3>إضافة حكم</h3>' +
    '<p class="tiny">اكتب بيانات الحكم زي ما هي في المصدر اللي عندك — مفيش أي إضافة آلية من غير مصدر.</p>' +
    '<div class="field"><label>رقم الطعن</label><input id="nqNo" placeholder="مثال: ١٢٣٤ لسنة ٩٠ ق"></div>' +
    '<div class="field"><label>تاريخ الجلسة</label><input id="nqDate" type="date"></div>' +
    '<div class="field"><label>الموضوع</label><select id="nqCat">' + CATS.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label>المبدأ (نص المصدر)</label><textarea id="nqText" style="min-height:110px"></textarea></div>' +
    '<div class="field"><label>المصدر (رابط أو وصف)</label><input id="nqSrc" placeholder="مثال: مجلة محكمة النقض — أكتوبر ٢٠٢٥ ص ١٢"></div>' +
    '<div class="row"><button class="btn" id="nqAdd" type="button">إضافة</button>' +
    '<label class="btn ghost" for="nqFile" style="cursor:pointer">استيراد ملف JSON</label>' +
    '<input id="nqFile" type="file" accept=".json,application/json" style="display:none"></div></div>' +
    '<div class="card"><h3>مصادر رسمية</h3>' + LINKS.map(function (l) {
      return '<a class="tile" style="margin-bottom:6px" href="' + esc(l[1]) + '" target="_blank" rel="noopener"><b>' + esc(l[0]) + '</b><span>' + esc(l[1].replace(/^https?:\/\//, '')) + '</span></a>';
    }).join('') + '</div>' +
    '<div class="notice warn" id="nqNote">المبادئ اللي تحت منقولة كما نشرها ناشر مجاني (مكتب محمد حماد للمحاماة)، وكل مبدأ مكتوب معاه رابطه. الأصل الرسمي هو مجلة محكمة النقض ومنصة النقض للمشتركين — والنص الكامل للأحكام مش متاح لينا من غير اشتراك.</div>';

  var cat = '', subj = '', q = '', shown = 24;

  function render() {
    var l = rows().sort(function (a, b) { return (b.date || '') < (a.date || '') ? -1 : 1; });
    var nq = norm(q);
    var out = l.filter(function (x) {
      if (cat && x.cat !== cat) return false;
      if (subj && (x.subj || []).indexOf(subj) < 0) return false;
      if (!nq) return true;
      return norm([x.no, x.year, x.text, x.src, x.date, (x.topics || []).join(' ')].join(' ')).indexOf(nq) >= 0;
    });
    var cases = {};
    out.forEach(function (x) { cases[(x.no || '') + '/' + (x.year || '')] = 1; });
    var nCases = Object.keys(cases).length;
    $('#nqCount').textContent = arNum(out.length) + ' مبدأ من ' + arNum(nCases) + ' حكم' + (cat || nq ? ' (نتيجة البحث)' : '');
    var host = $('#nqList');
    if (!out.length) {
      host.innerHTML = '<div class="notice">' + (l.length ? 'مفيش نتايج بالبحث ده.' : 'مفيش أحكام محمّلة. اضيف حكم من تحت، أو ابعت ملف الأحكام.') + '</div>';
      return;
    }
    var page = out.slice(0, shown);
    host.innerHTML = page.map(function (x) {
      var t = ((x.subj && x.subj.length) ? x.subj : (x.topics || [])).slice(0, 3).map(function (s) { return '<span class="badge" style="display:inline-block;margin:0 0 4px 4px">' + esc(s) + '</span>'; }).join('');
      var src = x.src ? (/^https?:/.test(x.src)
        ? '<a class="tiny" href="' + esc(x.src) + '" target="_blank" rel="noopener">المصدر ↗</a>'
        : '<span class="tiny">المصدر: ' + esc(x.src) + '</span>') : '';
      return '<div class="card"><div class="art-mini-h"><b>طعن رقم ' + esc(x.no || '') + (x.year ? ' لسنة ' + esc(x.year) + ' ق' : '') + '</b>' +
        '<span class="badge">' + esc(catName(x.cat) || 'حكم') + '</span></div>' +
        '<p class="tiny">جلسة ' + esc(fmtDate(x.date)) + '</p>' +
        '<p style="line-height:1.9">' + esc(x.text || '') + '</p>' +
        (t ? '<div style="margin:6px 0">' + t + '</div>' : '') +
        '<div class="row">' + src +
        '<button class="btn ghost sm" data-speak="' + esc(x.id) + '" type="button">🔊 اسمع</button>' +
        (x._local ? '<button class="btn ghost sm" data-del="' + esc(x.id) + '" type="button">حذف</button>' : '') +
        '</div></div>';
    }).join('') +
      (out.length > shown ? '<button class="btn ghost" id="nqMore" type="button" style="width:100%">عرض المزيد (' + arNum(out.length - shown) + ')</button>' : '');
    var more = document.getElementById('nqMore');
    if (more) more.onclick = function () { shown += 24; render(); };
    Array.prototype.forEach.call(host.querySelectorAll('[data-del]'), function (b) {
      b.onclick = function () {
        if (!confirm('حذف الحكم؟')) return;
        var id = b.getAttribute('data-del');
        sv('qanon.naqd', local().filter(function (y) { return y.id !== id; }));
        render();
      };
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-speak]'), function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-speak'), x = null;
        rows().forEach(function (y) { if (y.id === id) x = y; });
        if (x && window.QSPEAK) window.QSPEAK.speak('طعن رقم ' + (x.no || '') + ' لسنة ' + (x.year || '') + '. ' + (x.text || ''), b, null);
      };
    });
  }

  render();
  loadBundled(function () {
    if (failed && !BUNDLED.length) $('#nqNote').textContent = 'تعذر تحميل ملف المبادئ (النت شغال؟). جرّب تحديث الصفحة.';
    if (META && META.subjects && $('#nqSubj')) {
      var sel = $('#nqSubj');
      sel.innerHTML = '<option value="">كل المواضيع</option>' + META.subjects.map(function (s) {
        return '<option value="' + esc(s) + '">' + esc(s) + '</option>';
      }).join('');
      sel.value = subj;
      sel.onchange = function () { subj = sel.value; shown = 24; render(); };
    }
    if (META && META.publisher) $('#nqNote').textContent = 'المبادئ (' + arNum(BUNDLED.length) + ') منقولة كما نشرها ' + META.publisher + '، وكل مبدأ معاه رابطه. الأصل الرسمي: مجلة محكمة النقض ومنصة النقض للمشتركين.';
    render();
  });

  Array.prototype.forEach.call(document.querySelectorAll('#nqCats .chip'), function (b) {
    b.onclick = function () {
      cat = b.getAttribute('data-c');
      Array.prototype.forEach.call(document.querySelectorAll('#nqCats .chip'), function (y) { y.classList.toggle('on', y === b); });
      shown = 24; render();
    };
  });
  $('#nqF').onsubmit = function (e) { e.preventDefault(); q = $('#nqQ').value.trim(); shown = 24; render(); };

  $('#nqAdd').onclick = function () {
    var no = ($('#nqNo').value || '').trim();
    var text = ($('#nqText').value || '').trim();
    if (!no || !text) { alert('رقم الطعن ونص المبدأ مطلوبين.'); return; }
    var l = local();
    l.push({ id: 'n' + Date.now(), no: no, date: $('#nqDate').value || '', cat: $('#nqCat').value, text: text, src: ($('#nqSrc').value || '').trim() });
    sv('qanon.naqd', l);
    $('#nqNo').value = ''; $('#nqText').value = ''; $('#nqSrc').value = '';
    render();
  };
  $('#nqFile').onchange = function () {
    var f = $('#nqFile').files && $('#nqFile').files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var arr = JSON.parse(r.result);
        if (!Array.isArray(arr)) throw 0;
        var l = local();
        var added = 0;
        arr.forEach(function (x) {
          if (!x || !x.no || !x.text) return;
          l.push({ id: 'n' + Date.now() + '_' + added, no: String(x.no), date: x.date || '', cat: x.cat || 'other', text: String(x.text), src: x.src || 'ملف مستورد' });
          added++;
        });
        sv('qanon.naqd', l);
        alert('اتضاف ' + added + ' حكم.');
        render();
      } catch (e) { alert('الملف مش JSON صحيح بالشكل المطلوب.'); }
    };
    r.readAsText(f);
  };
}

window.QNAQD = { view: view };
})();
