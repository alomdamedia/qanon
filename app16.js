/* قانوني — app16.js : اسمع — قراءة صوتية عربية لأي محتوى */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }
function arNum(n){ return Q().arNum ? Q().arNum(n) : String(n); }

var supported = (typeof window !== 'undefined') && ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance === 'function');
var voicesCache = [];
function voices(){
  if (!supported) return [];
  try { voicesCache = window.speechSynthesis.getVoices() || []; } catch (e) { voicesCache = []; }
  return voicesCache;
}
function arVoice(){
  var vs = voices();
  for (var i = 0; i < vs.length; i++) if (/^ar/i.test(vs[i].lang || '')) return vs[i];
  for (var j = 0; j < vs.length; j++) if (/arab/i.test(vs[j].name || '')) return vs[j];
  return null;
}
function chunks(text, max){
  max = max || 180;
  var parts = String(text).replace(/\s+/g, ' ').split(/(?<=[.؟!،:؛])\s+/);
  var out = [], cur = '';
  parts.forEach(function (p) {
    if ((cur + ' ' + p).trim().length > max && cur) { out.push(cur.trim()); cur = p; }
    else cur = (cur ? cur + ' ' : '') + p;
  });
  if (cur.trim()) out.push(cur.trim());
  return out.length ? out : [String(text).slice(0, max)];
}

var state = { speaking: false, idx: 0, parts: [], btn: null, status: null };

function stop(){
  try { window.speechSynthesis.cancel(); } catch (e) {}
  state.speaking = false;
  if (state.btn) state.btn.textContent = '🔊 اسمع';
  if (state.status) state.status.textContent = '';
}

function speak(text, btn, status){
  if (!supported) return;
  if (state.speaking) { stop(); return; }
  var v = arVoice();
  if (!v && !voices().length) {
    /* بعض المتصفحات بتحمّل الأصوات بعد أول تفاعل — نستنى لحظة ونحاول تاني */
    try {
      window.speechSynthesis.getVoices();
      setTimeout(function () {
        if (!voices().length && status) status.textContent = 'مفيش أصوات نطق متاحة على الجهاز ده دلوقتي.';
      }, 600);
    } catch (e) {}
  }
  state.parts = chunks(text);
  state.idx = 0;
  state.speaking = true;
  state.btn = btn; state.status = status;
  if (btn) btn.textContent = '⏹ وقف';
  if (status) status.textContent = v ? ('بيقرا بصوت: ' + v.name) : 'بيقرا بالصوت الافتراضي (مفيش صوت عربي مثبّت على الجهاز)';

  function next(){
    if (!state.speaking || state.idx >= state.parts.length) { stop(); return; }
    var u = new SpeechSynthesisUtterance(state.parts[state.idx++]);
    u.lang = v ? v.lang : 'ar-EG';
    if (v) u.voice = v;
    u.rate = 0.95; u.pitch = 1;
    u.onend = function () { if (state.speaking) next(); };
    u.onerror = function (e) {
      var msg = 'القراءة الصوتية مش متاحة على الجهاز ده (' + ((e && e.error) || 'خطأ') + '). جرّب تتأكد من أصوات النطق في إعدادات الجهاز، أو استخدم زرار «مشاركة» واقرا النص.';
      try { window.speechSynthesis.cancel(); } catch (er) {}
      state.speaking = false;
      if (state.btn) state.btn.textContent = '🔊 اسمع';
      if (state.status) state.status.textContent = msg;
    };
    try { window.speechSynthesis.speak(u); } catch (e) { stop(); }
  }
  next();
}

function mount(hostId, getText){
  var host = document.getElementById(hostId);
  if (!host) return;
  if (!supported) {
    host.innerHTML = '<p class="tiny">القراءة الصوتية مش مدعومة في المتصفح ده. جرّب Safari أو Chrome على جهاز أحدث.</p>';
    return;
  }
  host.innerHTML = '<div class="row"><button class="btn ghost" id="' + hostId + '-btn" type="button">🔊 اسمع</button>' +
    '<button class="btn ghost sm" id="' + hostId + '-stop" type="button">إيقاف</button></div>' +
    '<p class="tiny" id="' + hostId + '-st"></p>';
  var btn = document.getElementById(hostId + '-btn');
  var st = document.getElementById(hostId + '-st');
  btn.onclick = function () { speak(getText(), btn, st); };
  document.getElementById(hostId + '-stop').onclick = function () { stop(); if (st) st.textContent = ''; };
  if (!voices().length) {
    try {
      window.speechSynthesis.onvoiceschanged = function () { if (st) st.textContent = ''; };
    } catch (e) {}
  }
}

/* حقن زر السماع في صفحات المحتوى */
function autoMount(){
  var h = location.hash || '';
  if (/^#\/a\//.test(h)) {
    var body = document.querySelector('.art-body'), h1 = document.querySelector('#main h1');
    if (body && !document.getElementById('speakHost')) {
      var host = document.createElement('div');
      host.id = 'speakHost';
      host.className = 'card noprint';
      host.style.marginTop = '10px';
      body.parentNode.insertBefore(host, body);
      mount('speakHost', function () { return (h1 ? h1.textContent + '. ' : '') + body.textContent; });
    }
  } else if (/^#\/sit\//.test(h)) {
    var m = document.querySelector('#main');
    if (m && !document.getElementById('speakHost')) {
      var host2 = document.createElement('div');
      host2.id = 'speakHost'; host2.className = 'card noprint';
      var steps = m.querySelector('.steps');
      if (steps) steps.parentNode.parentNode.parentNode.insertBefore(host2, steps.parentNode.parentNode);
      else m.appendChild(host2);
      mount('speakHost', function () { return m.querySelector('h1').textContent + '. ' + (steps ? steps.textContent : ''); });
    }
  }
}
document.addEventListener('DOMContentLoaded', function () {
  try { autoMount(); } catch (e) {}
  window.addEventListener('hashchange', function () { setTimeout(function () { try { autoMount(); } catch (e) {} }, 120); });
});

window.QSPEAK = {
  supported: supported,
  voices: function () { return voices().map(function (v) { return v.name + ' (' + v.lang + ')'; }); },
  arVoice: function () { var v = arVoice(); return v ? (v.name + ' (' + v.lang + ')') : null; },
  mount: mount, speak: speak, stop: stop, auto: autoMount
};
})();
