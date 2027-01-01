/* قانوني — app22.js : أحكام ومبادئ النقض — روابط رسمية مصنّفة */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function $(s){ return document.querySelector(s); }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }

var GROUPS = [
  { t: 'المبادئ المدنية', items: [
    ['الطعون المدنية', 'https://cc.gov.eg/judgments_search/civil'],
    ['الطعون التجارية', 'https://cc.gov.eg/judgments_search/commercial'],
    ['الطعون الاقتصادية', 'https://cc.gov.eg/judgments_search/economic'],
    ['طعون الإيجارات', 'https://cc.gov.eg/judgments_search/rent'],
    ['الطعون العمالية', 'https://cc.gov.eg/judgments_search/labor'],
    ['الأحوال الشخصية', 'https://cc.gov.eg/judgments_search/personal'],
    ['طلبات رجال القضاء', 'https://cc.gov.eg/judgments_search/judges']
  ]},
  { t: 'المبادئ الجنائية', items: [
    ['الطعون الجنائية', 'https://cc.gov.eg/judgments_search/criminal'],
    ['الهيئة العامة للمواد الجنائية', 'https://cc.gov.eg/judgments_search/criminal']
  ]},
  { t: 'أدوات رسمية', items: [
    ['البحث في أحكام النقض (الصفحة الرئيسية)', 'https://cc.gov.eg/judgments_search/'],
    ['المكتبة القانونية التراثية', 'https://cc.gov.eg/heritage'],
    ['موقع محكمة النقض', 'https://cc.gov.eg/']
  ]}
];

function view(){
  $('#main').innerHTML = '<h1>أحكام ومبادئ النقض</h1>' +
    '<p class="muted">الروابط دي بتوديك على المنصّة الرسمية لمحكمة النقض المصرية، مصنّفة بالدوائر. النصوص الكاملة للمبادئ على المنصّة الرسمية متاحة للمشتركين، فالتطبيق بيفتح لك الباب الرسمي بدل ما ينقل نصوص ناقصة.</p>' +
    GROUPS.map(function (g) {
      return '<div class="card"><h3>' + esc(g.t) + '</h3>' + g.items.map(function (it) {
        return '<a class="tile" style="margin-bottom:6px" href="' + esc(it[1]) + '" target="_blank" rel="noopener"><b>' + esc(it[0]) + '</b><span>' + esc(it[1].replace(/^https?:\/\//, '')) + '</span></a>';
      }).join('') + '</div>';
    }).join('') +
    '<div class="notice warn">مفيش نص مبدأ منقول هنا. المنصّة الرسمية بتطلب اشتراك للنصوص الكاملة، ومفيش مصدر عام مقروء ننقل منه بأمانة. لو عندك اشتراك أو ملف مبادئ، ابعتلنا ونضيفه بنصه ومصدره.</div>' +
    '<div class="row"><a class="btn ghost" href="https://wa.me/201555772577?text=' + encodeURIComponent('عندي مصدر لمبادئ النقض عايز أضيفه للتطبيق') + '" target="_blank" rel="noopener">ابعت على واتساب</a></div>';
}

window.QCASS = { view: view };
})();
