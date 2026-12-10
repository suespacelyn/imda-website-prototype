# Post-integration QA checklist

This is the plan and checklist for the one round of post-integration QA support in our scope. After the build vendor has connected the front end to the CMS and back-end services, we check that the built site still matches the approved design and front-end behaviour.

## Scope

In scope:

- The 10 templates (T01 to T10) in [templates.md](templates.md), built with real CMS content on the vendor's staging site.
- The 10 component sets (C01 to C10) in [components.md](components.md), as they appear in those templates.
- Visual fidelity to the Figma frames and to this front-end build.
- Responsive layout at 1440, 1024, 768 and 375 pixels wide.
- Front-end interaction: menus, filters, accordions, dialogs, chat UI, share and copy.
- Front-end accessibility: the WCAG 2.1 AA points the front end controls, listed in [integration-notes.md](integration-notes.md#accessibility).
- Content display: that CMS fields land in the right place, with the right type style, and handle long and empty values.

Out of scope:

- Back-end logic, CMS configuration, search relevance, CODI answer quality, hosting, security testing and load testing. These belong to the build vendor.
- Pages and templates outside the 10 in this package.
- A full accessibility audit. We check the front-end points only.
- More than one round of re-checks.

## Process

1. The build vendor deploys the integrated site to staging, with real or realistic content on every template, and sends us the staging URL, test logins if needed, and a list of known issues.
2. We run this checklist on every template and component set, across the browser matrix below.
3. We raise each issue in the agreed tracker with the template ID, component set ID, page URL, browser and device, viewport width, steps to see it, what we expected, what we saw, a screenshot, and a severity from the scale below.
4. The build vendor fixes the issues and redeploys to staging, with a note of what was fixed.
5. We re-check the fixed issues once, plus a quick check of the pages they touch. We close what is fixed and record what is left.
6. Both sides sign off using the table at the end of this document.

The build vendor should run their own pass of this checklist before step 1.

## Before we start

- Every page loads the three CSS files and three JS files with no console errors.
- The handover panel files and tags are removed.
- No `#todo` links are left, unless the target page is agreed to be out of scope.
- The `?v=` query has been replaced by hashed file names, or both sides have agreed to keep it.
- Staging has content on every template, including at least one long title, one long list and one empty optional field.

## Viewports

| Width | Represents | Main layout to expect |
| --- | --- | --- |
| 1440px | Desktop | Full layout, 120px gutters, main menu in the header |
| 1024px | Small laptop and tablet landscape | Mobile menu button, two column grids, On this page menu above content |
| 768px | Tablet portrait | As 1024px, gutters 48px |
| 375px | Phone | One column, 20px gutters, hero art below the text |

These widths sit either side of the breakpoints at 1279px, 1099px and 767px.

## Checks for every template

Run these on every template at every viewport.

### Visual

- Layout, spacing, type sizes and colours match the Figma frame and this build.
- Type uses the `t-` styles and Montserrat loads (no fallback font visible).
- Colours come from the design tokens. No new colours appear.
- Images are cropped as in the design and are not stretched.
- Icons show at the right size and colour.

### Responsive

- Nothing overflows sideways at any of the four widths.
- Grids change column count at the breakpoints as described in [templates.md](templates.md).
- Text does not overlap, and long words wrap.
- Touch targets on phones are at least as large as in this build.

### Interaction

- Hover, focus and pressed states match this build.
- Links go to the right CMS pages. No `#todo` links remain.
- Scripts run with no console errors.

### Accessibility

- The skip link appears on first Tab and moves focus to the main content.
- Every control can be reached and used with the keyboard, in a sensible order.
- The focus outline shows on every focused control.
- Headings run in order, with one `h1` per page.
- Images have correct alt text. Decorative images have empty alt.
- `lang="en-SG"` is set on the page.
- Colour contrast of text matches this build.
- The page works at 200% browser zoom.

### Content

- Every CMS field shows in the right place with the right style.
- Long titles and long text wrap cleanly.
- Empty optional fields leave no empty boxes or stray spacing.
- The page title follows the pattern `Page name | IMDA`.

## Checks per template

### T01 Home

- Hero heading, intro, popular chips and search field match the design. Search with a word goes to the search page with `q` set.
- An empty search does not submit and focus returns to the field.
- Profile cards save the profile: after clicking "Explore more for my business", the sub-header shows "For businesses".
- Popular tasks, featured topic, topic links and news cards show CMS content.
- At 375px the hero art sits under the text and the featured card stacks.

### T02 Audience hub

- `business.html` uses the blue hero and blue sub-header. `public.html` uses teal.
- Visiting the page saves the profile, and the sub-header shows that audience's links.
- The business type select opens, closes, and shows the chosen option. The public audience chips toggle one at a time.
- Any agreed filtering of task cards works (see the open item in [templates.md](templates.md)).
- The switch link goes to the other hub.

### T03 Finder

- Ticking and unticking needs and the "open now" switch shows the right grant cards.
- The results heading changes with the business type, for example "Matches for SMEs".
- Active filter chips match the filters, and removing a chip clears that filter.
- "Clear all" clears every filter and shows all grants.
- "A to Z" and "Most relevant" sorting give the right order.
- When nothing matches, the empty message shows.
- Closed grants show under "Recently closed" with the grey badge, and are not affected by filters.
- Every grant card has the right `data-needs`, `data-open` and `data-order` from the CMS.
- At 1024px and below the checker sits above the results.

### T04 Topic explainer

- The On this page menu highlights the section in view while scrolling, and links jump to the right section.
- The guide filter shows only guides for the chosen audience.
- "Expand all" opens every FAQ and changes to "Collapse all".
- Share buttons open the right share page. "Copy link" copies the page URL and shows a message.
- Stat cards, timeline, picture cards and business band match the design.
- At 1024px the On this page menu shows as pills above the story.

### T05 Guide page

- The On this page menu works, including the link to the help strip.
- Accordion items open and close, and the first is open on load if set in the CMS.
- Course chips and language chips behave as agreed.
- The WhatsApp share and download buttons use real links, and the download label shows file type and size.

### T06 Advice page

- Question cards, spot section and guide cards match the design.
- The WhatsApp share button uses the chosen language version, if agreed.
- At 375px the spot image sits above the text.

### T07 FAQ

- Topics and questions show from the CMS, grouped under the right headings.
- Typing in the search box filters questions as you type and highlights matched words.
- Groups with no matches hide. When nothing matches, the empty message shows with the Ask CODI link.
- Clearing the search shows every question again.
- Topic menu links jump to the right group.

### T08 Search results

- A search shows real results from the search engine in the result card layout.
- Type filter chips show only results of that type.
- A search with no results shows the no results state, with the query in the heading.
- The query is kept in the search field and in the page title.
- Special characters in the query (such as quotes and angle brackets) show as text and do not break the page.

### T09 Assistant

- Each topic opens the floating chat with that topic answered, and the link goes to the right page.
- Choosing "For businesses" or "For everyone" updates the sub-header profile.
- A typed question gets an answer from the VICA chat, with the typing indicator while waiting.
- When the API fails or has no answer, the fallback message and "Pick a topic" chip show.
- Messages, avatars and links match the design.
- Sticker buttons open the dialog with the right pack name, sheet image and QR codes. The QR code for the chosen app is outlined.
- In the dialog, focus starts on the close button, Tab stays inside, and Escape, the close button and a click outside all close it and return focus.
- At 375px the QR codes hide and "Open WhatsApp" and "Open Telegram" open the real deep links.

### T10 Error page

- A missing URL shows this page with an HTTP 404 status.
- Search and popular task cards work.

## Checks per component set

### C01 Site shell

- Masthead, header, sub-header and footer match the design on every template.
- Main menu panels open on click, close on outside click and Escape, and only one is open at a time. The scrim shows behind an open panel.
- The current menu item is marked from `data-nav`, and the current sub-header link from `data-sub`.
- The search toggle opens the search bar and moves focus into it.
- The profile menu changes the profile, updates the sub-header colour and links, and shows a message with Undo. Undo restores the last profile.
- The profile is kept when moving between pages.
- At 1024px and below the menu button opens the mobile menu, groups expand, and Escape or the close button closes it.
- Footer links and the last updated date come from the CMS.

### C02 Hero

- Purple, blue and teal themes match the design.
- Hero art shows the photo in the blob shape with the outline arch and dot grid. On Ask CODI it shows the mascot.
- Breadcrumbs show the right path, with the current page marked.
- The glass panel and popular chips match the design.

### C03 Cards

- Each card type (task, result, result with image, agency, story, picture, question, stat, profile, featured, topic) matches the design.
- Hover and focus states match this build.
- Buttons in result cards line up at the bottom of the row.
- Content bands (AI banner, in short, business band, share band, spot, timeline) match the design and stack as expected on phones.

### C04 Buttons and labels

- Primary, secondary, ghost and text buttons match the design in every state.
- Chips, tags, badges and icon tiles match the design. Pressed chips are filled purple.
- Share buttons, including the WhatsApp and Telegram colours, match the design.
- Icon-only buttons have an accessible name.

### C05 Forms

- Search fields show the focus border and submit to the search page.
- Custom selects open, close, update their label, and close when another popover opens. No native select is used.
- Checkboxes, radios and switches can be used with the keyboard and show focus.

### C06 Disclosure and navigation

- Accordions open and close by mouse and keyboard, and the chevron turns.
- On this page menus highlight the section in view.
- Toggle chip groups behave as single or multiple choice as set.
- Breadcrumbs match the design.

### C07 Help

- The help strip shows on every template unless turned off, with the four ways to get help and working links.
- The Ask CODI button with the bot icon shows in the header on every page, as the icon only under 1100px.
- The CODI call to action card matches the design.

### C08 Feedback

- Toasts show at the bottom of the screen, are announced by screen readers, and hide after a few seconds.
- Empty messages and the no results state match the design.
- The Finder results heading change is announced by screen readers.

### C09 Dialog

- The dialog opens centred over a dark scrim, and page scroll is locked.
- Focus handling works as described for T09.
- At 375px the dialog is full width and its body stacks.

### C10 CODI and stickers

- Chat messages, typing dots, avatars and the input match the design.
- Sticker cards match the design, with the corner tag and app buttons.
- The sticker dialog shows the right content for each pack and app.

## Browser matrix

Run every template on each browser below. Run the full checklist on the desktop browsers at 1440 and 1024, and on the mobile browsers at their own screen size. Use the latest version of each and spot-check the version before.

| Browser | Platform | Viewports |
| --- | --- | --- |
| Chrome | Windows or macOS | 1440, 1024, 768 |
| Edge | Windows | 1440, 1024 |
| Safari | macOS | 1440, 1024 |
| Firefox | Windows or macOS | 1440, 1024 |
| iOS Safari | iPhone | 375 |
| iOS Safari | iPad | 768, 1024 |
| Android Chrome | Android phone | 375 |

Screen reader spot checks: VoiceOver with Safari on macOS and iOS, and NVDA with Chrome or Firefox on Windows, on T01, T03, T07 and T09.

## Defect severity

| Severity | Meaning | Examples |
| --- | --- | --- |
| Critical | A page or key task does not work, or a WCAG 2.1 AA failure blocks a user | Menu will not open, Finder shows no grants, dialog traps focus with no way out, page fails to load |
| High | A feature works wrongly, or the page clearly differs from the design | Filters show the wrong cards, wrong hero theme, layout breaks at one viewport, missing focus outline |
| Medium | A visible difference that does not stop the task | Wrong spacing, wrong type style, image cropped badly, hover state missing |
| Low | A small polish issue | One pixel misalignment, minor wrap difference on one browser |

Critical and high issues must be fixed before sign-off. Medium and low issues can be fixed later if both sides agree and record them in the sign-off table.

## Sign-off

### Results by template

| ID | Template | Result | Open issues | Checked by | Date |
| --- | --- | --- | --- | --- | --- |
| T01 | Home | | | | |
| T02 | Audience hub | | | | |
| T03 | Finder | | | | |
| T04 | Topic explainer | | | | |
| T05 | Guide page | | | | |
| T06 | Advice page | | | | |
| T07 | FAQ | | | | |
| T08 | Search results | | | | |
| T09 | Assistant | | | | |
| T10 | Error page | | | | |

### Results by component set

| ID | Component set | Result | Open issues | Checked by | Date |
| --- | --- | --- | --- | --- | --- |
| C01 | Site shell | | | | |
| C02 | Hero | | | | |
| C03 | Cards | | | | |
| C04 | Buttons and labels | | | | |
| C05 | Forms | | | | |
| C06 | Disclosure and navigation | | | | |
| C07 | Help | | | | |
| C08 | Feedback | | | | |
| C09 | Dialog | | | | |
| C10 | CODI and stickers | | | | |

Result is Pass, Pass with agreed issues, or Fail.

### Approval

| Role | Name | Organisation | Signature | Date |
| --- | --- | --- | --- | --- |
| Front-end lead | | | | |
| Build vendor lead | | | | |
| IMDA project owner | | | | |
