# Templates

This document lists the 10 new templates in the front-end build. For each one it gives the file, the Figma frame, what the page is for, how it is put together, the content the CMS should hold, and how it changes on smaller screens.

Component set IDs (C01 to C10) refer to [components.md](components.md). Every template also uses C01 Site shell and, unless noted, the help strip from C07 Help.

Field types used in the tables:

- Text: a single line of plain text
- Long text: a short paragraph of plain text
- Rich text: formatted text with links and lists
- Image: an image asset with alt text
- Link: a URL with a label
- Number, Boolean, Choice: as named
- Reference: a link to another content item
- Repeater: a list of grouped fields

## Summary

| ID | Template | File | Figma frame |
| --- | --- | --- | --- |
| T01 | Home | `index.html` | 01.1 |
| T02 | Audience hub | `business.html`, `public.html` | 02.1, 03.1 |
| T03 | Finder | `find-a-grant.html` | 02.2 |
| T04 | Topic explainer | `ai.html` | 04.1 |
| T05 | Guide page | `learn-ai.html` | 03.2 |
| T06 | Advice page | `use-ai-safely.html` | 04.2 |
| T07 | FAQ | `faq.html` | 04.0a |
| T08 | Search results | `search.html` | 01.5, 01.6 |
| T09 | Assistant | `ask-codi.html` | 01.8, 01.8a |
| T10 | Error page | `404.html` | 01.7 |

## Shared content types

Several templates pull the same kinds of content. Model these once and reference them.

### Task link

Used for the `card intent` cards on Home, the hubs, search and the error page.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | Shown in `t-card` |
| Description | Long text | Yes | One sentence |
| Icon | Choice | Yes | A name from the icon set in `js/icons.js`, such as `hand-coins` |
| Link | Link | Yes | Internal page |
| Audience | Choice, multiple | No | Business or public, for hub lists |

### News or story item

Used for the `card story` cards.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | Shown in `t-story` |
| Summary | Long text | Yes | One sentence |
| Image | Image | Yes | Decorative in the card, so alt is empty. Crops to 294px high on desktop |
| Link | Link | Yes | News, event or story page |
| Date | Date | No | For sorting the latest three |

### Programme or guide item

Used for the `card result` cards on the topic, guide, advice and search templates.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | |
| Summary | Long text | Yes | |
| Icon | Choice | Yes | Icon set name |
| Badges | Text, repeater | Yes | First badge is filled (`badge`), the rest are outlined (`badge-outline`) |
| Facts | Text, repeater | No | Lines such as "Type: Programme" and "Part of: TechSkills Accelerator (TeSA)" |
| Link | Link | Yes | Button label defaults to "See details" |
| Image | Image | No | When set, the card uses `result-img` |
| Audience | Choice | No | `ind`, `org` or `dev`, written to `data-aud` on guide cards |

### Agency listing

Used for the `card agency` card that points to support run by another agency.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Agency name | Text | Yes | Shown in `t-category`, such as "Enterprise Singapore" |
| Title | Text | Yes | |
| Summary | Long text | Yes | |
| Icon | Choice | Yes | |
| Link | Link | Yes | External site, shown as `ext-link` with the external link icon |

### FAQ item

Used on the FAQ page and in the accordions on the topic and guide templates.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Question | Text | Yes | Shown in `t-accordion` inside the `acc-head` button |
| Answer | Rich text | Yes | Paragraphs inside `acc-body` |
| Related link | Link | No | Shown after the answer with a chevron icon |
| Topic | Reference | Yes | FAQ topic, for grouping |
| Open by default | Boolean | No | Sets `aria-expanded="true"` on the first item of a group |
| Order | Number | No | |

## T01 Home

- File: `index.html`
- Figma frame: 01.1
- Purpose: helps every visitor find their task fast, by searching, by choosing who they are, or by picking a popular task.

### Structure

- Site shell (C01). No `data-profile`, so the sub-header shows the saved profile or popular tasks.
- Hero (C02), purple theme. Display heading, intro, popular search chips (`chip chip-white`, C04), and a search field that submits to the search page (`form.search-field[data-search]`, C05). Hero art with a photo.
- AI banner (`ai-banner`, C03). Bold icon tile, heading, text and a primary button.
- "I am here for" (C03). Two `card profile-card` cards with an illustration, heading, text, tags (C04) and a primary button. The buttons carry `data-set-profile="business"` and `data-set-profile="public"` to save the profile before moving on.
- "Popular right now" (C03). Six `card intent` task cards in `grid-3`.
- "Commonly asked topics" (C03). A `featured` topic card beside a `topic-list` of three `topic` links.
- "News and events" (C03). A `head-row` with a "See all news" text button, then three `card story` cards.
- Help strip (C07) and footer (C01).

### CMS content type: Home page (single item)

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Hero heading | Text | Yes | |
| Hero intro | Long text | Yes | |
| Popular searches | Repeater of Link | No | Up to three. Links can go to a search URL such as `search.html?q=AI+courses` or to a page |
| Search placeholder | Text | Yes | |
| Hero image | Image | Yes | Used in the hero art shape. Decorative |
| AI banner heading, text and link | Text, Long text, Link | Yes | |
| Profile cards | Repeater, two items | Yes | Heading, text, illustration, tags (Text repeater), button label, link, profile value (`business` or `public`) |
| Popular tasks | Reference to Task link, repeater | Yes | Six in the design |
| Featured topic | Reference to Topic explainer | Yes | Uses its image, image alt, title and summary. Badge text defaults to "Featured topic" |
| Topic links | Repeater | Yes | Three: icon, title, link |
| News and events | Reference to News or story item | Yes | Three latest. Plus a "See all" link |

### Responsive notes

- 1279px: hero art takes 48% of the width and hero text 52%. The topics row stacks and the three topic links sit in a row under the featured card.
- 1099px: task and news grids become two columns.
- 767px: everything is one column. Hero art sits under the hero text. The AI banner wraps. The featured card stacks its image above the text. Topic links stack.

## T02 Audience hub

- Files: `business.html` (for businesses), `public.html` (for the public)
- Figma frames: 02.1 (businesses), 03.1 (public)
- Purpose: the landing page for one audience, listing the tasks that audience comes to do.

### Structure

- Site shell (C01). The body sets `data-profile` (`business` or `public`), which saves that profile and colours the sub-header. `data-nav` marks the main menu item.
- Hero (C02), blue theme for businesses and teal for the public. Breadcrumbs, display heading and intro. The business hub adds a business type filter (`hub-filter` with a custom select, C05).
- Task list (C03). A heading and six `card intent` cards in `grid-3`. The public hub adds "Show tasks for (optional)" audience chips (`opt-tags` with `data-chips="single"`, C04 and C06) above the cards.
- A `switch-row` with a text button that links to the other hub.
- Help strip (C07) and footer (C01).

### CMS content type: Audience hub

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Audience | Choice | Yes | `business` or `public`. Drives `body[data-profile]` and the hero theme (`blue` or `teal`) |
| Title | Text | Yes | |
| Intro | Long text | Yes | |
| Hero image | Image | Yes | Decorative |
| Filter label | Text | No | Business hub: "Business type (optional)". Public hub: "Show tasks for (optional)" |
| Filter options | Text, repeater | No | Business: All businesses, Start-up, SME, Multinational corporation. Public: Everyone, Students, Professionals, Seniors |
| Task heading | Text | Yes | |
| Tasks | Reference to Task link, repeater | Yes | Six in the design |
| Switch prompt | Text | Yes | Such as "Here for your company?" |
| Switch link | Link | Yes | The other hub |

### Responsive notes

- 1279px: hero art and text share the width.
- 1099px: task grid becomes two columns.
- 767px: one column. The hero art moves under the text. The filter is full width up to 320px.

### Open item

The business type select and the audience chips change their own state, but nothing on the page listens to them yet, so they do not filter the task cards. See [integration-notes.md](integration-notes.md#audience-hub-filters).

## T03 Finder

- File: `find-a-grant.html`
- Figma frame: 02.2
- Purpose: helps a business see which grants and programmes fit its size and needs, and which are open now.

### Structure

- Site shell (C01). `data-profile="business"`, `data-nav="grants"`, `data-sub="Grants and funding"`.
- Hero (C02), blue theme, `hero-tall`. Breadcrumbs, display heading and a `glass` panel with three points.
- Finder (`div.wrap.finder#finder`):
  - Top of the right column: a keyword search (`form.search-field.finder-search#finderSearch`, input `#finderQ`). It matches any text on a card, as people type.
  - Left: the filter panel (`aside.checker`, C05), headed "Filter results". Groups, split by a divider (`div.chk-group`): Business type radios (`name="size"`), Type of support checkboxes (`name="support"`), What do you need? checkboxes (`name="need"`) and an Industry dropdown (`#industrySel`, C05 custom select). Then an "Only show what is open" switch (`#openOnly`) and a "Clear all" text button (`data-clear`). The groups sit in `div.chk-body#chkBody`. The filter set follows the one on the current imda.gov.sg "How we can help" page.
  - Right: the results column (`results-col`). Results heading `#matchTitle` (a live region), a sort select (C05), active filter chips `#activeChips` (C04), the grant grid `#grantGrid` of `card result` cards (C03), the empty message `#noMatch` (C08), and a "Show more results" button.
  - "Run by other agencies": one `card agency` card (C03).
  - "Recently closed" (`#closed`): `card result closed` cards with a `badge-closed` badge.
- Help strip (C07) and footer (C01).

### CMS content type: Grant or programme

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | Used for A to Z sorting |
| Summary | Long text | Yes | |
| Icon | Choice | Yes | |
| Type | Choice | Yes | Grant, Programme or Digital solution. Shown as an outline badge and in the facts |
| Part of | Text | No | Parent scheme, such as "SMEs Go Digital" |
| Needs | Choice, multiple | Yes | `digital`, `ai`, `train`, `connect`, `media`. Written space-separated to `data-needs` |
| Status | Choice | Yes | Open or Closed. Open writes `data-open="yes"` and the "Open now" badge. Closed moves the card to "Recently closed" |
| Closing date | Date | No | Shown on closed cards and, when known, on open ones |
| Closed note | Long text | No | What replaces it, such as the EDGE Grant |
| Business types | Choice, multiple | Yes | `startup`, `sme`, `mnc`. Written space-separated to `data-size` |
| Type of support | Choice | Yes | `grant`, `programme`, `solution`, `subsidy`, `cert`, `idp`. Written to `data-support` |
| Industries | Choice, multiple | Yes | `all`, or any of `built-environment`, `telecommunications`, `food-services`, `professional-services`, `financial`, `ict`, `logistics`, `manufacturing`, `media`, `retail`, `wholesale-trade`, `others`. Written space-separated to `data-industry`. `all` matches every industry |
| Relevance order | Number | Yes | Written to `data-order` for "Most relevant" sorting |
| Detail link | Link | Yes | "See details" |

### CMS content type: Finder page settings

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | |
| Glass label | Text | Yes | "WHAT YOU CAN DO" |
| Glass points | Text, repeater | Yes | Three in the design |
| Hero image | Image | Yes | Decorative |
| Default filters | Choice | No | The prototype starts with "SME", "Go digital", "Use AI" and "open now" checked |
| Agency listings | Reference to Agency listing | No | |

### Responsive notes

- 1279px: checker column narrows to 300px.
- The filter panel is not sticky at any width, so its lower groups are always reachable.
- 1099px: one column in this order: search, filter panel, results. The filter panel folds into a "Filter results" toggle (`button.chk-toggle`, `aria-expanded`, `aria-controls="chkBody"`), closed by default. The active filter chips stay above the results, so people can see and remove filters without opening the panel.
- 767px: one column. The sort select goes full width.

### Results heading

The heading counts the cards shown and names the business type, for example "4 matches for SMEs", or "4 matches" when all business types are shown.

### Business task pages (T06 variant)

- Files: `go-digital.html`, `hire-and-train-talent.html`, `licences.html`, `partner-with-imda.html`, `trust-marks.html`. Figma frames 02.3 to 02.7.
- Public task pages use the same template: `tech-careers.html`, `spot-scams.html`, `help-someone-go-digital.html`, `get-connected.html`, `events.html`. Figma frames 03.3 to 03.7. Their breadcrumb shows "For the public" only when the public profile is on (`data-if-profile="public"`), and the hero follows the profile colour (teal for the public).
- Built from the T06 Advice page parts: hero with the glass box, three question cards, programme cards (`card result result-img`, two per row), a "Run by other agencies" card, and a feature panel with ticks.
- General pages: they never set `data-profile`. The hero uses `data-theme-follow`, and the "For businesses" crumb uses `data-if-profile="business"`.
- Linked from the business sub-header, the Business hub task cards and the main menu.

## T04 Topic explainer

- File: `ai.html`
- Figma frame: 04.1
- Purpose: explains a big topic (here, AI in Singapore) as a short story for everyone, with quick paths for each audience.

### Structure

- Site shell (C01). `data-nav="digital"`.
- Hero (C02), purple theme. Breadcrumbs, a `badge-secondary` audience badge, display heading, intro and two secondary buttons.
- "In short" band (`in-short`, C03) with three points, then the share row (`share` with `share-btns`, C04).
- "What brings you here?" (`#paths`): four `card picture` cards in `grid-4` (C03).
- The story, in `layout-side` (C06):
  - Left: the On this page menu (`nav.otp`) with group labels (`p.grp`) and links.
  - Right: `story-col` of `section.chapter` blocks. Chapters mix `question` cards, `card stat` cards, a `timeline`, `card picture` cards, `card result` cards, a `card agency` card, a `biz-band`, and button rows (C03, C04).
- "Guides and frameworks" (`#guides`): audience filter chips `#guideFilters` and the grid `#guideGrid` of `card result` cards with `data-aud` (C03, C06).
- "How businesses use AI": three `card story` cards (C03).
- "Questions people ask": `faq-split` with an "Expand all" button and the accordion `#aiFaq` (C06).
- CODI call to action (`cta-card`, C07).
- Help strip (C07) and footer (C01).

### CMS content type: Topic explainer

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | |
| Audience badge | Text | No | Such as "Topic for everyone" |
| Intro | Long text | Yes | |
| Hero image | Image | Yes | Decorative |
| Hero buttons | Repeater of Link | No | Up to two |
| In short points | Repeater | Yes | Three: icon, heading, text |
| Show share row | Boolean | No | |
| Paths | Repeater | Yes | Four: image, title, text, link label, link |
| Chapters | Repeater | Yes | Anchor ID, menu group label, category, heading, intro, and a list of blocks (below) |
| Guides | Reference to Programme or guide item | No | Each needs an audience value for the filter |
| Stories | Reference to News or story item | No | Three |
| FAQs | Reference to FAQ item | No | |
| CODI prompt | Heading, Long text, Link repeater, Link | No | The `cta-card` heading, text, topic chips and button |

Chapter blocks the template supports:

- Question cards: icon, question, answer, link
- Stat cards: figure, label
- Timeline: date label, text
- Picture cards: image, title, text, link label, link
- Result cards: reference to Programme or guide item
- Agency card: reference to Agency listing
- Business band: heading, tick points, button, two images
- Button row: up to three links with a style (primary, secondary or text)

### Responsive notes

- 1279px: the On this page menu narrows to 200px.
- 1099px: the On this page menu moves above the story as a row of pill links and the group labels hide. Grids become two columns. The FAQ intro stacks above the accordion. The business band and CTA card stack.
- 767px: one column. The timeline stacks and its connecting lines hide. The in-short band stacks.

## T05 Guide page

- File: `learn-ai.html`
- Figma frame: 03.2
- Purpose: a practical guide on one task (here, learning AI for work), split into short sections.

### Structure

- Site shell (C01). `data-profile="public"`, `data-nav="learning"`, `data-sub="Learn AI"`.
- Hero (C02), teal theme, `hero-text narrow`. Breadcrumbs, display heading and a `glass` panel headed "IN SHORT".
- `layout-side` (C06) with an On this page menu and a `chapters` column:
  - `#find-a-course`: course filter chips (`data-chips="multi"`), two `card result` cards, a `card agency` card and a "Show more courses" button (C03, C04).
  - `#use-ai-safely`: an accordion (C06).
  - `#share-with-family`: a `share-band` with an illustration, language chips (`data-chips="single"`) and share buttons (C03, C04).
  - The last menu link goes to `#get-help`, the help strip rendered by the shell.
- Help strip (C07) and footer (C01).

### CMS content type: Guide page

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | |
| Hero image | Image | Yes | Decorative |
| In short points | Text, repeater | Yes | Three in the design |
| Sections | Repeater | Yes | Anchor ID, menu label, heading, blocks |
| Course filter options | Text, repeater | No | Short course, Longer programme, Funding support, Online, In person, No tech background |
| Courses | Reference to Programme or guide item | No | |
| Agency listing | Reference | No | |
| Accordion items | Reference to FAQ item | No | An item can carry a file download instead of a link |
| Share pack | Group | No | Category, heading, text, illustration, and one file per language (English, Chinese, Malay, Tamil) |

### Responsive notes

- 1099px: the On this page menu moves above the content as pill links.
- 767px: one column. The share band stacks.

### Open item

The course chips and language chips change state but do not filter or switch content yet. The "Fits your filters" badges are static text.

## T06 Advice page

- File: `use-ai-safely.html`
- Figma frame: 04.2
- Purpose: short, plain advice on staying safe, with a shareable card and links to the full guides.

### Structure

- Site shell (C01). `data-nav="digital"` (Digital and AI shows as current in the main menu). No sub-menu link is current.
- Hero (C02), purple theme. Breadcrumbs, audience badge, display heading, intro, two secondary buttons.
- "The basics": three `question` cards (C03), then language chips and a WhatsApp share button (`share-btn lbl app-wa`, C04).
- "Spot AI-made content and scams" (`#spot`): the `spot` layout with an image, a `ticks` list and a button (C03).
- "Read the full guides" (`#guides`): two `card result result-img` cards (C03).
- Help strip (C07) and footer (C01).

### CMS content type: Advice page

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | |
| Audience badge | Text | No | |
| Intro | Long text | Yes | |
| Hero image | Image | Yes | Decorative |
| Hero buttons | Repeater of Link | No | Up to two |
| Basics heading and category | Text | Yes | |
| Question cards | Repeater | Yes | Three: icon, question, answer, link |
| Share card | Group | No | Button label and one image per language |
| Spot section | Group | Yes | Image with alt, heading, tick points (Text repeater), button |
| Guides | Reference to Programme or guide item | No | With image |

### Responsive notes

- 1279px: the spot section splits evenly.
- 1099px: question grid becomes two columns.
- 767px: one column. The spot image sits above the text at 220px high.

## T07 FAQ

- File: `faq.html`
- Figma frame: 04.0a
- Purpose: answers common questions, grouped by topic, with a search box that filters as you type.

### Structure

- Site shell (C01). No `data-nav`.
- Page heading (`t-section`), intro and the FAQ search field (`#faqSearch`, C05). There is no hero.
- `faq-body`:
  - Left: a topic menu (`nav.otp` labelled "Topics", C06).
  - Right: `faq-groups` with the empty message `#faqNone` (C08) and one `section.faq-group` per topic. Each group has an `h2` and an accordion (C06).
- Help strip (C07) and footer (C01).

### CMS content type

Uses FAQ item (above) and FAQ topic:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Topic name | Text | Yes | Group heading and menu label |
| Anchor ID | Text | Yes | Such as `grants`. Used as the section `id` and menu link |
| Order | Number | Yes | |

### Responsive notes

- 1099px: the topic menu moves above the questions as pill links.
- 767px: accordion padding tightens.

## T08 Search results

- File: `search.html`
- Figma frames: 01.5 (results), 01.6 (no results)
- Purpose: shows site search results grouped by best match, with type filters and a helpful no results state.

### Structure

- Site shell (C01).
- Page heading and a search field (`#srQ`, `name="q"`) that submits to this page (C05).
- Result groups inside `#searchPage`, each a `div` with `data-results` and the `hidden` attribute. The script shows one:
  - `data-results="ai"`: "Including results for" note, type filter chips (`data-type-filter`, C06), "Top match" and "More results" headings over `card result` cards with `data-type`, a `card agency` card, and "Also try" chip links.
  - `data-results="grant"` and `data-results="scam"`: the same pattern without type filters.
  - `data-results="none"`: the no results state (`state`, C08) with the heading `#noneTitle`, suggestion chips and a task card.
- Help strip (C07) and footer (C01).

### CMS and search content

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Query | URL parameter | Yes | `q` |
| Result title | Text | Yes | |
| Result summary | Long text | Yes | |
| Result link | Link | Yes | |
| Content type | Choice | Yes | Drives the badge and `data-type` (`page`, `programme`, `course`, `guide`). A result can have more than one, space-separated |
| Icon | Choice | Yes | From the content type |
| Part of | Text | No | Parent section |
| Top match | Boolean | No | From the search engine or a pinned best bet |
| Synonym note | Text | No | "Including results for ..." |
| Related searches | Repeater of Link | No | "Also try" chips |
| No results suggestions | Repeater of Link and Reference to Task link | Yes | Managed in search settings |

### Responsive notes

- 1099px and 767px: result grids go to one column at 767px. Filter chips wrap.

## T09 Assistant

- File: `ask-codi.html`
- Figma frames: 01.8, 01.8a
- Purpose: the Ask CODI page. A guided chat that takes people to the right page, and CODI sticker packs to download.

### Structure

- Site shell (C01).
- Hero (C02), purple theme. The hero art uses `data-mascot` to show CODI on a tint shape instead of a photo. The hero art has `role="img"` and an `aria-label`.
- Chat (`section.chat`, C10): a `chat-row` with the CODI image and the `chat-panel`. The message list is `#chatPanel` (a live region). The input is the form `#chatForm` with the field `#chatQ` and a "Send" button.
- A fallback line with links to the question form and the chat field.
- Sticker packs (`section.stickers`, C10): three `card result result-img sticker-card` cards. Each has WhatsApp and Telegram buttons with `data-pack` and `data-app`.
- The sticker download dialog `#stickerDlg` (C09, C10).
- Sticker pack data in `script#stickerPacks` (type `application/json`).
- Help strip (C07) and footer (C01).

### CMS content type: Assistant page

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Title | Text | Yes | |
| Intro | Long text | Yes | |
| Mascot image | Image | Yes | With alt text for the hero |
| Input placeholder | Text | Yes | "Ask me anything" |
| Fallback text and links | Rich text | Yes | |
| Sticker section heading and intro | Text, Long text | Yes | |
| Sticker packs | Reference to Sticker pack | Yes | Three in the design |

### CMS content type: Sticker pack

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Key | Text | Yes | Short ID such as `feels`. Used in `data-pack` and as the JSON key |
| Name | Text | Yes | Card title and dialog title |
| Description | Long text | Yes | Card text |
| Sheet image | Image | Yes | With alt text describing the stickers |
| Groups | Repeater | Yes | Label (such as "Animated stickers"), WhatsApp QR image, Telegram QR image |
| WhatsApp link | Link | No | Deep link for "Open WhatsApp" |
| Telegram link | Link | No | Deep link for "Open Telegram" |
| Order | Number | No | |

### Responsive notes

- 1099px: the CODI image beside the chat shrinks to 200px.
- 767px: the CODI image sits above the chat panel and the speech pointer moves to the top. The input and Send button stack. In the sticker dialog the QR codes hide and the "Open WhatsApp" and "Open Telegram" buttons become the way to add a pack.

## T10 Error page

- File: `404.html`
- Figma frame: 01.7
- Purpose: tells people the page cannot be found and gets them moving again with search and popular tasks.

### Structure

- Site shell (C01).
- The `state` block (C08): icon tile, heading and message.
- A search field that submits to the search page (C05).
- "Popular right now": three `card intent` cards (C03).
- Help strip (C07) and footer (C01).

### CMS content type: Error page settings

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| Heading | Text | Yes | |
| Message | Long text | Yes | |
| Popular tasks | Reference to Task link | Yes | Three in the design |

The server must return this page with an HTTP 404 status.

### Responsive notes

- 1099px: the task grid becomes two columns.
- 767px: one column.
