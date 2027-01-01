/* قانوني — app9.js : حزم نوع القضية — تشيك ليست، ورقة الموكل، جدول الرسوم والمواعيد */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }
function ls(k,d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
function sv(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function packs(){ return window.QPACK || []; }
function pack(id){ var l=packs(); for(var i=0;i<l.length;i++) if(l[i].id===id) return l[i]; return null; }

var cache={};
function loadCode(id){
  if(cache[id]) return Promise.resolve(cache[id]);
  return fetch('./data/'+id+'.json').then(function(r){ return r.json(); }).then(function(d){ cache[id]=d; return d; });
}
function artLink(code,n,label){
  return loadCode(code).then(function(d){
    var a=(d.articles||[]);
    for(var i=0;i<a.length;i++) if(String(a[i].n)===String(n)) return '<a href="#/a/'+code+'/'+a[i].k+'">'+esc(label||('م. '+a[i].l.replace(/^مادة\s*/,''))) +'</a>';
    return esc(label||('م. '+n));
  });
}
function refsHtml(refs){
  if(!refs || !refs.length) return Promise.resolve('<span class="tiny">—</span>');
  return Promise.all(refs.map(function(r){ return artLink(r[0], r[1]); })).then(function(a){ return a.join(' · '); });
}

/* ---------- جدول عام ---------- */
function viewTables(){
  var l=packs();
  $('#main').innerHTML='<h1>جدول الرسوم والمواعيد لكل نوع قضية</h1>'+
    '<p class="muted">المواعيد والرسوم هنا من نصوص القوانين المحمّلة، وكل رقم جنبه لينك المادة. الأرقام اللي مش مقررة بنص واضح مكتوب «راجعها» بدل ما نخترعها.</p>'+
    '<div id="tblWrap"><p class="tiny">جارٍ التحميل…</p></div>'+
    '<div class="notice warn">الرسوم بتتغير بقرارات وزير العدل، والمدد بتتحسب من تاريخ الإعلان أو صدور الحكم حسب الحالة. راجع قبل السداد أو الطعن.</div>';
  var rows=[];
  var jobs=[];
  l.forEach(function(p){
    var dl=[], fjobs=[];
    (p.deadlines||[]).forEach(function(d){ dl.push(arNum(d.days)+' يوم — '+d.t); fjobs.push(refsHtml(d.refs)); });
    jobs.push(Promise.all(fjobs).then(function(rj){
      return '<tr><td><a href="#/pack/'+p.id+'">'+esc(p.name)+'</a></td><td>'+esc(p.court||'')+'</td>'+
        '<td>'+(dl.length?dl.map(function(x){return esc(x);}).join('<br>'):'—')+'</td>'+
        '<td>'+(rj.length?rj.join('<br>'):'—')+'</td>'+
        '<td>'+esc(p.fees||'')+'</td></tr>';
    }));
  });
  Promise.all(jobs).then(function(rs){
    $('#tblWrap').innerHTML='<div class="tablewrap"><table class="tbl"><thead><tr><th>نوع القضية</th><th>المحكمة</th><th>المواعيد</th><th>المواد</th><th>الرسوم</th></tr></thead><tbody>'+rs.join('')+'</tbody></table></div>';
  });
}

/* ---------- حزمة نوع قضية ---------- */
function viewPack(id){
  var p=pack(id), main=$('#main');
  if(!p){ main.innerHTML='<p>نوع القضية غير موجود. <a href="#/packs">ارجع للقايمة</a>.</p>'; return; }
  var ckKey='qanon.pack.'+p.id;
  var done=ls(ckKey,{});
  var docs=p.docs||[];
  main.innerHTML='<p class="tiny"><a href="#/">الرئيسية</a> ‹ <a href="#/packs">حزم نوع القضية</a> ‹ '+esc(p.name)+'</p>'+
    '<h1>'+esc(p.name)+'</h1><p class="muted">'+esc(p.court||'')+'</p>'+
    '<div class="card"><h2 style="margin-top:0">تشيك ليست الملف الناقص <span class="badge" id="ckProg"></span></h2>'+
    '<div id="ckList">'+docs.map(function(d,i){
      return '<label class="ckrow"><input type="checkbox" data-i="'+i+'"'+(done[i]?' checked':'')+'> <span>'+esc(d)+'</span></label>';
    }).join('')+'</div></div>'+
    '<div class="card"><h2 style="margin-top:0">ورقة الموكل: إيه يعمل وإيه ما يعملش</h2>'+
    '<div class="two-col"><div><h3 class="ok-h">يعمل</h3><ul class="dolist">'+(p.doList||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>'+
    '<div><h3 class="no-h">ما يعملش</h3><ul class="donts-in">'+(p.dontList||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div></div>'+
    '<div class="row noprint"><button class="btn" id="ckWa" type="button">إرسال الورقة على واتساب</button>'+
    '<button class="btn ghost" id="ckPdf" type="button">PDF / صورة</button><button class="btn ghost" id="ckPrint" type="button">طبع</button></div>'+
    '<div id="ckHost"></div></div>'+
    '<div class="card"><h2 style="margin-top:0">الرسوم والمواعيد</h2><div id="pkFees"><p class="tiny">جارٍ التحميل…</p></div></div>'+
    '<div class="notice warn">مرجع عام مش رأي قانوني. راجع محامي قبل أي إجراء، والنص المعتمد هو المنشور في الجريدة الرسمية.</div>';

  function prog(){
    var n=document.querySelectorAll('#ckList input:checked').length;
    $('#ckProg').textContent=arNum(n)+' من '+arNum(docs.length);
  }
  prog();
  Array.prototype.forEach.call(document.querySelectorAll('#ckList input'), function(inp){
    inp.onchange=function(){
      var d=ls(ckKey,{}); d[inp.getAttribute('data-i')]=inp.checked; sv(ckKey,d); prog();
    };
  });

  var feesHtml='<p><b>الرسوم:</b> '+esc(p.fees||'—')+' <span id="feeRefs"></span></p>'+
    '<div class="tablewrap"><table class="tbl"><thead><tr><th>الميعاد</th><th>المدة</th><th>المادة</th></tr></thead><tbody>'+
    (p.deadlines||[]).map(function(d,i){ return '<tr><td>'+esc(d.t)+'</td><td>'+arNum(d.days)+' يوم</td><td id="dlRef'+i+'">…</td></tr>'; }).join('')+
    '</tbody></table></div>';
  $('#pkFees').innerHTML=feesHtml;
  (p.deadlines||[]).forEach(function(d,i){
    refsHtml(d.refs).then(function(h){ var el=document.getElementById('dlRef'+i); if(el) el.innerHTML=h; });
  });
  refsHtml(p.feesRefs).then(function(h){ var el=document.getElementById('feeRefs'); if(el) el.innerHTML=h; });

  function sheetText(){
    return [p.name+' — ورقة الموكل','',
      'يعمل:'
    ].concat((p.doList||[]).map(function(x){return '• '+x;}),['','ما يعملش:'],
      (p.dontList||[]).map(function(x){return '• '+x;}),
      ['','من تطبيق قانوني — مرجع مش رأي قانوني']).join('\n');
  }
  $('#ckWa').onclick=function(){ window.open('https://wa.me/?text='+encodeURIComponent(sheetText().slice(0,3000)),'_blank'); };
  $('#ckPrint').onclick=function(){ window.print(); };
  $('#ckPdf').onclick=function(){
    if(!window.QPDF) return;
    var blocks=['يعمل:'];
    (p.doList||[]).forEach(function(x){ blocks.push('• '+x); });
    blocks.push('ما يعملش:');
    (p.dontList||[]).forEach(function(x){ blocks.push('• '+x); });
    blocks.push('تشيك ليست الملف:');
    docs.forEach(function(x,i){ blocks.push((done[i]?'[✓] ':'[ ] ')+x); });
    window.QPDF.actionsFor({title:'ورقة الموكل — '+p.name, meta:['قانوني','مرجع مش رأي قانوني'], blocks:blocks},'ckHost');
  };
}

/* ---------- قائمة الحزم ---------- */
function viewPacks(){
  var l=packs();
  $('#main').innerHTML='<h1>حزم نوع القضية</h1>'+
    '<p class="muted">لكل نوع قضية: تشيك ليست الملف الناقص، ورقة «إيه يعمل وإيه ما يعملش» للموكل قابلة للطبع والمشاركة، وجدول الرسوم والمواعيد بالمواد.</p>'+
    '<div class="row"><a class="btn ghost" href="#/tables">جدول كل الأنواع في صفحة واحدة</a></div>'+
    '<div class="grid two">'+l.map(function(p){
      return '<a class="tile" href="#/pack/'+p.id+'"><b>'+esc(p.name)+'</b><span>'+esc(p.court||'')+'</span>'+
        '<span class="n"><span class="badge">'+arNum((p.docs||[]).length)+' مستند · '+arNum((p.deadlines||[]).length)+' ميعاد</span></span></a>';
    }).join('')+'</div>';
}

window.QPACKS={list:viewPacks, one:viewPack, tables:viewTables};
})();
