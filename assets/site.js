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
  const address = get('a', town ? `${town}, Singapore` : 'Singapore');
  const years = get('y');
  const rating = get('r');
  const reviews = get('rc');
  const licence = get('l');
  const hours = get('h', 'Mon to Sun, 8am to 9pm');
  const email = get('e');
  const headline = get('hl', N.headline);
  const P = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=${w}`;
  const ph = N.photos;
  const waLink = (msg) => `https://wa.me/${waNum}?text=${encodeURIComponent(msg || `Hi ${name}, I would like a quote for ${N.label.toLowerCase()} service.`)}`;
  const ic = (n, cls = '') => `<i data-lucide="${n}" class="${cls}"></i>`;
  const money = v => v == null ? 'Free quote' : `from S$${Number(v).toLocaleString('en-SG')}`;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

  document.title = `${name} | ${N.label} in Singapore`;
  document.querySelector('meta[name=description]').setAttribute('content', `${name}: ${N.sub}`);
  document.documentElement.style.setProperty('--a', N.accent);

  const trust = [
    ['calendar-check', 'Fast appointments', 'Same-day or next-day slots'],
    ['receipt', 'Clear quote first', 'You approve the price before work'],
    ['map-pin', 'Island-wide', town ? `Based in ${town}` : 'All areas of Singapore'],
    years ? ['badge-check', `${years}+ years`, 'Experience in Singapore'] : ['users', 'Friendly team', 'Polite, punctual, tidy'],
  ];
  const reasons = [
    ['receipt', 'Transparent pricing', 'You get a clear quote on WhatsApp before any work starts. No hidden charges.'],
    ['timer', 'On time, every time', 'We confirm a time slot and turn up when we say we will.'],
    ['sparkles', 'Clean and tidy work', 'We protect your floors and furniture and clean up after the job.'],
    licence ? ['shield-check', licence, 'Registered and qualified for the work we do.'] : ['message-circle', 'Easy to reach', 'Real people answer your WhatsApp and calls quickly.'],
  ];
  const steps = [
    ['message-circle', 'Send a WhatsApp', 'Tell us what you need with a photo and your postal code.'],
    ['receipt', 'Get a clear quote', 'We reply with the price and the earliest time slot.'],
    ['calendar-check', 'We come to you', 'Our team arrives on time with the right tools and parts.'],
    ['check', 'Job done', 'You check the work and pay only when you are happy.'],
  ];

  const ratingHtml = rating ? `<div class="rate"><span class="stars">${'★'.repeat(Math.round(Number(rating)) || 5)}</span><b>${esc(rating)}</b><em>${reviews ? esc(reviews) + ' Google reviews' : 'on Google'}</em></div>` : '';
  const serviceOptions = N.services.map(s => `<option>${esc(s[1])}</option>`).join('');
  const towns = window.SG_TOWNS;

  const html = `
  <div class="util"><div class="wrap">
    <span>${ic('map-pin')} Serving homes and businesses across Singapore</span>
    <span class="hide-m">${ic('clock')} ${esc(hours)}</span>
    <a href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>
  </div></div>

  <header class="hdr" id="top"><div class="wrap">
    <a class="logo" href="#top"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(N.label)} · Singapore</em></span></a>
    <nav><a href="#services">Services</a><a href="#why">Why us</a><a href="#how">How it works</a><a href="#faq">FAQ</a><a href="#contact">Contact</a></nav>
    <div class="hb"><a class="btn ghost hide-m" href="${telHref}">${ic('phone')} Call</a><a class="btn wa" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} WhatsApp us</a></div>
  </div></header>

  <section class="hero">
    <div class="hbg" style="background-image:url('${P(ph[0], 2000)}')"></div>
    <div class="hshade"></div>
    <div class="wrap hgrid">
      <div class="hcopy">
        <span class="pill">${ic(N.icon)} ${esc(N.trade)} in ${esc(town || 'Singapore')}</span>
        <h1>${esc(headline)}</h1>
        <p class="lead">${esc(N.sub)}</p>
        ${ratingHtml}
        <div class="cta">
          <a class="btn wa lg" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Get a free quote on WhatsApp</a>
          <a class="btn light lg" href="${telHref}">${ic('phone')} ${esc(prettyPhone)}</a>
        </div>
        <ul class="ticks">${['Reply within minutes', 'Upfront pricing', N.emergency ? 'Urgent call-outs' : 'Weekend slots'].map(t => `<li>${ic('check')} ${t}</li>`).join('')}</ul>
      </div>
      <form class="quote" id="quote">
        <div class="qh"><span class="qi">${ic('send')}</span><div><b>Get your free quote</b><em>Reply on WhatsApp, usually within minutes</em></div></div>
        <label>Your name<input name="nm" placeholder="e.g. Sarah Tan" autocomplete="name"></label>
        <label>Service needed<select name="sv">${serviceOptions}<option>Something else</option></select></label>
        <div class="two"><label>Area<select name="ar"><option value="">Select area</option>${towns.map(t => `<option ${t === town ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>When<select name="wh"><option>As soon as possible</option><option>Today</option><option>Tomorrow</option><option>This week</option><option>Just want a price</option></select></label></div>
        <label>Details (optional)<textarea name="dt" rows="2" placeholder="Describe the problem or job"></textarea></label>
        <button class="btn wa full" type="submit">${ic('message-circle')} Send on WhatsApp</button>
        <p class="qn">${ic('shield-check')} No obligation. Your details only go to ${esc(name)}.</p>
      </form>
    </div>
    <div class="wrap trust">${trust.map(t => `<div>${ic(t[0])}<span><b>${esc(t[1])}</b><em>${esc(t[2])}</em></span></div>`).join('')}</div>
  </section>

  <section class="sec" id="services"><div class="wrap">
    <div class="head"><div><span class="kick">Our services</span><h2>${esc(N.label)} services we handle every day</h2></div><p>Indicative starting prices. You get a firm quote after we see the job, before any work begins.</p></div>
    <div class="svc">
      <a class="feat" href="${waLink(`Hi ${name}, I would like a quote for ${N.services[0][1]}.`)}" target="_blank" rel="noopener">
        <img src="${P(ph[1] || ph[0], 900)}" alt="" loading="lazy"><span class="fo"></span>
        <span class="fc"><span class="si">${ic(N.services[0][0])}</span><b>${esc(N.services[0][1])}</b><em>${esc(N.services[0][2])}</em><span class="pr">${money(N.services[0][3])} ${ic('arrow-right')}</span></span>
      </a>
      ${N.services.slice(1).map(s => `<a class="card" href="${waLink(`Hi ${name}, I would like a quote for ${s[1]}.`)}" target="_blank" rel="noopener"><span class="si">${ic(s[0])}</span><b>${esc(s[1])}</b><em>${esc(s[2])}</em><span class="pr">${money(s[3])} ${ic('arrow-right')}</span></a>`).join('')}
      <a class="card ask" href="${waLink(`Hi ${name}, I need help with a ${N.label.toLowerCase()} job that is not listed.`)}" target="_blank" rel="noopener"><span class="si">${ic('message-circle')}</span><b>Need something else?</b><em>Send us a photo of the job on WhatsApp and we will tell you if we can help, and how much it costs.</em><span class="pr">Ask us now ${ic('arrow-right')}</span></a>
    </div>
  </div></section>

  ${N.emergency ? `<section class="sos"><div class="wrap"><span class="pulse"></span><div><b>Urgent ${esc(N.label.toLowerCase())} problem?</b><em>Call now and we will tell you the fastest time we can reach you.</em></div><a class="btn light" href="${telHref}">${ic('phone')} Call ${esc(prettyPhone)}</a></div></section>` : ''}

  <section class="sec why" id="why"><div class="wrap wgrid">
    <div class="wph">
      <img src="${P(ph[2] || ph[0], 1100)}" alt="" loading="lazy">
      <div class="wbadge"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(address)}</em></span></div>
    </div>
    <div>
      <span class="kick">Why choose us</span>
      <h2>Homeowners in Singapore call ${esc(name)} because we keep it simple</h2>
      <div class="reasons">${reasons.map(r => `<div>${ic(r[0])}<span><b>${esc(r[1])}</b><em>${esc(r[2])}</em></span></div>`).join('')}</div>
      <a class="btn dark" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Chat with us now</a>
    </div>
  </div></section>

  <section class="sec how" id="how"><div class="wrap">
    <div class="head c"><span class="kick">How it works</span><h2>Booked in four easy steps</h2></div>
    <ol class="steps">${steps.map((s, i) => `<li><span class="sn">${i + 1}</span><span class="sic">${ic(s[0])}</span><b>${s[1]}</b><em>${s[2]}</em></li>`).join('')}</ol>
  </div></section>

  <section class="sec areas"><div class="wrap">
    <div class="head"><div><span class="kick">Areas we serve</span><h2>Island-wide ${esc(N.label.toLowerCase())} service</h2></div><p>HDB flats, condos, landed homes, shops and offices. Not sure if we cover your area? Just ask.</p></div>
    <div class="chips">${towns.map(t => `<span class="${t === town ? 'on' : ''}">${ic('map-pin')} ${t}</span>`).join('')}</div>
  </div></section>

  ${rating ? `<section class="sec"><div class="wrap"><div class="g"><div class="gl"><span class="gs">★★★★★</span><b>${esc(rating)}</b><em>${reviews ? esc(reviews) + ' reviews on Google' : 'Rated on Google'}</em></div><p>See what our customers say about ${esc(name)} on Google.</p><a class="btn dark" href="https://www.google.com/search?q=${encodeURIComponent(name + ' Singapore reviews')}" target="_blank" rel="noopener">${ic('star')} Read our Google reviews</a></div></div></section>` : ''}

  <section class="sec faq" id="faq"><div class="wrap fgrid">
    <div><span class="kick">FAQ</span><h2>Questions we often get</h2><p>Still unsure? Send us a WhatsApp and we will answer quickly.</p><a class="btn wa" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} Ask on WhatsApp</a></div>
    <div class="qa">${N.faqs.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(f[0])}${ic('chevron-down')}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>
  </div></section>

  <section class="final" style="background-image:url('${P(ph[3] || ph[0], 1800)}')"><div class="fshade"></div><div class="wrap fin">
    <h2>Need ${esc(N.label.toLowerCase())} help? Get a free quote in minutes.</h2>
    <p>Send a photo of the job on WhatsApp and we will reply with a price and the earliest slot.</p>
    <div class="cta c"><a class="btn wa lg" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} WhatsApp ${esc(prettyPhone)}</a><a class="btn light lg" href="${telHref}">${ic('phone')} Call now</a></div>
  </div></section>

  <section class="sec contact" id="contact"><div class="wrap cgrid">
    <div>
      <span class="kick">Contact</span><h2>Talk to ${esc(name)}</h2>
      <div class="ci">${ic('phone')}<span><em>Phone</em><a href="${telHref}">${esc(prettyPhone)}</a></span></div>
      <div class="ci">${ic('message-circle')}<span><em>WhatsApp</em><a href="${waLink()}" target="_blank" rel="noopener">Chat with us</a></span></div>
      <div class="ci">${ic('map-pin')}<span><em>Address</em><b>${esc(address)}</b></span></div>
      <div class="ci">${ic('clock')}<span><em>Opening hours</em><b>${esc(hours)}</b></span></div>
      ${email ? `<div class="ci">${ic('send')}<span><em>Email</em><a href="mailto:${esc(email)}">${esc(email)}</a></span></div>` : ''}
    </div>
    <iframe title="Map" loading="lazy" src="https://maps.google.com/maps?q=${encodeURIComponent(address.includes('Singapore') ? address : address + ', Singapore')}&output=embed"></iframe>
  </div></section>

  <footer class="ft"><div class="wrap">
    <div><a class="logo" href="#top"><span class="lm">${ic(N.icon)}</span><span><b>${esc(name)}</b><em>${esc(N.label)} · Singapore</em></span></a><p>${esc(N.sub)}</p></div>
    <div><b>Services</b>${N.services.map(s => `<span>${esc(s[1])}</span>`).join('')}</div>
    <div><b>Contact</b><a href="${telHref}">${esc(prettyPhone)}</a><span>${esc(address)}</span><span>${esc(hours)}</span></div>
  </div><div class="wrap copy">© ${new Date().getFullYear()} ${esc(name)}. All rights reserved.</div></footer>

  <a class="fwa" href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('message-circle')}</a>
  <div class="mbar"><a href="${telHref}">${ic('phone')} Call</a><a class="w" href="${waLink()}" target="_blank" rel="noopener">${ic('message-circle')} WhatsApp quote</a></div>
  `;

  document.getElementById('app').innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  document.getElementById('quote').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const lines = [`Hi ${name}, I would like a quote.`, `Service: ${f.get('sv')}`, f.get('ar') ? `Area: ${f.get('ar')}` : '', `When: ${f.get('wh')}`, f.get('dt') ? `Details: ${f.get('dt')}` : '', f.get('nm') ? `Name: ${f.get('nm')}` : ''].filter(Boolean);
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  });
})();
