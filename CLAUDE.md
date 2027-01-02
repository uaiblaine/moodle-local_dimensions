# Claude instructions for `local_dimensions`

This file is auto-loaded whenever Claude works in this plugin's tree. **Fleet-wide standards
live in `~/dev/CLAUDE.md`** and are not repeated here. This file keeps the rules that are true
for this plugin, each with its one-line reason; the measurements and incidents behind them are
in `docs/CLAUDE-long-form.md` (the previous version of this file, kept whole, not auto-loaded).
Read its named section when a task touches that area, and record a new lesson there with a
one-line rule here.

Plugin context: a Moodle **local** plugin ("Competency Dimensions") that extends core
competencies and learning plan templates with custom fields and renders two learner views, the
**Competency tracker** (course-card grid) and the **Full plan overview** (accordion), plus a
draggable "Return to Plan" FAB and the admin **Competency hub** (`central.php`). **No own
tables**: everything lives in core competency tables and `customfield_data`.

**One branch per Moodle version** (since v*-r1, 2026-10-15), each `$plugin->supported = [N, N]`
with its own `version.php`, `ci.yml` (one MAH job, full matrix) and README line:

| Branch | Version namespace | Checkout (`~/dev`) | Stacks |
|---|---|---|---|
| `MOODLE_405_STABLE` | `20241007XX` | `moodle-local_dimensions-405` | m405 |
| `MOODLE_501_STABLE` | `20251006XX` | `moodle-local_dimensions-501` | m501 |
| `MOODLE_502_STABLE` | `20260420XX` | `moodle-local_dimensions-502` | m502, m502b |
| `MOODLE_503_STABLE` = `main` | `20261005XX` | `moodle-local_dimensions` | m503, m503b |

- 4.5, 5.1 and 5.2 carry the same code; only 5.3 (`main`) sheds the 4.5 compatibility code and
  takes new features. A fix lands on `main` and is cherry-picked to the other three, each keeping
  its own `version.php` and bumping its own counter; after a `version.php` conflict re-read all
  `$plugin->` lines.
- `block_dimensions` follows the same branches and depends on this plugin's same-branch number.
  `aiplacement_dimensions` (one `main`, [501, 503]) depends on the lowest 5.1 number.
- No numbered upgrade steps: `local\legacy_repair::run()` applies every former step's effect
  on each upgrade and must stay idempotent in any language (`legacy_repair_test`).

## Agent orchestration budget (fleet rule, repeated here on purpose)

Section 6 of `~/dev/CLAUDE.md` (`moodle-dev/CLAUDE.fleet.md`) is the authority and says why.
This short copy reaches sessions that do not load that file: cloud sessions and checkouts
outside `~/dev`. Every subagent gets the model and effort of its role from its agent
definition, and none runs on the session model.

| Role | model | effort | agent |
|---|---|---|---|
| Mechanical sweeps, greps, renames, counts, log reading | `haiku` | `medium` | `fleet-sweeper` |
| Checklists against evidence (handoff counts, spec lines against a sweep log, lang lockstep) | `haiku` | `high` | `fleet-checker` |
| Readers, measurers, graders | `sonnet` | `medium` | `fleet-reader` |
| Refuters and verifiers of a blocking finding | `sonnet` | `high` | `fleet-verifier` |
| Well-scoped implementation (established cause, settled design, written recipe) | `sonnet` | `medium` | `fleet-fixer` |
| Non-trivial implementation (open design, several files, long tasks) | `opus` | `medium`, `high` for tier 3 | `fleet-implementer` |
| Consolidators, critics, estimators, ADR and documentation drafters | `opus` | `medium` | `fleet-synthesist` |

- Launch the `Agent` tool with `subagent_type: "fleet-*"`; the definition carries the role's
  model and effort (`mdl claude-setup` installs them). Where they are not installed, pass
  `model` and `effort`. Aliases only; never `fable`; raise an implementer to `high` for a tier-3
  change (SQL, upgrade steps, privacy, web services, authentication, capabilities, file serving),
  to `xhigh` only for a long-horizon task whose prompt says why; never `xhigh`/`max` on Sonnet or
  Haiku.
- No long command inside a subagent: `mdl ci --matrix`, `mdl mutate` and Behat run from the
  main session in a background Bash command; a subagent runs the fast gate its prompt names and
  reports the command with its counts.
- Workflows only on the user's opt-in, every `agent()` with `agentType: 'fleet-*'`, under 10
  agents. Advisor off by default.
- Check once, in proportion: the tests of what you changed once, the tier's gate once on the
  final head, no benchmark or re-run of a passing test unless asked. Checks a rule requires
  (refusal tests, mutation sweep) stay, and a tier-3 change or a bug that is hard to reproduce
  gets as much checking as it needs.
- Do what was asked; list other work worth doing at the end and leave it alone. The same defect
  at a sibling is part of the fix.
- Think independently: another agent's finding or objection is a claim to check against the
  source, not an order, and only the owner authorises a commit, a push or a merge.

## Commands

```sh
mdl ci moodle-local_dimensions --branch MOODLE_503_STABLE --only phpcs,phpdoc,mustache,grunt   # static pass, one leg
mdl ci moodle-local_dimensions-502 --matrix --behat                 # the branch's checkout: the pre-merge gate
mdl phpunit m503 local_dimensions                                   # or a path under local/dimensions/tests/
mdl behat m503 /var/www/html/public/local/dimensions/tests/behat/<x>.feature   # absolute container path
mdl grunt m503 local/dimensions                                     # builds the checkout that stack mounts
mdl mutate moodle-local_dimensions mutations/<spec>.conf --fast     # both --db families; run BEFORE the commit that adds gates
```

- `amd/build/**` is tracked: rebuild and commit with the source plus a `version.php` bump.
- A `version.php` bump stales the test sites: `mdl phpunit-init` / `mdl behat-init` first.
- The 5.2 and 5.3 branches (GitHub and `mdl ci`) install `local_unlistedcourses` from its own
  branch for that version, so the real-plugin halves of `enrolment_provider_unlisted_test` and
  `enrolment_provider_test` run there and skip on 5.1 and 4.5;
  `test_ci_checks_out_unlistedcourses_where_it_exists` fails if the job drops it.
- Cloud session (no `mdl`): `mpci` from this directory, `mpci --branch MOODLE_503_STABLE`,
  `mpci --reuse --only phpunit --filter <test>`; the owner runs the matrix before merging.
- Test zip: `git archive --format=zip --prefix=dimensions/ HEAD -o
  ~/Downloads/moodle-local_dimensions-<version>-<shortSHA>.zip` (the prefix is the install
  directory shared by all three dimensions plugins; the SHA is what tells builds apart).
- Every CI job checks out `block_dimensions` under `plugin-dependencies` and
  `colour_tokens_test::test_ci_checks_out_the_family_sibling` fails the build if one drops it
  (the token-parity test would otherwise skip silently). It is not a runtime dependency.

## Code layout

```
settings.php, lib.php, styles.css, version.php
view-plan.php / view-competency.php   learner views (plan overview; competency tracker)
central.php                           the Competency hub, the only hub page: admin tree entry and a course
                                      category's More-menu entry (locked to the category; design in
                                      docs/superpowers/specs/2026-09-02-central-category-context-design.md);
                                      Competencies (the workspace) and Learning plans; it writes nothing
hubv2.php                             retired map address: the hub's admin gate, then a redirect to the
                                      Competencies tab's map view (output\hub_map::legacy_url())
classes/
  hook_callbacks.php   before_footer_html_generation -> Return FAB
  helper.php           custom-field provisioning, return context, queries
  observer.php         competency event observers (cache invalidation, customfield cleanup)
  calculator.php       course/section progress and enrolment predicates
  constants.php        CFIELD_* shortnames and shared constants (never string literals)
  *_cache.php          MUC wrappers (template/competency metadata, template_course, plan_trail)
  scss_manager.php, picture_manager.php, chip_filters.php
  customfield/         competency_handler + lp_handler (singleton create(), two areas)
  event/, external/ (one WS class per file), form/ (dynamic_form), task/, reportbuilder/
  local/               plan_access, plan_status, colour_mode (constants only),
                       enrolment_provider*, view_events, category_lifecycle, framework_list (what the
                       workspace lists and opens)
  output/              renderables: learner pages and hub tabs; hub_map = the Competencies tab's
                       workspace views, Outline, Map, Both (props, its string list, the deep link)
  privacy/             preference-only provider (core_user owns preference deletion)
db/                    access, caches, events, hooks, services, install, upgrade, uninstall; NO install.xml
templates/, amd/src (plain AMD), amd/build, lang/{en,pt_br}
js/esm/src/hubv2     the workspace (TypeScript): one store (Hub.tsx), the outline (an ARIA tree) and
                     the React Flow map on it, one key map (keynav.ts), the panel that reads (Panel.tsx,
                     PanelUsage.tsx, UsageWindow.tsx), the window around a form of core's
                     (FormWindow.tsx), a competency's rule (RuleWindow.tsx) and its links (LinksWindow.tsx,
                     uselinks.ts), a scale's marks (ScaleWindow.tsx), the questions (Question.tsx,
                     DeletionQuestion.tsx), the list of the keys (ShortcutsWindow.tsx over shortcuts.ts), a narrow
                     page's view, bar menu, peek and sheet (useview.ts, BarMenu.tsx, Peek.tsx, PanelSheet.tsx), what
                     waits or fails (Skeleton.tsx, Boundary.tsx, usebranches.ts, usesearch.ts), the relations'
                     lines on the map (usemaplines.tsx, LineTools.tsx, relationlines.ts), relating two, or giving one another parent,
                     by two presses, by a line drawn from one card to another and by a search (linkmode.ts, uselinkmode.ts, useconnector.ts,
                     LinkCapsule.tsx, LinkKinds.tsx, LinkSearch.tsx), a map of thousands (MapCanvas.tsx, mapsize.ts,
                     keepdrawn.ts, uselastfocus.ts, usefingers.ts,
                     mapnodes.ts, LineCrowd.tsx), and what is left of a card from far away (cardstep.ts,
                     cardopens.ts, footroom.ts); bundled into js/esm/build/bundle.js
                     with the vendored React Flow (js/esm/vendor/xyflow); Jest tests in js/esm/tests
js/esm/src/plans     the Learning plans tab's workspace (its rules below), a bundle of its own, build/plans/bundle.js:
                     js/esm/bundle.json names both, and each has its own copy of what the two share, its state included
docs/design-kit, docs/learner-kit   design kits; tokens.html names core's --mds-* in DOCS only
tests/                 PHPUnit incl. the file-scanner suites under tests/local/; behat/
mutations/             one spec per area (plan_access, detail_access, sec_*, followups_*, enrolment_provider*)
```

## Architecture rules

- **Custom fields.** Two handler areas (`competency_handler`, `lp_handler`); fields provisioned
  lazily under a core lock with `reset_configuration_cache()` after acquiring it; both areas
  reuse shortnames, so never `get_record('customfield_field')` by bare shortname; data rows
  carry `itemid = 0` and embedded files key on the data row id. `can_edit()` resolves in the
  instance's own context, never the site; a create-path caller must call
  `set_edit_context_hint()` or category managers see no fields. Core destroys the context before
  `competency_deleted`, so deletion cleanup sweeps `customfield_data` by instance id, never by
  context. Long form: "Custom-field auto-provisioning".
- **Return FAB.** Renders only for a logged-in non-guest, a course in context, a pagelayout
  allowlist (`course`/`incourse`) minus an admin pagetype blocklist, and a stored return
  context; every stored `view-competency.php` URL carries `noredirect=1` (anti-loop); contexts
  are written only for the plan's own user; `init()` steps the button out of a hidden
  `#region-main` (format_mtube) one ancestor at a time. The tracker's own return button is
  separate and gated on `plan_overview_is_routed()`, which must agree with
  `block_dimensions`' `resolve_plan_display_context()`; never give a learner view a
  course-content pagelayout with a course in context, and never add `related` to the tracker's
  `set_url`. Long form: "Return-to-Plan FAB".
- **Unlisted categories in the hub**: every hub surface that names a course category (picker
  search, selected option, `resolve_central_context()`, the category entry) asks
  `local\unlisted_categories` after core, unconditionally (it is the site's rule, not a display
  setting); the entry refuses an undiscoverable category with the `invalidcontext` a missing one
  gets. Template counts go only to `template::can_read_context()`, since competencyview, which
  every user holds, is what opens the hub. The locked entry lists descendants, so each framework
  and template (tab lists and subtree counts) is kept by the category it lives in
  (`unlisted_categories::filter_by_context()`), never by the entry's. Lookup by id in the hub's
  web services is not filtered: core's own services answer it. Spec
  `mutations/hub_unlisted_categories.conf`.
- **Hidden templates**: hiding filters lists, it is not access control (a tidy-the-hub tool behind
  the "show hidden" toggle). A list shows a hidden template only to whoever manages it in the
  template's own context (`visible || can_manage_context()` per template, never the entry's
  `$canmanage`); a lookup by id follows core (`can_read()`), so the cohort, participant and
  cohort-role services answer for a hidden template as core's pages do. `export_templates` is
  stricter on purpose: its file leaves the site.
- **Category deletion**: `category_lifecycle` answers all five core callbacks; the in-use check
  reads the whole subtree because the parent's callback deletes before any child can refuse;
  adding a callback needs a `version.php` bump.
- **A completed plan reads `{competency_usercompplan}`** (the archive) scoped to the plan, under
  a separate cache key (`_c`); `invalidate_plan()` and `invalidate_user()` delete both.
- **Unlisted courses on the learner pages** (owner, 2026-12-23): a course `local_unlistedcourses` keeps out of
  listings is still named on the plan page and the tracker when a competency links it. That plugin is a listing rule,
  not a permission; `helper::readable_competency_courses()` asks core alone, and `optional_unlistedcourses_test` fails
  on a third file that names the plugin.
- **Which templates a viewer is told of is `local\template_list`'s rule**, for the Learning plans tab, its list, its search and `get_template` alike: the right in
  each template's own context, hidden ones to who manages them there, withheld and hidden categories as the other lists have them. What may not be read has one
  answer (`found: false`, `template_gone`), whatever the reason. `can_create()` asks the roles and not the list: a category with no template yet is where the first
  one is made. Specs `mutations/hub_plans*.conf`.
- **A template's competencies are written by `local\template_order` alone**, under the lock `template_order_<id>`, taken before the transaction and given back after its
  commit; the importer takes it inside `template_import`, never the other way. A place is told by the neighbours the person saw, never by a number.
  `template_order_doors_test` lists who may write; a test of two at once uses `tests/fixtures/interleaved_requests.php`. Spec `mutations/hub_plans_order.conf`.
- **The number of a competency's courses is `helper::count_manageable_courses_by_competency()`**, for a template's rows and for `competency_usage` alike; null is "told of
  none", never 0.
- **Courses a hub user manages**: `helper::manageable_course_constraint()`, SQL put in the caller's statement, is
  `enrol_methods::may_enter()` plus the capability; never a list of the user's courses, never the capability alone.
- **Where a competency is used has one rule, `competency_usage`'s, for the number and for its list**: a number drawn beside
  a list comes from that service, never from a count of links, which tells how many the list leaves out (only modinfo knows
  what a course shows); `get_competency_links` counts each course's activities as its own list does. What a viewer may not
  see is said by `local\usage_access`, from the viewer alone, never from a competency's rows. Spec `mutations/hub_panel_reads.conf`.
- **A list reads per page, not per row**: a renderable or service that loops rows takes its lookups from a batch
  (`chip_filters::get_competencies_values()`, `plan_trail_cache::get_many()`, `competency_metadata_cache::get_many()`,
  `picture_manager::get_image_urls()`, `helper::preload_contexts()`); `competency::get_context()` and `get_scale()`
  read the database on every call. Pinned by tests that compare `perf_get_reads()` of a small and a larger set.
- **"Proficient" in the two report sources that inherit core's usercompetency entity** stays as core has it.
- **Caches**: a new query over cached metadata gets its invalidation in `observer.php`, not a
  TTL (a definition change of a custom field included: the caches keep option labels). What core's own services
  change without an event is not cached (`template_course_cache` stores nothing). Keys never contain `:`; `plan_trail` is application mode on purpose (the staling change
  happens in another user's request); a new definition needs a `cachedef_<name>` string whose
  words match its mode and a `version.php` bump.
- **Audit events** need no registration; `objecttable` over a core table requires `objectid`
  (fetch rows before deleting); core APIs returning `false` on the idempotent path must not reach
  a trigger. The `*_customfields_updated` events fire from `instance_form_save()` and diff
  effective values.
- **View events are core's**, logged before `$OUTPUT->header()`; core has two
  competency-in-plan events (`user_competency_plan_viewed` for a completed plan,
  `user_competency_viewed_in_plan` otherwise) and the wrong one fails with
  `dml_missing_record_exception`, not `coding_exception`. The accordion logs from JS once per
  (plan, competency) per page load, chained after the summary renders, separately from the data
  cache. Behat log counts poll.
- **Competency detail data** in `accordion.js`: `detailPanes` (DOM), `competencyData` (fetched
  once per page; `request_review` forgets the entry) and `ruleData` are three maps that never
  absorb each other; a layout switch is checked twice because the string fetch is a second round
  trip. Long form: "Competency detail data".
- **Detail access (`candetail`)**: core's `can_read_user()` ignores the draft capabilities, so
  a draft-only reader sees the list and no detail; the template drops the region, the toggle
  returns on a missing `aria-controls`, `openDetailModal()` returns before `Modal.create()`.
  Spec `mutations/detail_access.conf`.
- **Plan overview's address and actions** (`view-plan.php`): `competencyid` reaches the page module
  only when the renderable finds it among the rows it lists and `candetail` holds; anything else is 0,
  one answer for "not in the plan" and "does not exist"; `set_url` stays `id` alone (the stored return
  context leads to the plan). The review flags are `plan_access::review_actions()`, core's
  `plan_exporter` rule (pinned against it), and the buttons call core's two plan review services: no
  web service of our own. The address path shows a hidden row for this view only (`revealItem()` sets
  the controls through `setScope()`/`setFavouriteFilter()`, never `.click()`, since a press saves the
  view preference and a GET must not). Spec `mutations/plan_overview_actions.conf`.
- **Journey** (the overview's third layout, `local\plan_journey` + `local_dimensions_get_plan_journey` +
  `amd/src/plan_journey.js`): read only after `plan_access::read_plan()` and `require_owner_readable()`
  (the `candetail` rule); competencies from `plan::get_competencies()`, never the request; one keyset
  statement on (timecreated, id), lookups in bulk (`perf_get_reads` constant in rows); a completed plan
  stops at `timemodified` as `api::list_evidence()` does; non-core `ACTION_LOG` rows are left out of that
  statement in SQL and counted by ONE bounded aggregate (24 month windows plus a remainder, a boundary row
  counted on the page that lists the record after it).
  Its buttons are drawn hidden and shown by `accordion.js` only once `Journey.arm()` found the frame; a
  stored `journey` paints the list for a viewer without the detail and stays stored. Spec
  `mutations/plan_journey.conf`.
- **Reading a plan (`plan_access`)**: never wrap `api::read_plan()` in a catch that reports
  `invalidplan`; only `dml_missing_record_exception` means no plan. `competency_scope()` decides
  which competencies a plan reaches (own, related when both `showrelated*` resolve and the
  viewer holds `competencyview`, rule children); `require_owner_readable()` before describing
  the owner. The tracker describes the plan OWNER (filter, progress, completion) while the lock,
  enrol and pending state are the VIEWER's. Specs `sec_scope`, `sec_courses`, `followups_T1/T2`.
- **Focus and speech on the learner pages** (`amd/src/learner_cues.js`): a control that goes with its own press
  hands the focus on through `focusFirst()` (named candidates, in order), and what answers later asks
  `focusWasLost()` first; a dialogue's pager speaks in `dialogueStatus()`, outside the body it replaces; the
  filters' count goes to `[data-region="local-dimensions-line-count"]`, never spoken for what the page does
  while loading. The plan's list is no live region.
- **Enrolment state of the cards** (`local\enrolment_provider`, stage 5c; design record
  `moodle-dev/docs/enrolment-status-matrix/`): the rule lives in `local_unlistedcourses`, never
  here. `enrolment_provider_core` is FROZEN; `enrolment_provider_unlisted` only translates the
  plugin's API behind `unlisted_available()` (every method present) and maps its constants
  from LITERALS, because the plugin is optional and a constant of a missing class throws.
  Neither provider decides the lock (core's `is_enrolled()` does, D7); a provider is
  asked only about a locked card, for `$USER`, with the viewer handed in; providers return
  facts and `enrolment_state::export()` is the one presenter; a route line goes only to a
  relationship; state colours are aliases of the family tokens. Spec
  `enrolment_provider.conf` (`--fast`).

## Colour tokens and dark mode

- `styles.css` declares **34 colour tokens on `body`** (byte-identical suffixes to
  `block_dimensions`), 30 of them `var(--bs-NEW, var(--BS4-OLD, #literal))`; **a colour
  literal outside the block fails the build**, and none of those 30 gets a dark rule (core's
  dark palette already flips them). Only `shadow` and `scrim` carry a plugin dark
  value, in the one activation rule `body[data-bs-theme="dark"], [data-bs-theme="dark"] body`
  (`body` as subject keeps a navbar-scoped attribute out; `.theme-dark` is never accepted).
  The host writes `data-bs-theme`; the plugin never does (`colour_mode.php` is constants only).
  The sheet carries no `prefers-color-scheme` block (core resolves "auto" itself;
  `colour_tokens_test::test_no_prefers_color_scheme_block`).
- **A translucent colour is written `rgba(255, 255, 255, 0.72)`**, commas and all: on a page written right to left core parses the whole
  sheet, and drops without a word any declaration that holds `rgb(255 255 255 / 72%)`, a token's among them, or `@container` and `@layer`
  (`colour_tokens_test::test_every_colour_survives_cores_right_to_left_pass`, which asks core's own parser).
- **Family tokens.** Every contract token is wrapped `--local-dimensions-x: var(--dimensions-x, <own chain>)`, the dark redeclarations of `shadow` and `scrim` too (a bare dark literal would beat the theme's dark value). `favourite` reads `--dimensions-favourite` and has no dark line: an icon keeps its hue and the theme decides its dark colour (Design System D198). The contract lives in `theme_dimensions/docs/tokens.md`; the plugin never declares a `--dimensions-*` name. `colour_tokens_test::test_contract_tokens_read_the_family_token_first` holds it.
- `--dimension-custombgcolor` / `--dimension-customtextcolor` are admin instance data written
  by a template onto the painted element, never tokens; a branded island reads no mode token.
- `surface-inset` is a platter, not a ground for coloured ink; `ink-faint` only for inactive
  text; `brand-fill` only under `on-brand-fill`. Focus is one `outline` chained on
  `--bs-emphasis-color`, never brand-coloured, never a `box-shadow` alone.
- `tests/local/colour_tokens_test.php` (23 mutation-checked arms) holds all of it; the hero's
  inline `background-color` stays inside `{{^hasbgimage}}` and every template-to-stylesheet
  custom-property transport needs its own test (nothing in the pipeline reads that chain).
  `docs/design-kit/tokens.html` names `--mds-*` in documentation only; never in CSS.
  Long form: "Colour tokens and dark mode".

## Conventions specific to this plugin

- Lang keys: `<key>` + `<key>_desc` for settings, `cachedef_<name>`, `dimensions:<capname>`;
  `tests/lang_string_references_test.php` checks every literal key exists in both files, so
  grep before deleting one.
- **Who may hold a role over a cohort is searched by `search_cohort_role_users`**, never by `search_assignable_users`, which leaves out whoever has a plan of
  the template. Its gate is the act's own (`add_cohort_role`: `moodle/role:manage` at the system, `templateview` where the template is), not core's picker's
  `viewalldetails`: core shows the same directory to who has `role:manage`, in "Check system permissions". Both share `local\user_search`, which asks no
  capability. Gates: `mutations/sec_services2.conf`, `mutations/plans_tab.conf`.
- **Who configures enrolment in a course**: `enrol_methods::can_configure()` (capabilities and
  `may_enter()`), never the capabilities alone, which survive a suspended enrolment, and never
  `can_access_course()`, which a guest method without a password answers.
- **Core resets a parent's rule** on every create and move: a new door to either asks through `mayAddUnder()` of `Hub.tsx`
  (`addunder.ts`) or goes through `moves.move()`; the competency's form says it by `amd/src/central/rule_reset.js`. The reading service
  gives one answer for a parent that is gone and for one that may no longer be read, so "gone", which takes it out of the tree, is
  said only when something else of the structure came back. Gates: `mutations/audit_2026_12_a.conf`, `mutations/hub_questions.conf`.
- **Every move of the workspace is `moves.move(moveAsk(tree, id, place))`** (`usemoves.ts` over `moves.ts`): it decides from
  what it reads just before the write, never from the tree. Core accepts a parent inside the competency and breaks the branch
  up, so that is refused from the new parent's fresh path; a rule nobody agreed to ends the move in a question, "Move to"
  filled in, whose answer is another move. The place is the one read afterwards, never computed
  (`tests/fixtures/core_move_cases.json` holds core's facts and the copy the tests use, `fakecore.ts`).
- **An order or a parent changes only in the lane** (`lane.ts`; `moves.run()` for a job that is not one move): core's steps
  have no lock and count from the order before. `repository.sendMoves()` alone names core's three services. One thing at a
  time: what opens something or writes waits (`waitsForMoves()`, `moves.afterwards()`), and is done in the order it was asked, of
  what opens something the last alone (`opensSomething()`); a competency on its way takes no command. A move that ends in a
  question closes what was opened meanwhile (`clear()`), the moves after it stand aside until it is answered (`aside` in `usemoves.ts`: a second
  question took the first one's place, and that move was dropped without a word) and go behind its answer, one that goes unanswered is told
  (`closeQuestion('unanswered')`), and a job of the lane that moves something asks `free()` first. A new write of the workspace calls `wrote()`: it ends the offer to undo, and "Read again" of the
  competencies it is given, those whose place it writes. Only the reading right after a move's writes offers an Undo, never
  `readAgain()`: nothing in a late one says who moved the competency. Gates: `mutations/hub_tree_moves.conf`.
- **`aria-modal` says nothing of an open dialogue**: core writes it on the message drawer and the notifications popover of every
  page, closed ones included, and a theme on panels of its own. `overlay.ts` asks for core's shown modal alone. The page without a
  site has none of them, so only Behat saw every drag, step and Undo refused.
- **Core never settles some requests**, and one would hold the lane, or the one question let in at a time: `repository.ts` and
  `errors.inTime()` give each up after `PATIENCE`, never the wait for a person's answer. So every write can end with nobody
  knowing: `isRefusal()` tells that from a refusal, what may have changed is read again (`afterSilence()`), and the words say that
  it is not known, in the editor or the dialogue that asked while it is open, else in the message (`answerIn()`).
- **A drag of the tree only finds a place** (`usetreedrag.ts`, the mouse alone; `droptarget.ts` says what a part of a row
  means): its drop is `moveTo()` like any other door, and "Move to" reaches every place it does (`droptarget.test.ts` compares
  them), so a place added to one goes to both. A press let go within `QUICK` (200 ms) is a click however far it went: a Behat
  step waits longer (`I drag the competency row … over the …`), the number does not go down for one. The rows are measured
  where they are drawn, so an item of the list that is no row has no `data-key`, and one that must move no row has no height.
- **Nothing moves a row under a pointer that did not move**: a press scrolls nothing (`Outline.tsx`, and `meansEdge()` for the
  edges, asked of every press: the first and the last row in sight reach out of the edge's zone), and the room the message about a
  move takes at the tree's foot is taken back only once nobody stands in it, or sees what follows the list (`usefoot.ts`). The
  first of these had a trembling click move a row into another branch. Where rows do move, as when a move lands under a row that
  waited, a release counts only once the pointer has gone on (`woke` in `usetreedrag.ts`). A message that comes over the row with the
  focus brings it back only for the keyboard (`:focus-visible`, `Outline.tsx`).
- **An answer takes the focus only where it left it** (`focusreturn.mayTakeFocus()`): a person who went on to the search or the
  panel keeps it.
- **In the hub's workspace the item acts and the panel only describes**: an action goes in `commands.ts`, and an item's
  toolbar (`itemtools.ts`) or gesture runs only what the item's menu holds (`itemtools.test.ts`), so the keyboard reaches
  it. The toolbar's buttons never take the focus: the item does, since the button may be gone when a layer closes. No
  button stands on a row's middle, where a click selects, and none leaves the name under 64 px: `outlinewidth.rowTools()`
  decides it for each row, from the room its level leaves. 240 px (`WHOLE_TOOLBAR`), where the first level gets three buttons,
  is a number of its own and not the tree's first width; the panel's divider leaves the tree that, and until the panel is given
  a width it opens as narrow as 330 px before the tree goes under its 360 (`panelwidth.openingWidth()`).
- **What a row of the tree shows is drawn whole or not at all** (`-oend` in `styles.css`): the name asks for its own width and
  the end for none, wraps, and shows one line. A new part goes in that end, at the place that says when it goes (first child,
  last to go), and in the row's description. Only what the person just asked for, a lens's or the checker's mark, stands outside
  it and takes room from the name, so it is an icon or a number (`lenses.rowMark()`). `ROW_FRAME` is the sum of what stands
  before the name: change it with the stylesheet (`stylesheet.test.ts`).
- **The workspace's panes** (`usepanes.ts`): what the viewer chose is kept apart from what is drawn, which is always worked
  out from the choice and the room (`panewidth.ts`); the bounds are `hub_map::PANE_WIDTHS` too. The workspace is narrow by the class
  its own width gives it, never by a media query: the theme's drawers take their part of the window. After the
  first paint the page's store has the word over the props, and a write of `preferences.js` carries a member of
  `CHOSEN_ONLY` only when it was chosen since the last one. What lives only in the panel shows it when it is hidden
  (`panelstate.ts`). A hidden panel asks for nothing that it alone shows, nor does one that something fills
  (`showsSelection()`): `useusage.ts` and `usesections.ts` keep what the selection wants until it is shown.
- **A narrow workspace shows one view and writes none** (`useview.ts`): what is pressed there is `KeptView.narrow`; `layout` is the one
  drawn, and `chosen` goes to the panes' bounds alone. The inline editor holds the outline through a change of width (`holds`); a press on
  another view closes it. What goes in the view options of a narrow bar is an item of `viewmenu.ts`.
- **What a change of width takes has its row in `turn.ts`**: where the focus goes, which layer of the bar closes, and whether an item's menu
  does. Where the focus is is noted while that is still in the page (`useturn.ts`): a button may go alone, and out of the page nothing is
  around it. What goes later than the width, as what a row's toolbar has room for, is given to the hook. A new button or list of the bar joins
  that table and `barMenuButton()`.
- **The panel's sheet rises by a press and never by a selection** (`usesheet.ts`): what fills the panel asks for it in `usefilling.ts`, and is
  lowered with it (`lowered()`). It goes down as a competency is selected (`reveal()`), not as it is pressed; each way out of it is a walk
  (`narrowWalk()`), which putting it down cancels. While it is up nothing outside it is given the focus. Its peek has the usage too
  (`peekDrawn()`), so a new reader of the usage asks for `side.describes || peeks`. Gates of these six: `mutations/hub_widths.conf`.
- **Only the mode changes what a press means, never the picks** (`useBulk()`'s `mode`, `clickGesture(keys, mode)`): with some picked by their
  boxes a press goes on selecting. `clear()` ends both, a move ends it, a wide page keeps the picks alone. The dock is there with none
  picked then, so whoever asks what stands at the foot asks `peekDrawn()`.
- **Under `TOOLS_ZOOM` (75 %) no card of a narrow map, and none for a finger, carries a toolbar; under `TOOLS_ZOOM_WIDE` (50 %) none at all**
  (`toolgroups.toolsAway()`): it keeps its size and would cover the middle of the card above, where a press opened "Edit" of another. It stands
  in the map's foot. `stylesheet.test.ts` works both numbers out from the card, the grid and the button, and a first view on a column
  (`openingview.ts`: a narrow workspace, a low window) never goes under the first.
- **What takes the map somewhere goes through `travel()`** (`framing.go()`, `fit()`, `zoom()` of `useframing.ts`; `hub_javascript_guards_test`
  lists who does not), or what changes at its foot on the way, as the message about a move or the peek of the one just selected, ends the way
  there: a landing in *Change parent* swung and stopped at thirty-four places in forty runs. A way is over when React Flow says so and never by a
  clock, which a slow page outlasts; it leaves once the first view is there; and an aim is asked of where the map will stand, not of where it
  passes. A landing while a press links two goes by the least, elsewhere a card that is in sight leaves the map as it is (`leadAim()`). Whoever is centred on has the
  map from a branch opened before (`settleReveal()`). How it goes is the door's to say (`viewMotion()`, straight on a large map): a `move` takes
  what it is given and names no time of its own. Gates: the last section of `mutations/hub_relate.conf`. What is known of its view is
  asked by `useViewValue()`: taken whole it draws all at each frame of a pan.
- **What sticks to a narrow page's foot joins `COVERS`** (`scroller.ts`) and ends at `--local-dimensions-hubv2-footend`, short of what the
  page floats there. `usefloats.ts` measures it, whoever drew it, and no theme's class is named: a new kind of it is a small fixed box with a
  control in it, or is no such thing. The narrow workspace is `isolation: isolate`, so a z-index in it says nothing against the page. Such a
  thing also joins the `-editing` rule, which unsticks it while a name is typed by touch. What depends on the finger asks `pointer: coarse` or `hover: none`, what depends on the room the class, what depends on
  the height `max-height: 30rem`; no rule asks for a phone, since a desktop page at 200 % is as narrow and has a mouse. What the browser
  takes to be in the window it does not uncover: what gets the focus under such a thing, or in one that is parked under the site's bar, has a
  scroll margin or is brought into sight by the script.
- **A ground is the current one, a box the picked one**: they share no sign, in the tree or on the map (`stylesheet.test.ts`), and a
  ground on a card is a lens's. What a picked card is seen by from far, its box and its edge (`picked-line`, 3:1), is divided by the zoom.
- **Every way of picking goes through `useBulk()`** (`usebulk.ts`), whose `byHand()` asks the one rule, `mayPick()`; `WAYS` in its test
  has a row for each. None selects, pans or focuses anything but what was pressed. What a run acted on goes by `release()`, never by
  emptying the set: something may have been picked meanwhile. Once nothing is picked, a focus that is on nothing goes to the Tab stop
  of the pane last acted in (`uselastpane.ts`), which is not one that Tab only crossed: the map lies between the tree and the dock.
- **What the dock does lives in `usebulkruns.ts`**, held by Jest over `fakecore.ts`. A move and a deletion let go of what they acted
  on, an appearance of nothing. A set core refuses whole is read again (`whatisleft.ts`) before anything is said to be gone: the
  reading service gives one answer for a competency that is not there and for a structure that may not be read. Nothing is written or
  deleted that the tree does not have as it is pressed (`isShown()`), since the window names only what it has. A deletion and an
  appearance do not stand in the lane, so `runs.busy()` tells of them: the registry (`running`) and `useRedraw()` ask it. A late
  answer closes the window that asked by its `serial`, and is told in the message when that one is gone.
- **What went wrong is never replaced in the message** (`usemoves.ts`): it stands (`standing`) over what `going()`, `notify()` and
  `tell()` say after it, each with its own "Read again", until it is closed or the person makes another move. What is said to a screen
  reader goes through `useAnnouncer()`, or the same words twice would be heard once.
- **The dock's menu is a layer of the workspace** (`BarLayer`'s `dock`), as the bar's are: F8, Ctrl+K and Escape ask for them all.
- **Several land as a block** (`blockplace.ts`): the first at the place, each next one right after the one before (`after`), the
  places counted without any that moves. `blockCalls()` counts core's calls, and `CALLS_MAX` is the one limit (505 calls measured at
  1.0 s, 16 queries each, on a local database). At the end those already there are skipped, at a place none.
- **The appearance window sends only what was changed** (`appearancechoice.ts`), measures each competency as it would be saved, and
  puts its list in order only once a colour is settled. The forms and it share `ContrastPanel.tsx`; its words for several are props.
- **What a dialogue warns of stands right over its buttons** (`-dialog-loss`; `warning` of `Window.tsx`), outside the part that scrolls.
- **A window over a window is drawn beside it, never inside it** (`dialogstack.ts`): React hands a portal's keys to the component it is
  written in, so one Escape would close both. `Dialog.tsx` makes the one under inert after the focus has left it, or the focus would fall
  on the page's body. Whoever asks draws `question.layer` beside its own window. Gates: `mutations/hub_questions.conf`.
- **The workspace asks by `useQuestion()`** (`usequestion.ts`; `useAskToLeave()` for a window over something typed), never through core's
  dialogues: those are no layer of it, and a late drawing of the tab would go on under them. The answer comes once the question is gone
  and the focus is back, since what a yes opens would lose it otherwise. A new question joins `windows` in `Hub.tsx`.
- **A rule is written only over what its window shows** (`userule.ts`, the one caller of `updateRule()`): core has no revision for a
  competency and takes a list with a child left out, so the rule and every child are read again right before the write (`childrenOf()`),
  and one that is another by then is shown and not written over. The children are compared too: core empties a rule when one comes or
  goes, so for a first rule, and for the Undo of one that was taken away, nothing else tells (`rulefacts.isStillOf()`). Of a rule that
  somebody changed, only what the person changed is kept (`carryDraft()`), and what is taken or replaced is named; a select always
  offers what the draft holds, or it shows one choice and sends another. A write nobody answered is kept (`unanswered`): it may still
  come, and is the window's own then. `RuleHost.put()` reads the insights again: the panel and the card take the rule from them. Gates:
  `mutations/hub_rule_window.conf`; core's facts: `core_rule_facts_test`, over the table the window is judged by.
- **A rule that "completes" gives the scale's default value**, to whoever has no rating yet: nothing says that it completes a competency
  before `scalefacts.weakDefault()` was asked, since a value that is not proficient does not count, in a plan or for the rule above.
- **A number is judged from the text that was typed** (`rulefacts.numberOf()`), in a text field with `inputmode`: a number field answers
  nothing for what it cannot read, which would be taken for 0, and the mouse's wheel changes it.
- **A link's outcome numbers are not a rule's**: for a course or an activity 2 sends for review and 3 completes, for a competency's own rule
  2 completes. The window of the links takes them, with their words, from the page (`courseoutcomes`, `moduleoutcomes`) and names one alone,
  0, which does nothing in both.
- **A link's writes go one at a time** (`rowwrites.ts`), and only the last of what was asked meanwhile is sent: two answers could cross, and
  a browser that changes a select at each arrow key would send five. After a silence what is stored is read before a word is said, and once
  more after every later write (`doubt`), since the lost one may still arrive. Different links do not wait for each other.
- **The next page of a list one changes while reading leaves out what is on screen** (`excludecourseids`), never a number of rows: whoever
  links two of the first 25 would never see two of the next. The total is not narrowed by it.
- **A list read whole says who is not in it** (`courselinks.paged()`): both tabs ask `isLinked()`, so a course somebody unlinked would go on
  being linked in one of them. A page, or a list of a text, says nothing of the rest.
- **What outlives its window tells the end where the person is** (`linksSession()`, not the component, holds the requests): the first write
  ends the offer to undo the last move, once; the reading at the closing comes after the last write and ends nothing
  (`rereadAfter('links')`, never `settled()`), since somebody may have moved something since. With nothing written, closing asks for
  nothing.
- **What nobody answered stays said until a reading has what is stored of it** (`answered()` of `uselinks.ts`): a "Refresh" that cannot read
  takes nothing away, nor does a part of the list that leaves the link out. What is said of a link goes with the link, and an activity's with
  its course's (`isMoot()`), or the window asks about a row that is not there.
- **"Gone" has core's codes of a production site too** (`isGone()`): with no debugging core names no table, and every record that is not there
  is `invalidrecordunknown`. PHPUnit and Behat run with debugging, so a fake server answers with that code (`fakelinks.ts`), and
  `competency_module_links_test` compares the list with what core says at both levels.
- **A refusal of core's with `codingerror` is looked into, never shown** where a colleague's change can cause it (`lookBehind()`).
- **What is not known is not counted by a guess**: the number of what can be linked is asked again (`stale`), since a course that was unlinked
  may be hidden or not match the text; a closed course says no number until its activities were read.
- **What an Escape ends before a window is the window's to say** (`onEscape` of `Dialog.tsx`), never a field's own key: the focus may be
  anywhere in it.
- **A control whose place another takes at its press counts one press** (`LinkButton`: `event.detail`, `event.repeat`): a double click and a held
  Enter reach the next one.
- **A question whether to close over what is not known goes once it is known** (`question.drop()`), as `useAskToLeave()` has it: a yes given
  late would take the answer away with the window. Gates of all these: `mutations/hub_links_window.conf`.
- **A deletion is one window from the press to core's answer** (`deletionsteps.ts` holds the steps, `usedeletion.ts` drives them): what it
  involves is read again on the press, since nothing brings a competency back and the number in the button is what was agreed to. A new
  thing to delete hands over a `DeletionSubject`. The bulk dock's is a run of its own (`usebulkruns.ts`) with the same second reading:
  `readDeletion()` before the question and on the press, `isSameLoss()` between them, and nothing written until they agree.
- **Nothing but the button that deletes is ever drawn at the end of a deletion's foot**, and Cancel stands at its start from the first
  step: the red one comes when an answer does, and would land under a press meant for another. "Try again" stands with its sentence.
- **"See where it is used" by the lens opens what holds the uses** (`whereused.ts`), since a mark is a competency's own use and never that
  of what is below: 20 at most, looked for among 500 the tree has not read. A structure has it only when a measure marks some.
- **What goes takes the Tab stop with it unless told** (`roving.ts` `standAt()`): while the focus is outside a pane its stop is the
  selection. The dock's deletion has both panes entered beside the last that goes, before the first leaves the tree.
- **Safari on a phone shows what one step did, not always what the next one in the same task did** (seen on iOS 27.2 on a site, each once, and
  never again in a hundred tries, so the reason is a guess and the rule is a precaution): a menu measured at the corner and moved stayed there,
  and a scroll made as its box got shorter was not seen. So a layer fixed to the window gets its place through `putLayer()` (`layerplace.ts`),
  never through React's state; what scrolls for a keyboard goes through `useBroughtBack()` or `useBackOverKeyboard()` (`visibleheight.ts`),
  never in the frame that changes a size. Two things of it are certain: Safari moves the page for a field that was pressed and not for one that a script
  gives the focus, and with a keyboard up it moves what is in sight and all that is fixed or sticky with it, so no scroll parts a row
  from what sticks over it. A box is compared with `visualViewport.pageTop - scrollY`, and not with `offsetTop`. Try it by touch in the simulator:
  Chrome shows none of this.
- **How low the window is for a dialogue is a class of its veil** (`markLow()` in `visibleheight.ts`), by what is in sight and never by a
  media query: a phone's keyboard leaves the browser's window as tall as before. Up to 30rem (a page at 200 %) a question, the dock's
  deletion, a window as tall as its fields and the two windows with a list scroll as a whole: head, warning and foot give no room back, so a
  body that scrolls alone would have none. Up to 15rem so do a form's window and *Move to…*. A new window joins `LEAST_SCROLLS`
  (`stylesheet.test.ts`), which finds it in the source. What scrolls a list is asked of `scrollerOf()` (`listscroll.ts`), and what watches
  its end has the page as its root: the list would hold its own end in sight and read every page.
- **What takes the focus to the page and is no dialogue closes what lies over the page first** (`openEditor()` in `Hub.tsx`, `begin()` of `uselinkmode.ts`):
  it may come long after it was asked for, and an Escape does not reach a list it left open.
- **The rectangle is ours** (`usearea.ts`, `areapick.ts`): React Flow's unselects the current card first. It hears the press before the
  map does, and what it stops is `mousedown`, which the map pans by.
- **A press on the map that is not React Flow's goes through `mappress.ts`**, whoever's it is: the rectangle's, or that of a hand that does
  not stay still while a press links two (`uselinkpress.ts`, the tree's rows too).
- **An Escape that ends something is one of `USES`** (`escape.ts`), in that order, and is ended by `useEscape()` or `useExpanded()`, both
  heard on the page: the focus may be on nothing.
- **One thing fills the panel at a time** (`panelstate.ts`, `usefilling.ts`): the checker, a lens's list or the picks, one state and never
  two booleans. The picks fill it by being there (`withPicks()`): they take the place of nothing a press opened, and open no hidden
  panel. Every selection goes through `choose(id, cause)`, and the table `AFTER` says what becomes of what fills the panel:
  it stays, it leaves the way back over the name of what is described, or it ends. A panel that went on showing a list said nothing
  of the row just clicked. What became of the one selected (deleted, moved by its form) is `followed`, not chosen: the checker stays.
  A competency known by its name alone is gone to through `goTo()` (`goto.ts`), which selects nothing when it is no longer there. A
  lens never opens the panel: the legend's button does (`toggleList()`, which goes back to a list a name was gone to from), and a
  number of the summary. The focus is asked for with the change (`usefilling.ts`) and given once it is drawn. What comes to fill the
  panel next joins `Filling` with its row in `AFTER`, takes the shared heading ref, marks what was pressed in it with
  `aria-current`, has its words in `wayBack()` (`Hub.tsx`) and its rows in both tests.
- **The checker leads to the competency and mends nothing** (`Checker.tsx`, `findings.ts`): a finding, and F8, give the focus to its
  item in the pane last acted in, whose menu holds the action the list names (`FIXES`; `findings.test.ts` holds that it is in the
  menu). Where it was left is `CheckView`, kept in `usefilling.ts`; after a reading `resume()` has the walk stand between the
  neighbours of one that was mended. It draws a page of each open part and never what is before the one walked to: S0LOAD has 4,016.
  A walk that comes late moves nobody who went on (`Walk`: `still()`, `mayLand()`). The service orders the findings
  (`get_framework_insights::walk()`), which only orders: every row once, those out of the tree last and in no branch.
- **What is in sight is what the window shows** (`scroller.pageSight()`: the site's bar and what of ours stays under it, the window's end,
  the bulk dock or the peek: `COVERS`), not what the pane is tall: under a page's header of 265 px the panes end below the window. The
  map is placed by it (`measureMap()`, `keynav.middleTarget()`), and so is a row of the tree; the page scrolls for a row only under the
  keyboard, and for the map when somebody is led to a card on a narrow page (`showPane()`) or, in a low window, has pressed for the map
  or walks it by key (`useshownmap.ts`). What stands over a pane once the page has gone to it is `pageHead()`: `pageSight()` takes the bar where it
  is now, and who scrolled by that stopped before the page had moved. A card is centred with
  `setViewport()` and a measured width: React Flow's `setCenter()` counts on the width it heard of last, which on opening is of
  before the panes had theirs.
- **The card is 232 by 72 px, one number in three places**: `CARD` (`layout.ts`), the stylesheet and `GRID` beside it, which leaves
  68 and 28 px between cards (`test_a_card_is_the_size_the_layout_counts_on`). A state sets the card's three edge properties
  (width, style, colour), never `border`: the edge is a `::before`, so the text does not move, and the legend's swatch reads
  the same three, but draws a dashed edge at 1 px. Ring and edge are divided by the map's zoom (`usezoom.ts`), the one form the
  ratchet takes for them, told in the few steps of `ZOOM_STEPS`: every card inherits it, and one write a per cent restyled them all
  at each frame of a zoom.
- **What stands on the map goes in its foot** (`MapFoot.tsx`, outside React Flow, whose canvas is always left to right) **and in
  `OVERLAYS`** (`useframing.ts`), or a card the keyboard reaches can lie under it. The view is framed once the foot is measured,
  and a press never pans it, nor does anything while somebody has it in their hand (`usehand.ts`) or it is on its way. A change is asked of the map
  as it was by its size and by what covered it, never by an old scroll: a card left out of sight stays there. The column headings have no
  ground: the pane is clipped under them, since a ground would cover a card's toolbar. Who follows the map's view subscribes to `viewfeed`;
  React Flow takes one `onMove`.
- **A place on the map is a box** (`graph.boxes`), and nobody adds `CARD` to one: what reads a card's size reads it there. Two cards are of one
  column where they end at one edge (`relationline.endEdge()`), wherever each begins.
- **Past `MANY` (200) cards the map makes only those in sight** (`mapsize.ts`, `mapnodes.ts`), so nothing finds a card by its element: it asks its
  box, and what has to be there out of sight joins `keepDrawn()` (`keepdrawn.ts`), each with what goes on from it. It leans on two details
  of the vendored React Flow, which `hub_workspace_contract_test` looks for in its file. Up to 200 nothing of it is passed but which cards stay:
  the library chooses at once as one more card comes, by the cards it was told of before, and the focus went with its card.
- **The view goes before the focus** (`beforeFocus` of `roving.ts`): a card that is asked for before the map is there would never be made. Until it is
  made the focus stays on the card it was on, which has to stay too: a held key was heard by nobody.
- **The card that had the focus last stays** (`uselastfocus.ts`), wherever the focus went: a dialogue gives it back to the very element, and once
  that is gone to the selected card, on which the next Delete would act.
- **A finger's moves go to the element it came down on** (`usefingers.ts`), and to nobody once that is gone: the map stopped under it. So its card
  stays, and shows what it did as the finger came down (`held` of its data) until it is lifted: what asks for the step in `Nodes.tsx` asks `useStep()`.
- **A control of a card that a step takes off leaves its focus to the card** (`useOwnFocus()` in `Nodes.tsx`), or no key is heard any more.
- **On a large map the view goes straight** (`motion.viewMotion()`, asked by `travel()` alone): the library's own way to what is far is a flight that
  draws back until both ends are seen, and every card was made halfway.
- **What lies over what on the map is written once** (`maplayers.ts`), as numbers of one stacking context: nothing between the zoomed layer and
  a line, the crowd or a card makes one of its own (`stylesheet.test.ts`).
- **Over `LINES_MAX` (400) lines only the current one's, the first chosen's and those being written are elements**; the rest are one path
  (`relationlines.crowdOf()`, `LineCrowd.tsx`), so whoever looks for a line asks `lines.lines` and never the edges.
- **`MapCanvas.tsx` holds what the library measures**, or each of its reports would draw the workspace again; what only React Flow is given goes
  there, and `Hub.tsx` wires it.
- **What a zoom leaves of a card is `cardstep.stepOf()`'s alone**, for the cards, the map and the legend: what a step does not show is not in the page,
  or a map of hundreds draws it for nobody. What is only another size or shape of the same parts is the stylesheet's, by `data-zoomstep`.
- **What is read from far away is 9, 10 or 12 px divided by the zoom** (`scale_ratchet_test`): by the step under it that is up to half as large again, so
  a new step of `ZOOM_STEPS` is for names that would be cut, and restyles every card as it is crossed.
- **Where the button that opens a card is, is `cardstep.opensOnCard()`'s to say**, and it is in one place: on the card, or in the toolbar at the
  foot, which has to be there by then. For a finger on a wide page it was in neither between 50 and 62 %, so `toolsAway()` asks the pointer too
  (`toolgroups.test.ts` compares the two at every zoom).
- **The room of the toolbar that comes to the foot is the height the foot will gain** (`footroom.comingRoom()`), its lines filled as the stylesheet
  wraps them, by the width the toolbar has at the zoom the whole comes to. A line reserved for nothing shows as a second "Fit everything" that
  enlarges the map.
- **Nothing one presses is under 24 px on the screen, nor what opens a card under 44 for a finger**, but for a block, which is the card: its box is taken from the zoom, never
  from what is drawn of it (`-open` and its `::before`; `stylesheet.test.ts` at every whole per cent).
- **A new look of a lens brings its `reach`** (`lenses.ts`): the strip is what tells it where no word is read, on the card and in the legend. One
  without a strip is told by its edge, which its swatch has at each step too (`swatchbox-far`, `-block`).
- **`content-visibility` cuts what hangs out of a row that is in sight** (`tree--many`): what lets something out has it off, as a row with a toolbar.
- **The ink on the lens's middle step is black or white by that step's own lightness**: it is dark in one dark palette and light in the other, so no
  token serves both. The `calc()` in that colour stays, or core's right-to-left pass drops the declaration.
- **A far name is as large as what is free round its card** (12 px over and under, 30 past its end), and has the ring of its focus itself.
- **What puts the page back after a phone's keyboard is `keepPage()`** (`pagekept.ts`), before the focus returns, and never over a scroll of the
  person's: Safari moves the page for a field in a layer fixed to the window. Gates of all these since "A place on the map is a box":
  `mutations/hub_large_map.conf`.
- **What the map draws is its own list, and not what the tree has open** (`mapview.mapItems()`, worked out in `usemapview.ts`): the board has what the
  tree has closed. So whoever asks who is drawn, or for the next item, says of which pane: `mapdrawn` or `drawn`, `isSeen()` for either,
  `stopsOf(pane)` for the walk. With the outline closed a row picked on the board was told as "not shown in the tree".
- **The board opens nothing in the tree, and selecting on it does**: who sees one competency in the map has the way to it in the outline, and who only looks
  finds the outline as it was. What the board lost is noted by `strand()` (`usebranches.ts`), never by `miss()`, which opens the branch.
- **The board reads a level whole or not at all** (`boardreads.ts`): half of one makes a domain look thin, and thin is what the board is read for.
- **Who reads a branch goes by the one ledger** (`readledger.ts`; `ask()` for one, `hold()` for several): two readers of one branch each counted from what was
  read as they asked, and the first page of one took out what the second of the other had brought.
- **A reading that goes on by itself ends by striking off what brings nothing new** (`useboardreads.ts`): somebody who moves competencies between
  two pages kept it going for ever. No gate breaks the whole condition of its loop: the test then spins until its process has no memory left.
- **The board's measures are `BOARD`'s** (`boardlayout.ts`), and the stylesheet's of a row, its button and a frame's head are worked out from it in
  `stylesheet.test.ts`. Domains stand in lines by their number alone, or a branch that is read would send one to another line.
- **On the board the current one's toolbar is at the map's foot at every zoom** (`toolsAway()`): rows are six pixels apart. A row has its own button by
  `opensOnRow()`, and under that zoom the toolbar has it.
- **A first view is owed until what it is framed over is there** (`isAnswered()`), or until a hand or a key moves the map: a board framed before it was read
  showed its first level alone. What is read by itself next joins that condition. Each arrangement has a view of its own (`shape`, `shapeLeft()`).
- **The arrangement changes through `arrangeMap()` alone** (`test_an_arrangement_is_chosen_by_one_way`), which closes what goes by where the cards were, and
  is written as the lens is, after the choice and by no other write (`CHOSEN_ONLY`): a page left open would put the old one back.
- **While the cards glide there is one clock, for them and for the view** (`useglide.ts`): the map goes nowhere but by `move()` of `useframing.ts`, which hands
  its way to it. With two clocks the card under the pointer trembled by a frame.
- **`graph.boxes` has where the cards will be, and not where they are on their way**: what is drawn there waits at `opacity: 0` (`map--glides`), and a
  Behat step that reads places waits for the cards to rest and not for the view alone (`wait_for_map_to_rest()`).
- **A press that will move cards is told to the clock** (`glide.press()`, with what says that it is there), or its card slides from under the pointer; one
  that brings nothing is taken back (`forget()`), or the next change would hold it. What is moved in the tree is never held (`movedBetween()`): the whole
  map went along with it, and the next one to move was out of sight.
- **A gesture is never lost to the glide, and never refused for it**: what begins on the map (a line, a rectangle, a press on a line) calls `glide.land()`, which has the cards at
  their places at once with the one it begins on still under the pointer. A hand is on `.react-flow` or the overview map alone: what else stands over the map is in the same box.
- **A view is kept only where the map rests** (`rests()` of `useframing.ts`: on no way, owed nothing, not being put back), or an arrangement goes back to a place the map only
  passed. It comes back to the last bit, and with whether it was the whole tree's (`MapBack.whole`), or the first press of *Fit everything* does nothing there.
- **What a branch lost is noted before the ledger lets go of it** (`orNote()` in `usebranches.ts`) and stays until it comes, or the board asks for it once more by itself.
- **What gives way in a low window is decided once** (`toolgroups.isTight()`, `useLowMap()`, `LOW_PAGE`): two toolbars in two lines left no row of the map
  in sight at 643 by 290.
- **A dry run does not show a gate that still matches and breaks another line**: after code is moved, what each pattern changes is compared with what it
  changed before. Gates of all these since "What the map draws is its own list": `mutations/hub_board.conf`.
- **Whoever is led to a competency asks `lead()` first** (`usemapview.ts`, over the pure `viewFor()` of `mapview.ts`), before `centreOn` is set: a request for a card
  the map has not stays pending for ever. A press on a row of the tree is not being led, and where the map may lack a card without leading, `has()` tells.
  A new way of drawing the map adds its line to the candidates of `viewFor()`, the nearest view first, and its words to `branchwords.ts`.
- **A tree that lacks a competency is no proof that it is gone**: a move takes it out and puts it back. One branch alone ends by `alone.gone()`, called before
  each `removeNode()`, or once the server was asked (`usebranchalone.ts`), and meanwhile the map holds what it showed: what it draws is of `maptree`, not of `tree`.
- **What became of a branch is told over the map, and not in the message of the moves** (`BranchCapsule.tsx`): that has one Undo at a time, and `notify()` ends it, Ctrl+Z
  included. A competency moved out of the branch kept no Undo with the way back there.
- **What keeps a view of the map is its shape, and the branch that stands alone is part of it** (`shapeOf()`): whoever passes `arrangement` where a view is kept, or
  where something goes by where the cards are, passes `mapshape`.
- **One branch alone and the network draw whom the tree has closed**: whatever ends either opens the way to the current one first (`reach()` of `AloneHost`,
  `reachCurrent()` in `Hub.tsx`), or the one in the panel has no card and nothing says where it is.
- **What stands on the map has a line of its own where a view begins** (`underLine()`), and what gets the focus where a view is put back moves nothing while it is whole
  and clear (`stillAim()`): the view is the one that was left.
- **The least move has a way out of everything that stands on the map** (`branchTarget()`): up, to a side, then down. Without the last a card that was led to a kept view stood under
  what told of it, all of it on a phone: `leadAim()` looks for the middle then, and `viewBack()`, which comes after it with the new shape, does not.
- **The focus a pane gives on as a card leaves is not the person's** (`Roving.handed`): `mayLand()` is told of it, or a walk that changed the map finds its own card's heir and stops. Gates of these: `mutations/hub_branch.conf` and `hub_network.conf`.
- **The network of relations is shown and never arranged** (`arranged.show()`, in `arrangeMap()` alone): `arrange()` would write it, and it lasts for the visit. What it
  goes back to is `arranged.kept`.
- **Whom the network is drawn round is `view.centre`, fixed as somebody enters it**, and never the selection: past `NETWORK_MAX` each press would draw another network under
  the pointer. `viewFor()` changes it for who is led to a related one that is not there, and `centreAfter()` when it loses its last relation.
- **What the network read is not the tree's** (`usenetwork.ts`): `maptree` has those nodes for the cards' names, and its `ancestors()` stop short for them. Whatever is done to a
  card goes by `onceThere()` while `isUnread()` says that the tree lacks it, or its menu, its form and its panel find nothing.
- **"None" is said of an answer** (`NetworkMap.stage`): the relations unread, lost, or a competency that could not be read are each another stage.
- **A map with no card is no view**: it has no shape until there is one (`useFramedShape()`), so that no drag of it is kept as the last arrangement's, and the next one goes to its own.
- **A view is known by what it was drawn of** (`mapOf()` in `Hub.tsx`, `MapLeft.of`): whom a network is round, who is on it and where the current card stands. Left over another, or with
  that card elsewhere since, it is moved by the least that shows the current one. The shape alone took the last network's view for the next one's.
- **Who is known to be gone is told to the branch and to the network at once** (`branchGone()`), and who is under them is asked of the network (`under()`), never of the tree alone.
- **A focus that is owed is dropped for good as the person takes it elsewhere** (`useWentOn()`, for `useOwedFocus()` and for who is led while the network is read), and what opens over a card not read yet is for who is still on it
  (`onceThere(..., 'here')`). A card that is not to come has another in its place, or the focus stays owed until it is stolen.
- **A layout effect that runs at every drawing measures nothing** (`useBarFit()`, `useWords()`): each measure has the browser work out the whole page's styles, six or eight times a
  press. It compares words first; sizes are the observer's. What changes with each press for the cards' toolbars is in `ToolsContext`, or every card is drawn again.
- **Where cards have no room between them for a toolbar is `arranged.footed`**, the board and the network, and not `board`: the board's own things (reading, heads, frames) ask that.
- **The network is not mirrored right to left, and its side keys are the screen's** (`useSides()`), unlike the tree's. Gates of these: `mutations/hub_network.conf`.
- **The hub answers no guest, whatever a site lets its guests read** (owner, 2027-01-01): `central.php` and `is_available()` of both tabs refuse one, and a
  service that a right to view is enough for calls `helper::require_no_guest()` right after its parameters, before it looks for anything. What writes needs no
  such call: core grants a guest no capability that writes. `every_door_test` finds a new service with neither. Gates: `mutations/hub_guests.conf`.
- **A test's fake of the map that takes its time runs by a fake clock** (`glides()` in `useframing.test.tsx`), and what it was told to do is taken back before
  each test: an interval of the real clock went on under the tests after it, and moved their map on a loaded machine.
- **A relation is written by `userelations.ts` alone, in the moves' lane**: the list, the write and the list again are one request, and
  what is told and offered back comes from the two lists, since core answers a new pair and one that was there with the same `true`. The three
  answers are looked at one by one, and a later reading offers no Undo. Core's facts: `tests/fixtures/core_relation_cases.json`, which core
  and `fakecore.ts` both run (`test_a_relation_is_written_in_one_place`).
- **There is one offer to undo, of the last thing done**, a move or a relation (`undo.ts`): what is written outside `moves.move()` tells its
  end with the `stamp()` it began at, or a late answer would take the offer from what was done after it.
- **No edge of the map hears the pointer** (`EDGE` in `graph.ts`, `pointer-events: none`), and a new kind of edge spreads `EDGE`: a line is
  found by its place, 12 px of the screen from it (`relationlines.linesAt()`), so the map pans from anywhere and the nearest line wins.
- **An end of a relation that is not drawn is the nearest card above it** (`relationlines.endOf()`), told by the tree, else by the current
  one's list, else by the insights' `pathids`: a map just opened has read no branch.
- **What the pointer marks on the map is a layer of its own** (`LineMarks.tsx`): with the edges or the cards drawn anew for it, a pointer that
  crosses 5,000 lines takes the browser with it.
- **What stands on the map and is asked for by a key keeps the pane it was asked from** (`LineOrigin`): the canvas is the pane last acted in as
  soon as the focus is in it, and the tree's row would not have it back. `showMap()` comes first: a narrow page may have scrolled past it.
  From the outline of a narrow page the map is drawn for it (`host.draw()`), never before there is a line to show, and gives its place back
  (`LineOrigin.drew`) as the line is left or undone; not to who had it closed by doing something else, who is on the map.
- **What is run from the commands finds the focus on what those were opened from**, a button of the bar for who has no keys: an answer that
  asks `mayTakeFocus()` alone drops it without a word. It notes that place once the layer is gone (`askedFrom()`) and goes on while the focus is
  still there (`stillAt()`).
- **One toolbar at a time stands at a narrow map's foot, and each thing there is counted in the room of the next**: from the bottom the map's tools, the
  toolbar of the open line or the card's, the legend, the message (`MapFoot.tsx`; in a low window the first and the legend share a line). Both
  toolbars go there by `toolsAway()`, asked once in `Hub.tsx`. What comes with a press or a key instead of a line (the sheet, a list of the bar,
  *Pick several*) is one of `others` of `useMapLines()`, and closes it as it comes, whatever of them was there already.
- **What waits for an element to give it the focus gives up once the focus has gone elsewhere** (`roving.ts`): the card of a map just drawn is
  there some frames later, and took it from the toolbar that had opened on it. And no card is brought back by React Flow's `setCenter()` before the
  map's size has rested (`take(rests)`): it centres by the size it heard of last.
- **A key still held presses nothing in a line's toolbar nor in its list** (`heldKey()`), and undoing in the list counts one click: the focus goes
  to the next row as one goes, and a held Enter would undo them all.
- **What a press closes keeps the second click of a double click from what was under it** (`usesecondclick.ts`: the line's toolbar, its list and
  the message about the last thing done): it would open a card's form over the *Undo*, or let go of the current competency.
- **What a relation is told with carries its two names** (`withNames()` in `relations.ts`): the one in a closed branch is named by the current
  one's list alone, which is another by the time of the answer or of the Undo.
- **The line's toolbar covers neither of its two cards where there is a place that does not** (`toolsPlace()`), and stays where it is while the
  pointer goes from line to line by its button (`toolsStay()`); by a key it goes to each line.
- **What reads the names or the places of a line's ends reads all of them, with one known to be there** (`lineends.ts`): only that one's coming
  back tells an end that is gone from a structure that may not be read. An end that is not where the page has it is opened where it is now.
- **An action that only looks says `looks`** (`commands.ts`): a reader has it in the commands, and has no menu.
- **While a press links two there is one table of what becomes of the first chosen** (`linkmode.step()`), and one rule of whom a link takes
  (`verdictOf()`), for every way of linking and for how an item looks before it. `uselinkmode.ts` alone carries it out. The first is the
  mode's, never read from the selection, and is let go of as its pair is asked for: by the answer the next press may be of another pair.
- **In that mode the map's press is taken in the canvas's capture** (`takeLink()` in `Hub.tsx`): React Flow says nothing of a press on the
  card that is current already, which is the first one chosen as a rule.
- **A late answer opens no line and takes no focus**: only a press on a pair the page knows to be related at that moment does. Who relates
  two that were related meanwhile is told so in the message.
- **A mode holds back a drawing of the tab that nobody asked for, never a place the person asks for** (`onAsked` of `usePlaces()`), which
  ends it. Whoever asks what a press means asks it (`link.on()`, `linking` of the registry), but it is no layer: Ctrl+Z works in it.
- **What is drawn by the last key or pointer (`uselastinput.ts`) does not change for a press on itself** before its click: its button went
  from under the pointer before it was let go of, and *Done* did nothing. A letter typed in a field is no key of the workspace's: a phone,
  which has neither Enter on a card nor Esc, was told of both. Nor is the click of a press a key was pressed in: a line given up by Escape ends in one.
- **What stands at a workspace's foot or over its panes meanwhile is `LinkCapsule.tsx`'s, in the place `linkView()` gives it**: over both
  panes it takes its height from them, so that the button that was pressed stays under the pointer.
- **A line drawn from a card decides nothing** (`useconnector.ts`): it asks the mode what is under it and tells it where it ended, or a drag
  and two presses would come to differ. It begins once the pointer has left the card and never before (`uselinkpress.ts`): a hand that
  trembles would have it flicker, and let go of whoever was chosen.
- **A card, its dots and 8 px round it are one target**, for the press and for the end of a line: `ROUND` in `connector.ts` and the `-8px` of
  `-card-round` in the stylesheet are one number. A dot stands half outside its card, and a press that missed it panned the map.
- **The map waits before it moves under a line near its edge** (`EDGE_WAIT` in `connector.ts`): it moved at once, and in a low window the card
  somebody meant to let go on, 40 px from the edge, went from under the pointer; the search opened in its place.
- **A line counts only where the pointer took it** (`woke` and `laid` in `useconnector.ts`): a branch that opened, or the map fitted anew, put
  another card under a pointer that was still, and letting go related that one. It says nothing then, and is given up as it is let go of,
  until the pointer has gone on, as a row's drag is; a workspace laid out in another way gives it up. Only the map it moves itself is no such
  change.
- **A finger draws no line**: it moves the map, so no dot is drawn where there is no mouse or pen. The two presses and the search are its ways.
- **The pairs of this visit are those its own writes made** (`madepairs.ts`): of one that was there, or that nobody answered for, nothing says
  whose it is, and undoing it from the list could take a colleague's. What is read later wins over them (`madeSince()`), from each place that
  reads who is related: a pair a colleague had undone was still taken for one, and a press on it left the first chosen for the next.
- **A layer whose button moves with what is done in it is `tied`** (`Popover.tsx`: the mode's search and its list of pairs): it keeps its place
  until the window has another size. At the first scroll it went to where its button was by then, and the press landed on a card.
- **A layer about relations joins `LIST` in `focusreturn.ts`** and lets Ctrl+Z through (`isUndoKey()`): the next pair is asked for there, and
  an answer that took the focus to the map would end a series at its first.
- **A search that stays keeps what it says too** (`stays` of `Search.tsx`): the answer opens the list wherever the focus is by then, since only
  what is around it closes it. What it leaves out (`leaves`) is no hit, and no "none" either. Its hits are counted once, as the answer comes:
  "0 results" was said right after a choice that worked. What is typed in it is the mode's (`typed()`), since a width that changes draws the
  capsule, and the search in it, in another place.
- **A key held down presses once** (`heldKey()` of `gestures.ts`) in whatever stays, or gives its focus on, as it is pressed: the repeats of the
  Enter that related two opened their line, with *Undo relation* in focus.
- **A branch that was lost is no end of a link**: its row and its card go on trying again at a press while one links two, since what is under
  it is what the person wants to link. A line let go of on it opens the search, which finds what is in it.
- **A mode ends with the last competency** (`empty` of `useLinkMode()`), which others may take meanwhile.
- **A relation that is long on its way is said where its end will be**, by its two names (`slowly` of `userelations.ts`), and never in the
  capsule, which would grow and shrink at each pair.
- **What a press links two for is a `LinkKind`** (`linkmode.ts`), and nothing else is a mode of the press: a new one has its verdict in
  `verdictOf()`, its act in `linked()` and its words in `KIND_WORDS`, and a segment in `LinkKinds.tsx` when it is the person's to choose there. The
  picking of a new parent was a mode of its own, and some fifteen places had to ask for both.
- **To change a parent the child is the first, always** (`asParent()`): "from the whole card" cannot mean two opposite things. Another kind chosen
  lets go of the first, since what the two do is far apart, and so the kind is said on the card, on the line and in what Enter does.
- **The mode moves through `moveTo(id, atTheEnd(parent))`, the door of the drag and of "Move to"**: its own verdict only guides, by the tree;
  `moves.decide()` reads the parent's path and the rules right before it writes.
- **Two presses on one spot are one, or are of what was there** (`readLinkPress()` of `gestures.ts`): the first may move the rows, and the second
  made the one chosen a child of its neighbour. Within a double click's time it is the echo of the first, whatever item lies there and though the
  mode be over; later it says again what is to be done, unless the person moved, scrolled or pressed a key (`usestill.ts`). A press that
  travelled is noted as well as a click. And over both panes the bar keeps the room of what it will have (`PlacesRoom` of `LinkCapsule.tsx`):
  what is to come into it later gets its room there too.
- **Whoever is wanted below one that moves goes along** (`landing.ts`): `settleMove()` forgets what is under it, and one that was chosen there, or
  waited for its own move, had no name, no parent and no dialogue left. So `moveAsk()` answers null for one the tree does not hold, the mode refuses
  it as moving, and a dialogue open for nobody closes itself (`useClosedOver()`): it was drawn nowhere and kept Escape and Ctrl+Z from the page.
- **A message about a move names it where whoever reads it is on another one** (`names` of `MovesHost`): the short words are for the one selected.
- **What lands of a move takes nobody back who has gone on** (`wentOn()`): the focus went to the one that had moved, and the next Enter made it a parent.
  The question of an earlier move, and an Undo, give the focus to the child that is chosen by then (`goesOnFrom()`), for the same reason.
- **A line let go of on nothing makes no competency**: it opens the search, or "Move to".
- **What says what Enter does is in the name of the map's Tab stop alone** (`withEnter()`) and in the description of the tree's: in every name it would be
  read at each card, and drawing them all anew at each step of the arrows is what a large map cannot do.
- **"Move to" opens on its title for a finger** (`isTouch()` of `MoveDialog.tsx`), as a list of the bar does: a phone's keyboard lay over the tree it is for.
- **The parent is "pai" in Portuguese, everywhere** (`hub_terms_test`): two words for it on one page were read as two things. Gates of these
  eighty-seven: `mutations/hub_relate.conf`.
- **What follows in a simulation is `simulate()`'s alone** (`simulation.ts`), held by `core_simulation_cases.json`, which core runs as well
  (`core_simulation_facts_test`): a case that core answers otherwise is mended here. A rule is read by `ruleAt()` alone, for the panel too, and what a child gives by
  `partOf()`, never by the lens's index: with two readings a card said three points where its parent counted two.
- **It writes nothing and is in no address and no preference**: no module `sim*` may import what reaches the server or the browser's store
  (`hub_javascript_guards_test` finds them in the tree). *Set the rule* from its list is the registry's own action, and the one an item has then, with no menu and no toolbar.
- **A press marks and never selects**, or nobody could look at a parent without marking it. What a press means is asked by `link.on()`, whether it marks
  by `link.marking()`, and what belongs to two that are linked by `pairing`.
- **Ask `standing.stops` before saying that a chain stops, and never the state**: whoever is marked goes on whatever the rule does. And it stops only where something is done
  (`touched`), or a rule that does nothing would be a stop before anything is pressed (`simmarks.ts`).
- **A name in the capsule of a simulation has no quotes, which would go with what is cut, and its weight instead**; `plain()` has them, for what is heard and the tooltip.
- **A look of a simulation is a sign first** (`SimSign.tsx`, one shape each), which a row, the legend, the list and the panel have too. *Done* is the one thing on a lens in
  the success tone: it is a state and no value of the lens.
- **A competency read again with another number of children is put with them, at once** (`recount.ts`), and an answer that is judged with them goes through
  `after()`. A branch that is `stale` tells nothing of a rule of every child, and whoever asks for anything of it reads it from its start (`isBranchOld()`, `usebranches.ts`).
  An answer about a branch that was put anew since it was asked for is not put. A mark that left the tree is asked about by `useawaymarks.ts`, whatever took it out.
- **Nothing is undone while a rule is simulated but that rule**: every way asks `moves.undoable()` or `offersUndo()`; a message of another kind says so by `may`.
- **What comes over the map gives the cards back what it covers** (`useuncovered.ts`), once, for each of the modes, wherever it stands, and the map's first
  cards the first time it stands over the map (`clearAim()`); what stands over a card's edge is part of its
  box then (`withOver()`), or the capsule lies on the sign. Gates of these: `mutations/hub_simulate.conf`.
- **A lens paints in the information tone**, never the brand's, which is the selection's; amber only warns, and at rest no line
  has a colour. A band is a colour somebody chose (`bandOf()`), on the card and in the row alike, never one by depth.
- **React Flow's own rules stand between `rtl:begin:ignore` and `rtl:end:ignore`**: flipped, they put the whole map outside its
  canvas in a page written right to left.
- **A control that goes with its own press gives the focus on** (`heldfocus.ts`): the browser gives it to the page's body,
  where a dialogue's Escape is unheard. The usage window's rule is one, asked after every draw; a new "Try again" or "Load
  more" there carries `data-control`, and one in the panel stands inside a part that spreads the hook's handlers.
  A dialogue takes `useHeldDialogue()`: WebKit gives a pressed button no focus, and a search that was let go of must not
  have it back, which would open a phone's keyboard.
- **The competency's and the framework's forms open in the workspace's own window** (`FormWindow.tsx`), and so will the next
  form moved there:
  `Window.tsx` is the frame, `formhost.ts` drives `core_form/dynamicform` in an element React draws once and never looks
  into, `formphase.ts` and `formdom.ts` decide. What modalform does and dynamicform does not is done there: CRLF line ends
  in what is sent (both must store the same text alike), the form's buttons freed after a lost request, the help icons set
  up. The question before a loss is the window's own (`askleave.ts`): core's dialogue has none. The page behind is `inert` and nothing
  pulls the focus back, so core's windows over it work; the veil's `moodle-has-zindex` puts them on top, and
  `layerfocus.ts` gives the focus back only when the layer that had it is gone. While a save is out the form stays marked
  as changed (core marks it as sent, and an expired session leaves without a word), and after `PATIENCE` the window can be
  left. A window that asks whether to stop waiting awaits `question.answered()` before it shows the answer, or a yes takes both
  away. `section` opens a form at a section or a field (`formdom.placeNamed`). The import is a third form of it; the
  Learning plans tab keeps `core_form/modalform`. The form's look there (headings, one left edge, widths, the scale's
  row) is keyed on `.local-dimensions-hubv2-window-body`, never on core's classes alone.
- **What a form needs besides itself its owner draws** (`beside` of `FormWindow.tsx`, over the window, given core's element): core draws
  the form anew after a refusal, so fields are looked up at each press, by name, and never kept (`ScaleOfForm.tsx`).
- **A scale's id is written as text in its configuration** (`helper::scaleconfig_as_core()`, `scalefacts.configOf()`): core's dialogue
  compares it by type, and over a number opens without the marks and saves none. Both forms mend a stored number as they are drawn.
- **Marks are of one scale** (`helper::scaleconfig_is_of()`): they go by the values' places, so another scale's are refused on the field,
  where core would throw. A structure's select that ratings froze keeps its scale, whatever was posted.
- **What an import's form asks, `import()` asks again under the site's lock `framework_import`**: the import it waited for was a
  transaction nobody could read, and may have made the same structure or the same scale. What can be known before a write is one function
  (`idnumber_problem()`, `scale_problem()`) that says it as plain text, and the form alone escapes.
- **A long request lets the session go first** (`write_close()` right before `import()`), or every other request of the person would
  wait for it. Nothing after it may write `$SESSION`. An import that updates a structure keeps it: core's writes put a whole record
  back (`persistent::update()`), so a competency the person moves meanwhile would get its old values again.
- **What is written in a context for long asks the database for it again** (`helper::require_stored_context()`), under the lock and right
  before the commit: whoever deletes the category meanwhile finds nothing in it to delete or to refuse. A structure or a template may have
  no context for that reason, and its `get_context()` throws: a list or an ID number's check reads it with `IGNORE_MISSING`.
- **A select drops a value it no longer offers**: a form tells one that did not arrive from an empty one (`parent_change()`,
  `scale_error()`), and refuses it on the field.
- **An import outlives its window and its workspace** (`importing.ts`, the page's and not a workspace's): `onLeft` counts it out and what
  it returns counts it in, once. A late end leads nowhere (`late` in `onSaved()`), and an open list reads itself again. What it made is
  told by the workspace on the page by then (`tellImported()`, `useImported()`), never by the one that asked: that one may be gone, and
  only the other knows what it shows and in which context. One that never answers is given up after ten minutes, or "Importing…" would
  stand for good.
- **What is told to somebody who stopped waiting goes through `tellOnceFree()`** (`untold.ts`): it waits until no window is open and the
  tab is not being drawn again, since core puts a message in the last region of the page, which is the window's and goes with it.
- **The focus on a refused field goes through `focusRefused()`** (`formdom.ts`), which has the reason read with it: core ties it to a text
  field and not to its file picker. Gates of these ten: `mutations/hub_scale_and_import.conf`.
- **What reloads the tab with a late answer goes through `whenNothingIsOpen()`** (`structure.js`), over a structure
  and over an empty context alike: a reload would take the form, the name or the dialogue opened since. It asks by an
  event the workspace on the page takes (`useredraw.ts`), as the one that asked may be gone. A new layer that holds input, or a
  list of the bar, joins `layersRef`.
- **Another structure or context goes through `usePlaces()`** (`useplace.ts`), which notes the focus for the workspace that comes
  (`barfocus.ts`) and lets the note go on a failure. The pane, the address and the saved place are written in `reloadPane()`'s
  `commit`, with the answer and never before: a failed reload leaves the old content, which they must go on naming. What an answer
  leads to asks `leaving()` first and passes `led`: the person may have chosen another place since, and would be taken out of it.
- **What is done to a structure goes through `useStructures()`** (`usestructures.tsx`), whichever one it is: a row of the list decides
  by its own right and visibility (`commands.contextOf()`), never by those of the one shown. Hiding one draws nothing again: what is
  learnt of the one shown is `learnt` in `Hub.tsx`, which the bar, the tree, the card and the panel read through `framework`. "Gone"
  has two codes (`isGone()`), the plugin's and core's. A write of visibility goes through `writes.queue()`, which holds the drawing of
  the tab back; what became of it is told by `tell()`, in the page when the workspace is being left.
- **A form that makes something in a context asks `helper::require_form_context()`** for it: a category that is gone is refused, never
  answered with the site, where whoever manages both would make it or write over what is there.
- **The structures' list is as old as its reading** (`usestructurelist.ts`): only the last thing asked counts, a write made while an
  answer is on its way has it asked again, and the next page starts from what the server would list (`structurelist.nextFrom()`),
  not from the rows, since one hidden here stays among them.
- **One message at a time**: `moves.notify()` tells what became of anything else than a move, in the move's own message. It carries
  its own Undo, which no other words may borrow. The structures' list lies over its place, so the list draws it while it is open.
- **The page's context line is covered, never removed**, while the pane's view is the workspace's (`context.js` `follow()`): core
  empties the tab that is left, so the region says nothing of it. It is waited for from the tab, not from the workspace's script
  (`watchWorkspace()`), since a tab that could not be read runs none.
- **One tab is open before core starts** (`central/tab_hash.mustache`, right after the strip): core opens the fragment's tab, or the
  first, and closes none, so the strip, the panes and the fragment have to agree first. No event tells the page which tab it opened
  on: `context.js` `init()` reads it.
- **The way out of a workspace that does not start is core's own page** (`hub_map::way_out()`), built from the context the tab
  resolved, never from the request, with its words, since the workspace's own may be what is missing: it is in the frame below.
- **What stands in the workspace's place is one frame drawn twice** (`workspace_skeleton.mustache` and `Skeleton.tsx`), or the page moves as
  the script takes over: both are compared with `tests/fixtures/hub_frames.json`, so a change goes in the three. The names in it are on the
  page before the workspace is: a Behat step that waits for the workspace asks a region of it (the tree, `hub-bar`), never a name.
- **`aria-busy` is on grey blocks alone**, never round words: a screen reader may hold back what is in it. The words of the long wait are
  in the page from the start and shown by a mark of the page's script (`data-slow`, `data-stalled`), since a bundle that never comes writes
  none. Whoever ends the wait marks the region (`endWait()`), or a second message comes at 20 s.
- **What was lost of the tree is noted beside the branches** (`tree.failed`, `failBranch()`), never as an empty branch: `hasBranch()` would
  stop everybody from asking again. It is a `more` item with `failed`, so the row, the card, the arrows and a drag know it already. What
  a person opens or reads on is asked by `usebranches.ts`, once at a time (`asked()`); what else reads a branch hands its loss to `miss()`,
  all of them in one call, each with how many children it had: another request may have brought the same (`cameAnyway()`). A refusal of the
  server's is no loss (`isRefusal()`). What a reload opens again is `openagain.ts`, where no branch stops the others.
- **What goes with the focus gives it on**: the frame through `useframefocus.ts`, the workspace that falls through `Boundary`. A new thing in the
  frame that takes the focus has to be one of its cases.
- **A wait is told by `useSlowly()`**, after half a second, in a region outside of what waits, once for both panes; a failure at once, once:
  with a lens on the legend has it, and the panel has no role (`told`). Something that has no answer yet is `waiting`, never "none"
  (`usesearch.ts`).
- **An address to what is not here has one answer** (`hub_map::link_gone()`), whichever way it is not: a word that told them apart would tell
  that the competency exists. The page tells it once (`linkgone.ts`), since core draws the tab twice as it opens, with a structure or none
  (`uselinkgone.ts`), and not while a category is still to be chosen. Gates of these six: `mutations/hub_widths.conf`.
- **What the classic hub alone read is retired** (`hub_map::RETIRED_DISPLAY`): `clean_display()` drops it from every write and
  `legacy_repair` took it out of what was stored. `structure.showhidden` is the workspace's own list's and stays. The mark
  `classicgone` is made by the upgrade alone and taken away by a write that names it `false` alone. Gates: `mutations/hub_without_classic.conf`.
- **What the workspace lists and opens is `local\framework_list`'s rule**, for the page and for the list alike: two copies would let a
  link open what the list keeps to itself.
- **The bar measures itself** (`usebarfit.ts`): no width is written anywhere, since the words of two languages and a long name differ. A
  part that joins it gives its words up at a step of `barfit.ts`, and keeps them as its name.
- **A list of the bar is a `Popover`**: it keeps every key it hears, since React hands a portal's keys to the workspace, whose Escape
  releases the picks; and what opens a window from it closes it and focuses its button first (`leaveBar()`), which is where the window
  gives the focus back. It is held by its top and placed by the least it ever needed, so nothing of it moves with what it holds. A
  tooltip in it is a `title` on something inside the button: on the button itself it is read as a description after the name.
- **Expanded, the workspace covers the page from its own place in it** (`useexpanded.ts`), never moved to the body, or React would draw
  it anew. So nothing round it may have a `transform`, a `filter`, `contain` or a z-index: long form, "The workspace over the page". What
  is drawn on the body and must be reached over it goes in `OVER` (`coverpage.ts`), and what ends on Escape in `USES`
  (`escape.ts`), or its Escape takes the page as well. It covers only from the tab shown, since a tab may be drawn after it was left, and it is
  forgotten once another tab comes (`useExpandedVisit()`).
- **Nothing with an effect goes in the argument of `useRef()` or `useState()`**: it runs at every drawing, and the workspace
  that is leaving is drawn once more. An initialiser function runs at the mount (`carry.ts` `useCarried()`).
- **An effect never hands on what a scroll returns**: a newer Chrome answers `scrollIntoView()` with a promise, React takes it for what
  cleans up, and the whole workspace is gone as that part leaves. The body stands in braces; the types say `void` and catch nothing.
- **A key joins the list of the keys the day it works** (`shortcuts.ts`): an action's comes from `commands.ts` by itself, any other is a row of
  `OTHER_KEYS` that names what hears it. `shortcuts.test.tsx` presses every row and every key, since a list kept by hand had come to lie. A
  divider's are pressed on a divider: the panes have rows for the same keys.
- **"?" is heard on an item and on the bar's buttons alone** (`asksForKeys()`): a printed character heard on the whole page would have to
  be one that can be turned off (WCAG 2.1.4), and in a field somebody is typing it.
- **What lies over the page is as tall as `--local-dimensions-hubv2-window`**, never `100vh`, which a phone's keyboard leaves less of:
  `Dialog.tsx` and `Popover.tsx` take it from `visibleheight.ts`, and `Menu.tsx` from the `innerHeight` it is placed by, written before it
  is measured, or its last item is under the window's end. `stylesheet.test.ts` lists every bare `100vh`.
- **An icon that points to a side says `turns`** in `commands.ts` and is drawn by `iconClass()`, and what is centred by `translateX(-50%)`
  is given `translateX(50%)` under `.dir-rtl`: core turns `left` into `right` for a page written right to left, and neither of these.
- **A text of the workspace that is cut has `text-align: left` and `unicode-bidi: plaintext`**, or a page written right to left cuts the
  start of a Latin one: a site has English words wherever the plugin has none of its own language. `stylesheet.test.ts` lists every one.
- **A list of a layer shades its foot while more is below** (one rule, after `.local-dimensions-hubv2-menu`): a phone and a Mac draw no
  scroll bar at rest. A new list joins the rule, its line under forced colours and the test's table.
- **A ground that alone says something has an edge under forced colours**, which paint no ground (the last block of the hub's part of
  `styles.css`). An outline on an item of a tree outweighs core's `[role="treeitem"][aria-expanded="true"]`, which takes it off.
- **The competency form moves a parent only when the person changed it** (`parent_change()`): it posts the parent and the
  rules it was drawn with, since core resets both parents' rules on a move. A new field the server compares goes there.
  A select's value core no longer offers arrives as no value at all: refuse it, on a create too, never read it as 0, unless
  it is the parent the form was drawn with, which nobody chose. A form that is asked for under a parent that is gone is not
  drawn (`competency_add_parent_gone`), and `mayAddUnder()` says so before.
- **A hub form queues its JavaScript in `render()`**, never in `definition_after_data()`: core has run that one before it
  collects the scripts when the form was sent, so a form drawn again after a refusal comes without them. What it draws from
  the stored record is set again there too (`redraw_parent()`).
- **The colour fields and their contrast panel are one React root** (`ColourFields.tsx`), placed by
  `local\colour_fields::lay_out()` and mounted by core's `react_autoinit` in any window: the per-file build serves it, not
  the bundle. It never sets `aria-invalid` on core's field, which would stop dynamicform from saving, and takes only its
  own id out of `aria-describedby`, which core writes in too. A field's description is an element of its own,
  `<field>_static`, and moves with it. `end_section_with()` puts the images at the end of the colours' section. A `}}` in a
  template's example closes its comment early and prints the rest.
- **What asks the server before its dialogue runs one press at a time**: `oneAtATime()` of
  `amd/src/central/question.js`, `askOnce()` in `Hub.tsx`. Every question of an AMD module goes through that module's `askDelete()` and
  `askSave()`, never core's `deleteCancelPromise()` and `saveCancelPromise()`: neither settles when its dialogue does not
  load, nor the first on Escape, the cross or a click outside, and the flag would stay up for good. A number the question
  names is asked on the press, never read from the page. Gates: `mutations/browser_pass_2026_12.conf`.
- Creating plans from a template goes under `sync_template_cohort::lock_plans()`; applying a template import under the
  site's `template_import` lock, projection included (core has no unique index on a template's name or ID number).
- **An import row that waits for a decision shows what each update would change**: the differences are in the
  fingerprint the apply step compares, so a choice made without them is a choice nobody checked. It lists every
  decision it waits for (`template_import_analyser::decisions()`), never the first alone. Once written, the row drops
  what a choice replaced (`template_import_preview::as_written()`): the projection is made before any choice, so a new
  decision takes its field out there too.
- **A dialogue that stays open after it wrote says so itself**, never in a toast alone, and `syncApply()` of
  `plans_transfer.js` alone decides whether its button is offered: while a row can be ticked. Closed before the answer,
  it has no line to write on (`sayStatus()` returns false), and only then a toast says it.
- **The Learning plans workspace reads again and never draws the pane again** (`js/esm/src/plans`): a context, a filter or a save changes its store
  (`store.ts`, pure; `useplans.ts` asks). `plans/` imports from `hubv2/`, never the other way, and never `Hub.tsx` nor React Flow (`imports.test.ts`).
  `repository.ts` alone names the services. `Workspace.tsx` draws; a decision goes in a hook or a pure file.
- **A window of that tab ends by the document's event `local_dimensions:plans-changed`**, sent by `plans_windows.js` alone, never by a callback: core's windows
  outlive the workspace that opened them. Every call of it is caught and told. `people` comes at each closing, changed or not.
- **What a template or a competency may have done to it is `plans/commands.ts`'s**, for the menu, the toolbar, the keys and the title; the toolbar has nothing that
  the menu lacks.
- **A list with no levels drags by `usetreedrag.ts`' `flat`**, never by a copy; who drags is asked of the order's own action (`RowDrag.tsx`).
- **Every change of a template's competencies in the tab is `useorder.ts`'s**: a drop, a key, the menu, the window, a removal and each Undo. A place is its two
  neighbours (`order.ts`, pure); what is pending lies over the detail (`State.ordering`, drawn by `drawnDetail()`), so the competencies are read through that and never
  from `state.detail.detail`; the order in the answer is what is drawn. No JavaScript names core's three services (`template_order_doors_test`). Gates:
  `mutations/hub_plans_competencies.conf`.
- **A button that removes a row counts one press**: the next row comes under the pointer. **Core's toast prints HTML**: a name that goes in one is escaped.
- **What a row of that tab says of courses is `plans/courses.ts` `endOf()`'s**: "No course" goes only to whom nothing can be left out, and a number that is not told (null)
  is never 0. The row's number, its list and the panel's are one: whoever reads one calls `courses.take()`. Gates: `mutations/hub_plans_courses.conf`.
- **A row under a competency has the key `<competency>/<what>` and one control**, pressed by the row's Enter; the Tab stop of that pane is `useWorkStop()`'s. Core rings the
  first child of an open treeitem that has the focus: a new tree takes that off.
- **By structure looks and does not order**: `competencyItem(detail, id, by)` says so for the menu, the keys and the drag.
- **The window that adds ends in `useadding.ts`**: one thing done, told once, undone by `order.takeBack()` with what it added and nothing else; what nobody knows offers no
  Undo, nor does what was only found in the template after a request nobody answered (`AddEnd.found`): a colleague may have added it. Only a reading of the template brings the new rows' `coursecount`. Gates: `mutations/hub_plans_adding.conf`.
- **On a narrow page a row stops over the message too**: the `scroll-margin` of `-crow`, and the room after `-rows`.
- **The whole site is a place of its own** (`wholesite` in the pane, the address and `nav`): the locked entry never is it and never writes it. An address of this
  tab that names a context and says nothing of it means the context. `keepPlace()` writes the three, after the answer.
- **A `form-select` in a row**: every flex item around it says `min-width: 0`
  (`local-dimensions-central-selectfield`), as Boost draws a select as wide as its longest option; a picker's prompt has
  at most 32 characters, as core gives the field that many digits of width. `stylesheet_markup_contract_test` holds both.
- **A string `renderCompetencySummary()` asks for is brought by `view-plan.php`**: core keeps a failed fetch for the life
  of the page, and Retry would fail for ever.
- **A new page, service, form, tab or task** goes into `tests/local/every_door_test.php` with its gate, or the suite fails.
- **A new font size, weight, space, radius or duration off the Design System's scales** fails `scale_ratchet_test`; lower
  a count when a use reaches the scale, never raise one. The same test fails on any `text-transform: uppercase`, on a shadow
  that is no elevation token, and on a focus ring whose width is not `--local-dimensions-focus-width`.
- Web services: `execute_returns()` is an allowlist; when `helper::structure_nodes()` gains a
  field, update every WS that channels it.
- **No `:has()` over the `class` or `style` attribute** in a shipped sheet: plugin CSS is on every
  page of the site, and such an argument makes Chrome recheck it on every class change anywhere.
  The close-button chip keys on the plugin pages' body classes and on `local-dimensions-modal`,
  which every plugin modal gets on its root at creation; `selector_cost_test` holds both halves.
- Forms: `require_once($CFG->libdir . '/formslib.php')`; a submit label differs from any
  section header label; editors populated through `set_data()`.
- PHPUnit: five file-scanner suites on `\basic_testcase` under `tests/local/`
  (`colour_tokens_test`, `bootstrap_markup_test`, `stylesheet_markup_contract_test`,
  `status_icons_test`, `preference_queries_test`) plus `customscss_field_styles_test`,
  `hub_javascript_guards_test`, `export_loader_script_test` and `selector_cost_test`; every arm was mutation-checked
  and a new arm must be (delete the production line, confirm the red). Test metadata (`#[CoversClass]`,
  `#[CoversMethod]`, `#[DataProvider]`) is in attributes on main (5.3) and in docblocks on the
  `MOODLE_405/501/502_STABLE` branches.
- Behat: step definitions are site-global, and a step worded like `block_dimensions`' kills
  both suites; the two plugins' colour-mode steps diverge on purpose (table in the long form).
  `colour_mode.feature` sets `themedesignermode` (Behat restores the compiled theme CSS around
  runs) and asserts relative invariants, with the dark palette detected at runtime. Locator
  rules in the fleet file; a hover-revealed helper whose `aria-label` embeds the row name steals
  name-based clicks, so it sits after the main control in the DOM. Long form: "Behat (JS)".
- **Behat in the Learning plans tab**: a row is `"X" "local_dimensions > Plan template"` or `"Y" "local_dimensions > Template competency"`, what is
  open over the page `"Actions of X" "local_dimensions > Hub menu"` or `"..." "local_dimensions > Hub popover"` (`get_exact_named_selectors()`).
  `I open the learning plan template "X"` waits for the middle, which answers to nothing while another template is read. The panel starts hidden when the
  workspace is under 1,180 px, and the admin's block drawer takes 300 of them: a scenario that reads the panel sets the window to 1800x1000. Hover a row before
  its *Actions of*, and press what stands above it first: the browser brings the hovered row to the window's top.
- Hub front end: ESM, zero YUI; autocomplete enhanced on `ModalEvents.shown`; `form-select`,
  never `custom-select`; `data-bs-toggle` alone (`bootstrap_markup_test` refuses `data-toggle`);
  toasts from a modal go to a region in the modal body; `flashRow()` for in-place changes;
  `pane.dataset` seeded from the server-rendered value; `array_flip([5])` makes
  `!empty($map[5])` false, test membership with `isset`.
- **Theme sheets.** Core loads `styles_<theme>.css` for every theme in the active chain, base first:
  `styles_boost.css` holds what is true of Boost's page structure (the hero starts at `#page`'s top),
  `styles_boost_union.css` Boost Union's deltas (a smart menu without a menu bar adds 40px to `#page`;
  `boost_union_sheet_test`), each other `styles_<theme>.css` its theme's. `#page` animates its margin
  (0.2s): measure it with the transition off.
- **Filter line** (both learner views; `moodle-dev/docs/filter-line/CONTRACT.md`):
  `amd/src/filter_line.js` presents and folds, the page module (`accordion`, `competency_view`)
  filters and answers `countFor`/`items`; every hook is a data attribute of
  `templates/filter_line.mustache`, pinned by `filter_line_markup_test` and
  `filter_line_source_test`; gates in `mutations/gates.conf`. A change of layout caused by a press waits for its click
  (`afterPress()`). Its code is written to travel to the
  405/501/502 branches: no 8.3-only syntax, plugin-owned class names, no Bootstrap data-API.
- The 4.5 compatibility code exists only on `MOODLE_405_STABLE` (and, dead, on 501 and 502): the
  Bootstrap 4 utility polyfill at the tail of `styles.css`, gated on `body.local-dimensions-bs4`;
  `local\bootstrap`, which adds that body class; both `data-toggle` spellings; the
  `bootstrap_compat_test` arms that hold them; `enrolment_provider::UNLISTED_MIN_BRANCH`. A fix
  cherry-picked there keeps them (`docs/moodle-53-branch-plan.md`, S5).
- The 5.3 line (`main`) uses PHP 8.3 constructs the other branches cannot parse or do not need:
  `#[\Override]` on every method that overrides a core or plugin method (never on `execute*` of an
  `external_api` class, which core does not declare), typed class constants, readonly value
  objects. A cherry-pick to 502, 501 or 405 drops them (S5 of `docs/moodle-53-branch-plan.md`).

## MDL Shield reviews

Manual only (`!mdlshield review` / `review full`, by the owner), 100 reviews a month shared by
every repo, 3,000 effective lines soft limit (`mdl mdlshield size`). Config and context read
from `main` only, so `moodle.versions: ["5.3"]`: review the change on `main`, never its
cherry-picks; `fail_on.severity: high`. Ask for a review early on any change touching plan access, the two
card services, the hub's web services or the custom SCSS field, after the `security-diff-read`
skill. Rules and reasons: fleet file, "MDL Shield reviews".

## When in doubt

Follow the patterns in existing files; the codebase is internally consistent. If a new file
matches no existing shape, re-examine the approach.
