/*
 * IMDA front end: site shell and shared component behaviours.
 * Plain ES2017, no build step, no dependencies. Load order: icons.js, site.js, pages.js.
 *
 * The shell (masthead, header, main menu, profile sub-header, help strip, footer) is written into
 * #shell-top and #shell-bottom so every template shares one copy.
 * INTEGRATION: in the CMS, render headerHTML() and footerHTML() markup server-side as global
 * partials instead, and drive NAV, SUBNAV and HELP from the CMS menu and settings. The class names and
 * data attributes must stay the same so the behaviours below keep working.
 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const body = document.body;

  /* ---------- Site map ----------
     PROTOTYPE ONLY: pages that are not built point to #todo. INTEGRATION: replace with CMS URLs. */
  const PAGES = {
    home: 'index.html', business: 'business.html', grant: 'find-a-grant.html', public: 'public.html',
    learnai: 'learn-ai.html', ai: 'ai.html', aisafe: 'use-ai-safely.html', faq: 'faq.html',
    search: 'search.html', codi: 'ask-codi.html', notfound: '404.html',
    digital: 'go-digital.html', talent: 'hire-and-train-talent.html', licences: 'licences.html', partner: 'partner-with-imda.html', trust: 'trust-marks.html',
    careers: 'tech-careers.html', scams: 'spot-scams.html', helpdigital: 'help-someone-go-digital.html', connected: 'get-connected.html', events: 'events.html'
  };
  const TODO = '#todo';

  const NAV = [
    { id: 'grants', label: 'Programmes and grants', cat: 'Programmes and grants', items: [
      ['hand-coins', 'Find a programme or grant', 'Support for companies, workers, students and the community.', PAGES.grant],
      ['graduation-cap', 'Scholarships and training', 'Scholarships, courses and career support for people of all ages.', PAGES.grant + '?type=people'],
      ['handshake', 'Partner with IMDA', 'Open calls, trials and programmes for tech companies.', PAGES.partner] ] },
    { id: 'digital', label: 'Digital and AI', cat: 'Digital and AI', items: [
      ['sparkles', 'AI in Singapore', 'How AI is used, how it is kept safe, and how to get started.', PAGES.ai],
      ['cpu', 'Go digital and use AI', 'Ready-made solutions, plans for your industry and AI tools.', PAGES.digital],
      ['shield-check', 'Use AI safely', 'Simple checks for chatbots, AI agents and AI-made content.', PAGES.aisafe],
      ['shield-alert', 'Spot and stop scams', 'Simple checks to keep you and your family safe online.', PAGES.scams],
      ['wifi', 'Get connected at home', 'Broadband and mobile help, and who can get support.', PAGES.connected] ] },
    { id: 'licences', label: 'Licences and regulations', cat: 'Licences and regulations', items: [
      ['scroll-text', 'Apply for or renew a licence', 'Telecom, broadcasting, postal and more, in one place.', PAGES.licences],
      ['clapperboard', 'Check a film or game rating', 'See the age rating for a film, show or video game before you watch or play.', TODO],
      ['badge-check', 'Get a trust mark or accreditation', 'Show customers you handle data and tech well.', PAGES.trust],
      ['book-open', 'Read codes and regulations', 'The rules and standards for telecom, media and postal services.', PAGES.licences + '#rules'] ] },
    { id: 'learning', label: 'Learning and careers', cat: 'Learning and careers', items: [
      ['graduation-cap', 'Learn AI for work', 'Short courses, safe use and simple guides.', PAGES.learnai],
      ['rocket', 'Grow or switch into a tech career', 'Training, job support and career switch help.', PAGES.careers],
      ['heart-handshake', 'Help a parent or friend go digital', 'Guides and support you can share with them.', PAGES.helpdigital],
      ['briefcase', 'Hire and train tech talent', 'Courses for your team and support to hire tech roles.', PAGES.talent] ] }
  ];

  const SUBNAV = {
    business: [['Grants and funding', PAGES.grant], ['Go digital', PAGES.digital], ['Hire and train talent', PAGES.talent], ['Licences', PAGES.licences], ['Partner with IMDA', PAGES.partner], ['Trust marks', PAGES.trust]],
    public: [['Learn AI', PAGES.learnai], ['Tech careers', PAGES.careers], ['Spot scams', PAGES.scams], ['Help someone go digital', PAGES.helpdigital], ['Get connected', PAGES.connected], ['Events', PAGES.events]],
    none: [['Programmes and grants', PAGES.grant], ['Learn AI', PAGES.learnai], ['Go digital', PAGES.digital], ['Spot scams', PAGES.scams], ['Tech careers', PAGES.careers], ['Events', PAGES.events]]
  };
  const THEME = { none: 'purple', business: 'blue', public: 'teal' };
  const PROFILE_LABEL = { business: 'Business', public: 'Public' };
  const PROFILE_ARRIVE = { business: 'Now showing pages for businesses.', public: 'Now showing pages for the public.' };
  const PROFILE_NOTE = { business: 'Links in this bar now show business tasks.', public: 'Links in this bar now show public tasks.', none: 'Links in this bar now show popular tasks.' };

  /* ---------- Profile state ----------
     INTEGRATION: kept in localStorage under 'imda-profile' (none | business | public).
     A body[data-profile] attribute forces the profile, on the two hub pages only.
     Every other page, including every page in the main menu, keeps the visitor's own choice (or none).
     Elements with data-if-profile="business|public" show only for that profile, such as the hub crumb.
     A hero with data-theme="profile" takes the profile colour: purple (none), blue (business), teal (public). */
  const KEY = 'imda-profile';
  const store = { get: () => { try { return localStorage.getItem(KEY) || 'none'; } catch (e) { return 'none'; } }, set: v => { try { localStorage.setItem(KEY, v); } catch (e) {} } };
  if (body.dataset.profile) store.set(body.dataset.profile);
  // Home is the general landing page: it always opens with no profile (Figma 01.1).
  if (document.body.hasAttribute('data-profile-reset')) store.set('none');
  let profile = store.get();

  /* ---------- Templates ---------- */
  const menuLinks = items => items.map(([ic, t, d, h]) => `
    <a class="menu-link" href="${h}"><span class="tile">${icon(ic, 24)}</span><span class="txt"><b class="t-small">${t}</b><span class="t-body">${d}</span></span></a>`).join('');

  function headerHTML() {
    const active = body.dataset.nav || '';
    const nav = NAV.map(n => n.href
      ? `<div class="nav-item"><a class="nav-trigger${active === n.id ? ' is-current' : ''}" href="${n.href}"${active === n.id ? ' aria-current="page"' : ''}>${n.label}</a></div>`
      : `<div class="nav-item" data-nav="${n.id}">
          <button class="nav-trigger${active === n.id ? ' is-current' : ''}" aria-expanded="false" aria-controls="np-${n.id}">${n.label}${icon('chevron-down', 16)}</button>
          <div class="nav-panel" id="np-${n.id}">
            <p class="t-category">${n.cat}</p>
            <div class="menu-list">${menuLinks(n.items)}</div>
          </div></div>`).join('');
    return `
    <a class="skip" href="#main">Skip to main content</a>
    <!-- PROTOTYPE ONLY: concept notice, remove in production -->
    <div class="concept-bar" role="note">Concept prototype for a proposal. Not the official IMDA website.</div>
    ${body.hasAttribute('data-advisory') ? `<div class="advisory" id="advisory" role="note" aria-label="Advisory"><div class="wrap">${icon('alert', 20)}<p><b>Advisory.</b> Government officials will never ask you to transfer money or share bank details over the phone. If in doubt, call the ScamShield Helpline at <a href="tel:1799">1799</a>.</p><button type="button" aria-label="Close advisory">${icon('close', 18)}</button></div></div>` : ''}
    <div class="masthead"><div class="wrap">
      <span>A Singapore Government Agency Website</span><a class="how" href="${TODO}">How to identify</a>
      <span class="corp"><a href="${PAGES.scams}">ScamShield Helpline: 1799</a><a href="${TODO}">About IMDA</a><a href="${TODO}">News and events</a></span>
    </div></div>
    <header class="site-header"><div class="wrap">
      <a class="logo" href="${PAGES.home}" aria-label="IMDA home"><img src="assets/logo.svg" alt="IMDA"></a>
      <nav class="nav" aria-label="Main">${nav}</nav>
      <div class="header-actions">
        <button class="icon-btn" id="searchToggle" aria-label="Search" aria-expanded="false">${icon('search', 24)}</button>
        <a class="btn-codi btn-codi-head" href="${PAGES.codi}" aria-label="Ask CODI"><span class="orb">${icon('bot', 20)}</span><span class="lbl">Ask CODI</span></a>
        <button class="icon-btn menu-btn" id="menuToggle" aria-label="Open menu">${icon('menu', 24)}</button>
      </div>
      </div>
      <div class="search-pop" id="searchPop"><div class="wrap">
        <form class="search-field" action="${PAGES.search}" role="search"><label class="sr-only" for="hdrQ">Search IMDA</label>
          <input id="hdrQ" name="q" placeholder='Try "AI course for working adults" or "grant for my shop"'><button aria-label="Search">${icon('search', 24)}</button></form>
      </div></div>
    </header>
    <div class="subheader" id="subheader"><div class="wrap">
      <div class="profile-switch">
        <button class="profile-pill" id="profileBtn" aria-haspopup="true" aria-expanded="false"></button>
        <div class="profile-menu" id="profileMenu" role="menu" aria-label="Select profile">
          <p class="t-category">Select profile</p>
          <button class="profile-opt" role="menuitemradio" data-p="business"><span class="p-ico">${icon('building-2', 20)}</span><span class="txt"><b>Business</b><span>Grants, going digital, talent, licences</span></span>${icon('check', 20)}</button>
          <button class="profile-opt" role="menuitemradio" data-p="public"><span class="p-ico">${icon('users', 20)}</span><span class="txt"><b>Public</b><span>Learning AI, careers, scams, getting online</span></span>${icon('check', 20)}</button>
          <hr class="pm-div"><p class="pm-note">This changes the links in this bar only. The main menu and search still show every page.</p>
        </div>
      </div>
      <span class="sub-divider" aria-hidden="true"></span>
      <nav class="sub-links" id="subLinks" aria-label="Tasks"></nav>
    </div></div>
    <div class="scrim" id="scrim"></div>
    <div class="mnav" id="mnav" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="mnav-top"><a class="logo" href="${PAGES.home}"><img src="assets/logo.svg" alt="IMDA"></a><button class="icon-btn" id="menuClose" aria-label="Close menu">${icon('close', 24)}</button></div>
      <div class="mnav-body">
        ${NAV.map(n => n.href ? `<div class="mnav-group"><a href="${n.href}">${n.label}${icon('chevron-right', 20)}</a></div>`
          : `<div class="mnav-group"><button aria-expanded="false">${n.label}${icon('chevron-down', 20)}</button><div class="menu-list">${menuLinks(n.items)}</div></div>`).join('')}
        <div class="mnav-extra"><a class="btn-codi" href="${PAGES.codi}"><span class="orb">${icon('bot', 20)}</span>Ask CODI</a><a href="${TODO}">About IMDA</a><a href="${TODO}">News and events</a></div>
      </div>
    </div>`;
  }

  const HELP = [
    ['message-circle', 'Ask CODI', 'Ask a question and CODI will point you to the right page.', 'Ask CODI', PAGES.codi],
    ['mail', 'Send us a question', 'One short form. We reply by email.', 'Open the form', TODO],
    ['headset', 'Talk to a person', 'Call or book a chat with our team.', 'See contact options', TODO],
    ['circle-help', 'Common questions', 'Quick answers people ask most.', 'Read the FAQ', PAGES.faq]
  ];
  function footerHTML() {
    const help = body.dataset.help === 'off' ? '' : `
    <section class="help" id="get-help" aria-labelledby="helpT"><div class="wrap"><div class="help-card">
      <h2 class="t-subsection" id="helpT">Still not sure? Get help your way</h2>
      <div class="grid grid-4">${HELP.map(([ic, t, d, l, h]) => `
        <div class="help-way"><span class="tile">${icon(ic, 24)}</span><h3 class="t-small">${t}</h3><p>${d}</p><a class="btn btn-text" href="${h}">${l}</a></div>`).join('')}
      </div></div></div></section>`;
    const col = (h, links) => `<div class="foot-col"><h2>${h}</h2>${links.map(([t, u]) => `<a href="${u}"${u === '#rate' ? ' data-rate-open' : ''}>${t}</a>`).join('')}</div>`;
    return `${help}
    <div class="rate-inline"><button type="button" class="btn btn-secondary" data-rate-open>Rate this service</button></div>
    <footer class="site-footer"><div class="wrap">
      <div class="foot-cols">
        <div class="foot-col"><img class="foot-logo" src="assets/logo-white.svg" alt="IMDA"><p class="foot-key">Architects of Singapore's Digital Future</p><a href="${TODO}">About IMDA</a><a href="${TODO}">Careers at IMDA</a><a href="${TODO}">News and events</a><a href="${TODO}">Research and statistics</a></div>
        ${col('For businesses', [['Grants and funding', PAGES.grant], ['Go digital', PAGES.digital], ['Licences', PAGES.licences], ['Partner with IMDA', PAGES.partner]])}
        ${col('For the public', [['Learn AI', PAGES.learnai], ['Spot scams', PAGES.scams], ['Get connected', PAGES.connected], ['Tech careers', PAGES.careers]])}
        ${col('Get help', [['Ask CODI', PAGES.codi], ['Contact us', TODO], ['FAQs', PAGES.faq], ['Rate this service', '#rate']])}
      </div>
      <div class="foot-legal"><a href="${TODO}">Report vulnerability</a><a href="${TODO}">Privacy statement</a><a href="${TODO}">Terms of use</a><a href="${TODO}">Sitemap</a><span class="updated">Last updated 4 December 2026</span></div>
    </div></footer>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  }

  /* Hero art: photo in the blob shape, white outline arch and dot grid (UI/Hero art). */
  const BLOB = 'M684.67 0L101.66 0C132.57 29.94 145.9 59.28 145.9 105.71C145.9 188.62 101.29 222.34 51.15 270.07C19.64 300.07 0 342.42 0 389.36C0 480.31 73.73 554.04 164.67 554.04C232.71 554.04 292.28 518.47 316.21 453.92C340.15 389.36 395.84 336.11 473 354.4C644.38 395.04 578.64 560 684.67 560L684.67 0Z';
  let artN = 0;
  function heroArt(el) {
    const id = 'ha' + (++artN);
    let dots = '';
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) dots += `<circle cx="${8 + 2.5 + x * 27}" cy="${36 + 2.5 + y * 27}" r="2.5"/>`;
    el.innerHTML = `<svg viewBox="0 0 685 560" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs><clipPath id="${id}"><path d="${BLOB}"/></clipPath></defs>
      ${el.dataset.mascot
        ? `<path d="${BLOB}" fill="#EFE4F9"/>`
        : `<image href="${el.dataset.img}" width="685" height="560" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`}
      <rect x="425.75" y="414.75" width="128.5" height="258.5" rx="64.25" fill="none" stroke="#fff" stroke-width="1.5"/>
      <g fill="#fff">${dots}</g>
      ${el.dataset.mascot ? `<image href="${el.dataset.mascot}" x="52" y="122" width="600" height="438" preserveAspectRatio="xMidYMax meet"/>` : ''}</svg>`;
  }

  /* ---------- Mount ---------- */
  const top = $('#shell-top'); if (top) top.outerHTML = headerHTML();
  const bottom = $('#shell-bottom'); if (bottom) bottom.outerHTML = footerHTML();
  $$('.hero-art[data-img]').forEach(heroArt);
  hydrateIcons();

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(html, ms = 5000) {
    const t = $('#toast'); if (!t) return;
    t.innerHTML = html; hydrateIcons(t); t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms);
    return t;
  }
  window.imdaToast = toast;

  /* ---------- Sub-header ---------- */
  function renderProfile() {
    const sh = $('#subheader'); if (!sh) return;
    sh.dataset.profile = profile;
    const btn = $('#profileBtn');
    btn.innerHTML = profile === 'none'
      ? `<span>Select a profile</span>${icon('chevron-down', 16)}`
      : `<span class="pp-lbl">Select profile:</span><b>${PROFILE_LABEL[profile]}</b>${icon('chevron-down', 16)}`;
    const cur = (body.dataset.sub || '').split('|');
    $('#subLinks').innerHTML = SUBNAV[profile].map(([t, h]) => { const on = cur.includes(t); return `<a class="sub-link${on ? ' active' : ''}" href="${h}"${on ? ' aria-current="page"' : ''}>${t}</a>`; }).join('');
    $$('.profile-opt').forEach(o => o.setAttribute('aria-checked', o.dataset.p === profile));
    $$('[data-if-profile]').forEach(el => { el.hidden = !el.dataset.ifProfile.split(' ').includes(profile); });
    $$('.hero[data-theme-follow]').forEach(h => { h.dataset.theme = THEME[profile]; });
  }
  function setProfile(p, withUndo) {
    const prev = profile; profile = p; store.set(p); renderProfile();
    document.dispatchEvent(new CustomEvent('profilechange', { detail: p }));
    if (withUndo) {
      const t = toast(`${icon('check', 20)}<span>${PROFILE_NOTE[p]}</span><button type="button" data-undo>Undo</button>`);
      t.querySelector('[data-undo]').onclick = () => { setProfile(prev, false); t.classList.remove('show'); };
    }
  }
  window.imdaSetProfile = setProfile;
  renderProfile();
  /* After a profile switch opens a hub, confirm it with Undo, which restores the old profile and page. */
  (() => {
    let from = null; try { from = sessionStorage.getItem('imda-profile-from'); sessionStorage.removeItem('imda-profile-from'); } catch (e) {}
    if (!from || !PROFILE_LABEL[profile]) return;
    const [prev, url] = from.split(/\|(.*)/s);
    const t = toast(`${icon('check', 20)}<span>${PROFILE_ARRIVE[profile]}</span><button type="button" data-undo>Undo</button>`);
    t.querySelector('[data-undo]').onclick = () => { store.set(prev); location.href = url; };
  })();

  /* ---------- Popovers: one open at a time ---------- */
  const scrim = $('#scrim');
  function closeAll(except) {
    $$('.nav-item.open').forEach(n => { if (n !== except) { n.classList.remove('open'); $('.nav-trigger', n).setAttribute('aria-expanded', 'false'); } });
    if (except !== 'profile') { $('#profileMenu')?.classList.remove('show'); $('#profileBtn')?.setAttribute('aria-expanded', 'false'); }
    if (except !== 'search') { $('#searchPop')?.classList.remove('show'); $('#searchToggle')?.setAttribute('aria-expanded', 'false'); }
    $$('.select-list.show').forEach(l => { if (l !== except) { l.classList.remove('show'); l.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
    scrim?.classList.toggle('show', !!(except && except.classList && except.classList.contains('nav-item')));
  }
  $$('.nav-item[data-nav]').forEach(item => {
    const trig = $('.nav-trigger', item);
    trig.addEventListener('click', e => {
      e.stopPropagation();
      const open = !item.classList.contains('open');
      closeAll(open ? item : null);
      item.classList.toggle('open', open); trig.setAttribute('aria-expanded', open);
    });
  });
  $('#profileBtn')?.addEventListener('click', e => {
    e.stopPropagation();
    const m = $('#profileMenu'); const open = !m.classList.contains('show');
    closeAll(open ? 'profile' : null); m.classList.toggle('show', open); e.currentTarget.setAttribute('aria-expanded', open);
  });
  /* Choosing a profile opens that profile's landing page (business.html or public.html).
     INTEGRATION: the choice is saved first, so the landing page and every page after it use it. */
  $$('.profile-opt').forEach(o => o.addEventListener('click', () => {
    closeAll();
    const p = o.dataset.p, dest = PAGES[p];
    const onDest = dest && location.pathname.endsWith('/' + dest);
    if (dest && !onDest) { try { sessionStorage.setItem('imda-profile-from', profile + '|' + location.href); } catch (e) {} store.set(p); location.href = dest; return; }
    if (p !== profile) setProfile(p, true);
  }));
  /* Any link in the main menu opens a general page, so it clears the profile first.
     The business and public bars keep their profile. */
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav a, .mnav-group a, .mnav-group .menu-list a')) return;
    if (profile !== 'none') { profile = 'none'; store.set('none'); renderProfile(); }
  }, true);
  $('#searchToggle')?.addEventListener('click', e => {
    e.stopPropagation(); const p = $('#searchPop'); const open = !p.classList.contains('show');
    closeAll(open ? 'search' : null); p.classList.toggle('show', open); e.currentTarget.setAttribute('aria-expanded', open);
    if (open) $('#hdrQ').focus();
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav-panel, .profile-menu, .search-pop, .select')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeAll(); closeMnav(); } });

  /* Mobile menu */
  const mnav = $('#mnav');
  function closeMnav() { mnav?.classList.remove('show'); document.documentElement.style.overflow = ''; }
  $('#menuToggle')?.addEventListener('click', () => { mnav.classList.add('show'); document.documentElement.style.overflow = 'hidden'; $('#menuClose').focus(); });
  $('#menuClose')?.addEventListener('click', closeMnav);
  $$('.mnav-group > button').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')));

  /* Links to pages outside the prototype */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#todo"]');
    if (a) { e.preventDefault(); toast(`${icon('info', 20)}<span>This page is not part of the prototype.</span>`, 2600); }
  });

  /* ---------- Accordions ---------- */
  $$('.acc-head').forEach(h => h.addEventListener('click', () => h.setAttribute('aria-expanded', h.getAttribute('aria-expanded') !== 'true')));
  $$('[data-expand-all]').forEach(b => b.addEventListener('click', () => {
    const heads = $$('.acc-head', $(b.dataset.expandAll));
    const open = heads.some(h => h.getAttribute('aria-expanded') !== 'true');
    heads.forEach(h => h.setAttribute('aria-expanded', open)); b.textContent = open ? 'Collapse all' : 'Expand all';
  }));

  /* ---------- Toggle chips ---------- */
  $$('[data-chips]').forEach(group => {
    const single = group.dataset.chips === 'single';
    $$('.chip', group).forEach(c => c.addEventListener('click', () => {
      if (single) $$('.chip', group).forEach(x => x.setAttribute('aria-pressed', x === c));
      else c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
      group.dispatchEvent(new CustomEvent('chipchange', { bubbles: true }));
    }));
  });

  /* ---------- Custom selects ---------- */
  $$('.select').forEach(sel => {
    const btn = $('.select-btn', sel), list = $('.select-list', sel);
    btn.addEventListener('click', e => { e.stopPropagation(); const open = !list.classList.contains('show'); closeAll(open ? list : null); list.classList.toggle('show', open); btn.setAttribute('aria-expanded', open); });
    $$('button', list).forEach(o => o.addEventListener('click', () => {
      $$('button', list).forEach(x => x.setAttribute('aria-selected', x === o));
      $('span', btn).textContent = o.dataset.label || o.textContent.trim();
      list.classList.remove('show'); btn.setAttribute('aria-expanded', 'false');
      sel.dispatchEvent(new CustomEvent('selectchange', { detail: o.dataset.value, bubbles: true }));
    }));
  });

  /* ---------- On this page: scrollspy ---------- */
  const otpLinks = $$('.otp a[href^="#"]');
  if (otpLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(otpLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const seen = new Set();
    const io = new IntersectionObserver(ents => {
      ents.forEach(en => en.isIntersecting ? seen.add(en.target.id) : seen.delete(en.target.id));
      const first = [...map.keys()].find(id => seen.has(id));
      if (first) otpLinks.forEach(a => a.classList.toggle('active', a === map.get(first)));
    }, { rootMargin: '-20% 0px -60% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Share ---------- */
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-share]'); if (!s) return;
    e.preventDefault();
    const kind = s.dataset.share;
    if (kind === 'copy') { navigator.clipboard?.writeText(location.href); toast(`${icon('check', 20)}<span>Link copied.</span>`, 2400); }
    else if (kind === 'download') toast(`${icon('download', 20)}<span>The download would start here.</span>`, 2400);
    else toast(`${icon('share-2', 20)}<span>This would open ${s.dataset.label || kind}.</span>`, 2400);
  });

  /* Search forms in page bodies go to the search page */
  $$('form[data-search]').forEach(f => f.addEventListener('submit', e => { const q = $('input', f).value.trim(); if (!q) { e.preventDefault(); $('input', f).focus(); } }));
})();
