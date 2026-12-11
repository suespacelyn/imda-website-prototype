# IMDA website front end

This folder holds the front-end code for the IMDA website redesign. It is a working, static build of the 10 new templates and the 10 component sets they use, made from the Figma "IMDA website UI V2" screens and the IMDA design system.

It is the front-end part of the handover package. The build vendor takes this code into the CMS, connects it to content and back-end services, and we then check the result in one round of post-integration QA.

## What is in the package

- 16 HTML pages that show the 10 templates with real content
- Four style sheets: design tokens, shared components, floating widgets and template layouts
- Four scripts: icons, the shared site shell, floating widgets and page behaviours
- Images, illustrations and CODI assets
- Documentation in the `docs` folder

## How to run it

There is no build step and nothing to install. Serve the folder with any static web server. With Python 3:

```
cd prototype
python3 -m http.server 8670
```

Then open http://localhost:8670 in a browser.

Open the pages through the server, not by double-clicking the files. Some behaviours, such as saving the profile choice in local storage, need the pages to be served over http.

## Folder structure

```
prototype/
  index.html            T01 Home
  business.html         T02 Audience hub (for businesses)
  public.html           T02 Audience hub (for the public)
  find-a-grant.html     T03 Finder
  ai.html               T04 Topic explainer
  learn-ai.html         T05 Guide page
  use-ai-safely.html    T06 Advice page
  go-digital.html, hire-and-train-talent.html, licences.html,
  partner-with-imda.html, trust-marks.html,
  tech-careers.html, spot-scams.html, help-someone-go-digital.html,
  get-connected.html, events.html
                        T06 Advice page, business task pages (Figma 02.3 to 02.7)
  faq.html              T07 FAQ
  search.html           T08 Search results
  ask-codi.html         T09 Assistant
  404.html              T10 Error page
  components.html       Live component library (C01 to C10), reference only
  css/
    tokens.css          Design tokens (colour, radius, layout, shadow, type)
    site.css            Base, layout, site shell and shared components
    widgets.css         CODI chat, Rate this service and the advisory bar
    pages.css           Layouts used by one or two templates
    library.css         Component library page only
    handover.css        Handover panel (gear button, bottom right), prototype only
  js/
    icons.js            Icon set and the icon() and hydrateIcons() helpers
    site.js             Site shell markup and shared component behaviours
    pages.js            Page behaviours (finder, filters, FAQ search, search, sticker dialog)
    widgets.js          CODI chat, Rate this service and the advisory bar, on every page
    library.js          Component library page only
    handover.js         Handover panel, prototype only
  assets/
    logo.svg, logo-white.svg
    illus/              Profile card and share band illustrations
    img/                Photography used in heroes and cards
    codi/               CODI mascot, sticker sheets and QR codes
  tools/
    build-handover.py   Builds the handover zip without prototype-only files
  docs/
    templates.md
    components.md
    integration-notes.md
    qa-checklist.md
  README.md
```

## Tech stack

- Plain HTML5. Every page loads the same three style sheets and the same three scripts.
- CSS with custom properties. All colours, radii, shadows and the font stack come from `css/tokens.css`.
- Vanilla JavaScript (ES2017). No framework and no libraries.
- Montserrat, loaded from Google Fonts.
- No build step and no dependencies.

Scripts must load in this order at the end of the body: `icons.js`, `site.js`, `widgets.js`, `pages.js`.

## Browser support

- Chrome, latest two versions
- Edge, latest two versions
- Safari, latest two versions
- Firefox, latest two versions
- iOS Safari, latest two versions
- Android Chrome, latest two versions

## Breakpoints

The layout is desktop first. Styles change at three maximum widths:

| Breakpoint | What changes |
| --- | --- |
| 1279px and below | Page gutter drops from 120px to 48px. Hero art and hero text share the width. Footer columns tighten. |
| 1099px and below | Main menu collapses into the mobile menu. Four and three column grids become two columns. On this page menus move above the content. Side layouts stack. |
| 767px and below | Page gutter drops to 20px. All grids become one column. Type scales down. Hero art moves below the hero text. Masthead corporate links are hidden. |

## Conventions

### Links to pages outside the prototype

Links to pages that are not part of this build use `href="#todo"`. Clicking one shows a short message instead of leaving the page. In the CMS, replace every `#todo` with the real URL. The `#todo` click handler in `js/site.js` can then be removed.

### Cache-busting query

Every style sheet and script is linked with a version query, for example `css/site.css?v=40`. The number is raised whenever the files change so browsers fetch the new copy. The current version is `v=40`. In production, replace this with hashed file names from the vendor's asset pipeline.

### Page settings on the body tag

Each page sets a few data attributes on the `body` tag. The site shell reads them.

| Attribute | Values | What it does |
| --- | --- | --- |
| `data-profile` | `business`, `public` | Sets and saves the visitor profile. Use it on the two hub pages only. Pages in the main menu never set it, so they open as the general version |
| `data-nav` | `grants`, `digital`, `licences`, `learning` | Marks the current item in the main menu |
| `data-sub` | A sub-header link label, such as `Grants and funding` | Marks the current link in the profile sub-header |
| `data-help` | `off` | Hides the "Still not sure? Get help your way" strip |

### Utility classes

Templates use small utility classes instead of inline styles. They follow the 4px spacing grid.

- Gap: `gap-12`, `gap-16`, `gap-20`, `gap-24`, `gap-28`, `gap-32`, `gap-64`
- Padding: `pt-40`, `pt-56`, `pt-64`, `pt-72`, `pb-24`, `pb-64`, `pb-72`, `section`, `section-sm`, `section-md`
- Margin and height: `mt-16`, `h-140`, `h-200`
- Layout: `wrap`, `stack`, `row`, `grid`, `grid-2`, `grid-3`, `grid-4`, `flex-wrap`, `list-reset`, `divider-top`
- Background: `bg-subtle`, `bg-tint`
- Text colour: `c-secondary`, `c-brand`, `c-inverse`, `c-muted-light`
- Type styles: `t-display`, `t-section`, `t-content`, `t-card-lg`, `t-subsection`, `t-card`, `t-story`, `t-small`, `t-accordion`, `t-intro`, `t-lead`, `t-large`, `t-body`, `t-body-sm`, `t-caption`, `t-category`, `t-field`
- Screen reader only text: `sr-only`

### State classes and attributes

Components show their state with a small, fixed set of classes and ARIA attributes. Keep them, as the CSS and scripts depend on them.

- `show`: an open popover, menu, list, toast or scrim
- `open`: an open main menu item
- `is-current`: the current main menu item
- `active`: the current sub-header link or On this page link
- `is-hidden`: a card hidden by a filter
- `is-picked`: the QR code for the app the visitor chose
- `is-dim`: an unchosen chip in a CODI answer
- `selected`: an active filter chip
- `closed`: a closed grant card
- `hidden` attribute: content that is not shown
- `aria-expanded`, `aria-pressed`, `aria-selected`, `aria-checked`: open, pressed, selected and checked states

## Prototype-only files

The handover panel (`css/handover.css`, `js/handover.js`, and the tags marked `PROTOTYPE ONLY` on each page) is a guide for reviewers and is not part of the production code. Run `python3 tools/build-handover.py` to build the handover zip without it. The component library (`components.html`) is a reference for the build vendor and should not go on the public site.

## Documentation

- [Templates](docs/templates.md): the 10 templates, their sections, CMS content types and responsive notes
- [Components](docs/components.md): the 10 component sets, with markup, states, behaviour and accessibility notes. See them live at `components.html`
- [Integration notes](docs/integration-notes.md): what the build vendor needs to connect, replace and keep
- [QA checklist](docs/qa-checklist.md): the post-integration QA round, with checklists and sign-off

## Text sizes

The standard scale is set in `css/tokens.css`: 16px body text and 28px section headings, in line with other Singapore government sites. Browser zoom works on every page. Pages made for seniors and the people who help them use a larger scale with `class="text-large"` on `<html>`. Help someone go digital uses it.
