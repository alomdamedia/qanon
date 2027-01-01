/* قانوني — content2.js : نماذج إضافية، قاموس المصطلحات، العطلات */
(function () {
'use strict';
var ARD = '٠١٢٣٤٥٦٧٨٩';
function arNum(n){ return String(n).split('').map(function(c){ return /\d/.test(c) ? ARD[+c] : c; }).join(''); }
function v(o,k,ph){ var x=(o[k]||'').trim(); return x ? x : '<span class="fill">'+(ph||'…………')+'</span>'; }

var FORMS3 = [
  {
    id:'cassation', name:'طعن بالنقض', sub:'صحيفة طعن أمام محكمة النقض',
    note:'الطعن بالنقض له أوضاع وميعاد (ستون يومًا — م. ٢٥٢ مرافعات) وكفالة وتوقيع محامٍ مقبول أمام النقض. النموذج للصياغة فقط.',
    fields:[
      {k:'court',label:'محكمة النقض — الدائرة',ph:'دائرة … مدني/جنائي',wide:true},
      {k:'judgment',label:'الحكم المطعون فيه',ph:'رقمه وتاريخه والمحكمة التي أصدرته',wide:true},
      {k:'appellant',label:'الطاعن',ph:'الاسم وصفته'},
      {k:'respondent',label:'المطعون ضده',ph:'الاسم وصفته'},
      {k:'reasons',label:'أسباب الطعن',ph:'مخالفة القانون / الخطأ في تطبيقه / البطلان — كل سبب في سطر',type:'textarea',wide:true},
      {k:'requests',label:'الطلبات',ph:'نقض الحكم المطعون فيه…',type:'textarea',wide:true},
      {k:'lawyer',label:'المحامي (مقبول أمام النقض)',ph:'الاسم — رقم القيد'},
      {k:'date',label:'التاريخ',ph:'… / … / ٢٠…'}
    ],
    doc:function(o){ return {
      title:'صحيفة طعن بالنقض',
      meta:['إلى '+v(o,'court','محكمة النقض'),'الحكم المطعون فيه: '+v(o,'judgment','…………')],
      blocks:[
        '<b>الطاعن:</b> '+v(o,'appellant','…………')+'<br><b>المطعون ضده:</b> '+v(o,'respondent','…………'),
        '<b>أسباب الطعن</b><br>'+v(o,'reasons','…………'),
        '<b>الطلبات</b><br>'+v(o,'requests','…………'),
        'لذلك يطلب الطاعن قبول الطعن شكلًا، وفي الموضوع بنقض الحكم المطعون فيه، مع إلزام المطعون ضده بالمصروفات ومقابل أتعاب المحاماة.'
      ],
      sig:['الطاعن / وكيله',v(o,'lawyer','المحامي'),'التاريخ: '+v(o,'date','…………')]
    }; }
  },
  {
    id:'judgment-notice', name:'إعلان بحكم', sub:'إعلان الحكم إلى المحكوم عليه',
    note:'إعلان الأحكام له أوضاع في قانون المرافعات (وميعاد الطعن يبدأ من الإعلان في أحوال معينة — م. ٢١٣). النموذج للصياغة.',
    fields:[
      {k:'court',label:'المحكمة التي أصدرت الحكم',ph:'محكمة … الابتدائية',wide:true},
      {k:'judgment',label:'الحكم',ph:'رقمه وتاريخه ومنطوقه',type:'textarea',wide:true},
      {k:'to',label:'المُعلَن إليه',ph:'الاسم وصفته وموطنه'},
      {k:'from',label:'المُعلِن',ph:'الاسم وصفته'},
      {k:'purpose',label:'الغرض من الإعلان',ph:'إعلان الحكم للطعن عليه / للتنفيذ',wide:true},
      {k:'date',label:'التاريخ',ph:'… / … / ٢٠…'}
    ],
    doc:function(o){ return {
      title:'إعلان بحكم',
      meta:['المُعلِن: '+v(o,'from','…………'),'المُعلَن إليه: '+v(o,'to','…………')],
      blocks:[
        'أُعلن إلى السيد/ '+v(o,'to','…………')+' بالحكم الصادر من '+v(o,'court','…………')+' في: '+v(o,'judgment','…………'),
        'وذلك بغرض: '+v(o,'purpose','…………'),
        'وللعلم بما ورد به، واتخاذ ما يلزم قانونًا.'
      ],
      sig:['المُعلِن',v(o,'from',''),'التاريخ: '+v(o,'date','…………')]
    }; }
  },
  {
    id:'settlement', name:'محضر صلح', sub:'صلح بين طرفين (ودّي)',
    note:'محضر صلح ودّي بين طرفين. الصلح الذي يُكتسب به سند تنفيذي له طريق آخر أمام الجهات المختصة — النموذج للصياغة فقط.',
    fields:[
      {k:'first',label:'الطرف الأول',ph:'الاسم — الرقم القومي — العنوان'},
      {k:'second',label:'الطرف الثاني',ph:'الاسم — الرقم القومي — العنوان'},
      {k:'dispute',label:'موضوع النزاع',ph:'وصف موجز للنزاع',type:'textarea',wide:true},
      {k:'terms',label:'بنود الصلح',ph:'كل بند في سطر',type:'textarea',wide:true},
      {k:'amount',label:'المبلغ المتفق عليه (إن وجد)',ph:'… جنيهًا'},
      {k:'deadline',label:'مدة التنفيذ',ph:'خلال … يومًا من التوقيع'},
      {k:'date',label:'تاريخ المحضر',ph:'… / … / ٢٠…'}
    ],
    doc:function(o){ return {
      title:'محضر صلح',
      meta:[],
      blocks:[
        '<b>الطرف الأول:</b> '+v(o,'first','…………')+'<br><b>الطرف الثاني:</b> '+v(o,'second','…………'),
        '<b>موضوع النزاع:</b> '+v(o,'dispute','…………'),
        '<b>اتفق الطرفان على ما يلي:</b><br>'+v(o,'terms','…………'),
        (o.amount ? 'المبلغ المتفق عليه: '+v(o,'amount','…………')+' يُسدد '+v(o,'deadline','…………')+'.' : ''),
        'وبتوقيع الطرفين على هذا المحضر يُعتبر النزاع منتهيًا فيما ورد به، ولا يحق لأي طرف الرجوع فيه.',
        'حُرِّر هذا المحضر من نسختين بيد كل طرف نسخة.'
      ],
      sig:['الطرف الأول','الطرف الثاني','التاريخ: '+v(o,'date','…………')]
    }; }
  },
  {
    id:'company-contract', name:'عقد شركة', sub:'تأسيس شركة بين شركاء',
    note:'عقد تأسيس شركة له متطلبات قانونية (رأس المال، الشكل القانوني، الشهر) — قانون الشركات ١٥٩/١٩٨١. النموذج للصياغة، وراجع المستشار قبل التأسيس.',
    fields:[
      {k:'name',label:'اسم الشركة',ph:'شركة … للاستثمار'},
      {k:'form',label:'الشكل القانوني',ph:'شركة ذات مسؤولية محدودة / مساهمة'},
      {k:'partners',label:'الشركاء وأنصبتهم',ph:'كل شريك ونصيبه في سطر',type:'textarea',wide:true},
      {k:'capital',label:'رأس المال',ph:'… جنيهًا'},
      {k:'purpose',label:'غرض الشركة',ph:'…',type:'textarea',wide:true},
      {k:'manager',label:'المدير / المديرون',ph:'من يدير الشركة وكيفية التوقيع'},
      {k:'term',label:'مدة الشركة',ph:'… سنة من تاريخ القيد'},
      {k:'date',label:'تاريخ العقد',ph:'… / … / ٢٠…'}
    ],
    doc:function(o){ return {
      title:'عقد شركة',
      meta:['الشركة: '+v(o,'name','…………'),'الشكل القانوني: '+v(o,'form','…………')],
      blocks:[
        '<b>الشركاء:</b><br>'+v(o,'partners','…………'),
        '<b>رأس المال:</b> '+v(o,'capital','…………')+' موزعًا على الشركاء حسب أنصبتهم المبينة أعلاه.',
        '<b>غرض الشركة:</b> '+v(o,'purpose','…………'),
        '<b>الإدارة:</b> '+v(o,'manager','…………'),
        '<b>المدة:</b> '+v(o,'term','…………'),
        'اتفق الشركاء على تأسيس شركة وفقًا لأحكام قانون الشركات رقم ١٥٩ لسنة ١٩٨١ ولائحته التنفيذية، وعلى استكمال إجراءات القيد والشهر وفقًا للقانون.',
        'حُرِّر هذا العقد من عدد نسخ يساوي عدد الشركاء ونسخة للشركة.'
      ],
      sig:['الشركاء',v(o,'manager','المدير'),'التاريخ: '+v(o,'date','…………')]
    }; }
  }
];

/* قاموس مصطلحات — ترجمة عملية شائعة، مش ترجمة معتمدة */
var GLOSSARY = [
  ['المدعي','Plaintiff'],['المدعى عليه','Defendant'],['الخصوم','Parties / Litigants'],
  ['النيابة العامة','Public Prosecution'],['المحكمة الابتدائية','Court of First Instance'],
  ['محكمة الاستئناف','Court of Appeal'],['محكمة النقض','Court of Cassation'],
  ['القضاء الإداري','Administrative Judiciary'],['مجلس الدولة','State Council'],
  ['صحيفة الدعوى','Statement of Claim'],['عريضة دعوى','Plaint / Complaint'],
  ['الإعلان','Service of Process'],['قلم المحضرين','Bailiff’s Office'],
  ['المذكرة','Memorandum / Brief'],['المرافعة','Pleading / Hearing'],
  ['الحكم','Judgment'],['الطعن','Appeal / Challenge'],
  ['استئناف','Appeal'],['طعن بالنقض','Cassation Appeal'],
  ['التماس إعادة النظر','Retrial Application'],['الميعاد','Time limit / Deadline'],
  ['التقادم','Limitation / Prescription'],['سقوط الحق','Forfeiture of right'],
  ['الاختصاص','Jurisdiction'],['عدم الاختصاص','Lack of jurisdiction'],
  ['البطلان','Nullity'],['بطلان الإجراءات','Invalidity of proceedings'],
  ['الدفع','Objection / Defense'],['دفع شكلي','Procedural objection'],
  ['دفع موضوعي','Substantive defense'],['عدم القبول','Inadmissibility'],
  ['الحكم الغيابي','Judgment in absentia'],['الحكم الحضوري','Judgment in presence'],
  ['النفاذ المعجل','Provisional enforceability'],['الوقف عن التنفيذ','Stay of execution'],
  ['التنفيذ الجبري','Compulsory execution'],['الحجز','Attachment / Seizure'],
  ['المزاد','Public auction'],['السند التنفيذي','Enforceable instrument'],
  ['الالتزام','Obligation'],['العقد','Contract'],['الإيجار','Lease'],
  ['الثمن','Price'],['التعويض','Compensation'],['الضرر','Damage / Harm'],
  ['الخطأ','Fault / Negligence'],['الرابطة السببية','Causation'],
  ['القوة القاهرة','Force majeure'],['الشرط الجزائي','Penalty clause'],
  ['الفسخ','Rescission / Termination'],['الإبراء','Release / Discharge'],
  ['الكفالة','Guarantee / Bail'],['الرهن','Mortgage / Pledge'],
  ['الشيك','Cheque'],['الكمبيالة','Bill of exchange'],['السند لأمر','Promissory note'],
  ['الأوراق التجارية','Commercial papers'],['السجل التجاري','Commercial register'],
  ['الشركة ذات المسؤولية المحدودة','Limited Liability Company (LLC)'],
  ['شركة المساهمة','Joint Stock Company'],['رأس المال','Capital'],
  ['الاندماج','Merger'],['التصفية','Liquidation'],['الإفلاس','Bankruptcy'],
  ['التحكيم','Arbitration'],['الوساطة','Mediation'],['المحكم','Arbitrator'],
  ['حكم التحكيم','Arbitral award'],['الشهر العقاري','Real Estate Registration'],
  ['التوثيق','Notarization'],['الوكالة','Agency / Power of attorney'],
  ['التوكيل','Power of Attorney'],['الموكل','Client / Principal'],
  ['الأتعاب','Fees'],['أمانة','Trust receipt'],['الإيصال','Receipt'],
  ['الفاتورة','Invoice'],['التركة','Estate'],['الإرث','Inheritance'],
  ['الوصية','Will / Bequest'],['الفرض','Fixed share (Fard)'],['التعصيب','Residuary (Asaba)'],
  ['الوارث','Heir'],['حصر الإرث','Inheritance certificate'],['الوصي','Guardian / Executor'],
  ['الحضانة','Custody'],['النفقة','Maintenance / Alimony'],['العدة','Waiting period (Idda)'],
  ['الطلاق','Divorce'],['الخلع','Khul’ (divorce by wife)'],['المهر','Dowry'],
  ['الجريمة','Crime / Offence'],['الجنحة','Misdemeanour'],['الجناية','Felony'],
  ['المخالفة','Contravention'],['المتهم','Accused'],['المجني عليه','Victim'],
  ['الحبس الاحتياطي','Pre-trial detention'],['الإفراج','Release'],
  ['التفتيش','Search'],['الاعتراف','Confession'],['الشهادة','Testimony'],
  ['الدليل','Evidence'],['الخبرة','Expert examination'],['الخبير','Expert'],
  ['الاستئناف المقابل','Cross-appeal'],['الكفالة المالية','Financial guarantee'],
  ['الرسم القضائي','Court fee'],['قيمة الدعوى','Claim value'],
  ['الإثبات','Proof / Evidence'],['اليمين','Oath'],['القرينة','Presumption'],
  ['التصرف القانوني','Legal act'],['الأهلية','Legal capacity'],
  ['الشخص الاعتباري','Legal person'],['الموطن','Domicile'],
  ['العطلة الرسمية','Official holiday'],['يوم العمل','Working day'],
  ['الجلسة','Hearing / Session'],['تأجيل الجلسة','Adjournment'],
  ['قلم الكتاب','Court clerk’s office'],['الجدول','Cause list'],
  ['الطعن للمصلحة القانون','Appeal in the interest of the law']
];

/* العطلات الرسمية الثابتة في مصر (تاريخ ميلادي ثابت) */
var HOLIDAYS = [
  ['01-07','عيد الميلاد المجيد','ثابت'],
  ['01-25','عيد الشرطة وثورة ٢٥ يناير','ثابت'],
  ['04-25','عيد تحرير سيناء','ثابت'],
  ['05-01','عيد العمال','ثابت'],
  ['06-30','ثورة ٣٠ يونيو','ثابت'],
  ['07-23','ثورة ٢٣ يوليو','ثابت'],
  ['10-06','عيد القوات المسلحة','ثابت'],
  ['01-01','رأس السنة الميلادية','ثابت'],
  ['--','عيد الفطر (٣ أيام)','متغير — هجري'],
  ['--','يوم عرفة وعيد الأضحى (٤ أيام)','متغير — هجري'],
  ['--','رأس السنة الهجرية','متغير — هجري'],
  ['--','المولد النبوي','متغير — هجري'],
  ['--','شم النسيم','متغير — قبطي'],
  ['--','عيد القيامة المجيد','متغير — قبطي']
];

window.QCONTENT2 = { forms: FORMS3, glossary: GLOSSARY, holidays: HOLIDAYS, arNum: arNum };
})();
