/* قانوني — app10.js : نسخة احتياطية مشفرة بكلمة سر + تنبيه التقادم */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function b64(buf){ var b=new Uint8Array(buf), s=''; for(var i=0;i<b.length;i++) s+=String.fromCharCode(b[i]); return btoa(s); }
function unb64(str){ var s=atob(str), b=new Uint8Array(s.length); for(var i=0;i<s.length;i++) b[i]=s.charCodeAt(i); return b; }

function deriveKey(pw, salt){
  var enc = new TextEncoder();
  return crypto.subtle.importKey('raw', enc.encode(pw), {name:'PBKDF2'}, false, ['deriveKey'])
    .then(function(base){
      return crypto.subtle.deriveKey({name:'PBKDF2', salt:salt, iterations:150000, hash:'SHA-256'},
        base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
    });
}
function collect(){
  var out = { v: 1, at: new Date().toISOString(), data: {} };
  for (var i=0;i<localStorage.length;i++){
    var k = localStorage.key(i);
    if (k && k.indexOf('qanon.')===0) out.data[k] = localStorage.getItem(k);
  }
  return out;
}

/* ---------- نسخة مشفرة ---------- */
function viewEncBackup(){
  $('#main').innerHTML = '<h1>نسخة احتياطية مشفرة</h1>'+
    '<p class="muted">بتصدّر كل بياناتك في ملف واحد مقفول بكلمة سر. الملف ده مايتفتحش من غير الكلمة — فاحفظها في مكان آمن، ومفيش استرجاع للكلمة لو ضاعت.</p>'+
    '<div class="card"><h3>تصدير مشفر</h3>'+
    '<div class="field"><label>كلمة السر (٨ حروف على الأقل)</label><input id="encPw" type="password" autocomplete="new-password" placeholder="كلمة سر قوية"></div>'+
    '<div class="field"><label>تأكيد كلمة السر</label><input id="encPw2" type="password" autocomplete="new-password"></div>'+
    '<div class="row"><button class="btn" id="encExp" type="button">تنزيل النسخة المشفرة</button></div>'+
    '<p class="tiny" id="encMsg" style="margin-top:6px"></p></div>'+
    '<div class="card"><h3>استرجاع نسخة مشفرة</h3>'+
    '<input type="file" id="encFile" accept=".qenc,application/json">'+
    '<div class="field"><label>كلمة السر</label><input id="encPwIn" type="password" autocomplete="current-password"></div>'+
    '<div class="row"><button class="btn ghost" id="encImp" type="button">استرجاع</button></div>'+
    '<p class="tiny" id="encMsg2" style="margin-top:6px"></p></div>'+
    '<div class="notice warn">النسخة المشفرة بتشمل بيانات التطبيق المحفوظة على الجهاز (قضايا، موكلين، فواتير، مصاريف، إعدادات). ملفات مستندات القضية في الخزنة مش جزء من الملف المشفر — استخدم النسخة العادية لو عايز الملفات معاها.</div>';

  if (!(window.crypto && crypto.subtle)) {
    $('#encMsg').textContent = 'التشفير مش متاح في المتصفح ده. استخدم النسخة العادية.';
    $('#encExp').disabled = true;
  }

  $('#encExp').onclick = function(){
    var p1 = $('#encPw').value, p2 = $('#encPw2').value;
    if (p1.length < 8) { $('#encMsg').textContent = 'كلمة السر لازم ٨ حروف على الأقل.'; return; }
    if (p1 !== p2) { $('#encMsg').textContent = 'الكلمتين مش زي بعض.'; return; }
    $('#encMsg').textContent = 'جارٍ التشفير…';
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var payload = new TextEncoder().encode(JSON.stringify(collect()));
    deriveKey(p1, salt).then(function(key){
      return crypto.subtle.encrypt({name:'AES-GCM', iv:iv}, key, payload);
    }).then(function(ct){
      var out = { app:'qanoni', v:1, kdf:'PBKDF2-150k-SHA256', alg:'AES-GCM-256',
        salt: b64(salt), iv: b64(iv), data: b64(ct), at: new Date().toISOString() };
      var blob = new Blob([JSON.stringify(out)], {type:'application/json'});
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qanoni-enc-'+new Date().toISOString().slice(0,10)+'.qenc';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      $('#encMsg').textContent = 'اتنزلت النسخة المشفرة. احفظ كلمة السر — من غيرها الملف مايتفتحش.';
    }).catch(function(){ $('#encMsg').textContent = 'تعذر التشفير. جرّب تاني.'; });
  };

  $('#encImp').onclick = function(){
    var f = $('#encFile').files[0];
    if (!f) { $('#encMsg2').textContent = 'اختار ملف الأول.'; return; }
    var pw = $('#encPwIn').value;
    if (!pw) { $('#encMsg2').textContent = 'اكتب كلمة السر.'; return; }
    var r = new FileReader();
    r.onload = function(){
      var o;
      try { o = JSON.parse(r.result); } catch(e){ $('#encMsg2').textContent = 'الملف مش صحيح.'; return; }
      if (!o.salt || !o.iv || !o.data) { $('#encMsg2').textContent = 'الملف مش نسخة مشفرة من التطبيق.'; return; }
      $('#encMsg2').textContent = 'جارٍ الفتح…';
      deriveKey(pw, unb64(o.salt)).then(function(key){
        return crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(o.iv)}, key, unb64(o.data));
      }).then(function(pt){
        var obj = JSON.parse(new TextDecoder().decode(pt));
        var n = 0;
        Object.keys(obj.data || {}).forEach(function(k){ if (k.indexOf('qanon.')===0){ localStorage.setItem(k, obj.data[k]); n++; } });
        $('#encMsg2').textContent = 'اتسترجع ' + arNum(n) + ' مجموعة بيانات. هيعيد التحميل…';
        setTimeout(function(){ location.reload(); }, 900);
      }).catch(function(){ $('#encMsg2').textContent = 'كلمة السر غلط أو الملف اتغيّر.'; });
    };
    r.readAsText(f);
  };
}

/* ---------- تنبيه التقادم ---------- */
var PRESETS = [
  { id:'gen15', name:'التزام عام — ١٥ سنة', years:15, ref:[['civil',374]] },
  { id:'rent5', name:'حق دوري متجدد (أجرة/فوائد) — ٥ سنوات', years:5, ref:[['civil',375]] }
];
function addYears(iso, y){
  var d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return null;
  d.setFullYear(d.getFullYear() + y);
  return d;
}
function fmtISO(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function daysBetween(a, b){ return Math.round((b.getTime() - a.getTime())/86400000); }

function viewPrescription(){
  var saved = ls('qanon.presc', []);
  $('#main').innerHTML = '<h1>تنبيه التقادم</h1>'+
    '<p class="muted">حدّد تاريخ الواقعة أو الاستحقاق والمدة، والتطبيق يحسب آخر يوم ويحذّرك قبلها. المدد المعروضة من نصوص القوانين المحمّلة، وأي مدة تانية اكتبها بنفسك وراجعها.</p>'+
    '<div class="card"><h3>حساب جديد</h3>'+
    '<div class="field"><label>الموضوع</label><input id="prT" placeholder="مثال: مطالبة بأجرة متأخرة — موكل …"></div>'+
    '<div class="field"><label>المدة</label><select id="prP">'+PRESETS.map(function(p){ return '<option value="'+p.id+'">'+esc(p.name)+'</option>'; }).join('')+'<option value="custom">مدة أخرى (سنوات)</option></select></div>'+
    '<div class="field" id="prYWrap" hidden><label>عدد السنوات</label><input id="prY" type="number" min="1" max="50" inputmode="numeric"></div>'+
    '<div class="field"><label>تاريخ الواقعة / الاستحقاق</label><input id="prD" type="date"></div>'+
    '<div class="row"><button class="btn" id="prAdd" type="button">احسب واحفظ</button></div>'+
    '<div id="prOut" style="margin-top:10px"></div></div>'+
    '<div class="card"><h3>التنبيهات المحفوظة</h3><div id="prList"></div></div>'+
    '<div class="notice warn">الحساب مساعدة تنظيمية. المدد القانونية ليها استثناءات وانقطاع ووقف، وبتختلف بحسب نوع الحق — راجع النص والمادة قبل أي إجراء.</div>';

  $('#prP').onchange = function(){ $('#prYWrap').hidden = ($('#prP').value !== 'custom'); };

  function renderList(){
    var l = ls('qanon.presc', []).slice().sort(function(a,b){ return a.end < b.end ? -1 : 1; });
    var host = $('#prList');
    if (!l.length) { host.innerHTML = '<p class="tiny">مفيش تنبيهات محفوظة.</p>'; return; }
    var today = new Date(); today.setHours(0,0,0,0);
    host.innerHTML = l.map(function(x, i){
      var end = new Date(x.end + 'T00:00:00');
      var dd = daysBetween(today, end);
      var cls = dd < 0 ? 'warn' : (dd <= 90 ? 'warn' : 'ok');
      var txt = dd < 0 ? ('فاتت من ' + arNum(-dd) + ' يوم') : ('باقي ' + arNum(dd) + ' يوم');
      return '<div class="ckrow" style="align-items:center"><span style="flex:1"><b>'+esc(x.title)+'</b><br><span class="tiny">آخر يوم: '+esc(x.end)+' · '+esc(x.basis)+'</span></span>'+
        '<span class="badge '+cls+'">'+txt+'</span><button class="btn ghost sm" data-del="'+i+'" type="button">حذف</button></div>';
    }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('[data-del]'), function(b){
      b.onclick = function(){
        var l2 = ls('qanon.presc', []); var idx = +b.getAttribute('data-del');
        var sorted = l2.slice().sort(function(a,b2){ return a.end < b2.end ? -1 : 1; });
        var target = sorted[idx];
        l2 = l2.filter(function(x){ return x !== target; });
        sv('qanon.presc', l2); renderList();
      };
    });
  }
  renderList();

  $('#prAdd').onclick = function(){
    var title = ($('#prT').value || '').trim();
    var date = $('#prD').value;
    if (!title || !date) { $('#prOut').innerHTML = '<div class="notice">اكتب الموضوع والتاريخ.</div>'; return; }
    var pid = $('#prP').value, years, basis, refs;
    if (pid === 'custom') {
      years = parseInt($('#prY').value, 10);
      if (!years || years < 1) { $('#prOut').innerHTML = '<div class="notice">اكتب عدد السنوات.</div>'; return; }
      basis = 'مدة أدخلها المستخدم — ' + arNum(years) + ' سنة';
      refs = [];
    } else {
      var p = null; PRESETS.forEach(function(x){ if (x.id === pid) p = x; });
      years = p.years; basis = p.name; refs = p.ref;
    }
    var end = addYears(date, years);
    if (!end) { $('#prOut').innerHTML = '<div class="notice">التاريخ مش صحيح.</div>'; return; }
    var rec = { id: 'p'+Date.now(), title: title, from: date, years: years, end: fmtISO(end), basis: basis, refs: refs };
    var l = ls('qanon.presc', []); l.push(rec); sv('qanon.presc', l);
    var today = new Date(); today.setHours(0,0,0,0);
    var dd = daysBetween(today, end);
    $('#prOut').innerHTML = '<div class="notice ok"><b>آخر يوم: ' + esc(fmtISO(end)) + '</b> — ' +
      (dd < 0 ? ('فاتت من ' + arNum(-dd) + ' يوم') : ('باقي ' + arNum(dd) + ' يوم')) + '</div>' +
      (refs.length ? '<p class="tiny">الأساس: ' + esc(basis) + ' — ' + refs.map(function(r){ return 'م. ' + arNum(r[1]) + ' ' + esc(r[0]); }).join(' · ') + '</p>' : '<p class="tiny">الأساس: ' + esc(basis) + '</p>');
    renderList();
  };
}

window.QENC = { backup: viewEncBackup, presc: viewPrescription };
})();
