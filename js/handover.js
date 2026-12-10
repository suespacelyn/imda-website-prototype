/* ==========================================================================
   Handover panel (PROTOTYPE ONLY)
   Adds a floating "Handover" button to every page. It opens a modal guide
   for the build vendor with four tabs:
     1. Templates        the 10 page templates, linked to each live page
     2. Component sets   the 10 component sets, linked to components.html
     3. Integration notes rendered from docs/integration-notes.md
     4. QA support       rendered from docs/qa-checklist.md
   Not part of the production package. Remove handover.css and handover.js
   when integrating.
   ========================================================================== */
(function () {
  'use strict';

  var TEMPLATES = [
    { id: 'T01', name: 'Home', file: 'index.html', figma: '01.1', desc: 'Profile picker, search, popular topics and help.' },
    { id: 'T02', name: 'Audience hub', file: 'business.html', also: 'public.html', figma: '02.1, 03.1', desc: 'Landing page for businesses or the public, with intent cards and stories.' },
    { id: 'T03', name: 'Finder', file: 'find-a-grant.html', figma: '02.2', desc: 'Filter panel and result cards for grants and programmes.' },
    { id: 'T04', name: 'Topic explainer', file: 'ai.html', figma: '04.1', desc: 'Topic overview with on-this-page menu, stats and next steps.' },
    { id: 'T05', name: 'Guide page', file: 'learn-ai.html', figma: '03.2', desc: 'Step-by-step guide with listings for courses and resources.' },
    { id: 'T06', name: 'Advice page', file: 'use-ai-safely.html', also: 'go-digital.html, hire-and-train-talent.html, licences.html, partner-with-imda.html, trust-marks.html, tech-careers.html, spot-scams.html, help-someone-go-digital.html, get-connected.html, events.html', figma: '04.2, 02.3 to 02.7, 03.3 to 03.7', desc: 'Plain-language advice with question cards, photo result cards, an agency link and a feature panel. The five business and five public task pages use it too.' },
    { id: 'T07', name: 'FAQ', file: 'faq.html', figma: '04.0a', desc: 'Grouped questions with chips and expand all.' },
    { id: 'T08', name: 'Search results', file: 'search.html', figma: '01.5, 01.6', desc: 'Grouped results, filters and the no results state.' },
    { id: 'T09', name: 'Assistant', file: 'ask-codi.html', figma: '01.8, 01.8a', desc: 'CODI topics that open the floating chat, sticker packs and the download dialog.' },
    { id: 'T10', name: 'Error page', file: '404.html', figma: '01.7', desc: 'Page not found with search and popular links.' }
  ];

  var SETS = [
    { id: 'C01', name: 'Site shell', desc: 'Masthead, header, main menu, profile sub-header, mobile menu and footer.' },
    { id: 'C02', name: 'Hero', desc: 'Hero banner themes, hero art, mascot art, breadcrumbs and the glass box.' },
    { id: 'C03', name: 'Cards', desc: 'Intent, result, agency, story, profile, topic, question and stat cards.' },
    { id: 'C04', name: 'Buttons and labels', desc: 'Buttons, links, share buttons, chips, tags and badges.' },
    { id: 'C05', name: 'Forms', desc: 'Search field, custom select, checkbox, radio and switch.' },
    { id: 'C06', name: 'Disclosure and navigation', desc: 'Accordion with expand all, and the on-this-page menu.' },
    { id: 'C07', name: 'Help', desc: 'Help strip, Ask CODI button and the call to action card.' },
    { id: 'C08', name: 'Feedback', desc: 'Toast, no results state and empty notes.' },
    { id: 'C09', name: 'Dialog', desc: 'Modal dialog with focus trap, used for sticker downloads.' },
    { id: 'C10', name: 'CODI and stickers', desc: 'Floating CODI chat on VICA, Rate this service and sticker pack cards.' }
  ];

  var TABS = [
    { key: 'templates', label: 'Templates' },
    { key: 'components', label: 'Component sets' },
    { key: 'integration', label: 'Integration notes', doc: 'docs/integration-notes.md' },
    { key: 'qa', label: 'QA support', doc: 'docs/qa-checklist.md' }
  ];

  var GEAR = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>';
  var CLOSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Small Markdown renderer for the docs: headings, paragraphs, lists,
     fenced code, pipe tables, inline code, bold and links. */
  function inline(s) {
    var codes = [];
    s = s.replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, href) {
        if (/^\s*javascript:/i.test(href)) return t;
        if (/\.md(#.*)?$/.test(href) && !/^https?:/.test(href)) href = 'docs/' + href.replace(/^(\.\/|docs\/)/, '');
        return '<a href="' + href + '"' + (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>';
      });
    return s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<code>' + esc(codes[i]) + '</code>'; });
  }

  function md(src) {
    var lines = src.replace(/\r/g, '').split('\n');
    var out = [], i = 0, para = [];
    function flush() { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } }
    function cells(l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); }
    while (i < lines.length) {
      var l = lines[i];
      if (/^```/.test(l)) {
        flush(); var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i++; }
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>'); i++; continue;
      }
      var h = /^(#{1,4})\s+(.*)$/.exec(l);
      if (h) { flush(); var n = Math.min(h[1].length, 3); out.push('<h' + n + '>' + inline(h[2]) + '</h' + n + '>'); i++; continue; }
      if (/^\s*\|/.test(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        flush();
        var head = cells(l), rows = []; i += 2;
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
        out.push('<table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
        continue;
      }
      var ul = /^\s*[-*]\s+/, ol = /^\s*\d+[.)]\s+/;
      if (ul.test(l) || ol.test(l)) {
        flush();
        var tag = ol.test(l) ? 'ol' : 'ul', re = tag === 'ol' ? ol : ul, items = [];
        while (i < lines.length && re.test(lines[i])) {
          var item = lines[i].replace(re, ''); i++;
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !ul.test(lines[i]) && !ol.test(lines[i])) { item += ' ' + lines[i].trim(); i++; }
          items.push('<li>' + inline(item) + '</li>');
        }
        out.push('<' + tag + '>' + items.join('') + '</' + tag + '>');
        continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      para.push(l.trim()); i++;
    }
    flush();
    return out.join('\n');
  }

  function card(href, id, title, desc, file) {
    return '<a class="ho-item" href="' + href + '"><span class="ho-id">' + id + '</span><span><h3>' + esc(title) + '</h3><p>' + esc(desc) + '</p>' +
      (file ? '<span class="ho-file">' + esc(file) + '</span>' : '') + '</span></a>';
  }

  var views = {
    templates: function () {
      return '<p class="ho-intro">Ten page templates, each built as production-ready HTML, CSS and JavaScript. Open a template to see it live. Field lists for the CMS are in docs/templates.md.</p>' +
        '<div class="ho-grid">' + TEMPLATES.map(function (t) {
          return card(t.file, t.id, t.name, t.desc, t.file + (t.also ? ', ' + t.also : '') + '  |  Figma ' + t.figma);
        }).join('') + '</div>' +
        '<div class="ho-actions"><a class="btn btn-secondary" href="docs/templates.md" target="_blank">Open templates.md</a></div>';
    },
    components: function () {
      return '<p class="ho-intro">Ten component sets shared across the templates. Each set links to the live component library with markup you can copy.</p>' +
        '<div class="ho-grid">' + SETS.map(function (c) {
          return card('components.html#' + c.id.toLowerCase(), c.id, c.name, c.desc);
        }).join('') + '</div>' +
        '<div class="ho-actions"><a class="btn btn-primary" href="components.html">Open the component library</a><a class="btn btn-secondary" href="docs/components.md" target="_blank">Open components.md</a></div>';
    }
  };

  var cache = {};
  function loadDoc(path, el) {
    if (cache[path]) { el.innerHTML = cache[path]; return; }
    el.innerHTML = '<p class="ho-err">Loading…</p>';
    fetch(path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
      cache[path] = '<div class="ho-md">' + md(t) + '</div><div class="ho-actions"><a class="btn btn-secondary" href="' + path + '" target="_blank">Open ' + path.split('/').pop() + '</a></div>';
      el.innerHTML = cache[path];
    }).catch(function () {
      el.innerHTML = '<p class="ho-err">This guide opens when the prototype runs from a local server. Open <a href="' + path + '">' + path + '</a> instead.</p>';
    });
  }

  function build() {
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ho-fab';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML = GEAR + '<span class="ho-fab-lbl" aria-hidden="true">Handover guide</span>';
    fab.setAttribute('aria-label', 'Open the handover guide for the build vendor');

    var scrim = document.createElement('div');
    scrim.className = 'ho-scrim';
    scrim.hidden = true;
    scrim.innerHTML =
      '<div class="ho" role="dialog" aria-modal="true" aria-labelledby="hoTitle">' +
        '<div class="ho-head"><div><h2 id="hoTitle">Front-end handover</h2><p>Templates, component sets, integration notes and QA support for the build vendor.</p></div>' +
        '<button type="button" class="ho-close" aria-label="Close">' + CLOSE + '</button></div>' +
        '<div class="ho-tabs" role="tablist">' + TABS.map(function (t, i) {
          return '<button type="button" class="ho-tab" role="tab" id="hoTab-' + t.key + '" aria-controls="hoPanel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-tab="' + t.key + '">' + t.label + '</button>';
        }).join('') + '</div>' +
        '<div class="ho-body" id="hoPanel" role="tabpanel" tabindex="0"></div>' +
      '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(scrim);

    var dlg = scrim.querySelector('.ho'), body = scrim.querySelector('.ho-body'), tabs = [].slice.call(scrim.querySelectorAll('.ho-tab')), opener = null;

    function show(key) {
      tabs.forEach(function (t) { var on = t.dataset.tab === key; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      body.setAttribute('aria-labelledby', 'hoTab-' + key);
      var tab = TABS.filter(function (t) { return t.key === key; })[0];
      if (tab.doc) loadDoc(tab.doc, body); else body.innerHTML = views[key]();
      body.scrollTop = 0;
      try { sessionStorage.setItem('imda-handover-tab', key); } catch (e) {}
    }
    function open() {
      opener = document.activeElement;
      var last; try { last = sessionStorage.getItem('imda-handover-tab'); } catch (e) {}
      show(TABS.some(function (t) { return t.key === last; }) ? last : 'templates');
      scrim.hidden = false;
      document.body.style.overflow = 'hidden';
      scrim.querySelector('.ho-tab[aria-selected="true"]').focus();
    }
    function close() {
      scrim.hidden = true;
      document.body.style.overflow = '';
      if (opener && opener.focus) opener.focus();
    }

    fab.addEventListener('click', open);
    scrim.querySelector('.ho-close').addEventListener('click', close);
    scrim.addEventListener('click', function (e) { if (e.target === scrim) close(); });
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.dataset.tab); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length];
        n.focus(); show(n.dataset.tab);
      });
    });
    scrim.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
