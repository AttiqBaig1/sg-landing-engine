(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = document.getElementById('app');
  if (!window.SG_NICHES) return;

  async function start() {
    let q = new URLSearchParams(location.search);
    if (!q.get('n') && !q.get('s')) {
      const slug = decodeURIComponent(location.pathname.replace(/\/+$/, '').split('/').pop() || '').replace(/\.html$/, '');
      if (slug && slug !== 'site' && slug !== window.SG_ROOT_NAME) {
        app.innerHTML = '<div class="boot"><span></span><p>Loading…</p></div>';
        const data = window.SGStore ? await window.SGStore.load(slug) : null;
        if (!data) { notFound(); return; }
        q = new URLSearchParams(data);
      }
    }
    render(q);
  }

  function notFound() {
    document.title = 'Page not found';
    app.innerHTML = '<div class="boot nf"><h1>Page not found</h1><p>This link is not active. Please check the address.</p></div>';
  }

  function build(q, pageUrl) {
    const get = (k, d = '') => (q.get(k) || d).trim();
    const nicheKey = get('s', 'plumbing').toLowerCase();
    const N = window.SG_NICHES[nicheKey] || window.SG_NICHES.plumbing;
    const name = get('n', 'Your Business Name');
    const digits = v => v.replace(/\D/g, '');
    const sgNum = v => { let d = digits(v); if (d.startsWith('65') && d.length === 10) d = d.slice(2); return d; };
    const phone = sgNum(get('p', '91234567'));
    const wa = sgNum(get('w')) || phone;
    const prettyPhone = phone.length === 8 ? `+65 ${phone.slice(0, 4)} ${phone.slice(4)}` : (phone ? '+' + phone : '');
    const telHref = phone.length === 8 ? `tel:+65${phone}` : `tel:${phone}`;
    const waNum = wa.length === 8 ? '65' + wa : wa;
    const town = get('t');
    const loc = town || 'Singapore';
    const locLong = town ? `${town}, Singapore` : 'Singapore';
    const address = get('a', locLong);
    const years = get('y'), rating = get('r'), reviews = get('rc'), licence = get('l'), email = get('e');
    const hours = get('h', 'Mon to Sun, 8am to 9pm');
    const tagline = get('hl', N.headline);
    const P = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=${w}`;
    const ph = N.photos, pic = i => ph[i % ph.length];
    const waLink = msg => `https://wa.me/${waNum}?text=${encodeURIComponent(msg || `Hi ${name}, I would like a free quote for ${N.label.toLowerCase()} service in ${loc}.`)}`;
    const ic = n => `<i data-lucide="${n}"></i>`;
    const money = v => v == null ? 'Free quote' : `From <b>S$${Number(v).toLocaleString('en-SG')}</b>`;
    const eb = (icon, t) => `<span class="eb">${ic(icon)} ${t}</span>`;
    const towns = window.SG_TOWNS;
    const nearby = town ? [town, ...towns.filter(t => t !== town)] : towns.slice();
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

    /* SEO */
    const title = `${name} | ${N.trade} in ${locLong} | Free Quotes`;
    const desc = `${name}: ${N.trade.toLowerCase()} in ${locLong}. ${N.sub}`.slice(0, 158);
    const ld = [{
      '@context': 'https://schema.org', '@type': 'LocalBusiness', name, description: N.sub, telephone: phone.length === 8 ? '+65' + phone : phone, url: pageUrl || undefined,
      address: { '@type': 'PostalAddress', streetAddress: address, addressLocality: town || 'Singapore', addressCountry: 'SG' },
      areaServed: nearby.slice(0, 15).map(t => ({ '@type': 'Place', name: t + ', Singapore' })), openingHours: hours, image: P(ph[0], 1200),
      ...(email ? { email } : {}),
      ...(rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating, reviewCount: reviews || '1' } } : {}),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: `${N.label} services`, itemListElement: N.services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[1], areaServed: locLong } })) },
    }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: N.faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }];

    const stats = [
      rating ? [`${rating}<small>★</small>`, reviews ? `${reviews} Google reviews` : 'Google rating'] : ['S$0', 'Quote and inspection call'],
      years ? [`${years}<small>+</small>`, 'Years in Singapore'] : ['7', 'Days a week'],
      [`${towns.length}<small>+</small>`, 'Areas covered island-wide'],
      [N.emergency ? '24/7' : 'Same', N.emergency ? 'Urgent call-outs' : 'Day slots available'],
    ];
    const promise = [
      ['receipt', 'Fixed, written quote', 'You see the full price on WhatsApp before any work starts. No surprises on the bill.'],
      ['clock', 'We turn up on time', 'You get a confirmed time slot, and a message when our team is on the way.'],
      ['sparkles', 'Clean, careful work', 'We protect your floors and furniture, and leave the place as tidy as we found it.'],
      [licence ? 'shield-check' : 'message-circle', licence || 'Real people, fast replies', licence ? 'Registered and qualified for the work we do.' : 'WhatsApp or call and a real person answers, usually within minutes.'],
    ];
    const steps = [
      ['camera', 'Send a photo', 'WhatsApp us a photo of the job and your postal code.'],
      ['receipt', 'Get your quote', 'We reply with a clear price and the earliest slot.'],
      ['calendar-check', 'We arrive on time', 'Our team comes with the right tools and parts.'],
      ['circle-check', 'Pay when happy', 'Check the work first, then pay by PayNow or cash.'],
    ];

    const html = `
    <div class="util"><div class="wrap">
      <a href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>
      <span class="hm">${ic('map-pin')} ${esc(locLong)}</span>
      <span class="hm">${ic('clock')} ${esc(hours)}</span>
      <span class="ur"><i class="dot"></i> ${N.emergency ? 'Taking urgent jobs now' : 'Booking slots this week'}</span>
    </div></div>

    <header class="hdr"><div class="wrap">
      <a class="logo" href="#top"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(N.trade)} · ${esc(loc)}</em></span></a>
      <nav aria-label="Main"><a href="#services">Services</a><a href="#about">About</a><a href="#areas">Areas</a><a href="#faq">FAQ</a><a href="#contact">Contact</a></nav>
      <a class="hcall hm" href="${telHref}"><span class="hci">${ic('phone')}</span><span><em>Call us</em><b>${esc(prettyPhone)}</b></span></a>
      <a class="btn p" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} <span>Free Quote</span></a>
    </div></header>

    <section class="hero" id="top">
      <div class="glow g1"></div><div class="glow g2"></div><div class="grid-bg"></div>
      <div class="wrap hg">
        <div class="hc">
          <nav class="crumb" aria-label="Breadcrumb"><a href="#top">Home</a> ${ic('chevron-right')} <span>${esc(loc)} ${esc(N.trade)}</span></nav>
          ${eb(N.emergency ? 'zap' : N.icon, N.emergency ? `Fast ${esc(N.label)} response` : `Trusted ${esc(N.label)} in ${esc(loc)}`)}
          <h1 class="${(N.kw || N.trade).length > 13 ? 'lg' : ''}"><span class="k">${esc(N.kw || N.trade)}</span> <span class="l">in ${esc(locLong)}</span></h1>
          <p class="tag">${esc(tagline)}</p>
          <p class="lead">${esc(N.sub)}</p>
          <div class="cta">
            <a class="btn p lg" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Get a Free Quote</a>
            <a class="btn o lg" href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>
          </div>
          <ul class="ticks">${[licence || 'Experienced team', 'Written quote first', 'HDB, condo and landed'].map(t => `<li>${ic('circle-check')} ${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="hv">
          <div class="hph"><img src="${P(ph[0], 1100)}" alt="${esc(N.trade)} in ${esc(loc)}" fetchpriority="high"></div>
          <div class="fc f1"><span class="fci wa">${ic('message-circle')}</span><span><b>Quote on WhatsApp</b><em>Usually replies in minutes</em></span></div>
          <div class="fc f2">${rating ? `<span class="stars">★★★★★</span><b class="big">${esc(rating)}</b><em>${reviews ? esc(reviews) + ' Google reviews' : 'Google rating'}</em>` : `<span class="fci">${ic('badge-check')}</span><span><b>Upfront pricing</b><em>No hidden charges</em></span>`}</div>
          <div class="fc f3"><span class="fci">${ic(N.services[0][0])}</span><span><em>Most booked</em><b>${esc(N.services[0][1])}</b></span></div>
        </div>
      </div>
      <div class="wrap"><div class="stats">${stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div></div>
    </section>

    <section class="sec light" id="services"><div class="wrap">
      <div class="sh">${eb('wrench', `Services in ${esc(loc)}`)}<h2>${esc(N.label)} Services in ${esc(locLong)}</h2><p>Everything we do, explained plainly, for homes and businesses across <b>${esc(loc)}</b> and all of Singapore.</p></div>
      <div class="svc">${N.services.map((s, i) => `
        <article class="card">
          <div class="cimg"><img src="${P(pic(i + 1), 700)}" alt="${esc(s[1])} in ${esc(loc)}" loading="lazy"><span class="si">${ic(s[0])}</span></div>
          <div class="cb"><h3>${esc(s[1])} in ${esc(loc)}</h3><p>${esc(s[2])}</p>
          <div class="cf"><span class="pr">${money(s[3])}</span><a href="${waLink(`Hi ${name}, I would like a free quote for ${s[1]} in ${loc}.`)}" target="_blank" rel="noopener" aria-label="Get a quote for ${esc(s[1])}">Get quote ${ic('arrow-up-right')}</a></div></div>
        </article>`).join('')}</div>
      <p class="note">Indicative starting prices. Your final price is confirmed in a written quote before any work begins.</p>
    </div></section>

    <section class="sec" id="about"><div class="wrap ab">
      <div class="abv">
        <img class="a1" src="${P(pic(2), 900)}" alt="${esc(N.trade)} at work in ${esc(loc)}" loading="lazy">
        <img class="a2" src="${P(pic(3), 600)}" alt="${esc(N.label)} job in Singapore" loading="lazy">
        <div class="abb"><b>${years ? esc(years) + '+' : initials}</b><em>${years ? 'Years serving Singapore' : esc(name)}</em></div>
      </div>
      <div>
        ${eb('users', 'About us')}
        <h2>Your Local ${esc(N.trade)} in ${esc(loc)}</h2>
        <p class="pl">${esc(name)} looks after homes and businesses in ${esc(loc)} and across Singapore${years ? ` for over ${esc(years)} years` : ''}, from HDB flats and condos to landed homes, shops and offices.</p>
        <div class="prom">${promise.map(p => `<div><span>${ic(p[0])}</span><div><h3>${esc(p[1])}</h3><p>${esc(p[2])}</p></div></div>`).join('')}</div>
        <a class="btn p" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Chat With Us Now</a>
      </div>
    </div></section>

    ${N.emergency ? `<section class="sos"><div class="wrap"><span class="pulse"></span><div><h2>Urgent ${esc(N.label)} Problem in ${esc(loc)}?</h2><p>Call now and we will tell you the fastest time we can reach you.</p></div><a class="btn w lg" href="${telHref}">${ic('phone')} Call ${esc(prettyPhone)}</a></div></section>` : ''}

    <section class="sec" id="work"><div class="wrap">
      <div class="sh">${eb('camera', 'Our work')}<h2>${esc(N.label)} Work in ${esc(loc)} &amp; Around Singapore</h2><p>The kind of jobs our team handles every week.</p></div>
      <div class="bento">${[0, 1, 2, 3].map(i => `<figure class="b${i}"><img src="${P(pic(i + 2), i === 0 ? 1100 : 700)}" alt="${esc(N.services[i % N.services.length][1])} in ${esc(i === 0 ? loc : nearby[i] || 'Singapore')}" loading="lazy"><figcaption><em>${esc(i === 0 ? loc : nearby[i] || 'Singapore')}</em><h3>${esc(N.services[i % N.services.length][1])}</h3></figcaption></figure>`).join('')}</div>
    </div></section>

    <section class="sec light" id="how"><div class="wrap">
      <div class="sh">${eb('calendar-check', 'How it works')}<h2>How to Book a ${esc(N.trade)} in ${esc(loc)}</h2><p>Four simple steps, all on WhatsApp. Most customers are booked in under 10 minutes.</p></div>
      <ol class="steps">${steps.map((s, i) => `<li><span class="sic">${ic(s[0])}</span><span class="sn">Step ${i + 1}</span><h3>${s[1]}</h3><p>${s[2]}</p></li>`).join('')}</ol>
    </div></section>

    <section class="sec" id="areas"><div class="wrap ar">
      <div>
        ${eb('map', 'Service areas')}
        <h2>${esc(N.trade)} Serving ${esc(loc)} &amp; All of Singapore</h2>
        <p class="pl">Same team and the same clear pricing wherever you are on the island. Don't see your area? Just ask.</p>
        <a class="btn o" href="${waLink(`Hi ${name}, do you cover my area?`)}" target="_blank" rel="noopener">${ic('map-pin')} Check my area</a>
      </div>
      <div class="chips">${nearby.map(t => `<span class="${t === town ? 'on' : ''}">${ic('map-pin')} ${t}</span>`).join('')}</div>
    </div></section>

    ${rating ? `<section class="sec"><div class="wrap"><div class="rv"><div><span class="stars">★★★★★</span><h2>Rated ${esc(rating)}★ by ${esc(loc)} Customers</h2><p>${reviews ? esc(reviews) + ' reviews on Google. ' : ''}See what customers say about ${esc(name)}.</p></div><a class="btn w" href="https://www.google.com/search?q=${encodeURIComponent(name + ' Singapore reviews')}" target="_blank" rel="noopener">${ic('star')} Read Google Reviews</a></div></div></section>` : ''}

    <section class="sec light" id="faq"><div class="wrap fq">
      <div>${eb('circle-help', 'FAQ')}<h2>${esc(N.trade)} Questions — ${esc(locLong)}</h2><p class="pl">Can't find your answer? Send us a WhatsApp and we will reply quickly.</p><a class="btn p" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Ask a Question</a></div>
      <div class="qa">${N.faqs.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary><h3>${esc(f[0])}</h3><span class="pm">${ic('plus')}</span></summary><p>${esc(f[1])}</p></details>`).join('')}</div>
    </div></section>

    <section class="band"><div class="bimg" style="background-image:url('${P(pic(1), 1800)}')"></div><div class="wrap">
      <h2>${esc(tagline)}</h2>
      <p>Free quote on WhatsApp, serving ${esc(loc)} and all of Singapore.</p>
      <div class="cta c"><a class="btn w lg" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Get a Free Quote</a><a class="btn o lg" href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a></div>
    </div></section>

    <section class="sec" id="contact"><div class="wrap ct">
      <div>
        ${eb('phone', 'Contact us')}
        <h2>Get a Free Quote in <span>${esc(locLong)}</span></h2>
        <p class="pl">Fill in the form and it opens WhatsApp with your details for a <b>free, no-obligation quote</b>.</p>
        <div class="ci"><span>${ic('phone')}</span><div><em>Call or WhatsApp</em><a href="${telHref}">${esc(prettyPhone)}</a></div></div>
        ${email ? `<div class="ci"><span>${ic('mail')}</span><div><em>Email</em><a href="mailto:${esc(email)}">${esc(email)}</a></div></div>` : ''}
        <div class="ci"><span>${ic('map-pin')}</span><div><em>Address</em><b>${esc(address)}</b></div></div>
        <div class="ci"><span>${ic('clock')}</span><div><em>Business hours</em><b>${esc(hours)}</b></div></div>
      </div>
      <form class="quote" id="quote">
        <div class="qh"><h3>Request your free quote</h3><p>Takes 30 seconds</p></div>
        <div class="two"><label>Name<input name="nm" required placeholder="Sarah Tan" autocomplete="name"></label><label>Phone<input name="ph" required placeholder="9123 4567" inputmode="tel" autocomplete="tel"></label></div>
        <div class="two"><label>Area<select name="ar"><option value="">Select area</option>${towns.map(t => `<option ${t === town ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>Service<select name="sv">${N.services.map(s => `<option>${esc(s[1])}</option>`).join('')}<option>Something else</option></select></label></div>
        <label>When do you need it?<select name="wh"><option>As soon as possible</option><option>Today</option><option>Tomorrow</option><option>This week</option><option>Just want a price</option></select></label>
        <label>Tell us about the job<textarea name="dt" rows="3" placeholder="Describe what you need…"></textarea></label>
        <button class="btn p full lg" type="submit">${ic('message-circle')} Send on WhatsApp</button>
        <p class="qn">${ic('lock')} No obligation. Your details only go to ${esc(name)}.</p>
      </form>
    </div>
    <div class="wrap"><iframe class="map" title="Map of ${esc(name)}" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(/singapore/i.test(address) ? address : address + ', Singapore')}&output=embed"></iframe></div>
    </section>

    <footer class="ft"><div class="wrap fg">
      <div><a class="logo" href="#top"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(N.trade)} · ${esc(loc)}</em></span></a><p>${esc(N.trade)} in ${esc(locLong)}. ${esc(N.sub)}</p></div>
      <div><h3>Services</h3>${N.services.map(s => `<a href="#services">${esc(s[1])}</a>`).join('')}</div>
      <div><h3>Service Areas</h3>${nearby.slice(0, 6).map(t => `<a href="#areas">${t}</a>`).join('')}</div>
      <div><h3>Contact</h3><a href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>${email ? `<a href="mailto:${esc(email)}">${ic('mail')} ${esc(email)}</a>` : ''}<span>${ic('map-pin')} ${esc(address)}</span><span>${ic('clock')} ${esc(hours)}</span></div>
    </div><div class="wrap copy">© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.</div></footer>

    <a class="fwa" href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(name)}">${ic('message-circle')}</a>
    <div class="mbar"><a href="${telHref}">${ic('phone')} Call</a><a class="w" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} WhatsApp Quote</a></div>`;

    return { title, desc, ld, html, accent: N.accent, name, waNum, slugName: name };
  }

  function render(q) {
    const P = build(q, location.href.split('?')[0]);
    document.title = P.title;
    document.querySelector('meta[name=description]').setAttribute('content', P.desc);
    document.documentElement.style.setProperty('--a', P.accent);
    P.ld.forEach(o => { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(o); document.head.appendChild(s); });
    app.innerHTML = P.html;
    if (window.lucide) window.lucide.createIcons();
    bindQuote(document, P.name, P.waNum);
  }

  function bindQuote(root, name, waNum) {
    const f0 = root.getElementById ? root.getElementById('quote') : root.querySelector('#quote');
    if (!f0) return;
    f0.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const lines = [`Hi ${name}, I would like a free quote.`, `Name: ${f.get('nm')}`, `Phone: ${f.get('ph')}`, `Service: ${f.get('sv')}`, f.get('ar') ? `Area: ${f.get('ar')}` : '', `When: ${f.get('wh')}`, f.get('dt') ? `Details: ${f.get('dt')}` : ''].filter(Boolean);
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    });
  }

  window.SGPage = { build };
  if (!window.SG_NO_AUTORUN) start();
})();
