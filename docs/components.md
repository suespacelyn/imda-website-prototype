# Components

This document describes the 10 component sets in the front-end build. Each set lists its components with class names, variants, states, the markup they need, how they behave, and accessibility notes. The set IDs match the live component library at `components.html#c01` to `components.html#c10`.

Snippets are copied from the prototype pages. Icons are written as `i data-icon` placeholders, which `hydrateIcons()` in `js/icons.js` swaps for inline SVG.

| ID | Set | Main classes | Figma components |
| --- | --- | --- | --- |
| C01 | Site shell | `masthead`, `site-header`, `nav-panel`, `mnav`, `subheader`, `site-footer` | UI/Masthead V3, UI/Site header V3, UI/Profile sub-header V2, UI/Footer |
| C02 | Hero | `hero`, `hero-art`, `crumbs`, `glass` | UI/Hero art |
| C03 | Cards | `card`, `intent`, `result`, `result-img`, `agency`, `story`, `picture`, `question`, `stat`, `profile-card`, `featured`, `topic` and content bands | IMDA/Result card, IMDA/Result card with image, IMDA/Profile card |
| C04 | Buttons and labels | `btn`, `chip`, `tag`, `badge`, `tile`, `share-btn`, `link-arrow`, `ext-link`, `ic` | IMDA/Button, IMDA/Share button |
| C05 | Forms | `search-field`, `select`, `check`, `radio`, `switch`, `checker` | |
| C06 | Disclosure and navigation | `accordion`, `otp`, `layout-side`, `chips[data-chips]`, `crumbs` | IMDA/Accordion, IMDA/On this page item |
| C07 | Help | `help`, `help-card`, `help-way`, `codi`, `cta-card` | IMDA/Help strip |
| C08 | Feedback | `toast`, `empty-note`, `state`, `mark` | |
| C09 | Dialog | `dlg-scrim`, `dlg`, `dlg-head`, `dlg-close`, `dlg-body`, `dlg-foot` | IMDA/Dialog |
| C10 | CODI and stickers | `chat`, `chat-panel`, `msg-row`, `msg`, `typing`, `avatar`, `sticker-card`, `qr` | IMDA/Sticker pack card, IMDA/Sticker download dialog |

## Shared rules

- Naming follows the pattern set out at the top of `css/site.css`: component class (`result`), element inside it (`result .body`), modifier (`result-img`), and state (`is-hidden`, `is-picked`, `aria-pressed`).
- All colours, radii and shadows come from `css/tokens.css`. Do not hard-code new values.
- Focus uses one 2px outline in `--border-focus` (`:focus-visible` in `site.css`). Buttons draw it as a 2px box shadow instead.
- Under `prefers-reduced-motion: reduce`, transitions and smooth scrolling are turned off.

## C01 Site shell

The parts every page shares. In the prototype, `site.js` writes them into `div#shell-top` and `div#shell-bottom` from `headerHTML()` and `footerHTML()`. In production these become server-side partials. See [integration-notes.md](integration-notes.md#global-partials).

### Skip link

- Class: `skip`
- Markup: `a.skip` with `href="#main"`. Every template's `main` has `id="main"`.
- Behaviour: hidden above the page until focused.

### Masthead (UI/Masthead V3)

- Classes: `masthead`, `how`, `corp`
- Content: "A Singapore Government Agency Website", the "How to identify" link, and corporate links (About IMDA, News and events).
- Responsive: `corp` links hide at 767px.

```
<div class="masthead"><div class="wrap">
  <span>A Singapore Government Agency Website</span><a class="how" href="#todo">How to identify</a>
  <span class="corp"><a href="#todo">About IMDA</a><a href="#todo">News and events</a></span>
</div></div>
```

### Site header and main menu (UI/Site header V3)

- Classes: `site-header`, `logo`, `nav`, `nav-item`, `nav-trigger`, `nav-panel`, `menu-list`, `menu-link`, `header-actions`, `icon-btn`, `btn-codi-head`, `menu-btn`, `search-pop`, `scrim`
- Variants: a `nav-item` with `data-nav` opens a panel. A `nav-item` without it is a plain link (AI in Singapore).
- States: `nav-item.open`, `nav-trigger[aria-expanded="true"]` (brand colour, underline bar, chevron turned), `nav-trigger.is-current` (set from `body[data-nav]`), `search-pop.show`, `scrim.show`.
- Behaviour (`site.js`): one popover open at a time (`closeAll()`). Clicking outside or pressing Escape closes them. The scrim shows while a menu panel is open. The search toggle `#searchToggle` opens `#searchPop` and moves focus to `#hdrQ`.
- Responsive: at 1099px the `nav` and the header Ask CODI button hide and the menu button `#menuToggle` shows.

```
<div class="nav-item" data-nav="grants">
  <button class="nav-trigger" aria-expanded="false" aria-controls="np-grants">Grants and funding</button>
  <div class="nav-panel" id="np-grants">
    <p class="t-category">Grants and funding</p>
    <div class="menu-list">
      <a class="menu-link" href="find-a-grant.html"><span class="tile">...</span><span class="txt"><b class="t-small">Find a grant or funding</b><span class="t-body">See what your company qualifies for and what is open now.</span></span></a>
    </div>
  </div>
</div>
```

Accessibility: triggers are buttons with `aria-expanded` and `aria-controls`. The nav has `aria-label="Main"`. The search form has `role="search"` and a visually hidden label.

### Mobile menu

- Classes: `mnav`, `mnav-top`, `mnav-body`, `mnav-group`, `mnav-extra`
- States: `mnav.show`, `mnav-group > button[aria-expanded="true"]` opens its `menu-list`.
- Behaviour: `#menuToggle` opens it, locks page scroll and focuses `#menuClose`. Escape or `#menuClose` closes it.
- Accessibility: `role="dialog"`, `aria-modal="true"`, `aria-label="Menu"`. See the open items in the integration notes for focus handling.

### Profile sub-header (UI/Profile sub-header V2)

- Classes: `subheader`, `profile-switch`, `profile-pill`, `pp-lbl`, `profile-menu`, `profile-opt`, `sub-divider`, `sub-links`, `sub-link`
- Variants: `subheader[data-profile="none"]` (no task links, only a purple "Select a profile" tab under the logo), `subheader[data-profile="business"]` (blue tint), `subheader[data-profile="public"]` (teal tint).
- States: `profile-menu.show`, `profile-opt[aria-checked="true"]` (tick shows), `sub-link.active` with `aria-current="page"` (set from `body[data-sub]`).
- Behaviour: choosing a profile saves it under the local storage key `imda-profile`, re-renders the links, fires `profilechange` on `document`, and shows a toast with Undo. Links come from the `SUBNAV` lists in `site.js`.
- Responsive: at 767px the "Select profile:" label (`pp-lbl`) and divider hide and the links scroll sideways.

```
<div class="profile-switch">
  <button class="profile-pill" id="profileBtn" aria-haspopup="true" aria-expanded="false"></button>
  <div class="profile-menu" id="profileMenu" role="menu" aria-label="Select profile">
    <button class="profile-opt" role="menuitemradio" data-p="business"><span class="txt"><b>For businesses</b><span>Grants, going digital, talent, licences</span></span>...</button>
  </div>
</div>
<span class="sub-divider" aria-hidden="true"></span>
<nav class="sub-links" id="subLinks" aria-label="Tasks"></nav>
```

### Footer (UI/Footer)

- Classes: `site-footer`, `foot-cols`, `foot-col`, `foot-logo`, `foot-legal`, `updated`
- Content: four columns (corporate links, For businesses, For the public, Get help), legal links and a "Last updated" date.
- Responsive: four columns to two at 767px. The date moves to its own line.

### Layout helpers

- `wrap`: the page container, 1200px plus gutters.
- `section`, `section-sm`, `section-md`: vertical section padding.
- `grid` with `grid-2`, `grid-3`, `grid-4`: card grids with a 24px gap.
- `head`, `head-row`: section heading groups.

## C02 Hero

### Hero

- Classes: `hero`, `hero-text`, `hero-text narrow`, `hero-tall`
- Variants: `data-theme="purple"`, `data-theme="blue"`, `data-theme="teal"`. Purple adds a soft light circle. Blue is used for business pages, teal for public pages.
- Spacing modifiers on `hero-text`: `gap-18`, `gap-28`.
- Contents seen in the templates: breadcrumbs (`crumbs`), a badge, the display heading (`t-display`), intro (`t-intro`), buttons, a search field, popular chips (`hero-popular`), a `glass` panel, or the hub filter (`hub-filter`).

```
<section class="hero" data-theme="blue">
  <div class="wrap">
    <div class="hero-text">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><span aria-current="page">For businesses</span></nav>
      <h1 class="t-display">For businesses</h1>
      <p class="t-intro">What do you want to do? Choose your type of business to see the best fits first.</p>
    </div>
  </div>
  <div class="hero-art" data-img="assets/img/1aa7163c.jpg"></div>
</section>
```

### Hero art (UI/Hero art)

- Class: `hero-art`
- Variants: `data-img` (a photo clipped to the blob shape) or `data-mascot` (the CODI image on a tint blob, used on Ask CODI with `data-img=""`).
- Behaviour: `heroArt()` in `site.js` draws an SVG with the blob clip path, a white outline arch and a 7 by 7 dot grid, and places the image inside.
- Accessibility: the SVG is `aria-hidden="true"`, so photos are decorative. Where the art carries meaning (the mascot), set `role="img"` and an `aria-label` on the `hero-art` element, as `ask-codi.html` does.
- Responsive: at 767px the art moves under the text with an aspect ratio of 685 by 400.

### Glass panel

- Classes: `glass`, `lbl`, `tick`
- Use: a short list of points in the hero ("WHAT YOU CAN DO", "IN SHORT").

```
<div class="glass">
  <p class="lbl">WHAT YOU CAN DO</p>
  <ul>
    <li><span class="tick"><i data-icon="check" data-size="14"></i></span>See which ones are open now.</li>
  </ul>
</div>
```

### Popular searches

- Classes: `hero-popular`, `lbl`, with `chip chip-white` links.

## C03 Cards

All cards start from `card` (white, 1px border, 16px radius). A card that is a link is an `a.card`.

### Task card

- Classes: `card intent`, `top`, `tile`
- States: hover and focus fill with the brand tint and border. `intent.is-hidden` hides it.

```
<a class="card intent" href="find-a-grant.html"><span class="tile"><i data-icon="hand-coins"></i></span><span class="top"><b class="t-card">Find a grant or funding</b><i data-icon="chevron-right"></i></span><p>See what your company qualifies for and what is open now.</p></a>
```

### Result card (IMDA/Result card)

- Classes: `card result`, `badges`, `facts`
- Variants: `result-img` with an image and a `body` wrapper (IMDA/Result card with image), `result closed` (grey title).
- States: `result.is-hidden` and the `hidden` attribute hide it.
- Photo result card (`result-img`): photo on the left (200px wide, full card height), body on the right. It stacks with the photo on top at 560px and below. Sticker cards keep the vertical layout.
- The whole photo card is the link. There is no "See details" button. The title holds the only link (`h3.t-card > a.card-link`), and its `::after` stretches over the card, so screen readers hear one link named after the programme. Hover gives a brand border, and keyboard focus gives a single outline around the card.
- Data attributes: `data-size`, `data-support`, `data-industry`, `data-needs`, `data-open`, `data-order` on grant cards, `data-aud` on guide cards, `data-type` on search results.

```
<article class="card result" data-size="startup sme" data-support="solution" data-industry="all" data-needs="digital ai" data-open="yes" data-order="1">
  <span class="tile"><i data-icon="sparkles"></i></span>
  <div class="badges"><span class="badge">Open now</span><span class="badge badge-outline">Digital solution</span></div>
  <h3 class="t-card">GenAI Navigator</h3>
  <p>Find generative AI tools that suit your business.</p>
  <div class="facts"><span>Type: Digital solution</span><span>Part of: SMEs Go Digital</span></div>
  <a class="btn btn-secondary" href="#todo">See details</a>
</article>
```

```
<article class="card result result-img"><img src="assets/img/5d8132c8.jpg" alt=""><div class="body"><div class="badges"><span class="badge">Guide</span></div><h3 class="t-card">Safe and secure use of generative AI</h3><p>Tips for people using generative AI tools in daily life.</p><div class="facts"><span>For individuals</span><span>2 PDFs</span></div><a class="btn btn-secondary" href="#todo">See details</a></div></article>
```

### Agency card

- Classes: `card agency`, `txt`
- Use: support run by another agency, with an external link (`ext-link`).

```
<div class="card agency">
  <span class="tile"><i data-icon="building-2"></i></span>
  <div class="txt"><p class="t-category">Enterprise Singapore</p><h3 class="t-card">EDGE Grant</h3><p>Funds pre-approved AI and digital solutions listed on SMEs Go Digital.</p></div>
  <a class="ext-link" href="#todo">Go to Enterprise Singapore<i data-icon="external-link" data-size="20"></i></a>
</div>
```

### Story card

- Classes: `card story`, `body`, `title`
- State: on hover the title turns brand colour.

### Picture card

- Classes: `card picture`, `body`, `link-arrow`
- State: on hover the border turns brand colour.

### Question card

- Classes: `question` (tinted panel, no border), with `tile tile-bold`.

### Stat card

- Classes: `card stat`, with the figure in `t-display`.

### Profile card (IMDA/Profile card)

- Classes: `card profile-card`, `illus`
- Behaviour: the button carries `data-set-profile` (`business` or `public`). `pages.js` saves it to `imda-profile` on click.

```
<article class="card profile-card">
  <div class="illus"><img src="assets/illus/growth-arrow.svg" alt=""></div>
  <h3 class="t-content">For businesses</h3>
  <p class="t-large">Funding, going digital, training your team, and licences. Find what your company qualifies for and what is open now.</p>
  <div class="tags"><span class="tag">Start-ups</span><span class="tag">SMEs</span><span class="tag">Multinational corporations</span></div>
  <a class="btn btn-primary" href="business.html" data-set-profile="business">Explore more for my business</a>
</article>
```

### Featured topic and topic links

- Classes: `topics-row`, `featured`, `topic-list`, `topic`, `arr`

### Content bands

Wide blocks that group content inside a template.

- `ai-banner`: Home AI in Singapore strip
- `in-short`: three-point summary with `pt` items
- `biz-band`: business support band with tick list and `collage` images
- `share-band`: share pack band with `illus` and `txt`
- `spot`: image beside text with a `ticks` list
- `timeline`: ordered list of `tl-step` items with a `track`
- `faq-split`: intro column beside an accordion

Accessibility for cards: images inside link cards use `alt=""` because the card text names the link. Card headings use the right level for their place on the page (`h3` under an `h2` section).

## C04 Buttons and labels

### Button (IMDA/Button)

- Classes: `btn` with one of `btn-primary`, `btn-secondary`, `btn-ghost`, `btn-text`
- Modifiers: `btn-text flush` (no side padding), `btn-codi-head` (header Ask CODI button, see `btn-codi` under C07)
- States: hover darkens or tints. Focus shows a 2px ring. Buttons are underlined by design.
- Use `a.btn` for navigation and `button.btn` for actions.

```
<a class="btn btn-primary" href="ai.html">Explore AI in Singapore</a>
<a class="btn btn-secondary" href="#todo">See details</a>
<button class="btn btn-text flush" type="button" data-clear>Clear all</button>
```

### Text links

- `link-arrow`: underlined brand link, used at the end of picture and question cards.
- `ext-link`: link to another site with the `external-link` icon.

### Chip

- Classes: `chip`, inside `chips`
- Variants: `chip-white` (on the purple hero), `chip.selected` (active filter with a close icon), `chip.is-dim` (unchosen option in a CODI answer).
- States: `aria-pressed="true"` fills it with brand purple.
- Use: link chips (`a.chip`) for suggested searches, toggle chips (`button.chip`) inside a `data-chips` group. See C06 for the toggle behaviour.

### Tag

- Classes: `tags`, `tag`. Outline labels for audiences on profile cards.

### Badge

- Classes: `badges`, `badge`
- Variants: `badge` (filled), `badge-secondary` (tinted), `badge-outline`, `badge-closed` (grey). `corner-tag` places a badge on the sticker card corner.

### Icon tile

- Classes: `tile`
- Variants: `tile-bold` (gradient), `tile-sm` (36px), `tile-40` (40px).

### Share button (IMDA/Share button)

- Classes: `share`, `share-btns`, `share-btn`
- Variants: `share-btn lbl` (icon and label), `app-wa` (WhatsApp colours), `app-tg` (Telegram colours).
- Behaviour: any element with `data-share` is handled in `site.js`. `copy` copies the page URL and shows a toast. `download` and the social values show a toast in the prototype. `data-label` gives the name used in the toast.

```
<a class="share-btn" href="#" data-share="whatsapp" data-label="WhatsApp" aria-label="Share on WhatsApp"><i data-icon="whatsapp" data-size="18"></i></a>
<a class="share-btn lbl" href="#" data-share="copy"><i data-icon="link" data-size="16"></i>Copy link</a>
```

Accessibility: icon-only share buttons need an `aria-label`.

### Icons

- Class: `ic`
- Helpers in `js/icons.js`: `icon(name, size, extra)` returns an SVG string. `hydrateIcons(root)` swaps every `i[data-icon]` placeholder (with optional `data-size`) for an SVG.
- Line icons are 24px, 2px stroke, `currentColor`. Brand marks (`whatsapp`, `linkedin`, `facebook`, `x`, `telegram`) are filled.
- Every icon SVG has `aria-hidden="true"`. Pair icons with visible text or an `aria-label`.

## C05 Forms

### Search field

- Class: `search-field`
- State: `focus-within` draws a 2px focus border.
- Variants: in the hero the border is transparent. With `data-search`, an empty submit is blocked and focus returns to the input.

```
<form class="search-field" action="search.html" role="search" data-search>
  <label class="sr-only" for="homeQ">Search IMDA</label>
  <input id="homeQ" name="q" placeholder='Try "AI course for working adults" or "grant for my shop"'>
  <button aria-label="Search"><i data-icon="search"></i></button>
</form>
```

### Custom select

- Classes: `select`, `select-btn`, `select-list`
- States: `select-btn[aria-expanded="true"]`, `select-list.show`, option `aria-selected="true"`.
- Behaviour: clicking an option updates the button label (from `data-label` or the option text), closes the list and fires `selectchange` on the `select` element, with the option's `data-value` in `event.detail`. The event bubbles.
- Rule: the build uses this custom select, not the native `select` element, to match the design.

```
<div class="select">
  <button class="select-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Sort results"><span>Most relevant</span><i data-icon="chevron-down" data-size="20"></i></button>
  <div class="select-list" role="listbox">
    <button role="option" aria-selected="true" data-value="rel">Most relevant</button>
    <button role="option" data-value="az">A to Z</button>
  </div>
</div>
```

### Checkbox, radio and switch

- Classes: `check` with `box`, `radio` with `dot`, `switch` with `track`
- The real input stays in the markup, visually hidden, so keyboard use and form submission work. Focus moves the ring to the drawn box, dot or track.

```
<label class="radio"><input type="radio" name="size" value="sme" checked><span class="dot"></span>SME</label>
<label class="check"><input type="checkbox" name="need" value="digital" checked><span class="box"><i data-icon="check" data-size="12"></i></span>Go digital</label>
<label class="switch"><input type="checkbox" id="openOnly" checked><span class="track"></span>Show only what is open now</label>
```

### Eligibility checker

- Classes: `checker` (sticky panel), with `fieldset` and `legend` groups.
- Used on the Finder template. See the grant finder notes in the integration notes.

### Hub filter

- Class: `hub-filter`, a labelled custom select in the hero of the business hub. The select button uses `aria-labelledby` to point to the visible label.

## C06 Disclosure and navigation

### Accordion (IMDA/Accordion)

- Classes: `accordion`, `acc-item`, `acc-head`, `acc-body`
- State: `acc-head[aria-expanded="true"]` shows the next `acc-body` and turns the chevron.
- Behaviour: clicking a head toggles it. A button with `data-expand-all` set to a selector (such as `#aiFaq`) opens or closes every item in that accordion and swaps its label between "Expand all" and "Collapse all".

```
<div class="accordion" id="aiFaq">
  <div class="acc-item"><button class="acc-head" aria-expanded="true"><span class="t-accordion">What is AI, in plain words?</span><i data-icon="chevron-down"></i></button><div class="acc-body"><p>AI is technology that learns from data, so it can do tasks that usually need people, like understanding language, spotting patterns or making predictions.</p></div></div>
</div>
```

Accessibility: the head is a real button with `aria-expanded`. The body must follow the head directly, as the CSS uses the `+` selector.

### On this page (IMDA/On this page item)

- Classes: `layout-side`, `otp`, `hd`, `grp`
- Hierarchy: `hd` is a small caps label for the whole menu (not a link). `grp` is a bold section heading (not a link), with a divider above every group but the first. Links after a `grp` are indented 12px, show a tint on hover, and fill purple when selected.
- State: `otp a.active`
- Behaviour: a scrollspy in `site.js` watches each section linked from `otp a[href^="#"]` and marks the first one in view as `active`.
- Responsive: at 1099px the menu moves above the content and links become pills. Group labels hide.

```
<nav class="otp" aria-label="On this page">
  <p class="hd">On this page</p>
  <a href="#find-a-course" class="active">Find a course</a>
  <a href="#use-ai-safely">Use AI safely</a>
</nav>
```

### Toggle chip groups

- Attribute: `data-chips="single"` (one chip pressed at a time) or `data-chips="multi"` (each chip toggles).
- Behaviour: `site.js` sets `aria-pressed` on click and fires `chipchange` on the group. The event bubbles.
- Groups with page logic: `#guideFilters` (filters `#guideGrid` by `data-aud`) and `[data-type-filter]` on search (filters results by `data-type`).

```
<div class="chips" id="guideFilters" data-chips="single" aria-label="Filter guides">
  <button class="chip" aria-pressed="true" data-aud="all">All</button><button class="chip" aria-pressed="false" data-aud="ind">For individuals</button>
</div>
```

### Breadcrumbs

- Class: `crumbs`, a `nav` with `aria-label="Breadcrumb"`. The current page is a `span` with `aria-current="page"`.
- The last crumb uses the same name as the menu link people clicked to get there. For example, the grant finder is reached from "Grants and funding", so its crumb reads "Grants and funding".
- Pages opened from the main menu show that menu item as current (`is-current`, purple with an underline). Pages opened from the profile bar show that link as current (`sub-link active`, tinted pill). Both carry `aria-current="page"`.

## C07 Help

### Help strip (IMDA/Help strip)

- Classes: `help`, `help-card`, `help-way`
- Content: four ways to get help (Ask CODI, Send us a question, Talk to a person, Common questions), from the `HELP` list in `site.js`.
- The section has `id="get-help"` so pages can link to it.
- Turn it off per page with `body[data-help="off"]`.

### Ask CODI button

- Classes: `btn-codi`, `orb`, plus `btn-codi-head` and `lbl` in the site header.
- Figma: UI/CODI launcher, Size=Compact.
- Gradient pill with the bot icon. Used in the site header, the mobile menu and in-page Ask CODI actions (AI in Singapore hero and call to action card, Use AI safely hero). Help strip and footer links to Ask CODI stay as text links.
- Under 1100px the header button shows the icon only and keeps `aria-label="Ask CODI"`.
- Every Ask CODI button opens the floating chat on the page the visitor is on (`widgets.js`). Without JavaScript it links to `ask-codi.html`.

### CODI call to action

- Class: `cta-card` with topic chips and a secondary button.

## C08 Feedback

### Toast

- Class: `toast`, state `toast.show`
- Markup: one `div#toast` with `role="status"` and `aria-live="polite"`, rendered by the shell.
- Behaviour: `window.imdaToast(html, ms)` shows a message for the given time (5 seconds by default). Used for profile changes with Undo, copied links, and prototype notices.

### Empty message

- Class: `empty-note`. Used for `#noMatch` on the Finder and `#faqNone` on the FAQ. Shown by removing `hidden`.

### Empty and error state

- Class: `state`. Icon tile, heading and message. Used for no search results and the 404 page.

### Search highlight

- Element: `mark`. The FAQ search wraps matched words in the question in `mark`.

### Live regions

- `#matchTitle` on the Finder has `aria-live="polite"`, so the new results heading is announced.
- `#chatPanel` on Ask CODI has `aria-live="polite"`.

## C09 Dialog

### Dialog (IMDA/Dialog)

- Classes: `dlg-scrim`, `dlg`, `dlg-head`, `dlg-close`, `dlg-body`, `dlg-foot`
- State: the `hidden` attribute on `dlg-scrim`.
- Behaviour (sticker dialog in `pages.js`): opening locks page scroll, fills the content and moves focus to the close button. Tab and Shift Tab are kept inside the dialog. Escape, the close button or a click on the scrim closes it and returns focus to the button that opened it.
- Motion: the dialog uses the `pop` keyframe animation.
- Responsive: at 767px the dialog is full width with less padding, the body stacks and the head description hides.

```
<div class="dlg-scrim" id="stickerDlg" hidden>
  <div class="dlg" role="dialog" aria-modal="true" aria-labelledby="stickerDlgTitle">
    <div class="dlg-head"><div><h2 class="t-subsection" id="stickerDlgTitle">CODI feels it all</h2><p class="c-secondary">Scan a code with your phone camera to add the stickers.</p></div><button class="dlg-close" type="button" aria-label="Close"><i data-icon="close" data-size="18"></i></button></div>
    <div class="dlg-body">...</div>
    <div class="dlg-foot">...</div>
  </div>
</div>
```

Accessibility: `role="dialog"`, `aria-modal="true"` and `aria-labelledby` pointing at the heading. The close button has `aria-label="Close"`.

## C10 CODI and stickers

### CODI chat window (UI/CODI chat)

- Classes: `codi-fab` (round button, bottom right), `codi`, `codi-bar`, `codi-body`, `codi-log`, `codi-hi`, `codi-opts`, `codi-opt`, `msg`, `msg me`, `msg typing`, `codi-form`, `codi-foot`
- Files: `css/widgets.css` and `js/widgets.js`, loaded on every page.
- Layout follows the current VICA window: 400px wide and up to 660px tall on desktop, full screen under 768px.
- Uses only what a VICA window offers: text, quick replies, link buttons, restart, download and open in a new window. No page content depends on the chat.
- Any element with `data-codi-open` opens the chat. `data-codi-topic="business:0"` opens it with that topic answered. The number is the position in `TASKS`.

### Rate this service (UI/Rate this service)

- Classes: `rate-tab`, `rate`, `rate-scale`, `rate-ends`, `rate-more`, `rate-inline`
- A tab on the right edge opens a 1 to 6 score. The comment box shows after a score is picked. Under 768px a button above the footer replaces the tab. Any element with `data-rate-open` opens it, including the footer link.

### Advisory bar (UI/Advisory)

- Class: `advisory`. Shows above the masthead on pages with `body[data-advisory]` (Home). Closing it hides it for the rest of the visit.

### Sticker pack card (IMDA/Sticker pack card)

- Classes: `card result result-img sticker-card`, `corner-tag`, `img-tile`, `get-on`
- Buttons carry `data-pack` (the pack key) and `data-app` (`WhatsApp` or `Telegram`).

```
<article class="card result result-img sticker-card"><span class="badge corner-tag">Sticker pack</span><div class="img-tile"><img src="assets/codi/pack-so-codi.png" alt="Nine CODI stickers, including CODI waving, with a light bulb idea and on a cloud"></div><div class="body"><h3 class="t-card">...</h3><p>The starter pack. Say hello and show how you feel.</p><div class="get-on"><div class="share-btns"><button type="button" class="share-btn lbl app-wa" data-pack="so" data-app="WhatsApp"><i data-icon="whatsapp" data-size="16"></i>WhatsApp</button><button type="button" class="share-btn lbl app-tg" data-pack="so" data-app="Telegram"><i data-icon="telegram" data-size="16"></i>Telegram</button></div></div></div></article>
```

### Sticker download dialog (IMDA/Sticker download dialog)

- Uses the C09 dialog with `dlg-sheet-wrap`, `dlg-sheet`, `dlg-codes`, `dlg-group`, `dlg-label`, `dlg-qrs`, `qr`
- State: `qr.is-picked` outlines the code for the app the visitor clicked.
- Behaviour: reads the pack from `script#stickerPacks` by `data-pack`, fills the title, sheet image and alt text, builds a QR group per entry in `groups`, and sets the "Open WhatsApp" and "Open Telegram" links (`data-open-app`) from `links`. When a link is missing it falls back to `#todo`.
- Responsive: at 767px the QR codes hide and the open-in-app buttons are the way to add a pack.

### App colours

- `app-wa` and `app-tg` set `--app`, `--app-tint` and `--app-ink`, used by share buttons and QR captions.
