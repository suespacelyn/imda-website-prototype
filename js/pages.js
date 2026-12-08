/*
 * IMDA front end: page behaviours.
 * Each block runs only when its markup is on the page, so one file serves every template.
 * Lines marked "INTEGRATION:" are where the build vendor connects the CMS or a back-end service.
 * See docs/integration-notes.md for the full list.
 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Profile cards on Home set the profile before moving on.
     INTEGRATION: profile is kept in localStorage ('imda-profile'). Keep the key, or swap for a cookie if the CMS personalises server-side. */
  $$('[data-set-profile]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('imda-profile', a.dataset.setProfile); } catch (e) {} }));

  /* ---------- Business type ----------
     The Business hub selector saves the visitor's business type. Grants and funding starts filtered by it.
     INTEGRATION: kept in localStorage under 'imda-biz-type' (all | startup | sme | mnc). A ?type= query wins. */
  const BIZ_KEY = 'imda-biz-type';
  const bizStore = { get: () => { try { return localStorage.getItem(BIZ_KEY) || ''; } catch (e) { return ''; } }, set: v => { try { localStorage.setItem(BIZ_KEY, v); } catch (e) {} } };
  const bizSel = $('#bizSel');
  if (bizSel) {
    const saved = bizStore.get();
    const opt = saved && $(`[data-value="${saved}"]`, bizSel);
    if (opt) { $$('[role=option]', bizSel).forEach(o => o.setAttribute('aria-selected', o === opt)); $('.select-btn span', bizSel).textContent = opt.textContent.trim(); }
    bizSel.addEventListener('selectchange', e => bizStore.set(e.detail));
  }

  /* ---------- Grants and funding: search and filters ----------
     INTEGRATION: the CMS renders every grant card with these attributes, space-separated:
       data-needs    digital ai train connect media
       data-size     startup sme mnc people
       data-support  grant programme solution subsidy cert idp scholarship
       data-industry all, or industry slugs such as telecommunications ict
       data-open     yes | no      data-order  default sort position
     PROTOTYPE ONLY: the tags on the four sample cards are illustrative. Search and filtering run in the
     browser here. With the full catalogue, send the same values to the search API instead. */
  const finder = $('#finder');
  if (finder) {
    const SIZE = { startup: 'start-ups', sme: 'SMEs', mnc: 'multinational corporations', people: 'individuals' };
    const SIZE_CHIP = { startup: 'Start-up', sme: 'SME', mnc: 'Multinational corporation', people: 'Individuals' };
    const SUPPORT = { grant: 'Grant', programme: 'Programme', solution: 'Digital solution', subsidy: 'Subsidy', cert: 'Certification', idp: 'Industry Digital Plan', scholarship: 'Scholarship' };
    const NEED = { digital: 'Go digital', ai: 'Use AI', train: 'Learn new skills', connect: 'Better connectivity', media: 'Media and content' };
    const cards = $$('.result[data-needs]', finder);
    const grid = $('#grantGrid'), q = $('#finderQ');
    let industry = 'all', industryLabel = 'All industries';
    const tags = (c, k) => (c.dataset[k] || '').split(' ');
    /* The saved business type only applies to visitors who chose the business profile. Everyone else starts with Everyone. */
    const isBiz = (() => { try { return localStorage.getItem('imda-profile') === 'business'; } catch (e) { return false; } })();
    const startType = new URLSearchParams(location.search).get('type') || (isBiz ? bizStore.get() : '');
    /* Business version (business profile): Business type dropdown, no results for individuals.
       General version: Who it is for, including Individuals. */
    const sizeSelEl = $('#sizeSel');
    const ALL_LABEL = isBiz ? 'All businesses' : 'Everyone';
    $('[data-value="all"]', sizeSelEl).textContent = ALL_LABEL;
    if (isBiz) { $('[data-value="people"]', sizeSelEl).remove(); document.title = 'Grants and funding | IMDA'; }
    let size = 'all';
    function setSize(v) {
      const o = $(`[data-value="${v}"]`, sizeSelEl) || $('[data-value="all"]', sizeSelEl);
      size = o.dataset.value;
      $$('[role=option]', sizeSelEl).forEach(b => b.setAttribute('aria-selected', b === o));
      $('.select-btn span', sizeSelEl).textContent = o.textContent.trim();
    }
    if (startType) setSize(startType); else setSize('all');
    const vals = name => $$(`input[name=${name}]:checked`, finder).map(i => i.value);
    function state() {
      return { q: q.value.trim().toLowerCase(), size: size === 'all' ? '' : size, support: vals('support'), needs: vals('need'), industry, open: $('#openOnly').checked };
    }
    function render() {
      const s = state();
      const chips = [];
      if (s.q) chips.push(['q', '', `"${q.value.trim()}"`]);
      if (s.size) chips.push(['size', s.size, SIZE_CHIP[s.size]]);
      s.support.forEach(v => chips.push(['support', v, SUPPORT[v]]));
      s.needs.forEach(v => chips.push(['need', v, NEED[v]]));
      if (s.industry !== 'all') chips.push(['industry', '', industryLabel]);
      if (s.open) chips.push(['open', '', 'Open now']);
      $('#activeChips').innerHTML = chips.map(([k, v, t]) => `<button class="chip selected" type="button" data-k="${k}" data-v="${v}" aria-label="Remove filter: ${esc(t)}">${esc(t)} ${icon('close', 16)}</button>`).join('');
      let shown = 0;
      cards.forEach(c => {
        const ok = (!s.q || c.textContent.toLowerCase().includes(s.q))
          && (!s.size || tags(c, 'size').includes(s.size))
          && (!isBiz || tags(c, 'size').some(v => v !== 'people'))
          && (!s.support.length || s.support.some(v => tags(c, 'support').includes(v)))
          && (!s.needs.length || s.needs.some(v => tags(c, 'needs').includes(v)))
          && (s.industry === 'all' || tags(c, 'industry').some(v => v === 'all' || v === s.industry))
          && (!s.open || c.dataset.open === 'yes');
        c.hidden = !ok; if (ok) shown++;
      });
      const noun = shown === 1 ? 'match' : 'matches';
      $('#matchTitle').textContent = s.size ? `${shown} ${noun} for ${SIZE[s.size]}` : `${shown} ${noun}`;
      $('#noMatch').hidden = shown > 0;
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
    function setIndustry(v, label) {
      industry = v; industryLabel = label;
      const sel = $('#industrySel');
      $$('.select-list button', sel).forEach(b => b.setAttribute('aria-selected', b.dataset.value === v));
      $('.select-btn span', sel).textContent = label;
    }
    finder.addEventListener('change', render);
    q.addEventListener('input', render);
    $('#finderSearch').addEventListener('submit', e => { e.preventDefault(); render(); });
    $('#activeChips').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      const k = b.dataset.k;
      if (k === 'q') q.value = '';
      if (k === 'size') setSize('all');
      if (k === 'support' || k === 'need') $(`input[name=${k}][value=${b.dataset.v}]`, finder).checked = false;
      if (k === 'industry') setIndustry('all', 'All industries');
      if (k === 'open') $('#openOnly').checked = false;
      render();
    });
    $$('[data-clear]', finder).forEach(b => b.addEventListener('click', () => {
      q.value = '';
      setSize('all');
      $$('input[name=support], input[name=need]', finder).forEach(i => i.checked = false);
      setIndustry('all', 'All industries');
      $('#openOnly').checked = false; render();
    }));
    finder.addEventListener('selectchange', e => {
      if (e.target.closest('#sizeSel')) { setSize(e.detail); if (isBiz) bizStore.set(e.detail); render(); return; }
      if (e.target.closest('#industrySel')) {
        const o = $(`#industrySel [data-value="${e.detail}"]`);
        industry = e.detail; industryLabel = o ? o.textContent.trim() : e.detail; render(); return;
      }
      const list = [...cards];
      if (e.detail === 'az') list.sort((a, b) => a.querySelector('.t-card').textContent.localeCompare(b.querySelector('.t-card').textContent));
      else list.sort((a, b) => a.dataset.order - b.dataset.order);
      list.forEach(c => grid.appendChild(c));
    });
    render();
  }

  /* ---------- Guide filters (AI in Singapore) ---------- */
  const gf = $('#guideFilters');
  if (gf) gf.addEventListener('chipchange', () => {
    const on = $('.chip[aria-pressed="true"]', gf).dataset.aud;
    $$('#guideGrid .result').forEach(c => c.classList.toggle('is-hidden', on !== 'all' && c.dataset.aud !== on));
  });

  /* ---------- FAQ search ---------- */
  const faq = $('#faqSearch');
  if (faq) {
    const items = $$('.faq-group .acc-item');
    items.forEach(it => { const t = $('.t-accordion', it); t.dataset.raw = t.textContent; });
    const run = () => {
      const q = faq.value.trim().toLowerCase();
      const words = q.split(/\s+/).filter(w => w.length > 2);
      items.forEach(it => {
        const t = $('.t-accordion', it), text = (t.dataset.raw + ' ' + $('.acc-body', it).textContent).toLowerCase();
        const hit = !words.length || words.some(w => text.includes(w));
        it.hidden = !hit;
        t.innerHTML = words.length ? esc(t.dataset.raw).replace(new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'), '<mark>$1</mark>') : esc(t.dataset.raw);
      });
      $$('.faq-group').forEach(g => g.hidden = !$$('.acc-item', g).some(i => !i.hidden));
      $('#faqNone').hidden = $$('.faq-group').some(g => !g.hidden);
    };
    faq.addEventListener('input', run);
    faq.closest('form').addEventListener('submit', e => { e.preventDefault(); run(); });
  }

  /* ---------- Search results ----------
     PROTOTYPE ONLY: the keyword routing below fakes the search engine.
     INTEGRATION: render result groups server-side, or replace show() with a call to the site search API.
     Keep the markup: [data-results] groups, .result cards with data-type, #noneTitle. */
  const sr = $('#searchPage');
  if (sr) {
    const params = new URLSearchParams(location.search);
    const q = (params.get('q') || 'AI courses').trim();
    $('#srQ').value = q;
    const ql = q.toLowerCase();
    const isAI = /\bai\b|artificial|course|learn|skill|train/.test(ql);
    const isGrant = /grant|fund|sme|shop|money|connect|internet|digital/.test(ql) && !/telephone|phone system/.test(ql);
    const isScam = /scam|fraud|safe/.test(ql);
    const show = id => { $$('[data-results]', sr).forEach(r => r.hidden = r.dataset.results !== id); };
    if (isAI) show('ai'); else if (isGrant) show('grant'); else if (isScam) show('scam');
    else { show('none'); $('#noneTitle').textContent = `No exact matches for "${q}"`; }
    document.title = `Search: ${q} | IMDA`;
    $$('[data-type-filter]').forEach(group => group.addEventListener('chipchange', () => {
      const t = $('.chip[aria-pressed="true"]', group).dataset.type;
      const scope = group.closest('[data-results]');
      $$('.result', scope).forEach(c => c.classList.toggle('is-hidden', t !== 'all' && !(c.dataset.type || '').split(' ').includes(t)));
    }));
  }

  /* ---------- Ask CODI ----------
     PROTOTYPE ONLY: TASKS and the keyword matcher stand in for the CODI service.
     INTEGRATION: replace bot() answers with responses from the CODI API. Keep add(), row() and the
     .msg-row / .msg markup so the chat UI stays the same. */
  const chat = $('#chatPanel');
  if (chat) {
    const TASKS = {
      business: [
        ['Find grants and funding', 'IMDA grants and programmes are on one page, and you can see what is open now. Pre-approved AI solutions are funded through the EDGE Grant from Enterprise Singapore.', 'Go to Grants and funding', 'find-a-grant.html'],
        ['Go digital and use AI', 'Start with AI in Singapore. It links to ready-made solutions, plans for your industry and AI tools for business.', 'Go to AI in Singapore', 'ai.html'],
        ['Hire and train tech talent', 'There are courses for your team and support to hire tech roles, such as the Company-Led Training Programme.', 'See Hire and train talent', 'hire-and-train-talent.html'],
        ['Apply for or renew a licence', 'Telecom, broadcasting, postal and other licences are applied for and renewed through one portal.', 'See licences', 'licences.html'],
        ['Partner with IMDA', 'Open calls for proposals are listed with their closing dates.', 'See Partner with IMDA', 'partner-with-imda.html'],
        ['Get a trust mark or accreditation', 'Trust marks show customers you handle data and tech well.', 'See trust marks', 'trust-marks.html']
      ],
      everyone: [
        ['Learn AI for work', 'Find a short AI course that fits your time and job, and learn how to use AI tools safely.', 'Go to Learn AI', 'learn-ai.html'],
        ['Spot and stop scams', 'Simple checks for messages, chatbots and AI-made content, with what to do if something feels wrong.', 'Go to Spot scams', 'spot-scams.html'],
        ['Grow or switch into a tech career', 'Training, job support and career switch help for people moving into tech.', 'Go to Tech careers', 'tech-careers.html'],
        ['Help a parent or friend go digital', 'Guides and support you can share with them.', 'Go to Help someone go digital', 'help-someone-go-digital.html']
      ]
    };
    const scrollEnd = () => chat.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const avatar = me => me
      ? '<span class="avatar avatar-you" aria-hidden="true"><i data-icon="user" data-size="22"></i></span>'
      : '<span class="avatar avatar-codi" aria-hidden="true"><img src="assets/codi/mascot.png" alt=""></span>';
    const row = (cls, me) => { const r = document.createElement('div'); r.className = 'msg-row' + (me ? ' me' : ''); r.innerHTML = avatar(me) + `<div class="${cls}"></div>`; chat.appendChild(r); return r; };
    const add = (html, me) => { const r = row('msg' + (me ? ' me' : ''), me); const d = r.lastElementChild; d.innerHTML = html; hydrateIcons(r); scrollEnd(); return d; };
    const bot = (html, then) => {
      const t = row('msg typing'); t.lastElementChild.innerHTML = '<i></i><i></i><i></i>'; scrollEnd();
      setTimeout(() => { t.remove(); const d = add(html); then && then(d); }, 650);
    };
    const chips = (opts, sel) => `<div class="chips">${opts.map((o, i) => `<button class="chip" data-i="${i}">${o}</button>`).join('')}</div>`;
    function lock(d, i) { $$('.chip', d).forEach((c, j) => { c.disabled = true; c.setAttribute('aria-pressed', j === i); if (j !== i) c.classList.add('is-dim'); }); }
    function askWho() {
      bot(`<p>Hi, I am CODI. Who are you here for?</p>${chips(['For businesses', 'For everyone'])}`, d => {
        $$('.chip', d).forEach((c, i) => c.addEventListener('click', () => {
          lock(d, i); const who = i === 0 ? 'business' : 'everyone';
          add(esc(c.textContent), true);
          if (window.imdaSetProfile) window.imdaSetProfile(i === 0 ? 'business' : 'public', false);
          askTask(who);
        }));
      });
    }
    function askTask(who) {
      bot(`<p>What do you want to do?</p>${chips(TASKS[who].map(t => t[0]))}`, d => {
        $$('.chip', d).forEach((c, i) => c.addEventListener('click', () => {
          lock(d, i); add(esc(c.textContent), true);
          const [, ans, cta, href] = TASKS[who][i];
          bot(`<p>${ans}</p><a class="btn btn-primary" href="${href}">${cta}</a>`, () => bot(`<p>Anything else?</p>${chips(['Start again'])}`, d2 => {
            $('.chip', d2).addEventListener('click', () => { lock(d2, 0); add('Start again', true); askWho(); });
          }));
        }));
      });
    }
    $('#chatForm').addEventListener('submit', e => {
      e.preventDefault(); const inp = $('#chatQ'); const v = inp.value.trim(); if (!v) return;
      add(esc(v), true); inp.value = '';
      const l = v.toLowerCase();
      const pick = /grant|fund|money/.test(l) ? TASKS.business[0] : /scam|fraud/.test(l) ? TASKS.everyone[1] : /course|learn|ai/.test(l) ? TASKS.everyone[0] : /licen/.test(l) ? TASKS.business[3] : null;
      if (pick) bot(`<p>${pick[1]}</p><a class="btn btn-primary" href="${pick[3]}">${pick[2]}</a>`);
      else bot(`<p>I am not sure yet. Try a few words like grant, scams or AI course, or pick a topic.</p>${chips(['Pick a topic'])}`, d => $('.chip', d).addEventListener('click', () => { lock(d, 0); askWho(); }));
    });
    askWho();
  }
})();

/* ---------- CODI sticker download dialog ----------
   INTEGRATION: pack data comes from <script type="application/json" id="stickerPacks"> on the page,
   which the CMS renders from the Sticker pack content type (name, sheet image, QR images per app). */
(function () {
  const dlg = document.getElementById('stickerDlg');
  const data = document.getElementById('stickerPacks');
  if (!dlg || !data) return;
  const PACKS = JSON.parse(data.textContent);
  const APPS = { WhatsApp: 'wa', Telegram: 'tg' };
  let opener = null;

  const focusables = () => Array.from(dlg.querySelectorAll('a[href], button:not([disabled])')).filter(el => el.offsetParent !== null);
  function close() {
    dlg.hidden = true;
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }
  function open(btn) {
    const p = PACKS[btn.dataset.pack]; if (!p) return;
    opener = btn;
    const picked = btn.dataset.app;
    dlg.querySelector('#stickerDlgTitle').textContent = p.name;
    const img = dlg.querySelector('.dlg-sheet'); img.src = p.sheet; img.alt = p.name + ' sticker sheet';
    dlg.querySelector('.dlg-codes').innerHTML = p.groups.map(g => `<div class="dlg-group"><p class="dlg-label">${g.label}</p><div class="dlg-qrs">${
      Object.entries(g.codes).map(([app, src]) => `<figure class="qr${app === picked ? ' is-picked' : ''}"><img src="${src}" alt="QR code for ${p.name} on ${app}"><figcaption class="app-${APPS[app]}"><i data-icon="${app.toLowerCase()}" data-size="16"></i>${app}</figcaption></figure>`).join('')
    }</div></div>`).join('');
    dlg.querySelectorAll('[data-open-app]').forEach(a => { const url = (p.links || {})[a.dataset.openApp]; a.href = url || '#todo'; });
    hydrateIcons(dlg);
    dlg.hidden = false;
    document.body.style.overflow = 'hidden';
    dlg.querySelector('.dlg-close').focus();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pack]');
    if (b) { open(b); return; }
    if (!dlg.hidden && (e.target === dlg || e.target.closest('.dlg-close'))) close();
  });
  document.addEventListener('keydown', e => {
    if (dlg.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();

/* Grants and funding: on screens up to 1099px the filter panel folds behind a toggle */
document.querySelectorAll('.chk-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.closest('.checker').classList.toggle('is-open', open);
  });
});

