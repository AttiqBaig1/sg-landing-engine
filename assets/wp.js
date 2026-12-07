/* Publishes a landing page to the user's WordPress site as a page (REST API + Application Password).
   The page is one "Custom HTML" block: CSS scoped under #sgl-root so the theme cannot break it,
   icons as inline SVG, and a tiny script for the WhatsApp quote form. */
(function () {
  const LS = 'sgl-wp';
  const wp = { ok: false, base: '', auth: '', mode: 'pretty', template: '' };
  let cssText = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- CSS scoping (same idea as the USA engine) */
  function scopeCss(css, W) {
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const map = sel => {
      const s = sel.trim();
      if (!s || s.startsWith(W)) return s;
      if (['body', 'html', ':root', 'html body'].includes(s)) return W;
      if (s === '*') return `${W} *`;
      for (const r of ['html body ', 'body ', 'html ']) if (s.startsWith(r)) return `${W} ${s.slice(r.length)}`;
      return `${W} ${s}`;
    };
    let out = '', depth = 0, i = 0, kf = null; const n = css.length;
    while (i < n) {
      if (depth === 0) {
        const br = css.indexOf('{', i); if (br === -1) { out += css.slice(i); break; }
        const chunk = css.slice(i, br).trim();
        if (!chunk || chunk.startsWith('@')) { if (chunk.startsWith('@keyframes')) kf = 1; out += css.slice(i, br) + '{'; depth = 1; i = br + 1; continue; }
        out += chunk.split(',').map(map).join(',') + '{'; depth = 1; i = br + 1;
      } else {
        const cl = css.indexOf('}', i), op = css.indexOf('{', i);
        if (op !== -1 && op < cl) {
          const ch = css.slice(i, op).trim();
          if (kf !== null || !ch || ch.startsWith('@')) out += css.slice(i, op) + '{';
          else out += ch.split(',').map(map).join(',') + '{';
          depth++; i = op + 1; continue;
        }
        if (cl === -1) { out += css.slice(i); break; }
        out += css.slice(i, cl) + '}'; depth--; i = cl + 1;
        if (kf !== null && depth < kf) kf = null;
      }
    }
    return out;
  }

  /* ---------- <i data-lucide> -> inline <svg> */
  const pascal = n => n.replace(/(^|-)([a-z0-9])/g, (m, a, b) => b.toUpperCase());
  function iconsToSvg(html) {
    const L = window.lucide; if (!L) return html;
    return html.replace(/<i data-lucide="([a-z0-9-]+)"><\/i>/g, (m, n) => {
      const ic = L.icons[pascal(n)]; if (!ic) return '';
      const el = L.createElement(ic); el.setAttribute('class', 'lucide'); el.setAttribute('aria-hidden', 'true'); return el.outerHTML;
    });
  }

  const EXTRA = W => `${W}{width:100vw;max-width:100vw;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);position:relative}${W} a{text-decoration:none}${W} h1,${W} h2,${W} h3{color:inherit;text-transform:none}${W} .light h1,${W} .light h2,${W} .light h3{color:var(--ink)}${W} ul,${W} ol{margin:0}${W} img:not(.a2){border:0;box-shadow:none;margin:0}${W} p{margin-bottom:0}${W} .hdr{top:0}`;
  const GH = 'https://attiqbaig1.github.io/sg-landing-engine/';
  async function getCss() {
    if (cssText) return cssText;
    const r = await fetch('assets/site.css?v=' + Date.now()); cssText = await r.text(); return cssText;
  }

  async function buildContent(params, pageUrl) {
    const P = window.SGPage.build(new URLSearchParams(params), pageUrl);
    const v = 'v=6';
    const script = `<script>(function(){var f=document.querySelector('#sgl-root #quote');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(f),g=function(k){return d.get(k)||''};var l=['Hi '+${JSON.stringify(P.name)}+', I would like a free quote.','Name: '+g('nm'),'Phone: '+g('ph'),'Service: '+g('sv'),g('ar')?'Area: '+g('ar'):'','When: '+g('wh'),g('dt')?'Details: '+g('dt'):''].filter(Boolean);window.open('https://wa.me/${P.waNum}?text='+encodeURIComponent(l.join('\\n')),'_blank','noopener')});})();<\/script>`;
    const icons = `<script src="${GH}assets/lucide.min.js"><\/script><script>window.lucide&&lucide.createIcons();<\/script>`;
    const ld = P.ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}<\/script>`).join('');
    const head = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap"><link rel="stylesheet" href="${GH}assets/wp.css?${v}">`;
    const body = `<div id="sgl-root" class="sgl-site" style="--a:${P.accent}">${head}${P.html}${ld}${icons}${script}</div>`;
    return { title: P.name, desc: P.desc, content: `<!-- wp:html -->\n${body}\n<!-- /wp:html -->` };
  }

  /* ---------- REST */
  const endpoint = (path, query) => {
    const q = query ? new URLSearchParams(query).toString() : '';
    return wp.mode === 'pretty' ? `${wp.base}/wp-json/${path}${q ? '?' + q : ''}` : `${wp.base}/?rest_route=/${path}${q ? '&' + q : ''}`;
  };
  async function wpFetch(path, opts = {}, query) {
    let last = null;
    for (let a = 0; a < 3; a++) {
      if (a) await sleep(6000 * a);
      try {
        const r = await fetch(endpoint(path, query), { ...opts, headers: { Authorization: wp.auth, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
        if ([429, 502, 503, 504].includes(r.status) && a < 2) continue;
        let body = null; try { body = await r.json(); } catch (e) {}
        return { r, body };
      } catch (e) { last = e; }
    }
    throw last || new Error('network');
  }
  function explain(err, r, body) {
    if (err) return 'Site tak pahunch nahi saka. URL check karein (https:// ke saath), ya koi security plugin REST API rok raha hai.';
    if (r.status === 401 || r.status === 403) return `HTTP ${r.status}: username ya Application Password galat hai (normal login password yahan nahi chalta).`;
    if (r.status === 404) return 'HTTP 404: is site par WordPress REST API nahi mila. URL check karein.';
    if ([429, 502, 503, 504].includes(r.status)) return `HTTP ${r.status}: WordPress server abhi busy hai. Thori der baad dobara try karein.`;
    return `HTTP ${r.status}: ${(body && body.message) || 'WordPress error'}`;
  }

  async function connect(url, user, pass, template, remember) {
    url = url.trim().replace(/\/+$/, '');
    if (!url || !user || !pass) return { ok: false, msg: 'Site URL, username aur Application Password teeno bharein.' };
    wp.base = /^https?:\/\//i.test(url) ? url : 'https://' + url;
    wp.auth = 'Basic ' + btoa(unescape(encodeURIComponent(user.trim() + ':' + pass.trim())));
    wp.template = (template || '').trim();
    let res = null, err = null;
    for (const m of ['pretty', 'plain']) {
      wp.mode = m;
      try { res = await wpFetch('wp/v2/users/me', {}, { context: 'edit' }); err = null; } catch (e) { err = e; res = null; }
      if (res && (res.r.ok || res.r.status === 401 || res.r.status === 403)) break;
    }
    wp.ok = !!(res && res.r.ok);
    try { if (wp.ok && remember) localStorage.setItem(LS, JSON.stringify({ url, user, pass, template: wp.template })); else if (!remember) localStorage.removeItem(LS); } catch (e) {}
    return wp.ok ? { ok: true, msg: `Connected: ${wp.base.replace(/^https?:\/\//, '')} (${(res.body && res.body.name) || user})` } : { ok: false, msg: explain(err, res && res.r, res && res.body) };
  }

  async function findPage(slug) {
    try { const { r, body } = await wpFetch('wp/v2/pages', {}, { slug, status: 'publish,draft,pending,private,future', _fields: 'id,link' }); return r.ok && Array.isArray(body) && body[0] ? body[0] : null; } catch (e) { return null; }
  }

  /* Publishes (or updates, if the same slug exists) one page. Returns {ok, link, msg}. */
  async function publish(params, slug) {
    if (!wp.ok) return { ok: false, msg: 'WordPress connect nahi hai.' };
    try {
      const url = `${wp.base}/${slug}/`;
      const c = await buildContent(params, url);
      const payload = { title: c.title, slug, status: 'publish', content: c.content, excerpt: c.desc };
      if (wp.template) payload.template = wp.template;
      const ex = await findPage(slug);
      const { r, body } = await wpFetch(ex ? `wp/v2/pages/${ex.id}` : 'wp/v2/pages', { method: 'POST', body: JSON.stringify(payload) });
      if ((r.status === 200 || r.status === 201) && body) return { ok: true, link: body.link || url, msg: ex ? 'Updated' : 'Published' };
      return { ok: false, msg: explain(null, r, body) };
    } catch (e) { return { ok: false, msg: explain(e) }; }
  }

  const saved = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } };
  window.SGWP = { _scopeCss: scopeCss, _extra: W => EXTRA(W), connect, publish, saved, get ok() { return wp.ok; }, get host() { return wp.base.replace(/^https?:\/\//, ''); }, buildContent };
})();
