/* قانوني — app20.js : ملخص الحكم بلغة العميل + كارت أعمال المحامي */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }

/* ---------- ملخص الحكم ---------- */
function viewVerdict(){
  var saved = ls('qanon.verdicts', []);
  $('#main').innerHTML = '<h1>ملخص الحكم بلغة العميل</h1>' +
    '<p class="muted">اكتب بيانات الحكم باختصار، والتطبيق يطلع ملخص بكلام بسيط يتبعت للعميل واتساب أو PDF — من غير مصطلحات.</p>' +
    '<div class="card">' +
    '<div class="field"><label>موضوع القضية</label><input id="vdT" placeholder="مثال: نزاع إيجار — موكلي المستأجر"></div>' +
    '<div class="field"><label>المحكمة</label><input id="vdC" placeholder="محكمة …"></div>' +
    '<div class="field"><label>تاريخ الحكم</label><input id="vdD" type="date" value="' + today() + '"></div>' +
    '<div class="field"><label>الحكم كان لصالح مين؟</label><select id="vdW"><option value="win">لصالح الموكل</option><option value="lose">ضد الموكل</option><option value="part">جزئي — كل طرف كسب جزء</option></select></div>' +
    '<div class="field"><label>منطوق الحكم بكلامك (سطرين)</label><textarea id="vdS" style="min-height:90px" placeholder="مثال: إلزام المدعى عليه بسداد ٥٠ ألف وتأييد الإخلاء"></textarea></div>' +
    '<div class="field"><label>مستحقات أو مبالغ (اختياري)</label><input id="vdM" placeholder="مثال: 50000 جنيه + مصاريف"></div>' +
    '<div class="field"><label>ميعاد الطعن (اختياري)</label><input id="vdP" type="date"></div>' +
    '<div class="field"><label>الخطوة الجاية</label><input id="vdN" placeholder="مثال: تنفيذ الحكم / إيداع طعن / استلام صورة رسمية"></div>' +
    '<div class="row"><button class="btn" id="vdGo" type="button">توليد الملخص</button></div></div>' +
    '<div id="vdOut"></div>' +
    (saved.length ? '<div class="card"><h3>ملخصات محفوظة</h3>' + saved.slice().reverse().map(function (v, i) {
      return '<div class="ckrow"><span style="flex:1"><b>' + esc(v.title) + '</b><br><span class="tiny">' + esc(v.date) + '</span></span>' +
        '<button class="btn ghost sm" data-open="' + (saved.length - 1 - i) + '" type="button">عرض</button></div>';
    }).join('') + '</div>' : '') +
    '<div class="notice warn">الملخص أداة تواصل مع العميل، مش بديل عن صورة الحكم الرسمية. أي التزام أو ميعاد لازم يتأكد من الصورة الرسمية.</div>';

  function build(o) {
    var lines = [];
    lines.push('ملخص الحكم — ' + o.title);
    lines.push('المحكمة: ' + (o.court || '—') + ' · التاريخ: ' + o.date);
    if (o.win === 'win') lines.push('النتيجة: الحكم كان في صالحك.');
    else if (o.win === 'lose') lines.push('النتيجة: الحكم كان ضدك.');
    else lines.push('النتيجة: الحكم كان جزئيًا — كل طرف كسب جزء من طلباته.');
    if (o.summary) lines.push('خلاصة الحكم: ' + o.summary);
    if (o.money) lines.push('المبالغ: ' + o.money);
    if (o.appeal) lines.push('ميعاد الطعن: ' + o.appeal + ' — لازم نتحرك قبل التاريخ ده.');
    if (o.next) lines.push('الخطوة الجاية: ' + o.next);
    lines.push('');
    lines.push('لو فيه أي نقطة مش واضحة، كلمني قبل ما تعمل أي إجراء.');
    return lines;
  }
  function show(lines, o) {
    $('#vdOut').innerHTML = '<div class="card"><h3>الملخص</h3>' +
      lines.map(function (l) { return l ? '<p style="line-height:1.9">' + esc(l) + '</p>' : '<p></p>'; }).join('') +
      '<div class="row noprint"><button class="btn" id="vdWa" type="button">إرسال واتساب</button>' +
      '<button class="btn ghost" id="vdPdf2" type="button">PDF</button>' +
      '<button class="btn ghost" id="vdSpeak" type="button">🔊 اسمع</button></div>' +
      '<div id="vdHost"></div><p class="tiny" id="vdSt"></p></div>';
    var text = lines.join('\n');
    $('#vdWa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(text.slice(0, 3500)), '_blank'); };
    $('#vdPdf2').onclick = function () { if (window.QPDF) window.QPDF.actionsFor({ title: 'ملخص الحكم', meta: [o.title], blocks: lines }, 'vdHost'); };
    $('#vdSpeak').onclick = function () {
      if (window.QSPEAK) window.QSPEAK.speak(text, $('#vdSpeak'), $('#vdSt'));
    };
  }
  $('#vdGo').onclick = function () {
    var o = {
      title: ($('#vdT').value || '').trim() || 'قضية',
      court: ($('#vdC').value || '').trim(),
      date: $('#vdD').value || today(),
      win: $('#vdW').value,
      summary: ($('#vdS').value || '').trim(),
      money: ($('#vdM').value || '').trim(),
      appeal: $('#vdP').value,
      next: ($('#vdN').value || '').trim()
    };
    var lines = build(o);
    show(lines, o);
    var l = ls('qanon.verdicts', []); l.push(o); sv('qanon.verdicts', l);
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-open]'), function (b) {
    b.onclick = function () {
      var o = ls('qanon.verdicts', [])[+b.getAttribute('data-open')];
      if (o) show(build(o), o);
    };
  });
}

/* ---------- كارت أعمال ---------- */
function viewCard(){
  var d = ls('qanon.card', { name: '', role: 'محامٍ', phone: '', email: '', addr: '', spec: '' });
  $('#main').innerHTML = '<h1>كارت أعمال المحامي</h1>' +
    '<p class="muted">املا البيانات، والتطبيق يرسم كارت أنيق تقدر تحمّله صورة أو تبعته واتساب.</p>' +
    '<div class="card">' +
    '<div class="field"><label>الاسم</label><input id="cdName" value="' + esc(d.name) + '"></div>' +
    '<div class="field"><label>الصفة</label><input id="cdRole" value="' + esc(d.role) + '"></div>' +
    '<div class="field"><label>التليفون</label><input id="cdPhone" value="' + esc(d.phone) + '" inputmode="tel"></div>' +
    '<div class="field"><label>الإيميل</label><input id="cdMail" value="' + esc(d.email) + '" inputmode="email"></div>' +
    '<div class="field"><label>العنوان</label><input id="cdAddr" value="' + esc(d.addr) + '"></div>' +
    '<div class="field"><label>التخصص (سطر قصير)</label><input id="cdSpec" value="' + esc(d.spec) + '" placeholder="مثال: مدني · عقاري · أحوال شخصية"></div>' +
    '<div class="row"><button class="btn" id="cdGo" type="button">رسم الكارت</button></div></div>' +
    '<div id="cdOut"></div>';

  $('#cdGo').onclick = function () {
    var o = { name: $('#cdName').value.trim(), role: $('#cdRole').value.trim(), phone: $('#cdPhone').value.trim(),
      email: $('#cdMail').value.trim(), addr: $('#cdAddr').value.trim(), spec: $('#cdSpec').value.trim() };
    if (o.phone && window.QHOME && window.QHOME.fmtPhone) o.phone = window.QHOME.fmtPhone(o.phone);
    sv('qanon.card', o);
    var W = 1000, H = 600;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#0f2f4d'); grd.addColorStop(1, '#174a75');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(217,180,106,0.15)';
    g.beginPath(); g.arc(W - 90, 90, 180, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d9b46a'; g.fillRect(60, 60, 8, H - 120);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 56px sans-serif';
    g.fillText(o.name || 'الاسم', W - 110, 170);
    g.fillStyle = '#d9b46a'; g.font = '34px sans-serif';
    g.fillText(o.role || 'محامٍ', W - 110, 225);
    g.fillStyle = '#dfe8f1'; g.font = '28px sans-serif';
    if (o.spec) g.fillText(o.spec, W - 110, 290);
    g.fillStyle = '#ffffff'; g.font = '30px sans-serif';
    if (o.phone) g.fillText('☎ ' + o.phone, W - 110, 380);
    if (o.email) g.fillText('✉ ' + o.email, W - 110, 430);
    if (o.addr) g.fillText('⌂ ' + o.addr, W - 110, 480);
    g.fillStyle = '#9fb3c8'; g.font = '24px sans-serif';
    g.fillText('تطبيق قانوني', W - 110, H - 60);

    $('#cdOut').innerHTML = '<div class="card"><h3>الكارت</h3><div id="cdHost" style="text-align:center"></div>' +
      '<div class="row noprint"><button class="btn" id="cdPng" type="button">تنزيل صورة</button>' +
      '<button class="btn ghost" id="cdShare" type="button">إرسال واتساب</button></div></div>';
    cv.style.maxWidth = '100%'; cv.style.borderRadius = '14px';
    $('#cdHost').appendChild(cv);
    $('#cdPng').onclick = function () {
      if (window.QPDF) window.QPDF.canvasToBlob(cv, 'image/png').then(function (b) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(b);
        a.download = 'business-card.png'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      });
    };
    $('#cdShare').onclick = function () {
      if (!window.QPDF) return;
      window.QPDF.canvasToBlob(cv, 'image/png').then(function (b) { window.QPDF.shareOrDownload(b, 'business-card.png', o.name || 'كارت أعمال'); });
    };
  };
}

window.QCARD = { verdict: viewVerdict, card: viewCard };
})();
