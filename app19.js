/* قانوني — app19.js : حاسبة متأخرات النفقة + حاسبة الأتعاب */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function money(n){ return (Math.round((+n||0)*100)/100).toLocaleString('en-US'); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function monthsBetween(a, b){
  var d1 = new Date(a + 'T00:00:00'), d2 = new Date(b + 'T00:00:00');
  if (isNaN(d1) || isNaN(d2)) return 0;
  return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()) + 1;
}

function viewNafaqa(){
  $('#main').innerHTML = '<h1>حاسبة متأخرات النفقة</h1>' +
    '<p class="muted">بتحسب المتأخرات من تاريخ الاستحقاق لحد تاريخ الحساب، وبتطلع جدول شهري. لو فيه زيادة سنوية متفق عليها أو مقررة، ضيف نسبتها.</p>' +
    '<div class="card">' +
    '<div class="field"><label>النفقة الشهرية المقررة (جنيه)</label><input id="nfAmt" type="number" inputmode="decimal" placeholder="مثال: 3000"></div>' +
    '<div class="field"><label>من تاريخ</label><input id="nfFrom" type="date"></div>' +
    '<div class="field"><label>لحد تاريخ</label><input id="nfTo" type="date" value="' + today() + '"></div>' +
    '<div class="field"><label>زيادة سنوية % (اختياري)</label><input id="nfInc" type="number" inputmode="decimal" placeholder="0"></div>' +
    '<div class="row"><button class="btn" id="nfGo" type="button">احسب</button></div></div>' +
    '<div id="nfOut"></div>' +
    '<div class="notice warn">الحساب حسابي بحت على الأرقام اللي تدخلها. تقدير النفقة نفسها وتعديلها من اختصاص المحكمة، والمتأخرات بتتأثر بأي سداد أو حكم سابق.</div>';
  $('#nfFrom').value = today();
  $('#nfGo').onclick = function () {
    var amt = parseFloat($('#nfAmt').value) || 0;
    var from = $('#nfFrom').value, to = $('#nfTo').value;
    var inc = parseFloat($('#nfInc').value) || 0;
    if (!amt || !from || !to) { $('#nfOut').innerHTML = '<div class="notice">كمّل المبلغ والتاريخين.</div>'; return; }
    var n = monthsBetween(from, to);
    if (n <= 0) { $('#nfOut').innerHTML = '<div class="notice">تاريخ النهاية قبل البداية.</div>'; return; }
    var rows = [], total = 0, cur = amt;
    var d = new Date(from + 'T00:00:00');
    for (var i = 0; i < n; i++) {
      if (inc && i > 0 && i % 12 === 0) cur = cur * (1 + inc / 100);
      var m = (d.getMonth() + 1), y = d.getFullYear();
      rows.push({ label: m + '/' + y, val: cur });
      total += cur;
      d.setMonth(d.getMonth() + 1);
    }
    $('#nfOut').innerHTML = '<div class="card"><h2>النتيجة</h2>' +
      '<p><b>عدد الشهور:</b> ' + arNum(n) + ' — <b>إجمالي المتأخرات:</b> ' + money(total) + ' جنيه</p>' +
      (inc ? '<p class="tiny">مع زيادة سنوية ' + arNum(inc) + '٪ تُطبّق كل ١٢ شهر.</p>' : '') +
      '<div class="tablewrap" style="max-height:300px;overflow:auto"><table class="tbl"><thead><tr><th>الشهر</th><th>المبلغ</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + esc(r.label) + '</td><td>' + money(r.val) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' +
      '<div class="row noprint"><button class="btn ghost" id="nfPdf" type="button">PDF</button><button class="btn ghost" id="nfWa" type="button">واتساب</button></div>' +
      '<div id="nfHost"></div></div>';
    var text = 'متأخرات نفقة\nمن ' + from + ' إلى ' + to + '\nعدد الشهور: ' + n + '\nالإجمالي: ' + money(total) + ' جنيه';
    $('#nfWa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); };
    $('#nfPdf').onclick = function () {
      if (window.QPDF) window.QPDF.actionsFor({ title: 'متأخرات نفقة', meta: ['من ' + from + ' إلى ' + to], blocks: rows.map(function (r) { return r.label + ': ' + money(r.val) + ' جنيه'; }).concat(['الإجمالي: ' + money(total) + ' جنيه']) }, 'nfHost');
    };
  };
}

function viewFeesLegal(){
  $('#main').innerHTML = '<h1>حاسبة الأتعاب</h1>' +
    '<p class="muted">الأتعاب اتفاق بين المحامي والموكل — الحاسبة بتحسب على أساس النسبة أو الساعات اللي تدخلها، مع المصاريف والضريبة اللي تحددها.</p>' +
    '<div class="card"><h3>بالنسبة</h3>' +
    '<div class="field"><label>قيمة المطالبة/العقد (جنيه)</label><input id="feVal" type="number" inputmode="decimal"></div>' +
    '<div class="field"><label>نسبة الاتفاق %</label><input id="fePct" type="number" inputmode="decimal" placeholder="مثال: 10"></div>' +
    '<div class="field"><label>مبلغ ثابت إضافي (اختياري)</label><input id="feFix" type="number" inputmode="decimal" placeholder="0"></div>' +
    '</div>' +
    '<div class="card"><h3>بالساعة</h3>' +
    '<div class="field"><label>عدد الساعات</label><input id="feH" type="number" inputmode="decimal"></div>' +
    '<div class="field"><label>سعر الساعة (جنيه)</label><input id="feRate" type="number" inputmode="decimal"></div>' +
    '</div>' +
    '<div class="card"><h3>مصاريف وضريبة</h3>' +
    '<div class="field"><label>مصاريف فعلية (رسوم، انتقال، تصوير)</label><input id="feExp" type="number" inputmode="decimal" placeholder="0"></div>' +
    '<div class="field"><label>نسبة الضريبة % (اكتبها من واقع الفاتورة)</label><input id="feTax" type="number" inputmode="decimal" placeholder="0"></div>' +
    '<div class="row"><button class="btn" id="feGo" type="button">احسب</button></div></div>' +
    '<div id="feOut"></div>' +
    '<div class="notice warn">الحاسبة أداة حساب فقط: مفيش فيها جدول أتعاب مفروض من القانون. النسب والضريبة لازم تكون من اتفاق مكتوب ومن السعر الساري.</div>';
  $('#feGo').onclick = function () {
    var val = parseFloat($('#feVal').value) || 0;
    var pct = parseFloat($('#fePct').value) || 0;
    var fix = parseFloat($('#feFix').value) || 0;
    var h = parseFloat($('#feH').value) || 0;
    var rate = parseFloat($('#feRate').value) || 0;
    var exp = parseFloat($('#feExp').value) || 0;
    var tax = parseFloat($('#feTax').value) || 0;
    var byPct = val * pct / 100;
    var byHour = h * rate;
    var base = byPct + fix + byHour;
    if (!base && !exp) { $('#feOut').innerHTML = '<div class="notice">ادخل قيمة أو ساعات الأول.</div>'; return; }
    var taxAmt = base * tax / 100;
    var total = base + exp + taxAmt;
    var lines = [];
    if (byPct) lines.push('أتعاب بالنسبة: ' + money(byPct) + ' جنيه (' + arNum(pct) + '٪ من ' + money(val) + ')');
    if (fix) lines.push('مبلغ ثابت: ' + money(fix) + ' جنيه');
    if (byHour) lines.push('أتعاب بالساعة: ' + money(byHour) + ' جنيه (' + arNum(h) + ' ساعة × ' + money(rate) + ')');
    if (exp) lines.push('مصاريف: ' + money(exp) + ' جنيه');
    if (taxAmt) lines.push('ضريبة ' + arNum(tax) + '٪: ' + money(taxAmt) + ' جنيه');
    lines.push('الإجمالي: ' + money(total) + ' جنيه');
    $('#feOut').innerHTML = '<div class="card"><h2>النتيجة</h2><ul class="dolist">' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      '<div class="row noprint"><button class="btn ghost" id="fePdf" type="button">PDF</button><button class="btn ghost" id="feWa" type="button">واتساب</button></div><div id="feHost"></div></div>';
    $('#feWa').onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent('أتعاب\n' + lines.join('\n')), '_blank'); };
    $('#fePdf').onclick = function () { if (window.QPDF) window.QPDF.actionsFor({ title: 'حساب أتعاب', meta: [], blocks: lines }, 'feHost'); };
  };
}

window.QMONEY = { nafaqa: viewNafaqa, fees: viewFeesLegal };
})();
