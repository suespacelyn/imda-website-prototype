/*
 * IMDA front end: floating widgets on every page.
 * 1. CODI chat, 2. Rate this service, 3. Advisory bar (pages with body[data-advisory]).
 * Load order: icons.js, site.js, widgets.js, pages.js.
 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const session = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- CODI chat ----------
     INTEGRATION: CODI runs on VICA, GovTech's chatbot platform. In production, load the VICA web chat script and
     set its theme, greeting and quick replies to match this panel. Everything here uses what a VICA window offers:
     text, quick replies, link buttons, restart, download and open in a new window.
     PROTOTYPE ONLY: TASKS and the keyword matcher stand in for VICA's answers. */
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

  const host = document.createElement('div');
  host.innerHTML = `
    <button type="button" class="codi-fab" aria-label="Chat with CODI" aria-controls="codi" aria-expanded="false"><img src="assets/codi/mascot.png" alt=""></button>
    <section class="codi" id="codi" role="dialog" aria-labelledby="codiT" hidden>
      <div class="codi-bar"><h2 id="codiT">Ask CODI</h2><div class="codi-tools">
        <button type="button" data-codi-pop aria-label="Open chat in a new window">${icon('external-link', 20)}</button>
        <button type="button" data-codi-min aria-label="Minimise chat">${icon('minus', 24)}</button></div></div>
      <div class="codi-body">
        <div class="codi-log" id="codiLog" aria-live="polite" tabindex="0" aria-label="Messages"></div>
        <form class="codi-form"><label class="sr-only" for="codiQ">Type a question</label><input id="codiQ" placeholder="Ask me anything" autocomplete="off"><button type="submit" aria-label="Send">${icon('arrow-up', 20)}</button></form>
        <div class="codi-foot"><button type="button" data-codi-restart aria-label="Start again">${icon('rotate-cw', 20)}</button><button type="button" data-codi-save aria-label="Download this chat">${icon('download', 20)}</button><span class="by"><b>VICA</b>Powered by GovTech</span></div>
      </div>
    </section>`;
  while (host.firstElementChild) document.body.appendChild(host.firstElementChild);

  const panel = $('#codi'), log = $('#codiLog'), fab = $('.codi-fab'), input = $('#codiQ');
  let started = false, opener = null, run = 0;
  const scrollTo = el => { log.scrollTop = Math.max(0, el.offsetTop - log.offsetTop - 12); };
  const add = (html, me) => { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const bot = (html, then) => {
    const id = run, t = add('<i></i><i></i><i></i>'); t.classList.add('typing');
    setTimeout(() => { if (id !== run) return; t.remove(); const d = add(html); if (then) then(); scrollTo(d); }, 500);
  };
  /* Quick replies: a full-width list, so long task names stay on one line. The list goes away once one is picked. */
  function options(list) {
    const w = document.createElement('div'); w.className = 'codi-opts';
    list.forEach(([label, fn, back]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'codi-opt' + (back ? ' is-back' : '');
      b.innerHTML = back ? `${icon('chevron-left', 18)}<span>${label}</span>` : `<span>${label}</span>${icon('chevron-right', 18)}`;
      b.addEventListener('click', () => { clearOptions(); if (!back) add(esc(label), true); fn(); input.focus({ preventScroll: true }); });
      w.appendChild(b);
    });
    log.appendChild(w);
  }
  const clearOptions = () => $$('.codi-opts', log).forEach(o => o.remove());
  const askWho = () => options([['For businesses', () => askTask('business')], ['For everyone', () => askTask('everyone')]]);
  const askTask = who => bot('<p>What do you want to do?</p>', () => options([...TASKS[who].map(t => [t[0], () => answer(t, who)]), ['Back', () => bot('<p>Who are you here for?</p>', askWho), true]]));
  const answer = (t, who) => bot(`<p>${t[1]}</p><a class="btn btn-primary" href="${t[3]}">${t[2]}</a>`, () => options([['See other topics', () => askTask(who)]]));
  function start() {
    run++; started = true;
    log.innerHTML = `<div class="codi-hi"><span class="codi-face"><img src="assets/codi/mascot.png" alt=""></span><h3>Hi, how can I help you today?</h3><p>I am CODI, IMDA's virtual assistant. Type a question, or pick who you are here for. I will never ask for your bank details or passwords.</p></div>`;
    askWho(); log.scrollTop = 0;
  }
  function openChat(topic, from) {
    closeRate(); if (!started || topic) start();
    opener = from || document.activeElement;
    panel.hidden = false; root.classList.add('codi-open'); fab.setAttribute('aria-expanded', 'true');
    if (topic) { const [who, i] = topic.split(':'), t = TASKS[who][+i]; clearOptions(); add(esc(t[0]), true); answer(t, who); }
    if (matchMedia('(min-width: 768px)').matches) input.focus({ preventScroll: true }); else $('[data-codi-min]').focus();
  }
  function closeChat() {
    if (panel.hidden || root.classList.contains('codi-window')) return;
    panel.hidden = true; root.classList.remove('codi-open'); fab.setAttribute('aria-expanded', 'false');
    (opener && opener.offsetParent ? opener : fab).focus({ preventScroll: true });
  }
  window.imdaOpenCodi = openChat;
  fab.addEventListener('click', () => openChat(null, fab));
  $('[data-codi-min]').addEventListener('click', closeChat);
  $('[data-codi-restart]').addEventListener('click', start);
  $('[data-codi-pop]').addEventListener('click', () => { window.open('ask-codi.html?chat=window', 'codi', 'width=440,height=720'); closeChat(); });
  $('[data-codi-save]').addEventListener('click', () => {
    const text = $$('.msg:not(.typing)', log).map(m => (m.classList.contains('me') ? 'You: ' : 'CODI: ') + $$('p', m).map(p => p.textContent).concat($('p', m) ? [] : [m.textContent]).join(' ')).join('\n');
    if (!text) { imdaToast(`${icon('info', 20)}<span>Start a chat first, then download it.</span>`, 2600); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'codi-chat.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('.codi-form').addEventListener('submit', e => {
    e.preventDefault(); const v = input.value.trim(); if (!v) return;
    clearOptions(); add(esc(v), true); input.value = '';
    const l = v.toLowerCase(), B = TASKS.business, E = TASKS.everyone;
    const hit = /grant|fund|money/.test(l) ? [B[0], 'business'] : /scam|fraud/.test(l) ? [E[1], 'everyone'] : /parent|senior|elder|mother|father/.test(l) ? [E[3], 'everyone'] : /licen/.test(l) ? [B[3], 'business'] : /course|learn|\bai\b/.test(l) ? [E[0], 'everyone'] : /career|job/.test(l) ? [E[2], 'everyone'] : null;
    if (hit) answer(...hit);
    else bot('<p>I am not sure yet. Try a few words like grant, scams or AI course, or pick a topic.</p>', askWho);
  });
  /* Ask CODI buttons open the chat where you are. Without JavaScript they still lead to the Ask CODI page. */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-codi-topic], [data-codi-open], a.btn-codi, .help-way a[href="ask-codi.html"]');
    if (!t || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); e.stopPropagation();
    $('#mnav')?.classList.remove('show'); root.style.overflow = '';
    openChat(t.dataset.codiTopic, t);
  }, true);

  /* ---------- Rate this service ----------
     INTEGRATION: send the page address, score (1 to 6) and comment to the analytics tool IMDA uses, so scores can be
     compared page by page. PROTOTYPE ONLY: nothing is sent or stored. */
  const rhost = document.createElement('div');
  rhost.innerHTML = `
    <button type="button" class="rate-tab" data-rate-open aria-controls="rate"><span>Rate this service</span></button>
    <section class="rate" id="rate" role="dialog" aria-labelledby="rateT" hidden><div class="rate-head"><h2 id="rateT" tabindex="-1">How was your experience with this website?</h2><button type="button" data-rate-close aria-label="Close">${icon('close', 20)}</button></div>
      <form><fieldset><legend class="sr-only">Score from 1, not satisfied, to 6, very satisfied</legend><div class="rate-scale">${[1, 2, 3, 4, 5, 6].map(n => `<label><input type="radio" name="score" value="${n}">${n}</label>`).join('')}</div></fieldset>
      <div class="rate-ends" aria-hidden="true"><span>Not satisfied</span><span>Very satisfied</span></div>
      <div class="rate-more" hidden><label for="rateC">What can we do better? (optional)</label><textarea id="rateC"></textarea><p>Please leave out personal details.</p><button class="btn btn-primary" type="submit">Send feedback</button></div></form></section>`;
  while (rhost.firstElementChild) document.body.appendChild(rhost.firstElementChild);
  const rate = $('#rate'); let rateFrom = null;
  function openRate(from) { closeChat(); rateFrom = from; rate.hidden = false; root.classList.add('rate-open'); $('#rateT').focus({ preventScroll: true }); }
  function closeRate(back) { if (rate.hidden) return; rate.hidden = true; root.classList.remove('rate-open'); if (back) rateFrom?.focus({ preventScroll: true }); }
  document.addEventListener('click', e => { const o = e.target.closest('[data-rate-open]'); if (o) { e.preventDefault(); openRate(o); } });
  $('[data-rate-close]').addEventListener('click', () => closeRate(true));
  $('form', rate).addEventListener('change', () => { $('.rate-more').hidden = false; });
  $('form', rate).addEventListener('submit', e => {
    e.preventDefault(); e.target.reset(); $('.rate-more').hidden = true; closeRate(true);
    imdaToast(`${icon('check', 20)}<span>Thank you. Your feedback helps us improve this website.</span>`, 4000);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!rate.hidden) closeRate(true); else closeChat(); } });

  /* ---------- Advisory ---------- */
  const adv = $('#advisory');
  if (adv) {
    if (session.get('imda-advisory') === 'closed') adv.hidden = true;
    $('button', adv).addEventListener('click', () => { adv.hidden = true; session.set('imda-advisory', 'closed'); });
  }

  /* ---------- Chat in its own window ---------- */
  if (new URLSearchParams(location.search).get('chat') === 'window') { root.classList.add('codi-window'); document.body.classList.add('codi-window'); openChat(); }
})();
