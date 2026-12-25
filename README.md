moodle-local_dimensions
=======================

See your learning path in a new dimension.

A Moodle local plugin that extends the core competency system in both directions: for learners, two visual learning plan views — **Competency tracker** and **Full plan overview** — with real-time course progress and a visual identity per plan; for administrators, the **Competency hub**, a single screen that manages frameworks, competencies and learning plan templates end to end. All of it on top of Moodle's own data model — the plugin creates no database tables.


Requirements
------------

- Moodle 5.2 (branch `MOODLE_502_STABLE`; each Moodle version has its own branch:
  `MOODLE_405_STABLE`, `MOODLE_501_STABLE`, `MOODLE_502_STABLE`, `MOODLE_503_STABLE` = `main`)
- Core competencies enabled (`core_competency`)
- No required plugin: `version.php` declares no dependency.

**Optional integration.** Where `enrol_apply` is installed, a locked course card recognises it
as a way in and shows an application awaiting a decision as its own state. The plugin declares
no dependency on it and reaches it only through a runtime guard, so it installs and behaves
exactly as before on a site that does not have it.


Documentation
-------------

Full user and administrator documentation is available online in English and Portuguese:
👉 **[Competency Dimensions Documentation (GitHub Pages)](https://uaiblaine.github.io/moodle-local_dimensions-docs/)**


Motivation for this plugin

--------------------------

Moodle's competency system is one of the most sophisticated learning-outcome management mechanisms available on a learning platform. But for all that potential to actually come through, it takes presentation layers and complementary resources that make its rules, relationships, and graphical progress representations clear.

This plugin was built to explore that gap, without changing Moodle's underlying data model. It started on the student side: whoever navigates a learning plan gained custom fields, a visual identity of its own, and clear graphical progress representations. Over time, the focus extended into management: the Competency Hub brings together dozens of screens and paths currently scattered across the admin area into a single place, built for fast, intuitive management. From there, naturally, the educator who runs all of this day to day became central to the design too, with a light management touch of its own, since native reports were extended, though that's a detail next to the rest.

Dimension, here, isn't a new angle: it's more room to see. This plugin creates no tables: it uses what Moodle already stores and already knows how to do. It avoids depending on non-core plugins whenever a native path exists, and prefers exploring that path in ways nobody has tried yet. The goal is to simplify the journey: clear steps, obvious actions, a flow that doesn't need a manual. Less plugin, more Moodle. It's not about adding a new piece. It's about revealing what was already there, just in a dimension no one had opened yet.

Installation
------------

Install the plugin like any other plugin to folder `/local/dimensions`.

See http://docs.moodle.org/en/Installing_plugins for details on installing Moodle plugins.


Learner views
-------------

Two ways to visualize a learning plan, selectable per template via a custom field.

### Competency tracker

The linked courses of one competency as a responsive grid of course cards: real-time section progress (circular indicators, recursive subsection support), lock status with configurable icons and messages, availability dates for future enrolments, and tag-driven chip filters. Completion tabs narrow the grid to what is still open, a **Continue** shortcut jumps to the first started-but-unfinished section, and a finished course carries a completion seal. A locked card offers a **way in** where the course has one — self-enrolment, or an application
where `enrol_apply` is installed — shows an **application already lodged** as its own state while
it waits for a decision, and otherwise gives the date the course opens. Courses that amount to a single activity or a single section link straight to it. An optional redirect skips the grid entirely when the learner has a single active enrolment.

The cards describe the plan's owner, not the viewer. A viewer of someone else's plan who holds
`moodle/competency:usercompetencyview` over the learner (a reviewer, mentor or parent role) sees the
plan owner's course progress and section names on the tracker, also in courses the viewer cannot open
themselves.

### Full plan overview

All competencies of the plan as an expandable accordion, loaded lazily — or as a grid whose cards open a detail modal with a pager across competencies and a full-screen expand. Each panel can show the competency description, its taxonomy card and hierarchy path, related competencies, evidence cards with detail modals, linked course cards with progress, and a **Rules** tab that turns Moodle's competency completion rules — All/Points, outcome, earned progress, required children, proficiency status — into something learners actually understand at a glance. **Related content** adds the rule's outcome badge and the activities linked to the competency, grouped by course and drawn with core's own activity icons: a restricted activity is shown locked and leads to the course page, a hidden one is not shown at all.

Learners can sort the plan (plan order, name, completed first, favourites first) and filter it to what is still incomplete; those choices, the list-or-grid layout and the modal size persist per user. With the `enablefavourites` setting on (the default), a learner can star competencies and narrow the plan to that shortlist, with a ghost card counting what the filter hides — the star and the filter appear only on the learner's own plan, never to staff reviewing someone else's.

The header folds on both views: a handle on its bottom edge collapses the hero to a slim row — the title with the plan's due date beside it, no description — and opens it again. That choice is stored per plan and per competency — a plan you know by heart stays folded while one you opened today still greets you — and applied before the page paints, so a learner who returns lands on the header they left.

Under the hero, one quiet row acts on the plan itself:

- While the plan is a draft, waiting for review or in review, its status is named there.
- **Request review** and **Cancel review request** appear exactly when Moodle's own plan page would
  offer them to the viewer (an individual plan, not one based on a template; a viewer allowed to request
  a review; a draft, or a plan waiting for review). They call Moodle's own web services; the plugin adds
  none. They need JavaScript, as on Moodle's page.
- A link to Moodle's plan page (`admin/tool/lp/plan.php`, with `noredirect=1` for a theme that sends
  plan owners here from that page): **Manage plan** for a viewer who may manage the plan, otherwise
  **Plan page in Moodle**.

The address `view-plan.php?id=<plan>&competencyid=<competency>` opens that competency on arrival, as
a press would: its row in the list, its dialog in the card layout, after showing it through the filter
line when the current scope hides it. The row is shown for this view only: the line's controls are set
to show it, nothing is saved, and the reader's stored view is unchanged. Only a competency of this plan, for a viewer who may open its
detail; any other value shows the plain overview.

**Journey** is a third layout beside the list and the cards: what happened in the plan, newest first, by month. Each
record shows its day, the competency it belongs to (pressing the name opens that competency's detail, as
a card does), the rating it brought, Moodle's own words for what happened, who did it, the note, and a link
to its address when it has an http or https one. Every record of the plan's competencies is there, the
ones from before the plan began included, as on Moodle's plan page; a completed plan stops at its
completion, as Moodle's own list does. Records that other plugins write as plain logs are not listed one by one: each month says how many there were. The plan's
start is the last marker, and older records come with *Load more*.

- Offered only to a viewer who may open the competencies' detail (the owner, or whoever Moodle lets read
  the owner's competencies), and only with JavaScript; without it the overview stays the list.
- The layout is remembered with the others (the `local_dimensions_learner_view` preference).
- The scope, the favourites star, the chip filters and the search apply as in the list: a record of a
  competency the list would hide is hidden. The sort menu is not offered there; the order is the date.
- It reads through the read web service `local_dimensions_get_plan_journey` (one page of records at a
  time), which checks again that the viewer may read the plan and the owner's competencies. It reads
  Moodle's competency evidence (`competency_evidence`, `competency_usercomp`) and stores nothing.

A draggable **"Return to plan"** floating button brings learners back from course pages to the plan they came from.

### Boost Union's course overview settings

When the site's theme is Boost Union, or a child theme of it, three of Boost
Union's course overview settings decide the course cards of the Full plan overview's *Related
content* tab as well as Boost Union's own. They apply only under Boost Union or a child theme, and
only while Boost Union is installed; the plugin adds no setting of its own for them, and under any
other theme it keeps its own rule (progress shown, cover shown, the theme's primary colour for a
course with no image). An administrator finds them under *Site administration › Appearance ›
Boost Union › Look*, tab *Dashboard / My courses*.

- **Show course progress** (`courseoverviewshowcourseprogress`). *No* removes the progress row and
  its percentage from every card, and the progress ring of a card whose course has one section. A
  completed course keeps its green *Completed* seal and the green base of its cover.
- **Course image source** (`courseoverviewimagesource`). Decides the picture of a course that has
  no course image of its own, which the plugin asks the theme for in the same request that loads
  the cards. With *Course image with pattern fallback* (the default) that is the theme's generated
  pattern; with *Course image with fallback image*
  and a fallback image uploaded, every such course shows that image.
- **Show course images** (`courseoverviewshowcourseimages`). With *Card* unchecked the cards are
  drawn without their cover, over a thin top edge in the theme's primary colour, green once the
  course is completed. *List* and *Summary* change nothing here: the plan has no list or summary
  view of its courses.


Competency hub
--------------

The hub (`central.php`) gathers the dozens of screens Moodle spreads across the admin area into a single surface — three tabs, everything in modals backed by AJAX web services, no page reloads. It has two entries. **Site administration → Competencies → Competency Dimensions → Competency hub** opens it for anyone holding `moodle/competency:competencymanage` at the site (site configuration is not required), with a System / course category switch that remembers where you were. A **course category's "More" menu** — beside core's *Competency frameworks* and *Learning plan templates* — opens it for a manager holding `competencymanage` or `templatemanage` in that category only, locked to the category: no switch, the category and its subcategories listed (as core's own category pages do), and nothing from that visit written into the remembered context.

- **Structures**: a lazy competency tree with search-and-reveal, drag-and-drop reorder and reparent (core resets a parent's completion rule when a child is added under it or moves in or out: adding and dragging ask first when there is a rule to lose, and the competency form names the rules the chosen parent resets), a native completion-rule editor, per-competency usage counters, and course/activity linking with rule outcomes.
- **Learning plans**: master–detail template management — create and edit in modals, full duplication (custom fields, embedded files and images included; the ID number stays with the original), a competency picker with framework browser, and the **Manage participants** modal: cohorts with background plan generation, individual users, cohort-role rules, and **bulk enrolment methods** — apply or remove cohort sync / cohort-restricted self enrolment across all courses linked to the plan's competencies, processed as background tasks with live per-course status. Only courses the person can enter and configure are offered. A self enrolment is created enabled and open to the cohort alone; on a site that requires enrolment keys it gets a generated key, which the tab mentions and never shows: it is in the method's settings in the course. Templates also travel between sites as **CSV** (competency links and the plugin's own custom fields included), and the import shows a **dry-run preview** — every row's projected outcome, its field diff and its effect on existing learner plans — before anything is written, then applies only what you tick, one import at a time on the site; a row that repeats a template of the same file is refused, and the dialogue then says what the run wrote.
- **Frameworks**: native create/edit with scale configuration, duplication, visibility toggle, reason-gated delete, and CSV import/export. An import with *Update the existing structure* writes the file over the structure of the same ID number: a description or a completion rule the file leaves empty is emptied, a hidden structure stays hidden, and no competency is removed. A file with a competency whose parent it does not have, with a row without an ID number or a short name, with an ID number two rows have, or with a description format Moodle does not have, and a new structure whose ID number the site already uses, are refused before anything is written.

The hub remembers where you were — tab, context, selected framework or template and display toggles persist per user across sessions and devices. And it logs the administrative decisions core never does (cohort attach/detach, links, duplication, bulk enrolment actions…) as regular Moodle events in the standard log.

Two companion admin pages host core's custom-field definition UI for the competency and template areas.


Customisation
-------------

Competencies and templates gain auto-provisioned custom fields: card and hero background images (built-in file areas by default, or the external `customfield_picture` plugin), background and text colours, classification tags, a type label, the per-template display mode and — when enabled — per-template/per-competency **custom SCSS**, validated and compiled server-side and cached.

Every admin setting is listed under *Settings* below.


Settings
--------

**Site administration > Competencies > Competency Dimensions > Competency Dimensions settings**, shown only while
competencies are enabled. Every setting is stored as `local_dimensions/<name>`.

General:

- `enablereturnbutton` (on): the draggable *Return to plan* button on course pages.
- `returnbuttoncolor` (`#0f6cbf`): its colour.
- `imagehandler` (*built-in*): where the card and background images are stored; *customfield_picture*
  is offered only when that plugin is installed.
- `enablecustomscss` (off): the *Custom SCSS* fields of templates and competencies.

Competency tracker:

- `percentagedisplaymode` (*on hover*): a course card's progress percentage, always, on hover or
  never.
- `lockedcardmode` (*Locked content*): a locked card shows its enrolment state, or a *Learn more*
  button to the course page.
- `learnmorebuttoncolor` (`#0f6cbf`): the colour of that button.
- `showlockeddate` (on): the date a locked course opens.
- `animatelockedborder` (off): an animated dashed border on locked cards.
- `cardicon` (none): the icon of a locked card, picked from Font Awesome.
- `useunlistedcourses` (off): *Use the enrolment rules of Unlisted courses*, offered only where
  `local_unlistedcourses` is installed.
- `enrollmentfilter` (*all*): which linked courses the tracker shows: all, enrolled, active
  enrolments, or enrolled plus those the learner may join.
- `singlecourseredirect` (off): skip the grid when one accessible course remains.

Full plan overview:

- `enablefavourites` (on): learners star competencies and filter on them.
- `showdescription` (on), `showtaxonomycard` (off), `showpath` (off), `showrelated` (off),
  `showrelatedlink` (off), `showscaledescription` (on), `showevidence` (on): what a competency's
  tabs show.
- `enableevidencesubmitbutton` (off): a *Submit evidence* button in the evidence tab.

Filter lines:

- `viewplan_filter_fields` (the two tag fields): the competency custom fields the plan's
  *Filters* panel offers, as a comma-separated list of shortnames.
- `viewcompetency_filter_fields_course` (empty): the course custom fields the tracker offers.

Templates and competencies can override the enrolment filter, the locked-card mode, the
single-course redirect and the availability date in their own custom fields. The same admin
category holds the Competency hub and the two custom-field definition pages (*competency* and
*learning plan template* areas).


Reports
-------

Seven report sources for Moodle's report builder put competency data into custom reports,
schedules and downloads without SQL (*Site administration > Reports > Report builder > Custom
reports*). Each source is offered only while competencies are enabled.

| Report source | One row per | What it adds |
|---|---|---|
| Competencies with custom fields | competency and user | framework, competency, the user's competency (status, proficiency, rating), the Dimensions fields, and the competency's hierarchy and links |
| Course and activity competencies | competency linked to a course (one per linked activity when activities are shown) | the course rule and the push of ratings to plans; the activities of that course linked to the same competency, with their rule and rating override |
| Competency ratings in courses | rating a user received in a course | rating, proficiency, the user and their cohorts, the course and its category |
| Learning plans | plan | status, dates, owner and reviewer, the template with its Dimensions fields and cohorts, and per plan the number of competencies, proficient competencies and progress |
| Learning plan competencies | competency of a plan | whether it comes from the template; proficiency and rating in the plan, read from the archive once the plan is complete |
| Competency evidence | evidence | action, description, rating, note, author, and the course or activity it came from |
| Evidence of prior learning | evidence and linked competency | files, the competency and the learner's competency |

- **Ratings** are named from the competency's scale (its own or its framework's). Each scale is
  read once per request, so a large report costs no query per row.
- **"Proficient"** reads a competency nobody has rated as "No" in *Learning plan competencies* and
  *Competency ratings in courses*, as the count of *Learning plans* does.
- **Due date filters** leave out plans and templates without a due date; "Is empty" finds them.
- **Dimensions custom fields** appear as columns, filters and conditions: tags, type, the template
  identifier and every field an administrator adds. The fields that only style or steer the
  learner pages (colours, images, custom SCSS, display settings) are left out.
- **"Competency: hierarchy and links"** gives the parent, the path of ancestors, the rating scale,
  and the number of linked courses and related competencies, in every source that shows the
  competency.


Capabilities
------------

- `local/dimensions:view`: see the learner views. Default: manager, teacher, authenticated user.
- `local/dimensions:editcustomscss`: edit the custom SCSS fields (risk: XSS, configuration). No role
  holds it by default.

The hub itself asks for core's own capabilities: `moodle/competency:competencymanage` and
`moodle/competency:templatemanage`, at the site or in the category.


Under the hood
--------------

- **No own tables**: everything lives in core competency tables, `customfield_data`, file areas, user preferences and MUC caches.
- **Performance**: metadata and progress caches with defensive TTLs and event-driven invalidation; lazy AJAX loading throughout; session caches for navigation state.
- **Background work**: heavy actions — plan generation from cohorts, cohort-role sync, bulk enrolment methods — are queued as ad-hoc tasks with deduplication and Lock API serialisation, processed by Moodle's standard cron.
- **Frontend**: ESM AMD modules, zero YUI, Bootstrap 4 + 5 compatible, Mustache server-side rendering, namespaced CSS.


Accent-insensitive search
-------------------------

Competency, plan and course searches in the Competency hub are accent-insensitive ("lingua" also
matches "língua"). On MySQL/MariaDB this works out of the box via the database collation. On
**PostgreSQL** it uses the `unaccent` extension, and **the plugin never creates it by itself**: not
at install, not on upgrade, not from a search. Until it exists, searches work but are
accent-sensitive.

An administrator creates it in one of two ways:

- With the **Create the unaccent extension** button in the plugin settings (*Site administration >
  Competencies > Competency Dimensions > Competency Dimensions settings*, section *Accent-insensitive
  search*). It runs `CREATE EXTENSION IF NOT EXISTS unaccent` with the database account Moodle uses,
  so that account must be allowed to create it. On supported PostgreSQL (13+) `unaccent` is a
  *trusted* extension the database owner may create without superuser rights.
- Or with this SQL, run once as a database superuser:

        CREATE EXTENSION unaccent;

*Site administration > Reports > System status* reports the state: OK when installed, a warning when
missing, and not applicable on other databases.

Accessibility
-------------

This plugin follows WCAG guidelines with:
- Semantic HTML structure
- ARIA labels and roles for screen readers (including `aria-labelledby` on tab panels)
- Sufficient color contrast for progress indicators
- Full keyboard navigation for tabs following the WAI-ARIA Tabs pattern (arrow keys, Home/End, roving `tabindex`)
- SVG-based progress circles with `aria-label` for completion percentages
- Screen reader labels for competency proficiency status icons in the Rules tab


Theme support
-------------

This plugin is developed and tested on Moodle Core's Boost theme. It should also work with Boost child themes, including Moodle Core's Classic theme. FontAwesome icon support is enhanced when using Boost Union. However, we can't support any other theme than Boost.


Companion plugin
-----------------

**Dimensions Block** (`block_dimensions`) is a companion block plugin that displays competency and learning plan cards directly on the Moodle dashboard or any page where blocks are allowed. It provides quick-access cards for plans and competencies styled with the same custom fields managed by this plugin.

Repository: https://github.com/uaiblaine/moodle-block_dimensions

### For developers: competency status badges

Another plugin can add small status pills beside a competency on the Full plan overview (in each
accordion header) and on the Competency tracker (after the competency title) by listening to
`\local_dimensions\hook\competency_status_badges`. Neither plugin needs the other: the hook is the
whole contract, and nothing is drawn when no plugin listens.

- The hook is dispatched once per page. `get_userid()` is the **owner**, the learner whose
  competencies are shown (the plan's owner, the tracker's user), never the viewer; the listener
  decides what the current user may see. `get_competencyids()` lists the ids on the page.
- `add_badge(int $competencyid, string $label, string $tone)`: the label is **plain text** in the
  viewer's language (the template escapes it); the tone is one of the class constants
  `TONE_SUCCESS`, `TONE_WARNING`, `TONE_DANGER`, `TONE_INFO` or `TONE_NEUTRAL`, the family's five
  tone tokens. Any other tone throws a `coding_exception`, because it becomes a CSS class.
- An id that is not on the page, and an empty label, are ignored without an exception, so a listener
  answering from a cached list cannot break the page.
- There is no link and no HTML on purpose: the plan overview's header is a button, where a link is
  invalid, and a plain label keeps a listener from injecting markup into a page it does not own. The
  component that added a badge is not recorded.

```php
$callbacks = [
    [
        'hook' => \local_dimensions\hook\competency_status_badges::class,
        'callback' => [\my_plugin\hook_callbacks::class, 'competency_status_badges'],
    ],
];
```


Plugin repositories
-------------------

This plugin is not yet published in the Moodle plugins repository.

The latest development version can be found on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions


Bug and problem reports / Support requests
------------------------------------------

This plugin is carefully developed and thoroughly tested, but bugs and problems can always appear.

Please report bugs and problems on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions/issues

We will do our best to solve your problems, but please note that due to limited resources we can't always provide per-case support.


Feature proposals
-----------------

Please issue feature proposals on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions/issues

Please create pull requests on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions/pulls


Translations
------------

The English strings and the Brazilian Portuguese translation (`lang/pt_br`) are maintained in
this repository and ship in its downloads and release zips. The package in the Moodle plugins
directory carries English only, as the directory requires; sites that install from there get the
translation through [AMOS](https://lang.moodle.org/). Translations into other languages are made
in AMOS too.


Right-to-left support
---------------------

This plugin has not been tested with Moodle's support for right-to-left (RTL) languages.
If you want to use this plugin with an RTL language, and it doesn't work as-is, you are free to send us a pull request on GitHub with modifications.


Data stored
-----------

The plugin has no database tables of its own (no `db/install.xml`). It keeps:

- **Five user preferences**: `local_dimensions_central_nav` and `local_dimensions_central_display`
  (the Competency hub's last tab, context, selection and display toggles),
  `local_dimensions_learner_view` (each learner view's scope, sort and layout),
  `local_dimensions_learner_fav` (the favourite competencies, per plan) and
  `local_dimensions_learner_hero` (which headers are folded). They are kept until the user changes
  them, the user is deleted, or the plugin is uninstalled.
- **Custom fields of competencies and plan templates** in core's `customfield_category`,
  `customfield_field` and `customfield_data` tables, under the component `local_dimensions`
  (areas `competency` and `lp`), and their images and embedded files in the file areas
  `competency_bgimage`, `competency_cardimage`, `template_bgimage` and `template_cardimage`. These
  describe a competency or a template, never a person. They are removed with their competency or
  template, and every one on uninstall.
- **Caches** (MUC): metadata of templates and competencies, compiled
  custom SCSS, course custom field values and the icon map; `plan_trail`, which holds a
  plan's competencies with the owner's proficiency for five minutes and is cleared when a rating
  changes; and `returncontext`, a session cache of the plan a learner came from, which expires
  after four hours.
- **Events** in the standard log for the hub's administrative decisions (cohort attach and detach,
  links, duplication, cohort roles, bulk enrolment methods, custom field changes). The log store
  keeps and exports them.
- **Browser storage**, in the user's own browser only and never sent to the site: the widths of
  the Competency hub's two resizable panes in `localStorage` (`local_dimensions_structure_master_width`,
  `local_dimensions_plans_master_width`), and the position of the *Return to plan* button in
  `sessionStorage` (`local_dimensions_fab_pos`), which the browser drops when the tab closes.

What the hub creates through core's APIs belongs to the core component that stores it, whose
own provider covers it: learning plans (`core_competency`), cohort role assignments
(`tool_cohortroles`), enrolment instances and their enrolments (each enrolment plugin) and evidence.
The plugin writes no core row stamped with its own component other than the custom fields above.

**Privacy API.** The provider (`core_privacy\local\request\user_preference_provider`) declares
the five preferences. A data request exports those the user has set. A deletion of the user, or of
their user context, removes every preference row of the user through core_user's provider, which
deletes them all. Uninstalling the plugin deletes its preferences of every user.


Scheduled tasks
---------------

This plugin adds no scheduled (cron-registered) tasks. It queues **ad-hoc background tasks** on demand — plan generation from template cohorts, cohort-role synchronisation and bulk enrolment methods — which Moodle's standard cron processes.


Contributors
------------

- Anderson Blaine
- William Mano


License
-------

This plugin is licensed under the [GNU GPL v3 or later](http://www.gnu.org/copyleft/gpl.html)
(`LICENSE`, and `COPYING.txt` for Moodle's tooling).


Copyright
---------

The copyright of this plugin is held by\
Anderson Blaine

Individual copyrights of individual developers are tracked in PHPDoc comments and Git commits.
