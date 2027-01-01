/* قانوني — app7.js : التوقيع والختم، ملف المرافعة، استبيان الموكل، تنبيه آخر يوم للطعن */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function getCase(id){ var l = Q().getCases ? Q().getCases() : []; for (var i=0;i<l.length;i++) if (l[i].id===id) return l[i]; return null; }
function saveCase(rec){ var l = Q().getCases ? Q().getCases().slice() : []; var f=false; for (var i=0;i<l.length;i++) if (l[i].id===rec.id){ l[i]=rec; f=true; } if(!f) l.push(rec); if (Q().saveCases) Q().saveCases(l); }

/* ---------- التوقيع والختم ---------- */
function viewSign(){
  $('#main').innerHTML = '<h1>التوقيع والختم</h1><p class="muted">ارسم توقيعك بإصبعك مرة واحدة، وهيتحفظ على جهازك ويتحط على المستندات اللي تصدّرها.</p>'+
    '<div class="card"><canvas id="signPad" width="600" height="260" style="width:100%;max-width:600px;background:#fff;border:1px solid var(--line);border-radius:12px;touch-action:none"></canvas>'+
    '<div class="field" style="margin-top:10px"><label>بيانات الختم</label><input id="stampTxt" placeholder="مثال: محمد محمود — محامٍ — ١٢٣٤٥"></div>'+
    '<div class="row"><button class="btn" id="signSave" type="button">حفظ</button><button class="btn ghost" id="signClear" type="button">مسح</button>'+
    '<button class="btn ghost" id="signDel" type="button">حذف التوقيع</button></div>'+
    '<p class="tiny" id="signMsg" style="margin-top:6px"></p></div>'+
    '<div class="notice warn">التوقيع الإلكتروني هنا رسم بسيط للاستخدام الداخلي والمطبوعات. مفيش ليه حجية التوقيع الإلكتروني المعتمد قانونًا، ومش بديل عن التوقيع الرسمي أو التصديق.</div>';
  var cv = $('#signPad'), g = cv.getContext('2d');
  g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#10233a';
  var drawing = false, last = null;
  function pos(e){
    var r = cv.getBoundingClientRect();
    var t = e.touches ? e.touches[0] : e;
    return { x: (t.clientX - r.left) * (cv.width / r.width), y: (t.clientY - r.top) * (cv.height / r.height) };
  }
  function start(e){ e.preventDefault(); drawing = true; last = pos(e); }
  function move(e){
    if (!drawing) return; e.preventDefault();
    var p = pos(e);
    g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke(); last = p;
  }
  function end(){ drawing = false; }
  cv.addEventListener('mousedown', start); cv.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  cv.addEventListener('touchstart', start, {passive:false}); cv.addEventListener('touchmove', move, {passive:false});
  cv.addEventListener('touchend', end);
  var saved = ls('qanon.sign', null);
  if (saved && saved.img) {
    var im = new Image();
    im.onload = function(){ g.drawImage(im, 0, 0, cv.width, cv.height); };
    im.src = saved.img;
    if (saved.text) $('#stampTxt').value = saved.text;
  }
  $('#signClear').onclick = function(){ g.clearRect(0,0,cv.width,cv.height); };
  $('#signSave').onclick = function(){
    save('qanon.sign', { img: cv.toDataURL('image/png'), text: $('#stampTxt').value });
    $('#signMsg').textContent = 'اتحفظ. هيظهر على المستندات اللي تصدّرها.';
  };
  $('#signDel').onclick = function(){
    try { localStorage.removeItem('qanon.sign'); } catch(e){}
    g.clearRect(0,0,cv.width,cv.height); $('#signMsg').textContent = 'اتحذف.';
  };
}
function overlaySignature(cv){
  var s = ls('qanon.sign', null);
  if (!s || !s.img) return cv;
  var g = cv.getContext('2d');
  var img = new Image();
  img.src = s.img;
  /* الصورة بتتحمل بشكل متزامن من dataURL في الغالب */
  try {
    var w = cv.width * 0.28, h = w * (260/600);
    g.drawImage(img, 90, cv.height - h - 120, w, h);
    if (s.text) {
      g.fillStyle = '#123a5e'; g.font = 'bold 22px sans-serif'; g.direction = 'rtl'; g.textAlign = 'right';
      g.fillText(s.text, cv.width - 90, cv.height - 130);
      g.strokeStyle = '#123a5e'; g.lineWidth = 3;
      g.beginPath(); g.arc(cv.width - 220, cv.height - 165, 62, 0, Math.PI*2); g.stroke();
      g.font = '16px sans-serif'; g.textAlign = 'center';
      g.fillText('ختم', cv.width - 220, cv.height - 160);
    }
  } catch(e){}
  return cv;
}

/* ---------- ملف المرافعة ---------- */
function viewBundle(caseId){
  var c = getCase(caseId);
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة.</p>'; return; }
  $('#main').innerHTML = '<div class="art-head"><div class="path"><a href="#/cases">القضايا</a> ‹ ملف المرافعة</div><h1>ملف المرافعة</h1>'+
    '<p class="tiny">'+esc(c.title||'')+' · '+esc(c.court||'')+'</p></div>'+
    '<div class="card"><p>الملف هيطلع PDF: صفحة أولى ببيانات القضية والدفوع والملاحظات، وبعدها صور المستندات اللي في خزنة القضية (كل صورة صفحة).</p>'+
    '<div class="row"><button class="btn" id="bnGo" type="button">توليد الملف</button><button class="btn ghost" id="bnShare" type="button">إرسال على واتساب</button></div>'+
    '<p class="tiny" id="bnMsg"></p></div>'+
    '<div class="notice info">ملفات PDF اللي في الخزنة مش بتتدمج في الملف (محتاجة مكتبة دمج). هتطلع كقايمة أسماء في آخر الملف، وتنزّلها لوحدها.</div>';
  function build(){
    var doc = {
      title: 'ملف المرافعة — ' + (c.title || 'قضية'),
      meta: ['المحكمة: ' + (c.court || '—'), 'رقم القضية: ' + (c.caseNo || '—') + (c.next ? ' — جلسة ' + c.next : ''),
             'الخصوم: ' + (c.plaintiff || '—') + ' / ' + (c.defendant || '—'), 'الموكل: ' + (c.client || '—')],
      blocks: [
        '<b>الوقائع والملاحظات</b><br>' + (c.notes || '—'),
        '<b>الدفوع المختارة</b><br>' + ((c.defence && c.defence.length) ? c.defence.map(function(x, i){ return (i+1) + '. ' + String(x).split('|').pop(); }).join('<br>') : '—')
      ],
      sig: ['وكيل الموكل', 'التاريخ: ' + today()]
    };
    var first = window.QPDF.renderCanvas(doc);
    overlaySignature(first);
    return vaultFiles(c.id).then(function(files){
      var imgs = files.filter(function(f){ return (f.type||'').indexOf('image') === 0; });
      var pdfs = files.filter(function(f){ return (f.type||'').indexOf('pdf') >= 0; });
      var pages = [first.toDataURL('image/jpeg', 0.85)];
      imgs.forEach(function(f){ pages.push(f.data); });
      if (pdfs.length) {
        var listDoc = { title:'ملفات مرفقة (PDF)', meta:[], blocks:[ '<b>مرفقات منفصلة:</b><br>' + pdfs.map(function(f){ return '• ' + f.name; }).join('<br>') ], sig:[] };
        var extra = window.QPDF.renderCanvas(listDoc);
        pages.push(extra.toDataURL('image/jpeg', 0.85));
      }
      return { pages: pages, imgCount: imgs.length, pdfCount: pdfs.length };
    });
  }
  $('#bnGo').onclick = function(){
    build().then(function(r){
      var blob = multiPdf(r.pages.map(function(d){
        var im = new Image();
        return { data: d, w: 1240, h: 1754 };
      }));
      download(blob, 'bundle-' + (c.caseNo || 'case') + '.pdf');
      $('#bnMsg').textContent = 'اتنزل: صفحة بيانات + ' + arNum(r.imgCount) + ' صورة' + (r.pdfCount ? ' + قايمة ' + arNum(r.pdfCount) + ' PDF' : '') + '.';
    }).catch(function(){ $('#bnMsg').textContent = 'تعذر التوليد.'; });
  };
  $('#bnShare').onclick = function(){
    build().then(function(r){
      var blob = multiPdf(r.pages.map(function(d){ return { data: d, w: 1240, h: 1754 }; }));
      window.QPDF.shareOrDownload(blob, 'bundle.pdf', 'ملف مرافعة');
    });
  };
}
function vaultFiles(caseId){
  return new Promise(function(res){
    try {
      var r = indexedDB.open('qanoni', 1);
      r.onupgradeneeded = function(e){ var d=e.target.result; if(!d.objectStoreNames.contains('files')){ var st=d.createObjectStore('files',{keyPath:'id'}); st.createIndex('caseId','caseId',{unique:false}); } };
      r.onsuccess = function(e){
        var d = e.target.result;
        try {
          var st = d.transaction('files','readonly').objectStore('files').index('caseId');
          var out = []; var rq = st.openCursor(IDBKeyRange.only(caseId));
          rq.onsuccess = function(ev){ var cu=ev.target.result; if(cu){ out.push(cu.value); cu.continue(); } else res(out); };
          rq.onerror = function(){ res([]); };
        } catch(err){ res([]); }
      };
      r.onerror = function(){ res([]); };
    } catch(e){ res([]); }
  });
}
function multiPdf(pages){
  var enc = new TextEncoder(), parts = [], offsets = [], len = 0;
  function push(x){ var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
  function obj(n, body){ offsets[n] = len; push(n + ' 0 obj\n' + body + '\nendobj\n'); }
  function bytes(dataUrl){ var b64 = String(dataUrl).split(',')[1]; var bin = atob(b64), out = new Uint8Array(bin.length); for (var i=0;i<bin.length;i++) out[i]=bin.charCodeAt(i); return out; }
  push('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  var kids = pages.map(function(p,i){ return (3+i*3) + ' 0 R'; }).join(' ');
  obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
  pages.forEach(function(p, i){
    var pageN = 3+i*3, imgN = pageN+1, contN = pageN+2;
    var by = bytes(p.data);
    obj(pageN, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ' + imgN + ' 0 R >> >> /Contents ' + contN + ' 0 R >>');
    offsets[imgN] = len;
    push(imgN + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + by.length + ' >>\nstream\n');
    push(by); push('\nendstream\nendobj\n');
    var content = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
    obj(contN, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
  });
  var total = 3 + pages.length*3, xref = len;
  var x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
  for (var i=1;i<total;i++) x += ('0000000000' + (offsets[i]||0)).slice(-10) + ' 00000 n \n';
  push(x);
  push('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  var out = new Uint8Array(len), p2 = 0;
  parts.forEach(function(b){ out.set(b, p2); p2 += b.length; });
  return new Blob([out], {type:'application/pdf'});
}
function download(blob, name){
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

/* ---------- استبيان الموكل ---------- */
var INTAKE = {
  civil: ['إيه موضوع النزاع بالظبط؟','إيه المستندات اللي معاك (عقود/إيصالات/مراسلات)؟','إيه تاريخ آخر واقعة؟','هل حد وعدك بحاجة كتابة؟','إيه اللي عايز توصله من القضية؟'],
  criminal: ['إيه التهمة المنسوبة ليك؟','إيه اللي حصل بالترتيب في يوم الواقعة؟','هل حد شاف الواقعة؟ مين؟','هل اتقبض عليك أو اتفتشت؟ إمتى؟','هل فيه محامي معاك في التحقيق؟'],
  labor: ['إمتى بدأت الشغل وإمتى وقف؟','إيه آخر أجر استلمته وإمتى؟','هل فيه عقد مكتوب؟','إيه سبب إنهاء العلاقة من وجهة نظرك؟','هل فيه إنذارات أو تحقيقات؟'],
  family: ['إيه نوع النزاع (نفقة/طلاق/حضانة/رؤية)؟','إمتى اتجوزتوا وإمتى حصل الخلاف؟','فيه أطفال؟ أعمارهم؟','إيه دخل الطرف التاني؟','إيه اللي عايزه من القضية؟'],
  admin: ['إيه القرار الإداري اللي بتعترض عليه؟','إمتى عرفت بالقرار أو اتنشر؟','هل قدمت تظلم؟ إمتى؟','إيه اللي اتضررت بيه؟','فيه مستندات بتثبت الضرر؟'],
  exec: ['إيه السند التنفيذي (حكم/محضر)؟','إيه اللي اتنفذ لحد دلوقتي؟','إيه اللي بتعترض عليه في التنفيذ؟','هل فيه حجز على أموال أو ممتلكات؟','إيه اللي عايز توقفه؟'],
  commercial: ['إيه نوع النشاط أو الشركة؟','إيه موضوع النزاع (شيك/عقد/شراكة)؟','إيه المستندات التجارية اللي عندك؟','إيه المبالغ المطلوبة؟','فيه شركاء أو أطراف تانية؟']
};
function viewIntake(caseId){
  var c = getCase(caseId);
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة.</p>'; return; }
  var type = 'civil';
  var t = (c.type || '').toString();
  if (/جنائ|جنح|جناي/.test(t)) type = 'criminal';
  else if (/عمل|عمال/.test(t)) type = 'labor';
  else if (/أسرة|احوال|أحوال/.test(t)) type = 'family';
  else if (/إداري|ادار/.test(t)) type = 'admin';
  else if (/تنفيذ/.test(t)) type = 'exec';
  else if (/تجار|شرك/.test(t)) type = 'commercial';
  var qs = INTAKE[type] || INTAKE.civil;
  var answers = c.intake || {};
  $('#main').innerHTML = '<div class="art-head"><div class="path"><a href="#/cases">القضايا</a> ‹ استبيان الموكل</div><h1>استبيان الموكل</h1>'+
    '<p class="tiny">'+esc(c.title||'')+' — نوع الأسئلة: '+esc(type)+'</p></div>'+
    '<div class="card"><div class="field"><label>نوع الاستبيان</label><select id="inType">'+
    Object.keys(INTAKE).map(function(k){ return '<option value="'+k+'"'+(k===type?' selected':'')+'>'+esc(k)+'</option>'; }).join('')+
    '</select></div><div id="inQs"></div><div class="row"><button class="btn" id="inSave" type="button">حفظ</button><button class="btn ghost" id="inPdf" type="button">PDF</button></div></div>';
  function render(){
    var k = $('#inType').value;
    $('#inQs').innerHTML = (INTAKE[k]||[]).map(function(q, i){
      return '<div class="field"><label>'+esc(q)+'</label><textarea data-q="'+esc(q)+'" style="min-height:70px">'+esc(answers[q]||'')+'</textarea></div>';
    }).join('');
  }
  $('#inType').onchange = render; render();
  $('#inSave').onclick = function(){
    var a = {};
    document.querySelectorAll('#inQs textarea').forEach(function(x){ a[x.getAttribute('data-q')] = x.value; });
    c.intake = a; saveCase(c); alert('اتحفظ.');
  };
  $('#inPdf').onclick = function(){
    var a = {};
    document.querySelectorAll('#inQs textarea').forEach(function(x){ a[x.getAttribute('data-q')] = x.value; });
    var doc = { title:'استبيان الموكل — ' + (c.title||''), meta:['المحكمة: '+(c.court||'—'), 'التاريخ: '+today()],
      blocks: Object.keys(a).map(function(q){ return '<b>'+q+'</b><br>'+(a[q]||'—'); }), sig:['توقيع الموكل'] };
    window.QPDF.actionsFor(doc, 'inHost');
  };
  var host = document.createElement('div'); host.id='inHost';
  $('#main').appendChild(host);
}

/* ---------- تنبيه آخر يوم للطعن ---------- */
function injectAppealReminder(){
  var box = $('#reminders'); if (!box) return;
  var l = Q().getCases ? Q().getCases() : [];
  var soon = l.filter(function(c){ return c.appealDate && c.status !== 'closed'; }).map(function(c){
    var d = Q().daysTo ? Q().daysTo(c.appealDate) : null;
    return { c: c, d: d };
  }).filter(function(x){ return x.d !== null && x.d <= 7; });
  if (!soon.length) return;
  box.hidden = false;
  soon.forEach(function(x){
    var el = document.createElement('div');
    el.className = 'rem' + (x.d < 0 ? ' due' : '');
    el.innerHTML = '<b>آخر يوم طعن' + (x.d < 0 ? ' فات' : '') + ': ' + esc(x.c.title || 'قضية') + '</b>' +
      esc(x.c.appealType || '') + ' — ' + esc(x.c.appealDate) + ' (' + (Q().relDay ? Q().relDay(x.c.appealDate) : '') + ')' +
      ' <a href="#/case/' + encodeURIComponent(x.c.id) + '">افتح</a>';
    box.appendChild(el);
  });
}
window.addEventListener('hashchange', function(){ setTimeout(injectAppealReminder, 120); });
document.addEventListener('DOMContentLoaded', function(){ setTimeout(injectAppealReminder, 900); });

window.QEXT = window.QEXT || {};
window.QEXT.sign = viewSign;
window.QEXT.bundle = viewBundle;
window.QEXT.intake = viewIntake;
window.QSIGN = { overlay: overlaySignature };
})();
