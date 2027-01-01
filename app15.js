/* قانوني — app15.js : تنبيه القضايا بلا حركة + تذكير جلسات بكرة */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function cases(){ return Q().getCases ? Q().getCases() : []; }
function saveCases(l){ if (Q().saveCases) Q().saveCases(l); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function addDays(iso, n){ var d=new Date(iso+'T00:00:00'); d.setDate(d.getDate()+n); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function daysSince(iso){
  if (!iso) return null;
  var d = new Date(iso+'T00:00:00'); if (isNaN(d)) return null;
  var now = new Date(); var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((t0 - d)/86400000);
}

function viewStale(){
  var cl = cases().filter(function (c) { return (c.status||'open') !== 'closed'; });
  var rows = cl.map(function (c) {
    var last = c.lastMove || '';
    var dd = daysSince(last);
    return { c: c, dd: dd };
  }).sort(function (a, b) {
    var av = a.dd == null ? 9999 : a.dd, bv = b.dd == null ? 9999 : b.dd;
    return bv - av;
  });
  var stale = rows.filter(function (r) { return r.dd == null || r.dd >= 30; });

  $('#main').innerHTML = '<h1>قضايا بلا حركة</h1>' +
    '<p class="muted">القضايا اللي بقالها ٣٠ يوم أو أكتر من غير إجراء مسجّل. سجّل «آخر حركة» من صفحة القضية، أو دوس «تم إجراء النهاردة» هنا.</p>' +
    '<div class="card"><h3>محتاجة متابعة (' + arNum(stale.length) + ')</h3>' +
    (stale.length ? stale.map(function (r) {
      var txt = r.dd == null ? 'مفيش تاريخ آخر حركة' : ('بقالها ' + arNum(r.dd) + ' يوم');
      return '<div class="ckrow" style="align-items:center"><span style="flex:1"><b>' + esc(r.c.title || 'قضية') + '</b><br>' +
        '<span class="tiny">' + esc(r.c.court || '') + (r.c.caseNo ? ' · رقم ' + esc(r.c.caseNo) : '') + ' · ' + esc(txt) + '</span></span>' +
        '<button class="btn ghost sm" data-done="' + esc(r.c.id) + '" type="button">تم إجراء النهاردة</button>' +
        '<a class="btn ghost sm" href="#/casefile/' + encodeURIComponent(r.c.id) + '">فتح</a></div>';
    }).join('') : '<p class="tiny">مفيش قضايا بلا حركة. تمام.</p>') + '</div>' +
    '<div class="card"><h3>كل القضايا المفتوحة</h3><div class="tablewrap"><table class="tbl"><thead><tr><th>القضية</th><th>آخر حركة</th><th>الجلسة القادمة</th><th>الحالة</th></tr></thead><tbody>' +
    (rows.length ? rows.map(function (r) {
      return '<tr><td><a href="#/casefile/' + encodeURIComponent(r.c.id) + '">' + esc(r.c.title || 'قضية') + '</a></td>' +
        '<td>' + esc(r.c.lastMove || '—') + '</td><td>' + esc(r.c.next || '—') + '</td>' +
        '<td>' + (r.dd == null || r.dd >= 30 ? '<span class="badge warn">محتاجة متابعة</span>' : '<span class="badge ok">متابعة حديثة</span>') + '</td></tr>';
    }).join('') : '<tr><td colspan="4">مفيش قضايا مسجلة.</td></tr>') +
    '</tbody></table></div></div>';

  Array.prototype.forEach.call(document.querySelectorAll('[data-done]'), function (b) {
    b.onclick = function () {
      var id = b.getAttribute('data-done');
      var l = cases().map(function (c) { if (c.id === id) c.lastMove = today(); return c; });
      saveCases(l); viewStale();
    };
  });
}

/* تذكير جلسات بكرة في شريط التنبيهات */
function morningBanner(){
  var host = document.getElementById('reminders');
  if (!host) return;
  var now = new Date();
  var tmr = addDays(today(), 1);
  var list = cases().filter(function (c) { return c.next === tmr && (c.status||'open') !== 'closed'; });
  if (!list.length) return;
  var html = '<div class="rem-in"><b>جلسات بكرة (' + arNum(list.length) + ')</b> ' +
    list.slice(0, 3).map(function (c) { return esc(c.title || 'قضية') + (c.court ? ' — ' + esc(c.court) : ''); }).join(' · ') +
    (list.length > 3 ? ' و' + arNum(list.length - 3) + ' كمان' : '') +
    ' <a href="#/hearings">افتح المفكرة</a></div>';
  host.hidden = false;
  host.innerHTML = html + (host.innerHTML || '');
}

window.QSTALE = { view: viewStale, banner: morningBanner };
document.addEventListener('DOMContentLoaded', function () { try { morningBanner(); } catch (e) {} });
if (document.readyState !== 'loading') { try { morningBanner(); } catch (e) {} }
})();
