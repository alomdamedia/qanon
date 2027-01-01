/* قانوني — app14.js : العقوبة الرقمية — استخراج آلي للحبس والغرامة من نص المادة */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }

/* كلمات الأرقام العربية */
var U = { 'واحد':1,'واحدة':1,'اثنان':2,'اثنين':2,'اثنتان':2,'اثنتين':2,'سنتان':2,'سنتين':2,'شهران':2,'شهرين':2,'ثلاث':3,'ثلاثة':3,'ثلاث سنوات':3,'أربع':4,'أربعة':4,'خمس':5,'خمسة':5,'ست':6,'ستة':6,'سبع':7,'سبعة':7,'ثمان':8,'ثمانية':8,'تسع':9,'تسعة':9,'عشر':10,'عشرة':10,'عشرون':20,'عشرين':20,'ثلاثون':30,'ثلاثين':30,'أربعون':40,'أربعين':40,'خمسون':50,'خمسين':50,'ستون':60,'ستين':60,'سبعون':70,'سبعين':70,'ثمانون':80,'ثمانين':80,'تسعون':90,'تسعين':90,'مائة':100,'مئة':100,'مائتان':200,'مائتين':200,'مائتي':200,'ثلاثمائة':300,'ثلاثمائه':300,'أربعمائة':400,'أربعمائه':400,'خمسمائة':500,'خمسمائه':500,'ستمائة':600,'ستمائه':600,'سبعمائة':700,'سبعمائه':700,'ثمانمائة':800,'ثمانمائه':800,'تسعمائة':900,'تسعمائه':900,'ألف':1000,'الف':1000,'ألفان':2000,'ألفين':2000,'آلاف':1000,'مليون':1000000 };

function wordsToNum(phrase){
  phrase = phrase.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  if (/^\d+$/.test(phrase.trim())) return +phrase.trim();
  var parts = phrase.trim().split(/\s+/);
  var total = 0, cur = 0;
  parts.forEach(function (w) {
    var v = U[w];
    if (v == null) return;
    if (v >= 1000) { cur = (cur || 1) * v; total += cur; cur = 0; }
    else cur += v;
  });
  return total + cur;
}

var UNIT_DAYS = { 'يوم':1,'أيام':1,'يومًا':1,'يوما':1,'شهر':30,'أشهر':30,'شهور':30,'شهرًا':30,'شهرا':30,'سنة':365,'سنوات':365,'سنتين':365*2,'سنتان':365*2,'عام':365,'أعوام':365 };

function extract(text){
  var t = String(text || '').replace(/\s+/g, ' ');
  var res = { death:false, life:false, prison:{min:null,max:null,unit:''}, fine:{min:null,max:null} };
  if (/الإعدام|الاعدام/.test(t)) res.death = true;
  if (/المؤبد|مؤبد/.test(t)) res.life = true;

  function grab(re){
    var m = re.exec(t);
    return m ? m[1] : null;
  }
  var minP = grab(/لا تقل عن ([^،.]{0,40}?)(?= ولا| أو| بإحدى|$)/);
  var maxP = grab(/(?:لا تجاوز|لا تزيد على|لا يزيد على) ([^،.]{0,40}?)(?= أو| بإحدى|$)/);

  function parseDur(s){
    if (!s) return null;
    var m = /([\u0600-\u06FF\s\d]{1,30}?)\s*(يوم|أيام|شهر|أشهر|شهور|سنة|سنوات|عام|أعوام)/.exec(s);
    if (!m) return null;
    var n = wordsToNum(m[1].trim());
    if (!n) return null;
    var days = n * (UNIT_DAYS[m[2]] || 1);
    return { n: n, unit: m[2], days: days };
  }
  var dmin = parseDur(minP), dmax = parseDur(maxP);
  if (dmin) { res.prison.min = dmin.n; res.prison.unit = dmin.unit; }
  if (dmax) { res.prison.max = dmax.n; res.prison.unit = res.prison.unit || dmax.unit; }

  var fm = /غرامة([^.]{0,120})/.exec(t);
  if (fm) {
    var seg = fm[1];
    var fmin = /لا تقل عن ([^،.]{0,40}?)(?= ولا| أو|$)/.exec(seg);
    var fmax = /(?:لا تجاوز|لا تزيد على) ([^،.]{0,40}?)(?= أو|$)/.exec(seg);
    if (fmin) { var v1 = wordsToNum(fmin[1].replace(/جنيه[ًا]*/g, '').trim()); if (v1) res.fine.min = v1; }
    if (fmax) { var v2 = wordsToNum(fmax[1].replace(/جنيه[ًا]*/g, '').trim()); if (v2) res.fine.max = v2; }
  }
  return res;
}

function card(codeId, k){
  var cache = (Q().cache || {});
  var d = cache[codeId];
  if (!d) return;
  var a = null;
  for (var i = 0; i < d.articles.length; i++) if (String(d.articles[i].k) === String(k)) a = d.articles[i];
  if (!a) return;
  var host = document.querySelector('#penCard');
  if (!host) return;
  var r = extract(a.t);
  var rows = [];
  if (r.death) rows.push(['العقوبة', 'الإعدام']);
  if (r.life) rows.push(['العقوبة', 'السجن المؤبد']);
  if (r.prison.min != null || r.prison.max != null) {
    var u = r.prison.unit || 'سنة';
    rows.push(['الحبس/السجن — الحد الأدنى', r.prison.min != null ? arNum(r.prison.min) + ' ' + u : 'غير محدد']);
    rows.push(['الحبس/السجن — الحد الأقصى', r.prison.max != null ? arNum(r.prison.max) + ' ' + u : (r.death || r.life ? '—' : 'غير محدد')]);
  }
  if (r.fine.min != null || r.fine.max != null) {
    rows.push(['الغرامة — الحد الأدنى', r.fine.min != null ? arNum(r.fine.min) + ' جنيه' : 'غير محدد']);
    rows.push(['الغرامة — الحد الأقصى', r.fine.max != null ? arNum(r.fine.max) + ' جنيه' : 'غير محدد']);
  }
  if (!rows.length) {
    var m = /[^.]*(?:يعاقب|العقوبة|الحبس|السجن|غرامة)[^.]*\./.exec(String(a.t).replace(/\s+/g, ' '));
    host.innerHTML = '<div class="card"><h3 style="margin-top:0">العقوبة الرقمية</h3>' +
      '<p class="tiny">النص ده مش فيه أرقام عقوبة واضحة نقدر نحوّلها لجدول. الجملة اللي فيها العقوبة:</p>' +
      '<p class="quote">' + esc(m ? m[0].slice(0, 300) : 'مفيش جملة عقوبة ظاهرة في نص المادة.') + '</p>' +
      '<p class="tiny">الاستخراج آلي — راجع النص كامل قبل أي استخدام.</p></div>';
    return;
  }
  host.innerHTML = '<div class="card"><h3 style="margin-top:0">العقوبة الرقمية</h3>' +
    '<div class="tablewrap"><table class="tbl"><tbody>' +
    rows.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td><b>' + esc(x[1]) + '</b></td></tr>'; }).join('') +
    '</tbody></table></div>' +
    '<p class="tiny">استخراج آلي من نص المادة (مش تقدير قضائي). الظروف المشددة والمخففة والوقف والعود بتغيّر النتيجة — اقرا النص كامل.</p></div>';
}

window.QPEN = { card: card, extract: extract };
})();
