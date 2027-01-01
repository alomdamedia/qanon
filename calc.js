/* قانوني — calc.js : حاسبات (مواعيد الطعون، الرسوم القضائية، الميراث) */
(function () {
'use strict';
function esc(s){ var q=window.QANON; return (q && q.esc) ? q.esc(s) : String(s); }
function arNum(n){ var q=window.QANON; return (q && q.arNum) ? q.arNum(n) : String(n); }
function fmtDate(iso){ var q=window.QANON; return (q && q.fmtDate) ? q.fmtDate(iso) : iso; }
function $(s){ return document.querySelector(s); }

/* ---------- helpers ---------- */
var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var DAYS = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function isoOf(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function fromIso(s){ var p=String(s).split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
function pretty(d){ return DAYS[d.getDay()]+' '+arNum(d.getDate())+' '+MONTHS[d.getMonth()]+' '+arNum(d.getFullYear()); }
function hijri(d){
  try {
    var f = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', {day:'numeric', month:'long', year:'numeric'});
    return f.format(d).replace(/\s*هـ\s*$/,'');
  } catch(e){ return ''; }
}
/* الأعياد الوطنية الثابتة (تاريخ ميلادي ثابت) — الأعياد المتغيرة (الأعياد الإسلامية) لازم تتأكد منها */
var FIXED_HOLIDAYS = {
  '01-07':'عيد الميلاد المجيد',
  '01-25':'عيد الشرطة وثورة ٢٥ يناير',
  '04-25':'عيد تحرير سيناء',
  '05-01':'عيد العمال',
  '06-30':'ثورة ٣٠ يونيو',
  '07-23':'ثورة ٢٣ يوليو',
  '10-06':'عيد القوات المسلحة'
};
function holidayName(d){
  var k = ('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  return FIXED_HOLIDAYS[k] || '';
}
function isWeekend(d){ return d.getDay()===5; } /* الجمعة */
function nextWorkday(d, log){
  var guard=0;
  while ((isWeekend(d) || holidayName(d)) && guard++ < 30) {
    var why = isWeekend(d) ? 'الجمعة' : holidayName(d);
    if (log) log.push({from: isoOf(d), why: why});
    d = new Date(d.getTime() + 86400000);
  }
  return d;
}

/* ---------- ١) مواعيد الطعون ---------- */
var DEADLINES = [
  { id:'civil',   name:'استئناف حكم مدني',                 days:40, basis:[['civpro',227],['civpro',213],['civpro',18]] },
  { id:'urgent',  name:'استئناف في المواد المستعجلة',       days:15, basis:[['civpro',227],['civpro',213],['civpro',18]] },
  { id:'cass',    name:'طعن بالنقض',                        days:60, basis:[['civpro',252],['civpro',18]] },
  { id:'crim',    name:'استئناف في الجنح (إجراءات جنائية)',  days:10, basis:[['crimpro',409],['crimpro',166],['civpro',18]] }
];

function viewDeadlines(){
  var opts = DEADLINES.map(function(d){ return '<option value="'+d.id+'">'+esc(d.name)+' — '+arNum(d.days)+' يوم</option>'; }).join('');
  $('#main').innerHTML =
    '<div class="art-head"><div class="path"><a href="#/calc">الحاسبات</a> ‹ مواعيد الطعون</div><h1>حاسبة مواعيد الطعون</h1>' +
    '<p class="tiny">بتحسب آخر يوم للطعن من تاريخ الحكم، وبتنقل الميعاد لأول يوم عمل لو وافق عطلة (م. ١٨ مرافعات).</p></div>' +
    '<div class="card"><div class="field"><label>نوع الطعن</label><select id="dlType">'+opts+'</select></div>' +
    '<div class="field"><label>تاريخ الحكم أو تاريخ العلم به</label><input id="dlDate" type="date"></div>' +
    '<div class="row"><button class="btn" id="dlGo" type="button">احسب</button></div></div>' +
    '<div id="dlOut"></div>';
  var t = new Date();
  $('#dlDate').value = isoOf(t);
  $('#dlGo').onclick = function(){
    var def = DEADLINES.filter(function(x){return x.id===$('#dlType').value;})[0];
    var v = $('#dlDate').value;
    if (!v) { $('#dlOut').innerHTML = '<div class="notice warn">اختار تاريخ الحكم.</div>'; return; }
    var start = fromIso(v);
    var end = new Date(start.getTime() + def.days*86400000);
    var log = [];
    var final = nextWorkday(end, log);
    var h = '<div class="card"><h2>النتيجة</h2>' +
      '<p><b>نوع الطعن:</b> '+esc(def.name)+' — المدة '+arNum(def.days)+' يوم.</p>' +
      '<p><b>تاريخ البداية:</b> '+pretty(start)+'</p>' +
      '<p><b>آخر يوم:</b> '+pretty(end)+' <span class="tiny">('+esc(hijri(end))+' هـ)</span></p>';
    if (log.length) {
      h += '<div class="notice info">آخر يوم وافق عطلة، فامتد الميعاد إلى <b>'+pretty(final)+'</b> ('+esc(hijri(final))+' هـ).<br><span class="tiny">' +
        log.map(function(x){ return pretty(fromIso(x.from))+' — '+esc(x.why); }).join(' · ') + '</span></div>';
    } else {
      h += '<p class="tiny">آخر يوم مش عطلة ثابتة.</p>';
    }
    h += '<div class="notice warn">الحاسبة بتعتبر الجمعة والأعياد الوطنية الثابتة بس. أعياد رمضان والعيدين والوقفات الرسمية المتغيرة لازم تتأكد منها من الجهة المختصة قبل إيداع الطعن.</div>' +
      '<div class="src"><b>الأساس:</b> ' + def.basis.map(function(b){ return '<a href="#/a/'+b[0]+'/'+kOf(b[0],b[1])+'">م. '+arNum(b[1])+'</a>'; }).join(' · ') +
      ' <span class="tiny">(أرقام المواد من قانون المرافعات ١٣/١٩٦٨ والإجراءات الجنائية ١٥٠/١٩٥٠)</span></div></div>';
    h += '<div class="card"><h3>احفظ في قضية</h3><div class="row"><select id="dlCase" style="flex:1;min-width:140px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
      ((window.QANON && window.QANON.getCases ? window.QANON.getCases() : []).map(function(c){ return '<option value="'+esc(c.id)+'">'+esc(c.title||'قضية')+'</option>'; }).join('') || '<option value="">مفيش قضايا</option>')+
      '</select><button class="btn sm" id="dlSave" type="button">حفظ</button></div>'+
      '<p class="tiny" id="dlMsg" style="margin-top:6px"></p></div>';
    $('#dlOut').innerHTML = h;
    var sb = $('#dlSave');
    if (sb) sb.onclick = function(){
      var cid = $('#dlCase').value;
      if (!cid) { alert('مفيش قضايا مسجلة.'); return; }
      var l = window.QANON.getCases().slice();
      for (var i=0;i<l.length;i++) if (l[i].id===cid){
        l[i].appealDate = final.toISOString().slice(0,10);
        l[i].appealType = def.name;
      }
      window.QANON.saveCases(l);
      $('#dlMsg').textContent = 'اتحفظ في القضية، وهتلاقي تنبيه قبل آخر يوم.';
    };
  };
}
function kOf(code, n){
  /* يحوّل رقم المادة لموقعها في القائمة (k) لو البيانات اتحملت */
  var d = (window.QANON && QANON.cache) ? QANON.cache[code] : null;
  if (d && d.articles) { for (var i=0;i<d.articles.length;i++) if (d.articles[i].n===n) return d.articles[i].k; }
  return 0;
}

/* ---------- ٢) الرسوم القضائية ---------- */
/* م. ١ من قانون الرسوم القضائية ٩٠/١٩٤٤: ٢٪ لغاية ٢٥٠ج، ٣٪ لما زاد حتى ٢٠٠٠ج، ٤٪ حتى ٤٠٠٠ج، ٥٪ لما زاد.
   م. ٩: لا تحصل الرسوم النسبية على أكثر من ألف جنيه. */
var BANDS = [
  { upTo: 250,     rate: 0.02 },
  { upTo: 2000,    rate: 0.03 },
  { upTo: 4000,    rate: 0.04 },
  { upTo: Infinity,rate: 0.05 }
];
var FEE_CAP = 1000;
function feeFor(value){
  var parts = [], rest = value, prev = 0, total = 0;
  for (var i=0;i<BANDS.length;i++){
    var b = BANDS[i];
    var slice = Math.min(rest, b.upTo - prev);
    if (slice <= 0) break;
    var fee = slice * b.rate;
    parts.push({ from: prev, to: prev+slice, rate: b.rate, fee: fee });
    total += fee; rest -= slice; prev = b.upTo;
    if (rest <= 0) break;
  }
  return { parts: parts, total: total };
}
function money(n){
  var v = Math.round(n*100)/100;
  return arNum(v.toLocaleString('en-US', {minimumFractionDigits: v%1?2:0, maximumFractionDigits:2}));
}
function viewFees(){
  $('#main').innerHTML =
    '<div class="art-head"><div class="path"><a href="#/calc">الحاسبات</a> ‹ الرسوم القضائية</div><h1>حاسبة الرسوم القضائية</h1>' +
    '<p class="tiny">الرسم النسبي على الدعاوى معلومة القيمة، بالفئات المنصوص عليها في المادة ١ من قانون الرسوم القضائية ٩٠ لسنة ١٩٤٤.</p></div>' +
    '<div class="card"><div class="field"><label>قيمة الدعوى (جنيه)</label><input id="feeVal" type="number" inputmode="decimal" min="0" step="100" placeholder="مثال: 50000"></div>' +
    '<div class="row"><button class="btn" id="feeGo" type="button">احسب</button></div></div>' +
    '<div id="feeOut"></div>';
  $('#feeGo').onclick = function(){
    var v = parseFloat($('#feeVal').value);
    if (!(v > 0)) { $('#feeOut').innerHTML = '<div class="notice warn">اكتب قيمة الدعوى.</div>'; return; }
    var r = feeFor(v);
    var capped = Math.min(r.total, FEE_CAP);
    var rows = r.parts.map(function(p){
      return '<tr><td>'+money(p.from)+' – '+money(p.to)+'</td><td>'+arNum(Math.round(p.rate*100))+'\u200F٪</td><td>'+money(p.fee)+'</td></tr>';
    }).join('');
    $('#feeOut').innerHTML = '<div class="card"><h2>الرسم المستحق</h2>' +
      '<table class="codes"><thead><tr><th>الشريحة (جنيه)</th><th>النسبة</th><th>الرسم</th></tr></thead><tbody>'+rows+'</tbody></table>' +
      '<p style="margin-top:10px"><b>الإجمالي قبل الحد الأقصى:</b> '+money(r.total)+' جنيه</p>' +
      (r.total > FEE_CAP ? '<div class="notice info">الرسم النسبي لا يُحصّل على أكثر من <b>'+money(FEE_CAP)+' جنيه</b> (م. ٩).</div>' : '') +
      '<p style="font-size:1.15em"><b>الرسم النسبي المستحق: '+money(capped)+' جنيه</b></p>' +
      '<p class="tiny">على استئناف نفس القيمة يُحسب الرسم على القيمة المرفوع بها الاستئناف بنفس الفئات (م. ٣).</p>' +
      '<div class="src"><b>الأساس:</b> <a href="#/a/fees/'+kOf('fees',1)+'">م. ١</a> · <a href="#/a/fees/'+kOf('fees',3)+'">م. ٣</a> · <a href="#/a/fees/'+kOf('fees',9)+'">م. ٩</a> من قانون الرسوم القضائية ٩٠ لسنة ١٩٤٤</div>' +
      '<div class="notice warn">الحاسبة للدعاوى معلومة القيمة بس. الرسوم الثابتة (الدعاوى مجهولة القيمة، الأحوال الشخصية، النقض، الكفالات) ليها أرقام تانية في نفس القانون — راجعها قبل السداد.</div></div>';
  };
}

/* ---------- ٣) الميراث ---------- */
/* فقه الفرائض (مذهب الجمهور). الحاسبة استرشادية ومش بديل عن قسمة شرعية. */
function viewInherit(){
  $('#main').innerHTML =
    '<div class="art-head"><div class="path"><a href="#/calc">الحاسبات</a> ‹ الميراث</div><h1>حاسبة الميراث</h1>' +
    '<p class="tiny">توزيع استرشادي بالفرائض والتعصيب على الحالات الشائعة.</p></div>' +
    '<div class="card"><div class="field"><label>قيمة التركة (جنيه)</label><input id="ihEst" type="number" min="0" step="1000" placeholder="مثال: 1000000"></div>' +
    '<div class="ihgrid">' +
      field('ihHusband','الزوج',0) + field('ihWives','الزوجات',0) +
      field('ihFather','الأب',0) + field('ihMother','الأم',0) +
      field('ihSons','الأبناء (ذكور)',0) + field('ihDaughters','البنات',0) +
      field('ihBrothers','الإخوة الأشقاء (ذكور)',0) + field('ihSisters','الأخوات الشقيقات',0) +
      field('ihPatBrothers','الإخوة لأب (ذكور)',0) + field('ihPatSisters','الأخوات لأب',0) +
      field('ihMatSiblings','الإخوة لأم (ذكور وإناث)',0) +
    '</div><div class="row"><button class="btn" id="ihGo" type="button">احسب الأنصبة</button></div></div>' +
    '<div id="ihOut"></div>' +
    '<div class="notice warn">حاسبة استرشادية على الحالات الشائعة: الزوج/الزوجة، الأب، الأم، الأولاد، الإخوة الأشقاء ولأب ولأم. مش بتغطي: الجد والجدة، أولاد الابن، الأعمام والعمات والأخوال، المشتركة والأكدرية، الخنثى والمفقود والحمل. المسائل دي ترجع لمحامٍ أو لقسمة شرعية.</div>';
  $('#ihGo').onclick = function(){
    var v = {
      est: parseFloat($('#ihEst').value) || 0,
      husband: +$('#ihHusband').value || 0,
      wives: +$('#ihWives').value || 0,
      father: +$('#ihFather').value || 0,
      mother: +$('#ihMother').value || 0,
      sons: +$('#ihSons').value || 0,
      daughters: +$('#ihDaughters').value || 0,
      brothers: +$('#ihBrothers').value || 0,
      sisters: +$('#ihSisters').value || 0,
      patBrothers: +$('#ihPatBrothers').value || 0,
      patSisters: +$('#ihPatSisters').value || 0,
      mat: +$('#ihMatSiblings').value || 0
    };
    var res = inherit(v);
    var rows = res.shares.map(function(s){
      var amt = v.est > 0 ? money(v.est * s.frac) + ' جنيه' : '';
      var extra = '';
      if (s.asabaKids && v.est > 0 && s.parts > 0) {
        var total = v.est * s.frac;
        var perSon = s.sons > 0 ? (2*total/s.parts) : 0;
        var perDau = s.daughters > 0 ? (total/s.parts) : 0;
        var bits = [];
        if (s.sons > 0) bits.push('لكل ابن: ' + money(perSon));
        if (s.daughters > 0) bits.push('لكل بنت: ' + money(perDau));
        extra = '<div class="tiny">' + bits.join(' · ') + '</div>';
      }
      return '<tr><td>'+esc(s.name)+extra+'</td><td>'+(s.label||fracLabel(s.frac))+'</td><td>'+amt+'</td></tr>';
    }).join('');
    var h = '<div class="card"><h2>الأنصبة</h2>';
    if (!res.shares.length) {
      h += '<p class="empty">'+esc(res.note || 'مفيش وارث بالبيانات دي.')+'</p>';
    } else {
      h += '<table class="codes"><thead><tr><th>الوارث</th><th>النصيب</th><th>القيمة</th></tr></thead><tbody>'+rows+'</tbody></table>';
      if (res.note) h += '<div class="notice info">'+esc(res.note)+'</div>';
      if (v.est > 0) h += '<p class="tiny">المجموع: '+money(v.est)+' جنيه — المجموع الموزع: '+money(res.shares.reduce(function(a,s){return a+v.est*s.frac;},0))+' جنيه</p>';
    }
    h += '<div class="notice warn">ده توزيع استرشادي بالفرائض. القسمة الفعلية بتحتاج حصر إرث رسمي ومراجعة محامٍ، خصوصًا لو فيه وصية أو دين على التركة أو مسألة خلافية.</div></div>';
    $('#ihOut').innerHTML = h;
  };
}
function field(id,label,def){
  return '<div class="field"><label>'+esc(label)+'</label><input id="'+id+'" type="number" min="0" step="1" value="'+def+'"></div>';
}
function fracLabel(f){
  var best = null, bestErr = 1e-9;
  for (var den=1; den<=24; den++){
    var num = Math.round(f*den);
    var err = Math.abs(f - num/den);
    if (err < 0.0008 && (best===null || err < bestErr)) { best = [num,den]; bestErr = err; }
  }
  if (!best) return (Math.round(f*1000)/10)+'٪';
  var n = best[0], d = best[1];
  if (d === 1) return arNum(n);
  return arNum(n)+'/'+arNum(d);
}
function inherit(v){
  var shares = [], note = '';
  var hasDesc = (v.sons + v.daughters) > 0;
  var hasMaleDesc = v.sons > 0;
  var sibCount = v.brothers + v.sisters + v.patBrothers + v.patSisters;
  var motherBlocked = false;

  /* الزوجية */
  if (v.husband > 0 && v.wives > 0) return { shares: [], note: 'مينفعش زوج وزوجات في نفس الوقت.' };
  if (v.husband > 0) shares.push({ name:'الزوج', frac: hasDesc ? 0.25 : 0.5 });
  if (v.wives > 0) shares.push({ name: v.wives>1 ? 'الزوجات ('+arNum(v.wives)+')' : 'الزوجة', frac: hasDesc ? 0.125 : 0.25 });

  /* الأم */
  if (v.mother > 0) {
    var manySib = (v.brothers + v.sisters + v.patBrothers + v.patSisters + v.mat) >= 2;
    shares.push({ name:'الأم', frac: (hasDesc || manySib) ? (1/6) : (1/3) });
  }

  /* الأب */
  var fatherAsaba = false;
  if (v.father > 0) {
    if (hasMaleDesc) shares.push({ name:'الأب', frac: 1/6 });
    else if (hasDesc) { shares.push({ name:'الأب', frac: 1/6 }); fatherAsaba = true; }
    else { fatherAsaba = true; }
  }

  /* الأولاد */
  var kidsAsaba = false;
  if (hasDesc) {
    if (hasMaleDesc) {
      kidsAsaba = true;
      var totalParts = v.sons*2 + v.daughters;
      if (v.daughters > 0) shares.push({ name:'الأبناء والبنات (تعصيب: للذكر مثل حظ الأنثيين)', frac: 0, label:'بالتعصيب', asabaKids:true, parts: totalParts, sons:v.sons, daughters:v.daughters });
      else shares.push({ name:'الأبناء', frac: 0, label:'بالتعصيب', asabaKids:true, parts: totalParts, sons:v.sons, daughters:0 });
    } else {
      /* بنات فقط */
      var df = v.daughters === 1 ? 0.5 : (2/3);
      shares.push({ name: v.daughters===1 ? 'البنت' : 'البنات ('+arNum(v.daughters)+')', frac: df });
    }
  }

  /* الإخوة */
  var sibAsaba = null;
  if (!hasMaleDesc && !v.father) {
    if (v.brothers > 0) {
      sibAsaba = { name:'الإخوة الأشقاء (تعصيب)', parts: v.brothers*2 + v.sisters, sons: v.brothers, daughters: v.sisters };
    } else if (v.sisters > 0) {
      if (v.daughters === 0) {
        var sf = v.sisters === 1 ? 0.5 : (2/3);
        shares.push({ name: v.sisters===1 ? 'الأخت الشقيقة' : 'الأخوات الشقيقات ('+arNum(v.sisters)+')', frac: sf, sibFixed:true });
      } else {
        sibAsaba = { name:'الأخوات الشقيقات (تعصيب مع البنات)', parts: v.sisters, sons:0, daughters: v.sisters };
      }
    }
    if (!v.brothers && !v.sisters) {
      if (v.patBrothers > 0) sibAsaba = { name:'الإخوة لأب (تعصيب)', parts: v.patBrothers*2 + v.patSisters, sons:v.patBrothers, daughters:v.patSisters };
      else if (v.patSisters > 0) {
        var pf = v.patSisters === 1 ? 0.5 : (2/3);
        shares.push({ name: v.patSisters===1 ? 'الأخت لأب' : 'الأخوات لأب ('+arNum(v.patSisters)+')', frac: pf, sibFixed:true });
      }
    }
  }
  /* الإخوة لأم */
  if (v.mat > 0 && !hasDesc && !v.father) {
    shares.push({ name: v.mat===1 ? 'الأخ/الأخت لأم' : 'الإخوة لأم ('+arNum(v.mat)+')', frac: v.mat===1 ? (1/6) : (1/3), matFixed:true });
  }

  if (!shares.length && !sibAsaba) return { shares: [], note: 'مفيش وارث مستحق بالبيانات المدخلة.' };

  /* حساب الفروض + العول */
  var fixed = shares.filter(function(s){ return !s.asabaKids; });
  var sum = fixed.reduce(function(a,s){ return a + s.frac; }, 0);
  if (sum > 1.0001) {
    var over = sum;
    fixed.forEach(function(s){ s.frac = s.frac / over; s.label = (s.label||fracLabel(s.frac)) + ' (عول)'; });
    note = 'المسألة فيها عول: مجموع الفروض ' + fracLabel(over) + ' فاتت الواحد، فاتوزعت النسبة بينهم.';
    sum = 1;
  }
  /* الباقي للعصبة */
  var rest = Math.max(0, 1 - sum);
  var asabaList = [];
  if (kidsAsaba && rest > 0) {
    var k = shares.filter(function(s){ return s.asabaKids; })[0];
    k.frac = rest; k.label = 'بالتعصيب';
    asabaList.push(k);
    rest = 0;
  } else if (rest > 0) {
    if (fatherAsaba) {
      shares.push({ name:'الأب', frac: rest, label:'فرض + تعصيب' });
      rest = 0;
    } else if (sibAsaba && rest > 0) {
      shares.push({ name: sibAsaba.name, frac: rest, label:'بالتعصيب' });
      rest = 0;
    }
  }
  /* الرد على أصحاب الفروض لو مفيش عصبة */
  if (rest > 0.0001) {
    var eligible = shares.filter(function(s){ return !s.asabaKids && s.name.indexOf('الزوج') !== 0 && s.name.indexOf('الزوجة') !== 0 && s.name.indexOf('الزوجات') !== 0; });
    var esum = eligible.reduce(function(a,s){ return a + s.frac; }, 0);
    if (esum > 0) {
      eligible.forEach(function(s){ s.frac += rest * (s.frac/esum); s.label = (s.label || fracLabel(s.frac)) + ' + رد'; });
      note = (note ? note + ' ' : '') + 'اتوزع الباقي بالرد على أصحاب الفروض (ما عدا الزوج/الزوجة).';
      rest = 0;
    } else if (shares.length === 1 && (v.husband>0 || v.wives>0)) {
      note = (note ? note + ' ' : '') + 'الباقي بعد نصيب الزوجية يرجع لبيت المال على مذهب الجمهور — راجع الجهة المختصة.';
    }
  }
  /* قيمة النصيب للعصبة الجماعية */
  shares.forEach(function(s){
    if (s.asabaKids && s.sons !== undefined) {
      var parts = s.parts || (s.sons*2 + s.daughters);
      s.parts = parts;
      s.label = 'بالتعصيب (للذكر مثل حظ الأنثيين)';
    }
  });
  return { shares: shares, note: note };
}

window.QCALC = { viewDeadlines: viewDeadlines, viewFees: viewFees, viewInherit: viewInherit };
})();
