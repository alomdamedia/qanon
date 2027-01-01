/* قانوني — pdf.js : تصدير مستند كنص على canvas ← PDF/PNG ← مشاركة */
(function () {
'use strict';
function Q(){ return window.QANON || {}; }
function esc(s){ return Q().esc ? Q().esc(s) : String(s==null?'':s); }

var W = 1240, H = 1754; /* A4 عند 150dpi */

function wrapLines(ctx, text, maxW){
  var words = String(text).split(/\s+/), lines = [], cur = '';
  words.forEach(function(w){
    var t = (cur ? cur + ' ' : '') + w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = t;
  });
  if (cur) lines.push(cur);
  return lines;
}
function stripTags(s){
  return String(s || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/* doc = {title, meta:[], blocks:[], sig:[]} */
function renderCanvas(doc){
  var cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  var g = cv.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  g.direction = 'rtl'; g.textAlign = 'right';
  var x = W - 90, y = 150, maxW = W - 180;

  g.fillStyle = '#123a5e'; g.font = 'bold 46px "Noto Naskh Arabic", serif';
  var title = stripTags(doc.title || 'مستند');
  g.fillText(title, x, y); y += 60;

  g.fillStyle = '#333'; g.font = '26px sans-serif';
  (doc.meta || []).forEach(function(m){
    wrapLines(g, stripTags(m), maxW).forEach(function(l){ g.fillText(l, x, y); y += 34; });
  });
  y += 20;
  g.strokeStyle = '#d8d2c4'; g.beginPath(); g.moveTo(W - 90, y); g.lineTo(90, y); g.stroke(); y += 50;

  g.fillStyle = '#15202b'; g.font = '30px "Noto Naskh Arabic", serif';
  (doc.blocks || []).forEach(function(b){
    var txt = stripTags(b);
    if (!txt) return;
    var lines = wrapLines(g, txt, maxW);
    lines.forEach(function(l){
      if (y > H - 260) return;
      g.fillText(l, x, y); y += 48;
    });
    y += 18;
  });

  if (doc.sig && doc.sig.length) {
    y = H - 200;
    g.strokeStyle = '#555'; g.fillStyle = '#333'; g.font = '24px sans-serif';
    var each = maxW / doc.sig.length;
    doc.sig.forEach(function(s, i){
      var cx = x - i * each;
      g.beginPath(); g.moveTo(cx, y); g.lineTo(cx - each + 30, y); g.stroke();
      g.fillText(stripTags(s), cx - 10, y + 34);
    });
  }
  return cv;
}

function canvasToBlob(cv, type, q){
  return new Promise(function(res){ cv.toBlob(res, type || 'image/jpeg', q || 0.92); });
}

/* PDF بسيط: صورة JPEG على صفحة A4 */
function buildPdf(jpegBytes, w, h){
  var enc = new TextEncoder();
  var parts = [], offsets = [], len = 0;
  function push(x){ var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
  function obj(n, body){ offsets[n] = len; push(n + ' 0 obj\n' + body + '\nendobj\n'); }
  push('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4] = len;
  push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h +
       ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpegBytes.length + ' >>\nstream\n');
  push(jpegBytes);
  push('\nendstream\nendobj\n');
  var content = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
  obj(5, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
  var xref = len;
  var total = 6;
  var x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
  for (var i = 1; i < total; i++) x += ('0000000000' + offsets[i]).slice(-10) + ' 00000 n \n';
  push(x);
  push('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  var out = new Uint8Array(len), p = 0;
  parts.forEach(function(b){ out.set(b, p); p += b.length; });
  return new Blob([out], {type:'application/pdf'});
}

function inAppBrowser(){
  var u = navigator.userAgent || '';
  if (/WhatsApp/i.test(u)) return 'واتساب';
  if (/FBAN|FBAV|FB_IAB/i.test(u)) return 'فيسبوك';
  if (/Instagram/i.test(u)) return 'إنستجرام';
  return '';
}
function download(blob, name){
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function shareOrDownload(blob, name, caption){
  var app = inAppBrowser();
  if (app) { alert('إنت جوه '+app+'. المشاركة مش بتشتغل هنا — افتح التطبيق في Safari أو Chrome الأول.'); return; }
  var file;
  try { file = new File([blob], name, {type: blob.type}); } catch(e) { file = null; }
  if (file && navigator.canShare && navigator.canShare({files:[file]}) && navigator.share) {
    navigator.share({files:[file], title: name, text: caption || ''}).catch(function(){});
  } else {
    download(blob, name);
    alert('الملف اتنزل على جهازك. افتح واتساب وابعته من «المرفقات» ← «مستند».');
  }
}

/* واجهة: أزرار تحت أي مستند */
function actionsFor(doc, hostId){
  var host = document.getElementById(hostId || 'pdfHost');
  if (!host) return;
  host.innerHTML = '<div class="row" style="margin-top:10px">'+
    '<button class="btn" id="pdfBtn" type="button">تنزيل PDF</button>'+
    '<button class="btn ghost" id="pdfShare" type="button">إرسال على واتساب</button>'+
    '<button class="btn ghost" id="pngBtn" type="button">صورة PNG</button></div>'+
    '<p class="tiny" id="pdfMsg" style="margin-top:6px"></p>';
  var cv = null;
  function ensure(){
    if (!cv) {
      cv = renderCanvas(doc);
      try { if (window.QSIGN && window.QSIGN.overlay) window.QSIGN.overlay(cv); } catch(e){}
    }
    return cv;
  }
  document.getElementById('pdfBtn').onclick = function(){
    var c = ensure();
    canvasToBlob(c, 'image/jpeg', 0.92).then(function(jpeg){
      return jpeg.arrayBuffer();
    }).then(function(buf){
      var blob = buildPdf(new Uint8Array(buf), c.width, c.height);
      download(blob, (doc.title || 'document') + '.pdf');
      document.getElementById('pdfMsg').textContent = 'اتنزل PDF على جهازك.';
    }).catch(function(){ document.getElementById('pdfMsg').textContent = 'تعذر توليد PDF.'; });
  };
  document.getElementById('pdfShare').onclick = function(){
    var c = ensure();
    canvasToBlob(c, 'image/jpeg', 0.92).then(function(jpeg){
      return jpeg.arrayBuffer();
    }).then(function(buf){
      shareOrDownload(buildPdf(new Uint8Array(buf), c.width, c.height), (doc.title || 'document') + '.pdf', doc.title);
    });
  };
  document.getElementById('pngBtn').onclick = function(){
    var c = ensure();
    canvasToBlob(c, 'image/png').then(function(blob){ download(blob, (doc.title || 'document') + '.png'); });
  };
}

window.QPDF = { renderCanvas: renderCanvas, buildPdf: buildPdf, actionsFor: actionsFor, shareOrDownload: shareOrDownload, canvasToBlob: canvasToBlob };
})();
