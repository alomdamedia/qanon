/* قانوني — app21.js : ملاحظات صوتية على القضية + البحث بالصوت */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function cases(){ return Q().getCases ? Q().getCases() : []; }
function caseById(id){ var l = cases(); for (var i=0;i<l.length;i++) if (l[i].id===id) return l[i]; return null; }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }

/* ---------- IndexedDB للصوتيات ---------- */
var DB = null;
function db(){
  if (DB) return Promise.resolve(DB);
  return new Promise(function (res, rej) {
    var r = indexedDB.open('qanoni', 1);
    r.onupgradeneeded = function (e) {
      var d = e.target.result;
      if (!d.objectStoreNames.contains('files')) {
        var st = d.createObjectStore('files', { keyPath: 'id' });
        st.createIndex('caseId', 'caseId', { unique: false });
      }
    };
    r.onsuccess = function (e) { DB = e.target.result; res(DB); };
    r.onerror = function () { rej(r.error); };
  });
}
function putRec(rec){
  return db().then(function (d) {
    return new Promise(function (res, rej) {
      var tx = d.transaction('files', 'readwrite').objectStore('files');
      var rq = tx.put(rec);
      rq.onsuccess = function () { res(rec); };
      rq.onerror = function () { rej(rq.error); };
    });
  });
}
function delRec(id){
  return db().then(function (d) {
    return new Promise(function (res) {
      var tx = d.transaction('files', 'readwrite').objectStore('files');
      var rq = tx.delete(id);
      rq.onsuccess = function () { res(true); };
      rq.onerror = function () { res(false); };
    });
  });
}
function notesFor(caseId){
  return db().then(function (d) {
    return new Promise(function (res) {
      var tx = d.transaction('files', 'readonly').objectStore('files');
      var out = [];
      var req = tx.index('caseId').openCursor(IDBKeyRange.only(caseId));
      req.onsuccess = function (e) {
        var c = e.target.result;
        if (c) { if (c.value && c.value.kind === 'voice') out.push(c.value); c.continue(); }
        else res(out.sort(function (a, b) { return (a.at || '') < (b.at || '') ? 1 : -1; }));
      };
      req.onerror = function () { res([]); };
    });
  });
}

function viewVoice(caseId){
  var c = caseId ? caseById(caseId) : null;
  var list = cases();
  var picker = '<div class="card"><h3>اختار القضية</h3><select id="vcSel" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">' +
    '<option value="">— اختار —</option>' + list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (c && c.id === x.id ? ' selected' : '') + '>' + esc(x.title || 'قضية') + '</option>'; }).join('') +
    '</select></div>';

  var recSupported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var canCapture = true; /* iOS Safari: التسجيل من ميكروفون الجهاز عن طريق input capture */
  $('#main').innerHTML = '<h1>ملاحظات صوتية على القضية</h1>' +
    '<p class="muted">سجّل ملاحظة بصوتك بعد الجلسة أو أثناء المكالمة، وتتحفظ على الجهاز مع القضية وتشتغل من غير نت.</p>' +
    picker +
    (c ? '<div class="card"><h3>' + esc(c.title || 'قضية') + '</h3>' +
      (recSupported ? '<div class="row"><button class="btn" id="vcRec" type="button">● ابدأ التسجيل</button>' +
        '<button class="btn ghost" id="vcStop" type="button" disabled>■ إيقاف وحفظ</button>' +
        '<span class="badge" id="vcTime">٠:٠٠</span></div>' +
        '<p class="tiny">أول مرة هيسألك المتصفح إذن الميكروفون — لازم توافق مرة واحدة بس.</p>'
        : '<div class="notice warn">المتصفح ده مش بيدعم التسجيل المباشر جوه الصفحة. استخدم الزرار اللي تحت: بيفتح مسجّل الجهاز نفسه ويحفظ الملف مع القضية.</div>') +
      (canCapture ? '<div class="row" style="margin-top:8px"><label class="btn ghost" for="vcFile" style="cursor:pointer">🎙 سجّل بميكروفون الجهاز</label>' +
        '<input id="vcFile" type="file" accept="audio/*" capture style="display:none"></div>' : '') +
      '<div id="vcList" style="margin-top:10px"><p class="tiny">جارٍ تحميل الملاحظات…</p></div></div>' : '') +
    '<div class="notice warn">الملاحظات الصوتية محفوظة على الجهاز بس (مش مرفوعة على أي سيرفر). لو مسحت بيانات التطبيق بتتمسح معاها.</div>';

  var sel = document.getElementById('vcSel');
  if (sel) sel.onchange = function () { location.hash = sel.value ? '#/voice/' + encodeURIComponent(sel.value) : '#/voice'; };

  if (!c) return;

  function render(){
    notesFor(c.id).then(function (ns) {
      var host = $('#vcList');
      if (!host) return;
      if (!ns.length) { host.innerHTML = '<p class="tiny">مفيش ملاحظات صوتية على القضية دي.</p>'; return; }
      host.innerHTML = ns.map(function (n, i) {
        return '<div class="ckrow" style="align-items:flex-start"><span style="flex:1"><b>' + esc(n.title || 'ملاحظة') + '</b><br>' +
          '<span class="tiny">' + esc(n.at || '') + ' · ' + arNum(Math.round((n.size || 0) / 1024)) + ' ك.ب</span></span>' +
          '<button class="btn ghost sm" data-play="' + i + '" type="button">▶ تشغيل</button>' +
          '<button class="btn ghost sm" data-del="' + i + '" type="button">حذف</button></div>' +
          '<div id="vcAudio' + i + '" style="display:none;margin:4px 0 8px"></div>';
      }).join('');
      Array.prototype.forEach.call(host.querySelectorAll('[data-play]'), function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-play');
          var n = ns[i];
          var box = document.getElementById('vcAudio' + i);
          if (!box) return;
          if (box.style.display === 'none') {
            var url = URL.createObjectURL(n.blob);
            box.innerHTML = '';
            var au = document.createElement('audio');
            au.controls = true; au.src = url; au.style.width = '100%';
            box.appendChild(au);
            box.style.display = 'block';
            au.play().catch(function () {});
          } else { box.style.display = 'none'; }
        };
      });
      Array.prototype.forEach.call(host.querySelectorAll('[data-del]'), function (b) {
        b.onclick = function () {
          if (!confirm('حذف الملاحظة؟')) return;
          var n = ns[+b.getAttribute('data-del')];
          delRec(n.id).then(render);
        };
      });
    });
  }
  render();

  var vcFile = document.getElementById('vcFile');
  if (vcFile) {
    vcFile.onchange = function () {
      var f = vcFile.files && vcFile.files[0];
      if (!f) return;
      var title = prompt('اسم الملاحظة (اختياري):', 'ملاحظة ' + today());
      putRec({ id: 'v' + Date.now(), caseId: c.id, kind: 'voice', title: title || 'ملاحظة', at: today(), size: f.size, blob: f }).then(function () { render(); });
    };
  }
  if (!recSupported) return;
  var rec = null, chunks = [], t0 = 0, timer = null;
  $('#vcRec').onclick = function () {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      chunks = [];
      try { rec = new MediaRecorder(stream); } catch (e) { rec = new MediaRecorder(stream, { mimeType: 'audio/mp4' }); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        stream.getTracks().forEach(function (t) { t.stop(); });
        if (!blob.size) return;
        var title = prompt('اسم الملاحظة (اختياري):', 'ملاحظة ' + today());
        putRec({ id: 'v' + Date.now(), caseId: c.id, kind: 'voice', title: title || 'ملاحظة', at: today(), size: blob.size, blob: blob }).then(function () { render(); });
      };
      rec.start();
      t0 = Date.now();
      $('#vcRec').disabled = true; $('#vcStop').disabled = false;
      timer = setInterval(function () {
        var s = Math.floor((Date.now() - t0) / 1000);
        var el2 = $('#vcTime'); if (el2) el2.textContent = arNum(Math.floor(s / 60)) + ':' + arNum(('0' + (s % 60)).slice(-2));
      }, 500);
    }).catch(function () {
      alert('المتصفح مش سامح بالميكروفون. من إعدادات الموقع اسمح بالميكروفون وجرب تاني.');
    });
  };
  $('#vcStop').onclick = function () {
    if (timer) clearInterval(timer);
    $('#vcRec').disabled = false; $('#vcStop').disabled = true;
    if (rec && rec.state !== 'inactive') rec.stop();
  };
}

/* ---------- بحث سريع بالإكمال التلقائي (+ مايك لو المتصفح بيدعمه) ---------- */
var IDX = null, IDXloading = null;
function loadIndex(){
  if (IDX) return Promise.resolve(IDX);
  if (IDXloading) return IDXloading;
  IDXloading = fetch('./data/codes.json').then(function (r) { return r.json(); }).then(function (m) {
    var codes = m.codes || [], out = [], i = 0;
    function next() {
      if (i >= codes.length) { IDX = out; return out; }
      var c = codes[i++];
      return fetch('./data/' + c.id + '.json').then(function (r) { return r.json(); }).then(function (d) {
        (d.articles || []).forEach(function (a) {
          if (!a.t || a.t.length < 15) return;
          out.push({ c: c.id, cs: c.short || c.name, k: a.k, l: String(a.l || '').replace(/^مادة\s*/, ''), t: a.t });
        });
        return next();
      }).catch(function () { return next(); });
    }
    return next();
  });
  return IDXloading;
}
function viewVoiceSearch(){
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  $('#main').innerHTML = '<h1>بحث سريع</h1>' +
    '<p class="muted">اكتب أول حرفين وهتلاقي اقتراحات من المواد والمواقف على طول — دوس على الاقتراح يفتحه.</p>' +
    '<form class="searchbar" id="qsF"><input id="qsQ" type="search" autocomplete="off" placeholder="مثال: تفتيش، نفقة، ٣٨٨" aria-label="بحث سريع"><button class="btn" type="submit">بحث</button></form>' +
    (SR ? '<div class="row" style="margin-top:6px"><button class="btn ghost" id="vsGo" type="button">🎤 اتكلم</button><span class="badge" id="vsSt"></span></div>' : '') +
    '<div id="qsOut"></div>' +
    '<div class="notice info">الاقتراحات بتتحسب من نصوص القوانين والمواقف المحمّلة على جهازك — بتشتغل أوفلاين.</div>';

  var box = $('#qsQ'), out = $('#qsOut'), timer = null;
  function go(q){
    if (!q) { out.innerHTML = ''; return; }
    out.innerHTML = '<p class="tiny">بيدوّر…</p>';
    loadIndex().then(function (idx){
      var nq = q.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
      var hits = [];
      idx.forEach(function (a){
        var t = a.t.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
        var pos = t.indexOf(nq);
        if (pos >= 0) hits.push({ a: a, pos: pos, lab: /^\d+$/.test(nq) && a.l.indexOf(q) >= 0 ? 0 : 1 });
      });
      hits.sort(function (x, y) { return (x.lab - y.lab) || (x.pos - y.pos) || (y.a.t.length - x.a.t.length); });
      var top = hits.slice(0, 12);
      var sits = (window.QSIT_DATA ? window.QSIT_DATA.situations : []).filter(function (s){
        return (s.t + ' ' + (s.sub || '')).replace(/[أإآ]/g,'ا').toLowerCase().indexOf(nq) >= 0;
      }).slice(0, 3);
      var h = '';
      if (sits.length) h += '<div class="card"><h3>مواقف</h3>' + sits.map(function (s){
        return '<a class="tile" style="margin-bottom:6px" href="#/sit/' + s.id + '"><b>' + esc(s.t) + '</b><span>' + esc(s.sub || '') + '</span></a>';
      }).join('') + '</div>';
      h += '<div class="card"><h3>مواد (' + arNum(top.length) + ')</h3>' + (top.length ? top.map(function (x){
        return '<a class="tile" style="margin-bottom:6px" href="#/a/' + x.a.c + '/' + x.a.k + '"><b>مادة ' + esc(x.a.l) + ' — ' + esc(x.a.cs) + '</b>' +
          '<span>' + esc(String(x.a.t).replace(/\s+/g,' ').slice(0, 110)) + '…</span></a>';
      }).join('') : '<p class="tiny">مفيش نتايج. جرّب كلمة تانية.</p>') + '</div>' +
      '<div class="row"><a class="btn ghost" href="#/ask?q=' + encodeURIComponent(q) + '">بحث موسّع في «اسأل القانون»</a></div>';
      out.innerHTML = h;
    });
  }
  box.oninput = function () {
    clearTimeout(timer);
    var v = box.value.trim();
    timer = setTimeout(function () { if (v.length >= 2) go(v); else out.innerHTML = ''; }, 220);
  };
  $('#qsF').onsubmit = function (e) { e.preventDefault(); go(box.value.trim()); };

  if (SR) {
    var r = null;
    $('#vsGo').onclick = function () {
      try {
        r = new SR(); r.lang = 'ar-EG'; r.interimResults = true;
        $('#vsSt').textContent = 'بيسمع…';
        r.onresult = function (e) { var t = ''; for (var i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript; box.value = t; go(t); };
        r.onerror = function (e) { $('#vsSt').textContent = 'خطأ: ' + (e.error || ''); };
        r.onend = function () { if ($('#vsSt').textContent === 'بيسمع…') $('#vsSt').textContent = 'خلص'; };
        r.start();
      } catch (e) { $('#vsSt').textContent = 'مش متاح'; }
    };
  }
}

window.QVOICE = { notes: viewVoice, search: viewVoiceSearch };
})();
