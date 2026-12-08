# Integration notes

These notes are for the build vendor who takes the front-end code into the CMS and connects it to content and back-end services. They list every place the code expects data or a service, what is prototype only and must be replaced, and what must stay as it is so the design and behaviour carry through.

Read this with [templates.md](templates.md) (content types per template) and [components.md](components.md) (markup and behaviour per component). Every integration point in the code is marked with a comment that starts `INTEGRATION:`. Code that only exists to make the prototype work is marked `PROTOTYPE ONLY`.

## How the front end is built

- Every page loads `css/tokens.css`, `css/site.css` and `css/pages.css` in that order.
- Every page loads `js/icons.js`, `js/site.js` and `js/pages.js` in that order, at the end of the body.
- `site.js` builds the site shell and binds the shared behaviours. `pages.js` runs page behaviours, and each block only runs when its markup is on the page.
- There is no build step and no third-party script. The only external request is the Montserrat font from Google Fonts.

Files that are not part of the production package:

- `css/handover.css` and `js/handover.js`: the handover panel in the prototype. Each page marks their tags with a `PROTOTYPE ONLY` comment.
- `components.html`, `css/library.css` and `js/library.js`: the live component library. Keep it as a reference, but do not ship it on the public site.
- `tools/build-handover.py`: packages the handover files.

## Global partials

In the prototype, `site.js` writes the shell into two placeholders on every page:

- `div#shell-top` is replaced with the output of `headerHTML()`: skip link, masthead, site header with the main menu and search, profile sub-header, scrim and mobile menu.
- `div#shell-bottom` is replaced with the output of `footerHTML()`: help strip, footer and the toast.

In the CMS:

- Render the same markup server-side as two global partials, a header and a footer. Copy the markup from `headerHTML()` and `footerHTML()` exactly. Class names, IDs, ARIA attributes and data attributes must not change, or the behaviours in `site.js` stop working.
- Drop the two placeholder `div`s. `site.js` only writes the shell when it finds them, so the rest of the script works with server-rendered partials as they are.
- Icons in the partials can be rendered as inline SVG on the server, using the paths in `js/icons.js`. If the partials keep `i data-icon` placeholders, `hydrateIcons()` still swaps them on load.

### Menu and settings data from the CMS

These constants in `site.js` hold data that should come from the CMS menu and settings:

| Constant | What it holds | CMS source |
| --- | --- | --- |
| `PAGES` | File names of the built pages | CMS page URLs |
| `NAV` | Main menu: id, label, category label, "See all" link, and three items each with icon, title, description and link. One item (AI in Singapore) is a direct link | Main menu |
| `SUBNAV` | Sub-header links for each profile: `business`, `public` and `none` | Three short menus |
| `PROFILE_LABEL` | Profile names shown in the pill | Settings |
| `PROFILE_NOTE` | Toast text after a profile change | Settings |
| `HELP` | The four help ways: icon, title, text, link label, link | Help strip settings |
| Footer columns and legal links | Inside `footerHTML()` | Footer menus |
| "Last updated 4 December 2026" | Hard-coded in `footerHTML()` | The page's last modified date |

The profile pill and sub-header links are drawn in the browser by `renderProfile()`, because they depend on the profile saved in the visitor's browser. Two ways to keep this working:

- Render the three `SUBNAV` lists from the CMS into data the script can read (for example a JSON data block like the sticker pack data), and change `renderProfile()` to read it.
- Or render the default (`none`) links server-side and let the script swap them when a saved profile exists.

### Page settings from the template

Each template must write these attributes on the `body` tag. See the README for the full table.

- `data-profile`: on audience pages only. Writing it also saves that profile.
- `data-nav`: the main menu `id` this page sits under (`grants`, `digital`, `licences` or `learning`). AI in Singapore is not a main menu item. It sits in the Digital and AI menu, so its pages use `digital`.
- `data-sub`: the label of the current sub-header link. The match is on the label text, so the CMS must output exactly the same text as the menu item. Matching on the URL would be safer and is a small change in `renderProfile()`.
- `data-help="off"`: hides the help strip.

## Design tokens

All design values live in `css/tokens.css` as CSS custom properties, taken from the Figma "IMDA site" variables and the IMDA text styles. Load it first and do not override these values in CMS styles.

| Group | Tokens |
| --- | --- |
| Background | `--bg-page`, `--bg-subtle`, `--bg-cool`, `--bg-tint`, `--bg-section-tint`, `--bg-brand`, `--bg-brand-hover`, `--bg-brand-strong`, `--bg-footer`, `--bg-masthead`, `--bg-disabled`, `--bg-destructive`, `--bg-destructive-subtle`, `--bg-overlay` |
| Text | `--text-primary`, `--text-heading`, `--text-secondary`, `--text-muted`, `--text-brand`, `--text-brand-strong`, `--text-inverse`, `--text-masthead`, `--text-masthead-link`, `--text-placeholder`, `--text-disabled`, `--text-destructive` |
| Border | `--border-default`, `--border-strong`, `--border-subtle`, `--border-brand`, `--border-brand-subtle`, `--border-inverse`, `--border-input`, `--border-focus` |
| Profile colours | `--profile-purple-tint`, `--profile-purple-line`, `--profile-purple-banner`, and the same three for `blue` and `teal` |
| Gradients | `--hero-purple`, `--hero-blue`, `--hero-teal`, `--tile-bold`, `--illus-bg`, `--codi-grad` |
| Radius | `--r-xs` (2px), `--r-sm` (4px), `--r-md` (8px), `--r-card` (16px), `--r-lg` (24px), `--r-pill` (40px), `--r-full` (999px) |
| Layout | `--container` (1200px), `--gutter` (120px, then 48px at 1279px and 20px at 767px), `--control-h` (48px) |
| Shadow | `--shadow-pop`, `--shadow-card`, `--shadow-codi` |
| Type | `--font` (Montserrat with system fallbacks) |

Type sizes are set by the `t-` classes in `site.css`, which match the IMDA text styles in Figma.

## Integration points

### Profile persistence

- Where: `site.js` (profile state) and `pages.js` (profile cards).
- What it does: the visitor's profile is saved in local storage under the key `imda-profile`, with the value `none`, `business` or `public`. It is set by the sub-header profile menu, by the Home profile cards (`data-set-profile`), by the first CODI answer, and by `body[data-profile]` on audience pages. Home (`body[data-profile-reset]`) always resets it to `none`, so the landing page opens with the "Select a profile" tab and no task bar. Main menu links also reset it.
- Event: every change fires `profilechange` on `document`, with the new value in `event.detail`.
- To do: keep the key and values. If the CMS personalises pages on the server, store the same value in a cookie with the same name. The value is a preference only and holds no personal data.

### Main menu pages are general pages

- Every link in the main menu opens the general version of a page and clears the saved profile first, so the sub-header goes back to Select a profile. Links in the business and public sub-headers keep their profile, so the same page shows its business or public version. Only `business.html` and `public.html` set `body[data-profile]`.
- Picking a profile in the sub-header opens that profile's hub. A note on arrival offers Undo.
- `data-if-profile` takes one or more profiles split by spaces, for example `data-if-profile="none public"`.
- Pages that serve both audiences follow the visitor's saved profile instead: a hero with `data-theme-follow` takes the profile colour (purple for none, blue for business, teal for public), and breadcrumb parts marked `data-if-profile="business"` or `data-if-profile="public"` show only for that profile.
- Used on `find-a-grant.html` and `learn-ai.html`.

### Business type

- The Business hub selector (`#bizSel`) saves the choice in localStorage under `imda-biz-type` (`all`, `startup`, `sme`, `mnc`).
- find-a-grant.html has two versions. With the business profile it is Grants and funding: blue hero, business breadcrumb, a Business type dropdown and no results for individuals. Otherwise it is Programmes and grants with a Who it is for dropdown that includes Individuals. The business version starts on the business type saved on the hub. The general version starts on Everyone. A `?type=` query on the URL wins, and `?type=people` picks Individuals (used by the Scholarships and training menu link). Changing the business type in the finder saves it too.
- `body[data-sub]` can list more than one sub-header label, split by `|`, so one page can be active under the business and general sub-headers.
- The value is a preference only and holds no personal data.

### Grant finder

- Where: `pages.js`, the block that starts at `#finder`.
- What it does: the keyword search and the filter panel filter and sort the grant cards in the browser, with no API call. Every filter also shows as a removable chip in `#activeChips`.
- Markup the CMS must render for each card in `#grantGrid`: `article.card.result.result-img` (a photo, then the card body in `div.body`, with the detail page URL on the title link `a.card-link`) with `data-size` (space-separated business types), `data-support` (one type of support), `data-industry` (space-separated industries, or `all`), `data-needs` (space-separated need values), `data-open` (`yes` or `no`) and `data-order` (a number for "Most relevant").
- Keyword search: matches the card's visible text, case-insensitive. To search content that is not on the card (keywords, synonyms), add it to the card in a `sr-only` span or move search to the server.
- Type of support values: `grant`, `programme`, `solution`, `subsidy`, `cert`, `idp`. They must match the support checkboxes and the `SUPPORT` labels in `pages.js`.
- Industry values: `built-environment`, `telecommunications`, `food-services`, `professional-services`, `financial`, `ict`, `logistics`, `manufacturing`, `media`, `retail`, `wholesale-trade`, `others`. They must match the `data-value` of the options in `#industrySel`.
- Need values: `digital`, `ai`, `train`, `connect`, `media`. They must match the `value` of the need checkboxes and the `NEED` labels in `pages.js`.
- Business type values: `startup`, `sme`, `mnc`. They must match the business type radios (named `size`) and the `SIZE` and `SIZE_CHIP` labels in `pages.js`.
- Sorting: "A to Z" sorts by the `t-card` heading text. "Most relevant" sorts by `data-order`.
- Required IDs and hooks: `#finder`, `#finderSearch`, `#finderQ`, `#industrySel`, `#sortSel`, `#grantGrid`, `#matchTitle`, `#activeChips`, `#noMatch`, `#openOnly`, `#chkBody`, `.chk-toggle`, inputs named `size`, `support` and `need`, and the `data-clear` button.
- The four sample cards carry illustrative business type, support and industry tags. Replace them with the real values from the CMS.
- Closed grants sit outside `#grantGrid` under `#closed`, so the filters do not touch them.

Points to decide:

- Filtering only works on cards that are on the page. If "Show more results" becomes server-side paging, filters will miss cards on other pages. Either render every open grant on one page, or move filtering to the server.

### Audience hub filters

- The business type select on `business.html` and the audience chips on `public.html` change state and fire `selectchange` and `chipchange`, but no script listens to them yet, so the task cards do not change.
- `pages.css` has an unused `intent .fit` rule, which suggests a "best fit" label was planned.
- To decide with IMDA: keep these as visual only, remove them, or add audience data to task cards and a small listener like the guide filter.

### Guide filter

- Where: `pages.js`, the `#guideFilters` block.
- Markup: each card in `#guideGrid` needs `data-aud` set to `ind`, `org` or `dev`. The chips carry the same values plus `all`.

### Course and language chips

- The course filter chips on `learn-ai.html` (`data-chips="multi"`) and the language chips on `learn-ai.html` and `use-ai-safely.html` change state only. The "Fits your filters" badges are static.
- To do: wire the course chips to course data, and make the language chips pick the file or image that the share and download buttons use.

### Search

- Where: `pages.js`, the `#searchPage` block, marked `PROTOTYPE ONLY`.
- What the prototype does: it reads `q` from the URL, guesses a result group from keywords, and shows one of the prepared groups. An empty query falls back to "AI courses".
- To do: render results on the server from the site search engine, or replace `show()` with a call to the search API. Server rendering is preferred so results work without JavaScript.
- Keep the markup: result groups with `data-results`, `article.card.result` cards with `data-type`, the type filter group with `data-type-filter` and chips with `data-type`, the heading `#noneTitle` for no results, and the query field `#srQ`.
- Type values used: `all`, `page`, `programme`, `course`, `guide`. A card can have several, space-separated.
- Set the page title to `Search: [query] | IMDA`, as the prototype does.
- All search forms use `GET` with the field name `q`: the header search (`#hdrQ`), the Home hero, the search page and the 404 page. Forms with `data-search` block an empty submit.

### CODI

- Where: `pages.js`, the `#chatPanel` block, marked `PROTOTYPE ONLY`.
- What the prototype does: `TASKS` holds scripted answers and a keyword matcher picks one for typed questions. A short delay fakes the typing indicator.
- To do: replace the answers with responses from the CODI API. Keep `row()`, `add()` and `bot()` and the `msg-row` and `msg` markup so the chat looks the same. Show the typing indicator while waiting for the API, and show the "I am not sure yet" fallback with the "Pick a topic" chip when the API fails or has no answer.
- Keep: the first question that sets the profile through `window.imdaSetProfile`, and the chip lock behaviour.
- Answers are inserted as HTML. API responses must be sanitised, or better, returned as structured data (text, links, chips) that the front end builds into markup. See the security notes.

### Sticker packs

- Where: `ask-codi.html` (`script#stickerPacks`) and the sticker dialog block at the end of `pages.js`.
- The CMS renders the JSON from the Sticker pack content type. The key of each pack must match the `data-pack` value on its card buttons.

```
{
  "feels": { "name": "CODI feels it all", "sheet": "assets/codi/pack-feels.png", "links": {}, "groups": [
    { "label": "Animated stickers", "codes": { "WhatsApp": "assets/codi/qr-feels-wa-animated.png", "Telegram": "assets/codi/qr-feels-tg-animated.png" } },
    { "label": "Static stickers", "codes": { "WhatsApp": "assets/codi/qr-feels-wa-static.png", "Telegram": "assets/codi/qr-feels-tg-static.png" } } ] }
}
```

- `links` takes the deep links, with keys `WhatsApp` and `Telegram`. They are empty in the prototype, so "Open WhatsApp" and "Open Telegram" fall back to `#todo`.
- On phones (767px and below) the QR codes are hidden and these links are the only way to add a pack, so the deep links are needed before launch.

### FAQ content

- Render each FAQ topic as `section.faq-group` with an `id` that matches its topic menu link, and each question as an `acc-item` (see the accordion below).
- The FAQ search filters the questions on the page as the visitor types. It matches words of three letters or more in the question and answer, highlights them with `mark` in the question, hides empty groups and shows `#faqNone` when nothing matches. All FAQs must be on the page for this to work. If the list grows large, move the search to the site search API.

### Accordion content

- The answer is rich text inside `acc-body`. Paragraphs and links are styled. A link at the end of an answer can carry an icon.
- `acc-body` must follow `acc-head` directly, as the CSS shows it with the `+` selector.
- Set `aria-expanded="true"` on items that should start open.

### Share links

- Where: the `data-share` handler in `site.js`.
- Prototype: copy link works. Every other value shows a toast.
- To do: give each share button a real URL, so it works without JavaScript, and let the handler only intercept `copy`. Use the platform share URLs for WhatsApp, LinkedIn, Facebook and X with the page URL.
- Download buttons must link to the real file, and the label should state the file type and size.
- Copy link uses the clipboard API, which only works over HTTPS.

### Forms that need a back end

| Form | Where | Needs |
| --- | --- | --- |
| Site search | Header, Home, search page, 404 | Search results page or API (`GET`, field `q`) |
| FAQ search | FAQ | None in the browser. Search API if the FAQ moves to server search |
| Chat input `#chatForm` | Ask CODI | CODI API |
| Send us a question | Help strip, Ask CODI, FAQ answers | A form page and endpoint. Not built in this package, linked as `#todo` |
| Talk to a person | Help strip | Contact options page. Not built, linked as `#todo` |
| Sign up for updates | Mentioned in an FAQ answer | Not built |

### Links outside the prototype

- Every link to a page that is not built uses `href="#todo"`. A handler in `site.js` shows a toast instead of following it.
- To do: replace every `#todo` with the real CMS URL, then remove the handler.

## Prototype only versus production behaviour

### Replace or remove

| Code | File | Why |
| --- | --- | --- |
| `PAGES`, `TODO`, `NAV`, `SUBNAV`, `HELP` constants | `site.js` | Menu data comes from the CMS |
| `headerHTML()` and `footerHTML()` string templates, and the `#shell-top` and `#shell-bottom` mount | `site.js` | Replaced by server-side partials |
| `#todo` click handler | `site.js` | Real URLs replace `#todo` |
| Toasts for social share and download in the `data-share` handler | `site.js` | Real share URLs and files |
| Hard-coded "Last updated" date | `site.js` | Page last modified date |
| Keyword routing, `show()` and the "AI courses" default query | `pages.js` | Search engine or API |
| `TASKS`, the keyword matcher and the typing delay | `pages.js` | CODI API |
| `#todo` fallback for sticker deep links | `pages.js` | Deep links from the CMS |
| Handover panel and its tags | `handover.css`, `handover.js`, every page | Prototype only |

### Keep as production behaviour

| Behaviour | File |
| --- | --- |
| Popovers, one open at a time, close on outside click and Escape (`closeAll()`) | `site.js` |
| Main menu panels, search toggle, mobile menu | `site.js` |
| Profile menu, saved profile, `profilechange` event, toast with Undo (`setProfile()`, `window.imdaSetProfile`) | `site.js` |
| Toast (`window.imdaToast`) | `site.js` |
| Hero art drawing (`heroArt()`) | `site.js` |
| Accordions and Expand all | `site.js` |
| Toggle chips and the `chipchange` event | `site.js` |
| Custom selects and the `selectchange` event | `site.js` |
| On this page scrollspy | `site.js` |
| Copy link | `site.js` |
| Empty search guard on `form[data-search]` | `site.js` |
| Profile cards saving the profile | `pages.js` |
| Grant finder filters, chips, clear all and sort | `pages.js` |
| Guide filter | `pages.js` |
| FAQ search with highlight | `pages.js` |
| Search type filter | `pages.js` |
| Chat UI helpers `row()`, `add()`, `bot()` and chip lock | `pages.js` |
| Sticker dialog with focus trap and focus return | `pages.js` |
| `icon()` and `hydrateIcons()` | `icons.js` |

## Assets

### Images

- Photos in `assets/img` are full-size JPEGs, 22 files and 9.6 MB in total, with the largest close to 1 MB and 2000px wide. They are not resized for their slots.
- In production, serve CMS renditions with `srcset` and `sizes` for every content image, sized to the slot. Slot heights from the CSS: story cards 294px (220px on phones), result cards with image 200px, picture cards 180px, spot image 340px (220px on phones), featured topic at least 292px, hero art area 685 by 560px.
- The hero art draws its photo inside an SVG, so `srcset` cannot be used there. Pass one rendition sized for the hero art area at twice the pixel density.
- Add `loading="lazy"` to images below the first screen.
- Serve modern formats (such as WebP) if the CMS supports them, with JPEG as fallback.

### Alt text

- Take alt text from the CMS image field.
- Images inside link cards (story, picture, result with image) are decorative and use `alt=""`, because the card text names the link. Keep this.
- Content images that carry meaning need alt text, such as the featured topic image ("Marina Bay skyline at dusk") and the sticker sheet images.
- Illustrations in `assets/illus` are decorative (`alt=""`).
- Hero art photos are decorative. When the hero art carries meaning, as with the CODI mascot, put `role="img"` and an `aria-label` on the `hero-art` element.
- QR code alt text is built by the script from the pack name and app.

### Other assets

- `assets/logo.svg` (header) and `assets/logo-white.svg` (footer), both with `alt="IMDA"`.
- `assets/codi`: mascot, sticker sheets and QR codes.

## Accessibility

The target is WCAG 2.1 AA. The build already includes the following. Keep all of it through integration.

- `lang="en-SG"` on every page, and `lang` on the Chinese, Malay and Tamil chips.
- A skip link to `main#main`.
- Landmarks: `header`, `nav` with labels (Main, Tasks, Breadcrumb, On this page, Topics), `main`, `footer`.
- One visible focus style: a 2px outline in `--border-focus` on `:focus-visible`, and a 2px ring on buttons. Checkboxes, radios and switches move the ring to their drawn control.
- Visually hidden labels (`sr-only`) on every search field and the chat input.
- ARIA in use: `aria-expanded` on menu triggers, accordion heads, selects, the profile pill, the search toggle and mobile menu groups. `aria-controls` on menu triggers. `aria-pressed` on toggle chips. `aria-selected` on select options. `aria-checked` on profile options. `aria-current="page"` on breadcrumbs and the current sub-header link. `aria-label` on icon-only buttons and links. `aria-hidden="true"` on every icon SVG and divider.
- Live regions: the toast (`role="status"`, `aria-live="polite"`), the Finder results heading `#matchTitle`, and the chat `#chatPanel`.
- Dialog: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus moves in on open, Tab is trapped inside, Escape closes, and focus returns to the button that opened it.
- Reduced motion: under `prefers-reduced-motion: reduce`, transitions and smooth scrolling are turned off.

Known gaps to close during integration:

- Mobile menu: it is marked as a modal dialog but does not trap focus, does not return focus to the menu button on close, and the menu button has no `aria-expanded`.
- Profile menu: uses `role="menu"` and `menuitemradio`, but arrow keys do not move between options.
- Custom select: uses `role="listbox"` and `option`, but arrow keys do not move between options.
- Accordion: heads have no `aria-controls` and bodies have no `id`.
- Main menu: the current item has the `is-current` class but no `aria-current`.
- Reduced motion does not stop the `pop` and `blink` keyframe animations, or the smooth scroll in the chat.
- Guide and search type filters do not announce how many results are left.
- Ask CODI: the search icon button inside the chat field has `tabindex="-1"` next to a second Send button. Two submit buttons for one field can confuse screen reader users. Consider keeping only the Send button.

## Performance

- Fonts: Montserrat loads from Google Fonts with `preconnect` and `display=swap`. Weights 400, 500, 600, 700 and 800 are requested, but the CSS does not use 800. Drop it. Consider self-hosting the font files for a stricter content security policy.
- Images: see the assets notes. Photos are the largest part of every page.
- Shell rendering: in the prototype the header and footer are drawn by JavaScript after the page loads, which can cause a layout shift and leaves no menu without JavaScript. Server-side partials fix both.
- Icons: in the prototype icons are swapped in by JavaScript. Rendering inline SVG on the server, or using an SVG sprite, avoids the swap.
- Cache-busting: the prototype adds `?v=20` to every CSS and JS link. In production, replace this with hashed file names from the asset pipeline and serve CSS, JS and fonts with long cache lifetimes.
- Minify and compress CSS and JS on the server. The source files have no dependencies and need no bundling.

## Analytics hooks to add

There is no analytics code in the build. These are the useful moments to track, with the existing hook to listen to. Use the existing events and attributes rather than adding new classes.

| Event to track | Hook in the code |
| --- | --- |
| Profile chosen or changed | `profilechange` on `document` (`event.detail` is the profile) |
| Profile card used on Home | Click on `[data-set-profile]` |
| Site search submitted | Submit of any `form.search-field` with a `q` field |
| Search with no results | The `data-results="none"` group is shown |
| Search type filter used | `chipchange` on `[data-type-filter]` |
| Grant finder filters changed | `change` on `#finder` |
| Grant finder keyword search | `input` on `#finderQ` |
| Grant finder sort changed | `selectchange` on `#finder` |
| Grant finder with no matches | `#noMatch` is shown |
| Guide filter used | `chipchange` on `#guideFilters` |
| FAQ search with no results | `#faqNone` is shown |
| Accordion opened | Click on `.acc-head` that sets `aria-expanded="true"` |
| Share or download | Click on `[data-share]` (value is the channel) |
| Sticker pack opened | Click on `[data-pack]` (with `data-app`) |
| CODI topic chosen, question typed, fallback shown | Inside the chat block in `pages.js` |
| Help strip link used | Click inside `#get-help` |

Do not send typed search or chat text to analytics until IMDA has agreed how to handle personal data in free text.

## Security

- Escape all CMS content when rendering templates on the server. Only rich text fields should output HTML, and they should go through the CMS sanitiser.
- `pages.js` has an `esc()` helper. It is used for the FAQ highlight and for text the visitor types into the chat. Use it, or `textContent`, for any data added in the browser.
- Places that use `innerHTML` and need care once data comes from outside the code:
  - `bot()` and `add()` in the chat insert HTML. CODI API answers must be sanitised or built from structured data.
  - The sticker dialog builds markup from the pack JSON (name, group label, image paths) without escaping. Escape these values, or make sure the CMS only allows plain text and asset paths.
  - `headerHTML()`, `footerHTML()` and `renderProfile()` insert menu labels and links. Escape them if the script keeps building the shell from CMS data.
- The search query is written with `value` and `textContent`, which is safe. Keep it that way.
- Content security policy: the pages use no inline scripts, no inline styles and no inline event handlers. The sticker data uses `script type="application/json"`, which is a data block, not a script, so a strict `script-src` does not block it. When the CMS writes this JSON, escape `<` as `<` so content can never close the script tag. Allow `fonts.googleapis.com` in `style-src` and `fonts.gstatic.com` in `font-src`, unless the font is self-hosted.
- Local storage only holds the profile value (`imda-profile`). It holds no personal data.
- Serve the site over HTTPS. Copy link needs it.

## Integration sequence

1. Set up the asset pipeline: copy `css`, `js` and `assets`, switch the `?v=` query for hashed file names, and confirm the three CSS and three JS files load in order on a blank CMS page.
2. Build the header and footer partials from `headerHTML()` and `footerHTML()`, driven by the CMS menus and settings. Remove the placeholders. Check menus, search toggle, profile menu, mobile menu and toast on one page.
3. Add the `body` attributes (`data-profile`, `data-nav`, `data-sub`, `data-help`) to the page templates.
4. Model the shared content types (Task link, News or story item, Programme or guide item, Agency listing, FAQ item) from [templates.md](templates.md).
5. Build the templates in this order, as each reuses the last: T10 Error page, T01 Home, T02 Audience hub, T07 FAQ, T06 Advice page, T05 Guide page, T04 Topic explainer, T03 Finder, T08 Search results, T09 Assistant.
6. Connect the Grant or programme content to the Finder with `data-size`, `data-support`, `data-industry`, `data-needs`, `data-open` and `data-order`.
7. Connect site search and replace the prototype routing in `pages.js`.
8. Connect the CODI API and replace `TASKS` and the matcher.
9. Render the sticker pack JSON from the CMS and add the deep links.
10. Replace every `#todo` link, set real share URLs and file downloads, then remove the `#todo` handler and the toasts for share and download.
11. Remove the handover panel files and tags, and keep `components.html` off the public site.
12. Set up image renditions, `srcset`, lazy loading and alt text fields.
13. Add analytics on the hooks above.
14. Run your own checks against the [QA checklist](qa-checklist.md), then deploy to staging and tell us it is ready for the post-integration QA round.

## Do not change

Changing any of these breaks styling or behaviour. Raise it with us first if a change is needed.

### Class names

- Every class in `css/site.css` and `css/pages.css`.
- In particular the classes the scripts look for: `nav-item`, `nav-trigger`, `nav-panel`, `profile-opt`, `mnav-group`, `acc-head`, `acc-body`, `acc-item`, `chip`, `select`, `select-btn`, `select-list`, `otp`, `hero-art`, `search-field`, `result`, `t-card`, `t-accordion`, `faq-group`, `msg-row`, `msg`, `dlg-close`, `dlg-sheet`, `dlg-codes`, `toast`.
- State classes: `show`, `open`, `is-current`, `active`, `is-hidden`, `is-picked`, `is-dim`, `selected`, `closed`.

### IDs

- Shell: `main`, `subheader`, `profileBtn`, `profileMenu`, `subLinks`, `searchToggle`, `searchPop`, `hdrQ`, `scrim`, `mnav`, `menuToggle`, `menuClose`, `toast`, `get-help`.
- Pages: `finder`, `finderSearch`, `finderQ`, `industrySel`, `sortSel`, `chkBody`, `grantGrid`, `matchTitle`, `activeChips`, `noMatch`, `openOnly`, `closed`, `guideFilters`, `guideGrid`, `faqSearch`, `faqNone`, `searchPage`, `srQ`, `noneTitle`, `chatPanel`, `chatForm`, `chatQ`, `stickerDlg`, `stickerDlgTitle`, `stickerPacks`.

### Data attributes

- Page: `data-profile`, `data-nav`, `data-sub`, `data-help`.
- Components: `data-theme`, `data-img`, `data-mascot`, `data-icon`, `data-size`, `data-set-profile`, `data-p`, `data-chips`, `data-expand-all`, `data-share`, `data-label`, `data-search`, `data-value`, `data-clear`, `data-undo`.
- Content: `data-needs`, `data-support`, `data-industry`, `data-open`, `data-order`, `data-aud`, `data-results`, `data-type`, `data-type-filter`, `data-pack`, `data-app`, `data-open-app`.

### Events, storage and globals

- Custom events: `profilechange`, `chipchange`, `selectchange`.
- Local storage key: `imda-profile`, with values `none`, `business`, `public`.
- Global functions: `icon()`, `hydrateIcons()`, `window.imdaToast()`, `window.imdaSetProfile()`.
