/* Runs on WordPress pages made by SG Landing Engine: icons, Google schema and the WhatsApp quote form.
   Kept out of the page content on purpose: WordPress scans content for [shortcodes], and big inline
   JSON/JS full of brackets can crash PHP on shared hosting. */
(function () {
  var r = document.getElementById('sgl-root'); if (!r) return;
  if (window.lucide) window.lucide.createIcons();
  var ld = r.getAttribute('data-ld');
  if (ld) { try { JSON.parse(decodeURIComponent(escape(atob(ld)))).forEach(function (o) { var s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(o); document.head.appendChild(s); }); } catch (e) {} }
  var f = r.querySelector('#quote'), name = r.getAttribute('data-name') || '', wa = r.getAttribute('data-wa') || '';
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f), g = function (k) { return d.get(k) || ''; };
    var l = ['Hi ' + name + ', I would like a free quote.', 'Name: ' + g('nm'), 'Phone: ' + g('ph'), 'Service: ' + g('sv'), g('ar') ? 'Area: ' + g('ar') : '', 'When: ' + g('wh'), g('dt') ? 'Details: ' + g('dt') : ''].filter(Boolean);
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
