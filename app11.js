/* قانوني — app11.js : مولّد إنذار/عقد من أسئلة + تقرير مصروفات للموكل */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function money(n){ return (Math.round((+n||0)*100)/100).toLocaleString('en-US'); }
function today(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }

var T = [
  {
    id: 'notice-pay', name: 'إنذار بالوفاء (مدني)',
    q: [
      { k: 'from', l: 'اسم المحامي/المُرسِل وصفته', ph: 'محامي …' },
      { k: 'to', l: 'اسم المُنذَر إليه وعنوانه', ph: '' },
      { k: 'amount', l: 'المبلغ المستحق', ph: 'مثال: ٥٠٠٠٠' },
      { k: 'reason', l: 'سبب الاستحقاق', ph: 'مثال: قيمة شيك / رصيد عقد / أتعاب' },
      { k: 'due', l: 'تاريخ الاستحقاق', type: 'date' },
      { k: 'days', l: 'مهلة السداد (أيام)', ph: '١٥' }
    ],
    build: function (o) {
      return {
        title: 'إنذار بالوفاء',
        blocks: [
          'السيد/ ' + (o.to || '…………'),
          'تحية طيبة،',
          'بالإشارة إلى استحقاق مبلغ ' + (o.amount || '…………') + ' جنيه في ذمتكم، بسبب: ' + (o.reason || '…………') + '، والمستحق في تاريخ ' + (o.due || '…………') + '،',
          'بموجب هذا الإنذار نطالبكم بسداد المبلغ المذكور خلال ' + (o.days || '…………') + ' يومًا من تاريخ استلامكم هذا الإنذار.',
          'وفي حال عدم السداد سنضطر لاتخاذ الإجراءات القانونية اللازمة لحفظ حقوق موكلنا، دون حاجة لإنذار آخر.',
          'وتفضلوا بقبول فائق الاحترام.'
        ],
        sig: [o.from || 'المحامي', 'تحريرًا في ' + today()]
      };
    }
  },
  {
    id: 'notice-evict', name: 'إنذار بالإخلاء',
    q: [
      { k: 'from', l: 'اسم المحامي/المُرسِل', ph: '' },
      { k: 'to', l: 'اسم المستأجر', ph: '' },
      { k: 'place', l: 'عنوان المكان المؤجر', ph: '' },
      { k: 'end', l: 'تاريخ انتهاء عقد الإيجار', type: 'date' },
      { k: 'days', l: 'مهلة الإخلاء (أيام)', ph: '٣٠' }
    ],
    build: function (o) {
      return {
        title: 'إنذار بالإخلاء',
        blocks: [
          'السيد/ ' + (o.to || '…………'),
          'بالإشارة إلى عقد إيجار المكان الكائن في: ' + (o.place || '…………') + '، والمنتهي في ' + (o.end || '…………') + '،',
          'ننذركم بضرورة إخلاء المكان ورده خاليًا من الشواغل والأشخاص والأشياء في موعد أقصاه ' + (o.days || '…………') + ' يومًا من تاريخ استلامكم هذا الإنذار، وسداد أي مستحقات متأخرة حتى تاريخ الإخلاء.',
          'وفي حال عدم التنفيذ سنضطر لاتخاذ الإجراءات القانونية المقررة.',
          'وتفضلوا بقبول فائق الاحترام.'
        ],
        sig: [o.from || 'المحامي', 'تحريرًا في ' + today()]
      };
    }
  },
  {
    id: 'sale', name: 'عقد بيع منقول',
    q: [
      { k: 'seller', l: 'البائع', ph: '' },
      { k: 'buyer', l: 'المشتري', ph: '' },
      { k: 'item', l: 'المبيع ووصفه', ph: '' },
      { k: 'price', l: 'الثمن', ph: '' },
      { k: 'pay', l: 'طريقة السداد', ph: 'نقدًا عند التوقيع / على أقساط' }
    ],
    build: function (o) {
      return {
        title: 'عقد بيع',
        blocks: [
          'البائع: ' + (o.seller || '…………'),
          'المشتري: ' + (o.buyer || '…………'),
          'المبيع: ' + (o.item || '…………'),
          'الثمن: ' + (o.price || '…………') + ' جنيه، يُسدد ' + (o.pay || '…………') + '.',
          'تسليم المبيع للمشتري بتاريخ ' + today() + '، ويقر المشتري بمعاينة المبيع ومعرفته بحالته.',
          'يقر الطرفان بأهليتهما القانونية للتعاقد وبصحتهما.',
          'حُرر هذا العقد من نسختين بيد كل طرف نسخة للعمل بها عند اللزوم.'
        ],
        sig: ['البائع: ' + (o.seller || '…………'), 'المشتري: ' + (o.buyer || '…………')]
      };
    }
  },
  {
    id: 'lease', name: 'عقد إيجار وحدة',
    q: [
      { k: 'lessor', l: 'المؤجر', ph: '' },
      { k: 'lessee', l: 'المستأجر', ph: '' },
      { k: 'place', l: 'عنوان الوحدة', ph: '' },
      { k: 'rent', l: 'الأجرة الشهرية', ph: '' },
      { k: 'start', l: 'تاريخ بدء الإيجار', type: 'date' },
      { k: 'months', l: 'المدة (شهور)', ph: '١٢' }
    ],
    build: function (o) {
      return {
        title: 'عقد إيجار',
        blocks: [
          'المؤجر: ' + (o.lessor || '…………'),
          'المستأجر: ' + (o.lessee || '…………'),
          'المكان المؤجر: ' + (o.place || '…………'),
          'الأجرة الشهرية: ' + (o.rent || '…………') + ' جنيه، تُسدد في أول كل شهر.',
          'مدة الإيجار: ' + (o.months || '…………') + ' شهرًا، تبدأ من ' + (o.start || '…………') + '.',
          'يلتزم المستأجر باستعمال المكان في الغرض المتفق عليه والمحافظة عليه، ويلتزم المؤجر بتسليمه خاليًا صالحًا للاستعمال.',
          'أي تعديل في الشروط يكون بالكتابة وبتوقيع الطرفين.',
          'حُرر هذا العقد من نسختين بيد كل طرف نسخة.'
        ],
        sig: ['المؤجر: ' + (o.lessor || '…………'), 'المستأجر: ' + (o.lessee || '…………')]
      };
    }
  }
];
if (window.QCONTRACTS && window.QCONTRACTS.length) { T = T.concat(window.QCONTRACTS); }
function tpl(id){ for (var i=0;i<T.length;i++) if (T[i].id===id) return T[i]; return null; }

function viewGen(id){
  var t = tpl(id);
  if (!t) {
    $('#main').innerHTML = '<h1>مولّد إنذار وعقد</h1>'+
      '<p class="muted">جاوب على أسئلة بسيطة، والتطبيق يطلع المستند جاهز للمراجعة والطبع والمشاركة. المستند مسودة — راجعها قبل الإرسال.</p>'+
      '<div class="grid two">'+T.map(function(x){
        return '<a class="tile" href="#/gen/'+x.id+'"><b>'+esc(x.name)+'</b><span>'+arNum(x.q.length)+' سؤال بس</span></a>';
      }).join('')+'</div>'+
      '<div class="notice warn">المستندات المولّدة مسودات عمل، مش استشارة قانونية، ومفيش فيها أرقام مواد. راجع الصياغة والبيانات قبل أي إرسال رسمي.</div>';
    return;
  }
  var cs = (window.QANON && QANON.getCases) ? QANON.getCases() : [];
  $('#main').innerHTML = '<p class="tiny"><a href="#/">الرئيسية</a> ‹ <a href="#/gen">المولّد</a> ‹ '+esc(t.name)+'</p>'+
    '<h1>'+esc(t.name)+'</h1>'+
    (cs.length ? '<div class="card"><h3>من بيانات قضية</h3><p class="tiny">اختار قضية والتطبيق يملّي البيانات المتاحة لوحده.</p>'+
      '<select id="genCase" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink)">'+
      '<option value="">— اختار قضية —</option>'+cs.map(function(c){ return '<option value="'+esc(c.id)+'">'+esc(c.title||'قضية')+'</option>'; }).join('')+'</select></div>' : '')+
    '<div class="card">'+t.q.map(function(f){
      return '<div class="field"><label>'+esc(f.l)+'</label><input data-k="'+f.k+'" type="'+(f.type||'text')+'" placeholder="'+esc(f.ph||'')+'"></div>';
    }).join('')+
    '<div class="row"><button class="btn" id="genGo" type="button">توليد المستند</button></div></div>'+
    '<div id="genOut"></div>';

  var gsel = document.getElementById('genCase');
  if (gsel) gsel.onchange = function(){
    var id = gsel.value; if (!id) return;
    var c = null, l = (window.QANON && QANON.getCases) ? QANON.getCases() : [];
    for (var i=0;i<l.length;i++) if (l[i].id===id) c = l[i];
    if (!c) return;
    var fill = { to: c.defendant || c.plaintiff || '', lessee: c.client || '', buyer: c.client || '', lessor: c.owner || '',
      seller: c.client || '', place: c.court || '', from: c.lawyer || '' };
    Array.prototype.forEach.call(document.querySelectorAll('[data-k]'), function(inp){
      var k = inp.getAttribute('data-k');
      if (fill[k] && !inp.value) inp.value = fill[k];
    });
  };
  $('#genGo').onclick = function(){
    var o = {};
    Array.prototype.forEach.call(document.querySelectorAll('[data-k]'), function(i){ o[i.getAttribute('data-k')] = i.value.trim(); });
    var doc = t.build(o);
    var text = doc.title + '\n\n' + doc.blocks.join('\n') + '\n\n' + (doc.sig||[]).join('   —   ');
    $('#genOut').innerHTML = '<div class="card"><h3>'+esc(doc.title)+'</h3>'+
      doc.blocks.map(function(b){ return '<p style="line-height:1.9">'+esc(b)+'</p>'; }).join('')+
      '<p class="tiny" style="margin-top:8px">'+esc((doc.sig||[]).join(' — '))+'</p>'+
      '<div class="row noprint"><button class="btn ghost" id="genWa" type="button">واتساب</button>'+
      '<button class="btn ghost" id="genCopy" type="button">نسخ</button>'+
      '<button class="btn ghost" id="genPrint" type="button">طبع</button></div>'+
      '<div id="genPdfHost"></div></div>';
    if (window.QPDF) window.QPDF.actionsFor({title:doc.title, meta:['مسودة — قانوني'], blocks:doc.blocks, sig:doc.sig}, 'genPdfHost');
    $('#genWa').onclick = function(){ window.open('https://wa.me/?text='+encodeURIComponent(text.slice(0,3500)),'_blank'); };
    $('#genCopy').onclick = function(){
      try { navigator.clipboard.writeText(text).then(function(){ alert('اتنسخ.'); }); } catch(e){ alert('النسخ مش متاح.'); }
    };
    $('#genPrint').onclick = function(){ window.print(); };
  };
}

/* ---------- تقرير مصروفات القضية للموكل ---------- */
function viewClientReport(caseId){
  var cases = Q().getCases ? Q().getCases() : [];
  var c = null; for (var i=0;i<cases.length;i++) if (cases[i].id===caseId) c = cases[i];
  if (!c) { $('#main').innerHTML = '<p>القضية غير موجودة. <a href="#/cases">القضايا</a></p>'; return; }
  var mine = ls('qanon.caseexp', []).filter(function(x){ return x.caseId===caseId; });
  var total = mine.reduce(function(a,x){ return a + (+x.amount||0); }, 0);
  var paid = ls('qanon.ledger', []).filter(function(x){ return x.caseId===caseId && x.type==='in'; });
  var paidSum = paid.reduce(function(a,x){ return a + (+x.amount||0); }, 0);
  $('#main').innerHTML = '<p class="tiny"><a href="#/cases">القضايا</a> ‹ '+esc(c.title||'قضية')+'</p>'+
    '<h1>تقرير للموكل</h1>'+
    '<div class="card"><p><b>القضية:</b> '+esc(c.title||'')+'<br><b>المحكمة:</b> '+esc(c.court||'—')+' · <b>رقم:</b> '+esc(c.caseNo||'—')+'<br><b>الموكل:</b> '+esc(c.client||'—')+'</p>'+
    '<p><b>إجمالي المصروفات:</b> '+money(total)+' جنيه · <b>المحصّل:</b> '+money(paidSum)+' جنيه</p>'+
    (mine.length? '<div class="list">'+mine.slice().sort(function(a,b){ return (a.date||'')<(b.date||'')?-1:1; }).map(function(x){
      return '<div class="item"><span class="lab">'+money(x.amount)+'</span><span class="sec">'+esc(x.date||'')+'</span><span class="txt">'+esc(x.note||'')+'</span></div>';
    }).join('')+'</div>' : '<p class="tiny">مفيش مصروفات مسجلة على القضية.</p>')+
    '<div class="row noprint"><button class="btn" id="crWa" type="button">إرسال للموكل واتساب</button><button class="btn ghost" id="crPrint" type="button">طبع</button></div>'+
    '<div id="crHost"></div></div>'+
    '<div class="notice">التقرير مبني على المصروفات والمتحصلات المسجلة في التطبيق لحد النهاردة. أي مبالغ مش مسجلة مش ظاهرة فيه.</div>';

  var lines = mine.slice().sort(function(a,b){ return (a.date||'')<(b.date||'')?-1:1; })
    .map(function(x){ return '- ' + (x.date||'') + ': ' + money(x.amount) + ' جنيه — ' + (x.note||''); });
  var text = 'تقرير مصروفات القضية\n' + (c.title||'') + '\nالمحكمة: ' + (c.court||'—') + '\n\n' +
    (lines.length ? lines.join('\n') : 'مفيش مصروفات مسجلة') +
    '\n\nإجمالي المصروفات: ' + money(total) + ' جنيه\nالمحصّل: ' + money(paidSum) + ' جنيه\n\nمن تطبيق قانوني';
  $('#crWa').onclick = function(){ window.open('https://wa.me/?text='+encodeURIComponent(text.slice(0,3500)),'_blank'); };
  $('#crPrint').onclick = function(){ window.print(); };
  if (window.QPDF) window.QPDF.actionsFor({title:'تقرير مصروفات — '+(c.title||'قضية'),
    meta:['المحكمة: '+(c.court||'—'),'الموكل: '+(c.client||'—'),'إجمالي المصروفات: '+money(total)+' جنيه'],
    blocks: lines.length?lines:['مفيش مصروفات مسجلة']}, 'crHost');
}

window.QGEN = { list: viewGen, report: viewClientReport };
})();
