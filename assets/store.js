/* Saves and loads business pages by slug, with no account or token.
   Each page is stored in two free services so one being down never breaks a link:
   1. textdb.online  key  sgl_<slug>  -> the data as JSON
   2. v.gd           name sg_<slug>   -> the full long link (backup)  */
(function () {
  const TDB_READ = 'https://textdb.online/';
  const TDB_WRITE = 'https://api.textdb.online/update/';
  const SLUG_MAX = 27; // v.gd name limit is 30, minus "sg_"
  const tdbKey = s => 'sgl_' + s.replace(/-/g, '_');
  const vgdKey = s => 'sg_' + s.replace(/-/g, '_');
  const slugify = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const fit = (slug, room = 0) => { const max = SLUG_MAX - room; if (slug.length <= max) return slug; const c = slug.slice(0, max); return c.includes('-') ? c.slice(0, c.lastIndexOf('-')) : c; };
  const timeout = (p, ms, fb) => Promise.race([p, new Promise(r => setTimeout(() => r(fb), ms))]);
  const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && String(v).trim() !== '').map(([k, v]) => [k, String(v).trim()]));
  const same = (a, b) => JSON.stringify(Object.entries(clean(a)).sort()) === JSON.stringify(Object.entries(clean(b)).sort());

  const jsonp = (url, ms = 8000) => new Promise(resolve => {
    const cb = 'sgl' + Math.random().toString(36).slice(2);
    const s = document.createElement('script'); let fin = false;
    const done = v => { if (fin) return; fin = true; try { delete window[cb]; } catch (e) {} s.remove(); resolve(v); };
    window[cb] = done; s.src = `${url}&callback=${cb}`; s.onerror = () => done(null);
    document.head.appendChild(s); setTimeout(() => done(null), ms);
  });

  async function readTdb(slug) {
    try {
      const r = await timeout(fetch(`${TDB_READ}${tdbKey(slug)}?t=${Date.now()}`, { cache: 'no-store' }), 8000, null);
      if (!r || !r.ok) return null;
      const t = (await r.text()).trim();
      if (!t.startsWith('{')) return null;
      const o = JSON.parse(t); return o && o.n && o.s ? o : null;
    } catch (e) { return null; }
  }
  async function readVgd(slug) {
    if (slug.length > SLUG_MAX) return null;
    const r = await jsonp(`https://v.gd/forward.php?format=json&shorturl=${vgdKey(slug)}`);
    if (!r || typeof r.url !== 'string') return null;
    try { const o = Object.fromEntries(new URL(r.url.replace(/&amp;/g, '&')).searchParams.entries()); return o.n && o.s ? o : null; } catch (e) { return null; }
  }
  const first = ps => new Promise(res => { let left = ps.length; ps.forEach(p => p.then(v => { if (v) res(v); else if (--left === 0) res(null); }).catch(() => { if (--left === 0) res(null); })); });
  const load = slug => { slug = slugify(slug); return slug ? first([readTdb(slug), readVgd(slug)]) : Promise.resolve(null); };

  async function writeTdb(slug, data) {
    try {
      const r = await timeout(fetch(`${TDB_WRITE}?key=${tdbKey(slug)}&value=${encodeURIComponent(JSON.stringify(clean(data)))}`), 10000, null);
      if (!r || !r.ok) return false;
      const j = await r.json().catch(() => null); return !!(j && j.status === 1);
    } catch (e) { return false; }
  }
  async function writeVgd(slug, longUrl) {
    for (let i = 0; i < 2; i++) {
      const r = await jsonp(`https://v.gd/create.php?format=json&url=${encodeURIComponent(longUrl)}&shorturl=${vgdKey(slug)}`);
      if (r && r.shorturl) return 'ok';
      if (r && r.errorcode === 2) return 'taken';
      if (r && r.errorcode === 3) { await new Promise(t => setTimeout(t, 4000)); continue; }
      return 'down';
    }
    return 'down';
  }

  /* Saves a page. Same name used by a different business -> name-2, name-3 ... Same data -> same link. */
  async function save(data, longUrl) {
    const base = fit(slugify(data.n) || 'business', 3);
    for (let i = 1; i <= 30; i++) {
      const slug = i === 1 ? base : `${base}-${i}`;
      const ex = await load(slug);
      if (ex) { if (same(ex, data)) return { slug, status: 'same' }; continue; }
      const [v, t] = await Promise.all([writeVgd(slug, longUrl), writeTdb(slug, data)]);
      if (v === 'taken') continue;
      if (v === 'ok' || t) return { slug, status: i === 1 ? 'new' : 'renamed' };
      return { slug: '', status: 'error' };
    }
    return { slug: '', status: 'error' };
  }

  window.SGStore = { load, save, slugify };
})();
