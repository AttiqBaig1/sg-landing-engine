(function () {
  const q = new URLSearchParams(location.search);
  const get = (k, d = '') => (q.get(k) || d).trim();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
  const years = get('y');
  const rating = get('r');
  const reviews = get('rc');
  const licence = get('l');
  const hours = get('h', 'Mon to Sun, 8am to 9pm');
  const email = get('e');
  const tagline = get('hl', N.headline);
  const P = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=${w}`;
  const ph = N.photos;
  const waLink = msg => `https://wa.me/${waNum}?text=${encodeURIComponent(msg || `Hi ${name}, I would like a free quote for ${N.label.toLowerCase()} service in ${loc}.`)}`;
  const ic = (n, cls = '') => `<i data-lucide="${n}" class="${cls}"></i>`;
  const money = v => v == null ? 'Free quote' : `From S$${Number(v).toLocaleString('en-SG')}`;
  const eyebrow = (icon, t) => `<span class="eb">${ic(icon)} ${t}</span>`;
  const towns = window.SG_TOWNS;
  const nearby = town ? [town, ...towns.filter(t => t !== town)].slice(0, 15) : towns.slice(0, 15);

  /* SEO: title, description and JSON-LD */
  document.title = `${name} | ${N.trade} in ${locLong} | Free Quotes`;
  const desc = `${name}: ${N.trade.toLowerCase()} in ${locLong}. ${N.sub}`.slice(0, 158);
  document.querySelector('meta[name=description]').setAttribute('content', desc);
  document.documentElement.style.setProperty('--a', N.accent);
  const ld = [{
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name, description: N.sub, telephone: phone.length === 8 ? '+65' + phone : phone,
    address: { '@type': 'PostalAddress', streetAddress: address, addressLocality: town || 'Singapore', addressCountry: 'SG' },
    areaServed: nearby.map(t => ({ '@type': 'Place', name: t + ', Singapore' })), openingHours: hours, image: P(ph[0], 1200),
    ...(email ? { email } : {}),
    ...(rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating, reviewCount: reviews || '1' } } : {}),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: `${N.label} services`, itemListElement: N.services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s[1], areaServed: locLong } })) },
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: N.faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })),
  }];
  ld.forEach(o => { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(o); document.head.appendChild(s); });

  const badges = [licence || 'Experienced team', 'Free quote', N.emergency ? 'Urgent call-outs' : 'Same-day slots', 'Island-wide service'];
  const checks = [licence || 'Trained, experienced team', 'Written quote before work starts', N.emergency ? 'Fast response for urgent jobs' : 'Same-day and weekend slots', 'Clean-up after every job'];
  const steps = [
    ['message-circle', 'Send a WhatsApp', 'Tell us what you need with a photo and your postal code.'],
    ['receipt', 'Get a clear quote', 'We reply with the price and the earliest time slot.'],
    ['calendar-check', 'We come to you', 'Our team arrives on time with the right tools and parts.'],
    ['check', 'Job done', 'You check the work and pay only when you are happy.'],
  ];

  const html = `
  <div class="util"><div class="wrap">
    <a href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>
    ${email ? `<a class="hide-m" href="mailto:${esc(email)}">${ic('send')} ${esc(email)}</a>` : ''}
    <span class="hide-m">${ic('map-pin')} ${esc(locLong)}</span>
    <span class="ur">${ic(N.emergency ? 'zap' : 'clock')} ${N.emergency ? `Urgent ${esc(N.label.toLowerCase())} help` : esc(hours)}</span>
  </div></div>

  <header class="hdr" id="top"><div class="wrap">
    <a class="logo" href="#top"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(N.trade)}</em></span></a>
    <nav aria-label="Main"><a href="#services">Services</a><a href="#about">About</a><a href="#areas">Service Areas</a><a href="#how">How it works</a><a href="#faq">FAQ</a><a href="#contact">Contact</a></nav>
    <a class="hcall hide-m" href="${telHref}"><span class="hci">${ic('phone')}</span><span><em>${N.emergency ? 'Urgent? Call now' : 'Call us'}</em><b>${esc(prettyPhone)}</b></span></a>
    <a class="btn p" href="#contact">Free Quote</a>
  </div></header>

  <section class="hero">
    <div class="hbg" style="background-image:url('${P(ph[0], 2000)}')"></div><div class="hshade"></div>
    <div class="wrap hin">
      <nav class="crumb" aria-label="Breadcrumb"><a href="#top">Home</a> / <span>${esc(loc)} ${esc(N.trade)}</span></nav>
      ${eyebrow(N.emergency ? 'zap' : N.icon, N.emergency ? `Fast ${esc(N.label)} response` : `${esc(N.label)} in ${esc(loc)}`)}
      <h1>${esc(N.trade)} in <span>${esc(locLong)}</span></h1>
      <p class="tag">${esc(tagline)}</p>
      <p class="lead">${esc(N.sub)}</p>
      <div class="cta">
        <a class="btn p lg" href="${waLink()}" target="_blank" rel="noopener">Get Free Quote ${ic('arrow-right')}</a>
        <a class="btn o lg" href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>
      </div>
      <ul class="badges">${badges.map(b => `<li>${ic('badge-check')} ${esc(b)}</li>`).join('')}</ul>
    </div>
  </section>

  <section class="sec" id="services"><div class="wrap">
    <div class="sh">${eyebrow('wrench', `Our services in ${esc(loc)}`)}<h2>${esc(N.label)} Services in ${esc(locLong)}</h2><p>Everything we do, explained plainly, for homes and businesses across <b>${esc(loc)}</b> and all of Singapore.</p></div>
    <div class="svc">${N.services.map(s => `<article class="card"><span class="si">${ic(s[0])}</span><h3>${esc(s[1])} in ${esc(loc)}</h3><p>${esc(s[2])}</p><div class="cf"><span class="pr">${money(s[3])}</span><a href="${waLink(`Hi ${name}, I would like a free quote for ${s[1]} in ${loc}.`)}" target="_blank" rel="noopener">Get a Free Quote ${ic('arrow-right')}</a></div></article>`).join('')}</div>
    <p class="note">Indicative starting prices. Your final price is confirmed in a written quote before any work begins.</p>
  </div></section>

  <section class="sec" id="about"><div class="wrap ab">
    <div class="abph"><img src="${P(ph[1] || ph[0], 1100)}" alt="${esc(N.trade)} at work in ${esc(loc)}" loading="lazy"><span class="frame"></span>
      <div class="abb"><span class="abi">${ic(rating ? 'star' : 'badge-check')}</span><span><b>${rating ? esc(rating) + '★' : (years ? esc(years) + '+' : 'SG')}</b><em>${rating ? 'Customer rated' : years ? 'Years of experience' : 'Local team'}</em></span></div></div>
    <div>
      ${eyebrow('users', 'About us')}
      <h2>Your Local ${esc(N.trade)} in ${esc(loc)}</h2>
      <p>${esc(name)} looks after homes and businesses in ${esc(loc)} and across Singapore${years ? `, with ${esc(years)}+ years of experience` : ''}. We work in HDB flats, condos, landed homes, shops and offices.</p>
      <p>Every job starts with a clear, written quote on WhatsApp, and ends with a tidy site and a customer who knows exactly what was done.</p>
      <ul class="chk">${checks.map(c => `<li>${ic('circle-check')} ${esc(c)}</li>`).join('')}</ul>
      <a class="btn p" href="#contact">Get a Free Quote ${ic('arrow-right')}</a>
    </div>
  </div></section>

  ${N.emergency ? `<section class="sos"><div class="wrap"><span class="pulse"></span><div><h2>Urgent ${esc(N.label)} Problem in ${esc(loc)}?</h2><p>Call now and we will tell you the fastest time we can reach you.</p></div><a class="btn w" href="${telHref}">${ic('phone')} Call ${esc(prettyPhone)}</a></div></section>` : ''}

  <section class="sec" id="areas"><div class="wrap">
    <div class="sh">${eyebrow('map', 'Service areas')}<h2>${esc(N.trade)} Serving ${esc(loc)} &amp; All of Singapore</h2><p>Same team, same clear pricing, wherever you are on the island.</p></div>
    <div class="areas">${nearby.map(t => `<div class="${t === town ? 'on' : ''}"><b>${t}</b><em>${t === town ? 'Main area' : 'We cover'}</em></div>`).join('')}</div>
    <p class="note c">Don't see your area? <a href="${waLink()}" target="_blank" rel="noopener">Message us</a>, we cover all of Singapore.</p>
  </div></section>

  <section class="sec" id="work"><div class="wrap">
    <div class="sh">${eyebrow('camera', 'Our work')}<h2>${esc(N.label)} Work in ${esc(loc)} &amp; Around Singapore</h2><p>The kind of jobs we handle every week.</p></div>
    <div class="proj">${N.services.slice(0, 3).map((s, i) => `<figure><img src="${P(ph[(i + 2) % ph.length], 900)}" alt="${esc(s[1])} in ${esc(loc)}" loading="lazy"><figcaption><em>${esc(N.label)} · ${esc(i === 0 ? loc : nearby[i] || 'Singapore')}</em><h3>${esc(s[1])}</h3><span>${esc(s[2])}</span></figcaption></figure>`).join('')}</div>
  </div></section>

  <section class="sec" id="how"><div class="wrap">
    <div class="sh">${eyebrow('calendar-check', 'How it works')}<h2>How to Book a ${esc(N.trade)} in ${esc(loc)}</h2><p>Four simple steps, all on WhatsApp.</p></div>
    <ol class="steps">${steps.map((s, i) => `<li><span class="sn">0${i + 1}</span><span class="sic">${ic(s[0])}</span><h3>${s[1]}</h3><p>${s[2]}</p></li>`).join('')}</ol>
  </div></section>

  ${rating ? `<section class="sec"><div class="wrap"><div class="rv"><div><span class="st">★★★★★</span><h2>Rated ${esc(rating)}★ by ${esc(loc)} Customers</h2><p>${reviews ? esc(reviews) + ' reviews on Google. ' : ''}Read what our customers say about ${esc(name)}.</p></div><a class="btn p" href="https://www.google.com/search?q=${encodeURIComponent(name + ' Singapore reviews')}" target="_blank" rel="noopener">${ic('star')} Read Our Google Reviews</a></div></div></section>` : ''}

  <section class="sec" id="faq"><div class="wrap narrow">
    <div class="sh">${eyebrow('circle-help', 'FAQ')}<h2>${esc(N.trade)} Questions — ${esc(locLong)}</h2></div>
    <div class="qa">${N.faqs.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary><h3>${esc(f[0])}</h3>${ic('chevron-down')}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>
  </div></section>

  <section class="band"><div class="wrap">
    <h2>${esc(tagline)}</h2>
    <p>Free quote on WhatsApp, serving ${esc(loc)} and all of Singapore.</p>
    <div class="cta c"><a class="btn p lg" href="${waLink()}" target="_blank" rel="noopener">Get Free Quote ${ic('arrow-right')}</a><a class="btn d lg" href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a></div>
  </div></section>

  <section class="sec" id="contact"><div class="wrap ct">
    <div>
      ${eyebrow('phone', 'Contact us')}
      <h2>Get a Free Quote in <span>${esc(locLong)}</span></h2>
      <p class="sub">Send the form and it opens WhatsApp with your details, for a <b>free, no-obligation quote</b>. We usually reply within minutes.</p>
      <div class="ci"><span>${ic('phone')}</span><div><b>Call or WhatsApp</b><a href="${telHref}">${esc(prettyPhone)}</a></div></div>
      ${email ? `<div class="ci"><span>${ic('send')}</span><div><b>Email us</b><a href="mailto:${esc(email)}">${esc(email)}</a></div></div>` : ''}
      <div class="ci"><span>${ic('map-pin')}</span><div><b>Address</b><em>${esc(address)}</em></div></div>
      <div class="ci"><span>${ic('clock')}</span><div><b>Business hours</b><em>${esc(hours)}</em></div></div>
    </div>
    <form class="quote" id="quote">
      <div class="two"><label>Name *<input name="nm" required placeholder="Sarah Tan" autocomplete="name"></label><label>Phone *<input name="ph" required placeholder="9123 4567" inputmode="tel" autocomplete="tel"></label></div>
      <div class="two"><label>Area<select name="ar"><option value="">Select area</option>${towns.map(t => `<option ${t === town ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Service needed<select name="sv">${N.services.map(s => `<option>${esc(s[1])}</option>`).join('')}<option>Something else</option></select></label></div>
      <label>When do you need it?<select name="wh"><option>As soon as possible</option><option>Today</option><option>Tomorrow</option><option>This week</option><option>Just want a price</option></select></label>
      <label>Tell us about the job<textarea name="dt" rows="4" placeholder="Describe what you need..."></textarea></label>
      <button class="btn p full lg" type="submit">Get My Free Quote ${ic('arrow-right')}</button>
      <p class="qn">${ic('shield-check')} No obligation. Your details only go to ${esc(name)}.</p>
    </form>
  </div>
  <div class="wrap"><iframe class="map" title="Map of ${esc(name)}" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(/singapore/i.test(address) ? address : address + ', Singapore')}&output=embed"></iframe></div>
  </section>

  <footer class="ft"><div class="wrap fg">
    <div><a class="logo" href="#top"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(N.trade)}</em></span></a><p>${esc(N.trade)} in ${esc(locLong)}. ${esc(N.sub)}</p></div>
    <div><h3>Services</h3>${N.services.map(s => `<a href="#services">${esc(s[1])}</a>`).join('')}</div>
    <div><h3>Service Areas</h3>${nearby.slice(0, 6).map(t => `<a href="#areas">${t}</a>`).join('')}</div>
    <div><h3>Contact</h3><a href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>${email ? `<a href="mailto:${esc(email)}">${ic('send')} ${esc(email)}</a>` : ''}<span>${ic('map-pin')} ${esc(address)}</span><span>${ic('clock')} ${esc(hours)}</span></div>
  </div><div class="wrap copy">© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.</div></footer>

  <a class="fwa" href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(name)}">${ic('message-circle')}</a>
  <div class="mbar"><a href="${telHref}">${ic('phone')} Call</a><a class="w" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} WhatsApp quote</a></div>
  `;

  document.getElementById('app').innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  document.getElementById('quote').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const lines = [`Hi ${name}, I would like a free quote.`, `Name: ${f.get('nm')}`, `Phone: ${f.get('ph')}`, `Service: ${f.get('sv')}`, f.get('ar') ? `Area: ${f.get('ar')}` : '', `When: ${f.get('wh')}`, f.get('dt') ? `Details: ${f.get('dt')}` : ''].filter(Boolean);
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  });
})();
