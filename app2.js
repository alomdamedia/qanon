/* قانوني — app2.js : الموكلين والفواتير والسجل + مفكرة الجلسات + مولّد المذكرة */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function fmtDate(d){ return Q().fmtDate ? Q().fmtDate(d) : d; }
function daysTo(d){ return Q().daysTo ? Q().daysTo(d) : null; }
function relDay(d){ return Q().relDay ? Q().relDay(d) : ''; }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function uid(p){ return p + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function money(n){ var v=Math.round((+n||0)*100)/100; return arNum(v.toLocaleString('en-US',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function printDoc(doc){
  try{ localStorage.setItem('qanon.print', JSON.stringify(doc)); }catch(e){}
  var w = window.open('./print.html','_blank');
  if (!w) window.print();
}

/* ---------- البيانات ---------- */
function clients(){ return ls('qanon.clients', []); }
function setClients(l){ save('qanon.clients', l); }
function ledger(){ return ls('qanon.ledger', []); }
function setLedger(l){ save('qanon.ledger', l); }
function invoices(){ return ls('qanon.invoices', []); }
function setInvoices(l){ save('qanon.invoices', l); }
function clientById(id){ return clients().filter(function(c){return c.id===id;})[0] || null; }

/* ---------- الموكلين ---------- */
function viewClients(){
  var list = clients();
  var h = '<h1>الموكلين</h1><p class="muted">ملف لكل موكل: بياناته، فواتير الأتعاب، وسجل التحصيل والمصاريف.</p>';
  if (!list.length) h += '<div class="empty">مفيش موكلين لسه.</div>';
  else h += list.map(function(c){
    var bal = balance(c.id);
    return '<a class="case" href="#/client/'+encodeURIComponent(c.id)+'"><span class="t">'+esc(c.name||'بدون اسم')+'</span>'+
      '<span class="m">'+esc(c.phone||'')+(c.address?' · '+esc(c.address):'')+'</span><br>'+
      '<span class="when">'+ (bal>=0 ? 'مستحق له: ' : 'عليه: ') + money(Math.abs(bal)) +' جنيه</span></a>';
  }).join('');
  h += '<div class="row" style="margin-top:12px"><button class="btn" id="addClient" type="button">+ موكل جديد</button></div>';
  $('#main').innerHTML = h;
  $('#addClient').onclick = function(){ location.hash = '#/client/new'; };
}
function balance(clientId){
  var inv = invoices().filter(function(i){ return i.clientId===clientId; });
  var led = ledger().filter(function(x){ return x.clientId===clientId; });
  var fees = inv.reduce(function(a,i){ return a + (i.total||0); },0);
  var paid = led.filter(function(x){return x.type==='in';}).reduce(function(a,x){return a+(+x.amount||0);},0);
  var exp  = led.filter(function(x){return x.type==='out';}).reduce(function(a,x){return a+(+x.amount||0);},0);
  return { fees: fees, paid: paid, exp: exp, due: fees - paid, net: fees - paid - exp };
}
function viewClient(id){
  var c = id==='new' ? {id:uid('cl'), name:'', phone:'', address:'', notes:''} : clientById(id);
  if (!c) { $('#main').innerHTML = '<p>الموكل غير موجود.</p>'; return; }
  var isNew = id==='new';
  var inv = invoices().filter(function(i){ return i.clientId===c.id; });
  var led = ledger().filter(function(x){ return x.clientId===c.id; });
  var b = balance(c.id);
  var h = '<div class="art-head"><div class="path"><a href="#/clients">الموكلين</a> ‹ '+(isNew?'موكل جديد':esc(c.name))+'</div><h1>'+(isNew?'موكل جديد':esc(c.name||'بدون اسم'))+'</h1></div>'+
    '<div class="card">'+
      '<div class="field"><label>الاسم</label><input data-k="name" value="'+esc(c.name)+'" placeholder="اسم الموكل"></div>'+
      '<div class="field"><label>الموبايل</label><input data-k="phone" inputmode="tel" value="'+esc(c.phone)+'" placeholder="01…"></div>'+
      '<div class="field"><label>العنوان</label><input data-k="address" value="'+esc(c.address)+'" placeholder="العنوان"></div>'+
      '<div class="field"><label>ملاحظات</label><textarea data-k="notes" placeholder="أي تفاصيل تهمك">'+esc(c.notes)+'</textarea></div>'+
      '<div class="row"><button class="btn" id="saveClient" type="button">حفظ</button>'+(isNew?'':'<button class="btn ghost" id="delClient" type="button">حذف</button>')+'</div>'+
    '</div>';
  if (!isNew){
    h += '<div class="card"><h2>الحساب</h2><table class="codes"><tbody>'+
      '<tr><td>إجمالي الأتعاب</td><td>'+money(b.fees)+' جنيه</td></tr>'+
      '<tr><td>المحصَّل</td><td>'+money(b.paid)+' جنيه</td></tr>'+
      '<tr><td>المصاريف</td><td>'+money(b.exp)+' جنيه</td></tr>'+
      '<tr><td><b>المتبقي على الموكل</b></td><td><b>'+money(b.due)+' جنيه</b></td></tr>'+
      '<tr><td>صافي بعد المصاريف</td><td>'+money(b.net)+' جنيه</td></tr>'+
      '</tbody></table></div>';
    h += '<div class="card"><div class="card-h"><h2 style="margin:0">فواتير الأتعاب</h2><button class="btn sm" id="addInv" type="button">+ فاتورة</button></div>'+
      (inv.length? '<div class="list" style="margin-top:10px">'+inv.map(function(i){
        return '<a class="item" href="#/invoice/'+encodeURIComponent(i.id)+'"><span class="lab">فاتورة '+(i.number||'')+'</span><span class="sec">'+esc(i.date||'')+'</span><span class="txt">'+money(i.total)+' جنيه</span></a>';
      }).join('')+'</div>' : '<p class="tiny" style="margin-top:8px">مفيش فواتير.</p>')+'</div>';
    h += '<div class="card"><div class="card-h"><h2 style="margin:0">سجل التحصيل والمصاريف</h2><button class="btn sm" id="addLed" type="button">+ حركة</button></div>'+
      (led.length? '<div class="list" style="margin-top:10px">'+led.slice().reverse().map(function(x){
        return '<div class="item"><span class="lab">'+(x.type==='in'?'تحصيل':'مصروف')+' — '+money(x.amount)+' جنيه</span><span class="sec">'+esc(x.date||'')+'</span><span class="txt">'+esc(x.note||'')+'</span></div>';
      }).join('')+'</div>' : '<p class="tiny" style="margin-top:8px">مفيش حركات.</p>')+'</div>';
  }
  $('#main').innerHTML = h;
  var vals = {};
  $('#main').querySelectorAll('[data-k]').forEach(function(i){ vals[i.getAttribute('data-k')]=i.value; i.oninput=function(){ vals[i.getAttribute('data-k')]=i.value; }; });
  $('#saveClient').onclick = function(){
    var list = clients(), found=false;
    var rec = {id:c.id, name:vals.name, phone:vals.phone, address:vals.address, notes:vals.notes};
    for (var i=0;i<list.length;i++) if (list[i].id===rec.id){ list[i]=rec; found=true; }
    if (!found) list.push(rec);
    setClients(list); location.hash = '#/client/'+encodeURIComponent(c.id);
  };
  var d = $('#delClient');
  if (d) d.onclick = function(){
    if (!confirm('حذف الموكل وكل فواتيره وحركاته؟')) return;
    setClients(clients().filter(function(x){return x.id!==c.id;}));
    setInvoices(invoices().filter(function(x){return x.clientId!==c.id;}));
    setLedger(ledger().filter(function(x){return x.clientId!==c.id;}));
    location.hash = '#/clients';
  };
  var ai = $('#addInv');
  if (ai) ai.onclick = function(){
    var list = invoices();
    var rec = {id:uid('inv'), clientId:c.id, number:String(list.length+1), date:today(), items:[{desc:'أتعاب', amount:0}], total:0};
    list.push(rec); setInvoices(list); location.hash = '#/invoice/'+encodeURIComponent(rec.id);
  };
  var al = $('#addLed');
  if (al) al.onclick = function(){
    var type = confirm('اضغط OK للتحصيل، أو Cancel للمصروف') ? 'in' : 'out';
    var amt = parseFloat(prompt('المبلغ (جنيه)')||'0');
    if (!amt) return;
    var note = prompt('البيان (اختياري)')||'';
    var list = ledger();
    list.push({id:uid('lg'), clientId:c.id, date:today(), type:type, amount:amt, note:note});
    setLedger(list); location.reload();
  };
}

/* ---------- الفاتورة ---------- */
function viewInvoice(id){
  var inv = invoices().filter(function(i){return i.id===id;})[0];
  if (!inv){ $('#main').innerHTML = '<p>الفاتورة غير موجودة.</p>'; return; }
  var c = clientById(inv.clientId) || {name:''};
  var h = '<div class="art-head"><div class="path"><a href="#/clients">الموكلين</a> ‹ <a href="#/client/'+encodeURIComponent(inv.clientId)+'">'+esc(c.name)+'</a> ‹ فاتورة</div><h1>فاتورة أتعاب</h1></div>'+
    '<div class="card">'+
    '<div class="field"><label>رقم الفاتورة</label><input id="invNo" value="'+esc(inv.number)+'"></div>'+
    '<div class="field"><label>التاريخ</label><input id="invDate" type="date" value="'+esc(inv.date)+'"></div>'+
    '<div id="items">'+inv.items.map(function(it,ix){
      return '<div class="row" style="margin-bottom:8px" data-ix="'+ix+'"><input class="itDesc" style="flex:2;min-width:0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)" value="'+esc(it.desc)+'" placeholder="البيان">'+
        '<input class="itAmt" type="number" style="width:110px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)" value="'+(it.amount||0)+'" placeholder="المبلغ"></div>';
    }).join('')+'</div>'+
    '<div class="row"><button class="btn ghost sm" id="addItem" type="button">+ بند</button><button class="btn" id="saveInv" type="button">حفظ</button><button class="btn ghost" id="printInv" type="button">طبع / PDF</button></div>'+
    '<p class="tiny" style="margin-top:8px">الإجمالي: <b id="invTotal">'+money(inv.total)+'</b> جنيه</p>'+
    '</div>';
  $('#main').innerHTML = h;
  function collect(){
    var items = [];
    $('#items').querySelectorAll('[data-ix]').forEach(function(row){
      var d = row.querySelector('.itDesc').value;
      var a = parseFloat(row.querySelector('.itAmt').value)||0;
      items.push({desc:d, amount:a});
    });
    var total = items.reduce(function(s,i){return s+i.amount;},0);
    $('#invTotal').textContent = money(total);
    return {items:items, total:total};
  }
  $('#items').addEventListener('input', collect);
  $('#addItem').onclick = function(){
    var div = document.createElement('div');
    div.className='row'; div.style.marginBottom='8px';
    div.innerHTML = '<input class="itDesc" style="flex:2;min-width:0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)" placeholder="البيان">'+
      '<input class="itAmt" type="number" style="width:110px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)" placeholder="المبلغ">';
    $('#items').appendChild(div);
  };
  $('#saveInv').onclick = function(){
    var r = collect();
    var list = invoices();
    for (var i=0;i<list.length;i++) if (list[i].id===inv.id){ list[i].items=r.items; list[i].total=r.total; list[i].number=$('#invNo').value; list[i].date=$('#invDate').value; }
    setInvoices(list); alert('اتحفظت.');
  };
  $('#printInv').onclick = function(){
    var r = collect();
    printDoc({
      title:'فاتورة أتعاب',
      meta:['الموكل: '+esc(c.name),'رقم الفاتورة: '+esc($('#invNo').value)+' — التاريخ: '+esc($('#invDate').value)],
      blocks:[
        '<table style="width:100%;border-collapse:collapse">'+r.items.map(function(it){
          return '<tr><td style="border-bottom:1px solid #ccc;padding:6px 4px">'+esc(it.desc||'—')+'</td><td style="border-bottom:1px solid #ccc;padding:6px 4px;text-align:left;width:120px">'+money(it.amount)+' جنيه</td></tr>';
        }).join('')+'</table>',
        '<p style="margin-top:10px"><b>الإجمالي: '+money(r.total)+' جنيه</b></p>'
      ],
      sig:['توقيع المحامي','توقيع الموكل','التاريخ: '+esc($('#invDate').value)]
    });
  };
}

/* ---------- مفكرة الجلسات + ics ---------- */
function hearings(){
  var cases = Q().getCases ? Q().getCases() : [];
  return cases.filter(function(c){ return c.next && c.status!=='closed'; }).sort(function(a,b){ return a.next<b.next?-1:1; });
}
function viewHearings(){
  var list = hearings();
  var h = '<h1>مفكرة الجلسات</h1><p class="muted">كل الجلسات القادمة مرتبة، وتنبيه قبلها بيوم.</p>';
  if (!list.length) h += '<div class="empty">مفيش جلسات مسجلة. ضيف قضية من «القضايا» وحدد تاريخ الجلسة.</div>';
  else h += list.map(function(c){
    var n = daysTo(c.next);
    return '<a class="case" href="#/case/'+encodeURIComponent(c.id)+'"><span class="t">'+esc(c.title||'قضية')+'</span>'+
      '<span class="m">'+esc(c.court||'')+(c.caseNo?' · '+esc(c.caseNo):'')+'</span><br>'+
      '<span class="when'+(n!==null&&n<=3&&n>=0?' soon':'')+'">'+fmtDate(c.next)+' · '+relDay(c.next)+'</span></a>';
  }).join('');
  h += '<div class="card" style="margin-top:12px"><h3>تنبيه قبل الجلسة</h3>'+
    '<p class="tiny">التنبيه بيظهر جوه التطبيق أول ما تفتحه في يوم الجلسة أو اليوم اللي قبله. لو المتصفح بيدعم إشعارات النظام وفعّلتها، هتوصلك كإشعار.</p>'+
    '<div class="row"><button class="btn ghost sm" id="notifyBtn" type="button">تفعيل إشعارات النظام</button>'+
    '<button class="btn ghost sm" id="icsBtn" type="button">تصدير .ics للتقويم</button></div></div>';
  $('#main').innerHTML = h;
  $('#notifyBtn').onclick = function(){
    if (!('Notification' in window)) { alert('المتصفح ده مش بيدعم إشعارات النظام.'); return; }
    Notification.requestPermission().then(function(p){
      alert(p==='granted' ? 'اتفعلت.' : 'الإشعارات مش مفعّلة.');
    });
  };
  $('#icsBtn').onclick = function(){ downloadIcs(list); };
}
function downloadIcs(list){
  if (!list.length) { alert('مفيش جلسات للتصدير.'); return; }
  function dt(d){ return d.replace(/-/g,''); }
  function plus1(d){ var x=new Date(d+'T09:00:00'); x.setDate(x.getDate()+1); return x; }
  var lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//qanoni//hearings//AR','CALSCALE:GREGORIAN'];
  list.forEach(function(c,i){
    var start = dt(c.next)+'T090000';
    var end = dt(c.next)+'T110000';
    var al = plus1(c.next);
    lines.push('BEGIN:VEVENT');
    lines.push('UID:'+c.id+'@qanoni');
    lines.push('DTSTAMP:'+start+'Z');
    lines.push('DTSTART;TZID=Africa/Cairo:'+start);
    lines.push('DTEND;TZID=Africa/Cairo:'+end);
    lines.push('SUMMARY:'+icsEsc('جلسة: '+(c.title||'قضية')));
    lines.push('LOCATION:'+icsEsc(c.court||''));
    lines.push('DESCRIPTION:'+icsEsc((c.caseNo?'رقم '+c.caseNo+' — ':'')+(c.notes||'')));
    lines.push('BEGIN:VALARM'); lines.push('TRIGGER:-P1D'); lines.push('ACTION:DISPLAY'); lines.push('DESCRIPTION:'+icsEsc('جلسة بكرة: '+(c.title||''))); lines.push('END:VALARM');
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  var blob = new Blob([lines.join('\r\n')], {type:'text/calendar;charset=utf-8'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'hearings.ics';
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function icsEsc(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n'); }

/* ---------- مولّد المذكرة ---------- */
function viewMemo(caseId){
  var cases = Q().getCases ? Q().getCases() : [];
  var c = null;
  for (var i=0;i<cases.length;i++) if (cases[i].id===caseId) c = cases[i];
  var defs = (window.QCONTENT && window.QCONTENT.defense) || [];
  var h = '<div class="art-head"><div class="path"><a href="#/cases">القضايا</a> ‹ مذكرة</div><h1>مذكرة دفاع من القضية</h1>'+
    '<p class="tiny">اختار القضية والدفوع، والمذكرة تتولد كمسودة قابلة للتعديل قبل الطبع.</p></div>';
  h += '<div class="card"><div class="field"><label>القضية</label><select id="mCase">'+
    (cases.length? cases.map(function(x){ return '<option value="'+esc(x.id)+'"'+(c&&x.id===c.id?' selected':'')+'>'+esc(x.title||'قضية')+'</option>'; }).join('') : '<option value="">مفيش قضايا مسجلة</option>')+
    '</select></div>';
  h += '<div class="field"><label>نوع القضية (للدفوع)</label><select id="mType">'+
    defs.map(function(d){ return '<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>'; }).join('')+'</select></div>';
  h += '<div class="field"><label>الدفوع</label><div id="mDefs" class="tiny">اختار نوع القضية الأول.</div></div>';
  h += '<div class="field"><label>نص المذكرة (قابل للتعديل)</label><textarea id="mText" style="min-height:220px"></textarea></div>';
  h += '<div class="row"><button class="btn" id="mGen" type="button">توليد</button><button class="btn ghost" id="mPrint" type="button">طبع / PDF</button></div></div>';
  $('#main').innerHTML = h;
  function fillDefs(){
    var t = $('#mType').value;
    var d = defs.filter(function(x){return x.id===t;})[0];
    if (!d) { $('#mDefs').innerHTML = ''; return; }
    $('#mDefs').innerHTML = d.groups.map(function(g){
      return '<div style="margin:6px 0"><b>'+esc(g.t)+'</b><br>'+g.items.map(function(it,i){
        return '<label style="display:block;margin:4px 0"><input type="checkbox" value="'+esc(it.t)+'"> '+esc(it.t)+'</label>';
      }).join('')+'</div>';
    }).join('');
  }
  $('#mType').onchange = fillDefs; fillDefs();
  function build(){
    var caseId2 = $('#mCase').value;
    var cc = null;
    for (var i=0;i<cases.length;i++) if (cases[i].id===caseId2) cc = cases[i];
    var picked = [];
    $('#mDefs').querySelectorAll('input:checked').forEach(function(x){ picked.push(x.value); });
    var lines = [];
    lines.push('مذكرة دفاع');
    lines.push('');
    lines.push('المحكمة: '+((cc&&cc.court)||'…………'));
    lines.push('القضية: '+((cc&&cc.caseNo)||'…………')+((cc&&cc.next)?' — جلسة '+cc.next:''));
    lines.push('الخصوم: '+((cc&&cc.plaintiff)||'…………')+' / '+((cc&&cc.defendant)||'…………'));
    lines.push('الموكل: '+((cc&&cc.client)||'…………'));
    lines.push('');
    lines.push('الوقائع:');
    lines.push(((cc&&cc.notes)||'…………'));
    lines.push('');
    lines.push('الدفاع:');
    picked.forEach(function(p,i){ lines.push((i+1)+'. '+p); });
    if (!picked.length) lines.push('…………');
    lines.push('');
    lines.push('الطلبات:');
    lines.push('…………');
    lines.push('');
    lines.push('(مسودة — تُراجع قبل التقديم)');
    $('#mText').value = lines.join('\n');
  }
  $('#mGen').onclick = build;
  $('#mPrint').onclick = function(){
    if (!$('#mText').value.trim()) build();
    var body = $('#mText').value.split('\n').map(function(l){ return '<p>'+esc(l)+'</p>'; }).join('');
    printDoc({ title:'مذكرة دفاع', meta:[], blocks:[body], sig:['وكيل الموكل','التاريخ: '+today()] });
  };
  if (c) build();
}

window.QEXT = window.QEXT || {};
window.QEXT.clients = viewClients;
window.QEXT.client = viewClient;
window.QEXT.invoice = viewInvoice;
window.QEXT.hearings = viewHearings;
window.QEXT.memo = viewMemo;
})();
