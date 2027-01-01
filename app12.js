/* قانوني — app12.js : لوحة مكتب لأكثر من محامي */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function money(n){ return (Math.round((+n||0)*100)/100).toLocaleString('en-US'); }
function cases(){ return Q().getCases ? Q().getCases() : []; }
function saveCases(l){ if (Q().saveCases) Q().saveCases(l); }

function viewTeam(){
  var lawyers = ls('qanon.lawyers', []);
  var cl = cases();
  var exp = ls('qanon.caseexp', []);
  var led = ls('qanon.ledger', []);

  function stats(id){
    var mine = cl.filter(function(c){ return (c.lawyer||'') === id; });
    var open = mine.filter(function(c){ return (c.status||'open') !== 'closed'; });
    var next = null;
    open.forEach(function(c){ if (c.next && (!next || c.next < next)) next = c.next; });
    var ids = {}; mine.forEach(function(c){ ids[c.id]=1; });
    var out = led.filter(function(x){ return x.type==='in' && ids[x.caseId]; }).reduce(function(a,x){ return a + (+x.amount||0); }, 0);
    var spend = exp.filter(function(x){ return ids[x.caseId]; }).reduce(function(a,x){ return a + (+x.amount||0); }, 0);
    return { total: mine.length, open: open.length, next: next, income: out, spend: spend };
  }

  var rows = lawyers.map(function(l){
    var s = stats(l.id);
    return '<tr><td>'+esc(l.name)+'<br><span class="tiny">'+esc(l.role||'')+'</span></td>'+
      '<td>'+arNum(s.open)+' / '+arNum(s.total)+'</td>'+
      '<td>'+esc(s.next||'—')+'</td>'+
      '<td>'+money(s.income)+'</td><td>'+money(s.spend)+'</td>'+
      '<td><button class="btn ghost sm" data-del="'+esc(l.id)+'" type="button">حذف</button></td></tr>';
  }).join('');

  var unassigned = cl.filter(function(c){ return !c.lawyer; });

  $('#main').innerHTML = '<h1>لوحة المكتب</h1>'+
    '<p class="muted">أكتر من محامي على نفس الجهاز: كل قضية تتوزّع على محامي، واللوحة بتوريك الحمل والمحصّل والمصروف لكل واحد.</p>'+
    '<div class="card"><h3>إضافة محامي</h3><div class="row">'+
    '<input id="lwName" placeholder="الاسم" style="flex:1;min-width:120px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
    '<input id="lwRole" placeholder="الصفة (شريك/مساعد)" style="flex:1;min-width:110px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
    '<button class="btn sm" id="lwAdd" type="button">إضافة</button></div></div>'+
    '<div class="card"><h3>الحمل لكل محامي</h3>'+
    (lawyers.length ? '<div class="tablewrap"><table class="tbl"><thead><tr><th>المحامي</th><th>مفتوحة / الكل</th><th>أقرب جلسة</th><th>محصّل</th><th>مصروفات</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'
      : '<p class="tiny">مفيش محامين مسجلين. ضيف الأول.</p>')+'</div>'+
    '<div class="card"><h3>توزيع القضايا</h3>'+
    (unassigned.length ? unassigned.map(function(c){
      return '<div class="ckrow" style="align-items:center"><span style="flex:1"><b>'+esc(c.title||'قضية')+'</b><br><span class="tiny">'+esc(c.court||'')+'</span></span>'+
        '<select data-case="'+esc(c.id)+'" style="padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
        '<option value="">— اختار محامي —</option>'+lawyers.map(function(l){ return '<option value="'+esc(l.id)+'">'+esc(l.name)+'</option>'; }).join('')+
        '</select></div>';
    }).join('') : '<p class="tiny">كل القضايا متوزعة.</p>')+'</div>'+
    '<div class="notice">الأرقام محسوبة من القضايا والمصروفات والمتحصلات المسجلة على الجهاز. لو بتشتغلوا على أجهزة مختلفة، كل جهاز بيحتفظ ببياناته — استخدموا النسخة المشفرة للنقل.</div>';

  $('#lwAdd').onclick = function(){
    var n = ($('#lwName').value||'').trim();
    if (!n) { alert('اكتب الاسم.'); return; }
    var l = ls('qanon.lawyers', []);
    l.push({ id: 'l'+Date.now(), name: n, role: ($('#lwRole').value||'').trim() });
    sv('qanon.lawyers', l); viewTeam();
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-del]'), function(b){
    b.onclick = function(){
      if (!confirm('حذف المحامي؟ القضايا المسندة له هتبقى غير موزعة.')) return;
      var id = b.getAttribute('data-del');
      sv('qanon.lawyers', ls('qanon.lawyers', []).filter(function(x){ return x.id !== id; }));
      var cl2 = cases().map(function(c){ if (c.lawyer === id) delete c.lawyer; return c; });
      saveCases(cl2); viewTeam();
    };
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-case]'), function(sel){
    sel.onchange = function(){
      var cid = sel.getAttribute('data-case'), lid = sel.value;
      if (!lid) return;
      var cl2 = cases().map(function(c){ if (c.id === cid) c.lawyer = lid; return c; });
      saveCases(cl2); viewTeam();
    };
  });
}

window.QTEAM = { view: viewTeam };
})();
