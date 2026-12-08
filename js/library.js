/*
 * IMDA front end: component library page (components.html only).
 * Turns every <template class="lib-example"> into a live preview plus a "Show HTML" code block.
 * Load order: icons.js, site.js, pages.js, library.js.
 *
 * site.js binds chips, selects, accordions, search forms and hero art once when a page loads, before
 * these previews exist. So this file gives the previews the same small behaviours. Delegated listeners
 * in site.js (share buttons, #todo links, closing open selects) already work in previews.
 * On site pages none of this is needed: the markup is in the page when site.js runs.
 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Remove the template's own indent so the code reads from column one. */
  function dedent(html) {
    const lines = html.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
    const indents = lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length);
    const cut = indents.length ? Math.min(...indents) : 0;
    return lines.map(l => l.slice(cut)).join('\n');
  }

  /* Hero art. Same drawing as heroArt() in site.js, which is not exposed globally. */
  const BLOB = 'M684.67 0L101.66 0C132.57 29.94 145.9 59.28 145.9 105.71C145.9 188.62 101.29 222.34 51.15 270.07C19.64 300.07 0 342.42 0 389.36C0 480.31 73.73 554.04 164.67 554.04C232.71 554.04 292.28 518.47 316.21 453.92C340.15 389.36 395.84 336.11 473 354.4C644.38 395.04 578.64 560 684.67 560L684.67 0Z';
  let artN = 0;
  function heroArt(el) {
    const id = 'libha' + (++artN);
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

  /* Behaviours, copied from site.js and scoped to one preview */
  function bind(root) {
    $$('.hero-art[data-img]', root).forEach(heroArt);

    $$('[data-chips]', root).forEach(group => {
      const single = group.dataset.chips === 'single';
      $$('.chip', group).forEach(c => c.addEventListener('click', () => {
        if (single) $$('.chip', group).forEach(x => x.setAttribute('aria-pressed', x === c));
        else c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
        group.dispatchEvent(new CustomEvent('chipchange', { bubbles: true }));
      }));
    });

    $$('.select', root).forEach(sel => {
      const btn = $('.select-btn', sel), list = $('.select-list', sel);
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const open = !list.classList.contains('show');
        $$('.select-list.show').forEach(l => { if (l !== list) { l.classList.remove('show'); l.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
        list.classList.toggle('show', open); btn.setAttribute('aria-expanded', open);
      });
      $$('button', list).forEach(o => o.addEventListener('click', () => {
        $$('button', list).forEach(x => x.setAttribute('aria-selected', x === o));
        $('span', btn).textContent = o.dataset.label || o.textContent.trim();
        list.classList.remove('show'); btn.setAttribute('aria-expanded', 'false');
        sel.dispatchEvent(new CustomEvent('selectchange', { detail: o.dataset.value, bubbles: true }));
      }));
    });

    $$('.acc-head', root).forEach(h => h.addEventListener('click', () => h.setAttribute('aria-expanded', h.getAttribute('aria-expanded') !== 'true')));
    $$('[data-expand-all]', root).forEach(b => b.addEventListener('click', () => {
      const heads = $$('.acc-head', $(b.dataset.expandAll));
      const open = heads.some(h => h.getAttribute('aria-expanded') !== 'true');
      heads.forEach(h => h.setAttribute('aria-expanded', open)); b.textContent = open ? 'Collapse all' : 'Expand all';
    }));

    /* Search forms go to the search page when they have words. Other preview forms stay put. */
    $$('form', root).forEach(f => f.addEventListener('submit', e => {
      if (!f.hasAttribute('data-search')) { e.preventDefault(); return; }
      const q = $('input', f).value.trim(); if (!q) { e.preventDefault(); $('input', f).focus(); }
    }));
  }

  /* Templates to previews */
  const SURFACE = { purple: 'lib-on-purple', blue: 'lib-on-blue', subtle: 'lib-on-subtle' };
  $$('template.lib-example').forEach(tpl => {
    const title = tpl.dataset.title || 'Example';
    const preview = document.createElement('div');
    preview.className = 'lib-preview';
    if (tpl.dataset.surface && SURFACE[tpl.dataset.surface]) preview.classList.add(SURFACE[tpl.dataset.surface]);
    if (tpl.hasAttribute('data-flush')) preview.classList.add('lib-flush');
    if (tpl.hasAttribute('data-static')) preview.classList.add('lib-static');
    preview.setAttribute('role', 'group');
    preview.setAttribute('aria-label', 'Preview: ' + title);
    preview.appendChild(tpl.content.cloneNode(true));
    hydrateIcons(preview);
    bind(preview);

    const details = document.createElement('details');
    details.className = 'lib-code';
    details.innerHTML = `<summary>Show HTML</summary><pre><code>${esc(dedent(tpl.innerHTML))}</code></pre>`;
    const sum = $('summary', details);
    details.addEventListener('toggle', () => { sum.textContent = details.open ? 'Hide HTML' : 'Show HTML'; });

    tpl.after(preview, details);
  });

  /* Toast demo: window.imdaToast(html, ms) is set up by site.js */
  $$('[data-lib-toast]').forEach(b => b.addEventListener('click', () => {
    if (window.imdaToast) window.imdaToast(`${icon('check', 20)}<span>Saved</span>`, 2400);
  }));
})();
