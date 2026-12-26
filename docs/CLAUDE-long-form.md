# Claude instructions for `local_dimensions`

This file is auto-loaded as context whenever Claude works in this plugin's
directory tree. It captures the **Moodle development standards** this plugin
follows so future edits stay in the same style and pass CI on the first try.
The conventions are shared with the sibling plugins `block_feedback_tracker`
and `local_profilefield_repeatable`; this file keeps only what is true here.

Plugin context: a Moodle **local** plugin ("Competency Dimensions") that
extends core competencies and learning plan templates with custom fields and
renders two learner-facing views — **Competency tracker** (course-card grid)
and **Full plan overview** (expandable accordion) — plus a draggable "Return
to Plan" FAB. It defines **no database tables of its own**: all data lives in
core competency tables and `customfield_data`. Supports Moodle **4.5 through
5.2** (`$plugin->requires = 2024100700`, `$plugin->supported = [405, 502]`).
CI is the **moodle-an-hochschulen/moodle-workflows** reusable workflow, called
once per supported branch in `.github/workflows/ci.yml` (5.02 full PHP × DB
matrix; 5.01/5.00/4.05 one-DB-only) — **update those calls when `supported`
changes**. Development happens on Moodle 5.1.

## Agent orchestration budget (fleet rule, repeated here on purpose)

Section 6 of `~/dev/CLAUDE.md` (`moodle-dev/CLAUDE.fleet.md`) is the authority and
says why. This short copy reaches sessions that do not load that file: cloud
sessions and checkouts outside `~/dev`. Every subagent gets the model and effort of
its role, and none runs on the session model (Fable).

| Role | model | effort | agent |
|---|---|---|---|
| Mechanical sweeps, greps, renames, stale-reference checks | `sonnet` | `medium` | `fleet-sweeper` |
| Readers, verifiers, refuters, graders, measurers | `sonnet` | `high` | `fleet-reader` |
| Well-scoped implementation: a bug whose cause is established, a feature whose design is settled, a task with a written recipe, tests against a stated contract | `sonnet` | `high` | `fleet-fixer` |
| Non-trivial implementation and its fixers: open design, several files, long tasks | `opus` | `xhigh` | `fleet-implementer` |
| Consolidators, critics, estimators, ADR and documentation drafters | `opus` | `xhigh` | `fleet-synthesist` |

- Launch the `Agent` tool with `subagent_type: "fleet-*"`; the tool has no `effort`
  parameter, so the role's effort comes from that definition (`mdl claude-setup`
  installs them). Where they are not installed, pass `model`.
- Set `model` and `effort` on every Workflow `agent()`. Never `xhigh` or `max` on
  Sonnet.
- A subagent that changes code runs the gate its prompt names and reports the
  command with its counts.
- Workflows run only on the user's opt-in, and stay under 10 agents.

## Commands

The plugin repo is `~/dev/moodle-local_dimensions` and is **bind-mounted** into every
stack its `$plugin->supported` range admits (m405, m501, m502) per the fleet manifest
`~/dev/moodle-dev/plugins.conf`: one edit is live in every Moodle version at once, no
clone inside a checkout, no rsync. Everything runs through the fleet's `mdl` CLI
(`~/dev/moodle-dev/bin`, on PATH in interactive shells; use the absolute path from an
agent's Bash), and git runs from this directory (or `git -C`). `git fetch && git pull`
before starting so you don't build on a stale base.

### In a Claude Code cloud session

A cloud session has none of the above: no `mdl`, no stacks, no `~/dev/CLAUDE.md` (the fleet rules
live in the owner's `moodle-dev` repo). The cloud environment's setup script, versioned as
`moodle-dev/cloud/setup.sh`, installs `moodle-plugin-ci` and the `mpci` runner instead: run `mpci`
from this directory for every gate on the highest branch, `mpci --branch MOODLE_405_STABLE` for the
lowest, and `mpci --reuse --only phpunit --filter <test>` while iterating. It cannot run Behat, PHP
8.4 or MariaDB, so the owner still runs `mdl ci moodle-local_dimensions --matrix --behat` before a
merge: push a branch, open the pull request, and leave the merge to them. Rebuild `amd/build` with
Moodle's own grunt inside the `mpci` install (`cd /tmp/mpci/<branch>/moodle && npx grunt amd
--root=<the plugin path>`), never by hand. If `which mpci` prints nothing, the session was resumed on
a container that skipped the setup script: attach `moodle-dev` and run `bash cloud/setup.sh` from it.
The last handoff, `docs/superpowers/plans/2026-09-25-tracker-describes-owner.md`, is implemented; of its
"Left open on purpose" list only M19 (4.5 only, heals itself) and the two items outside this plugin remain.

### Building JavaScript assets (required before committing JS)

`mdl grunt m501 local/dimensions` rebuilds `amd/build/*.min.js` + `.map` in a node
container pinned to the version Moodle expects; never hand-edit minified output.
`amd/build/**` is **tracked in git**: every `amd/src` edit ships its rebuilt output in the
same commit, plus a `version.php` bump so the cache revision changes. **`cachejs = false` does not
serve `amd/src`.** It only stops Moodle caching and bundling; `lib/requirejs.php` still loads
`amd/build/<module>.min.js` (reading `amd/src` only when the `.map` beside it is missing), identically
on 4.5, 5.1, 5.2 and 5.3-dev. An `amd/src` edit therefore reaches the page only after
`mdl grunt m501 local/dimensions`. Measured on m502 on 2026-09-13: a mutation made in `amd/src` alone
changed nothing until the rebuild, so a JS mutation test that skips `grunt` silently tests the old build.

### Gates (run locally before pushing)

```sh
mdl ci moodle-local_dimensions --only phpcs,phpdoc,mustache,grunt   # static pass, one leg
mdl ci moodle-local_dimensions --matrix --behat                     # every leg GitHub runs
mdl phpunit m501 local_dimensions                                   # or a path: local/dimensions/tests/...
mdl behat m501 /var/www/html/public/local/dimensions/tests/behat/<x>.feature   # absolute container path
```

CI runs `phpcs --max-warnings 0`, `phpdoc --max-warnings 0` and `grunt --max-lint-warnings 0`
(eslint plus stylelint on Moodle's own config), so **every warning fails the build**. The
stylelint rules that bite: `declaration-no-important` (never `!important`; own the property
in a plugin class instead of fighting a Bootstrap utility), `csstree/validator` (rejects
`clamp()`/`min()`/`max()` in every length-valued property; use plain `height` +
`min-height`/`max-height` pairs, `calc()` and grid `minmax()` are fine) and
`time-min-milliseconds: 100` (a transition under 100ms is an error). A `version.php` bump
stales the stacks' test sites: `mdl phpunit-init <stack>` / `mdl behat-init <stack>` first.
Behind the corporate proxy, containers created off-network need
`mdl down <stack> && mdl up <stack>` before Behat works (see `moodle-dev/CLAUDE.md`). The
5.02 CI legs cannot install locally there (esm.sh through undici); GitHub runs them.

### Test deploy / dev loop

Deployment is a **manual zip install** on a test server, produced by `git archive`
from the plugin clone. `git archive` packages a **commit** (a tree), never the
working tree — so commit first; uncommitted edits never enter the zip.

To test local work **before it is pushed**, archive `HEAD` (the current branch
tip, pushed or not); name the zip `moodle-<component>-<version>-<shortSHA>.zip`
— here `moodle-local_dimensions-<version>-<shortSHA>.zip`.

Two parts of that command name different things and must not be conflated:

- The **filename** carries the frankenstyle component with a `moodle-` prefix,
  matching the GitHub repo name. This matters because `local_dimensions`,
  `block_dimensions` and `aiplacement_dimensions` all install into a folder
  called `dimensions` — under the older `dimensions-<version>-<sha>.zip` naming
  their zips collided in `~/Downloads` and none of them said which plugin it was.
- The **`--prefix`** is the *install directory*, which is the component with its
  type stripped (`${comp#*_}`). All three dimensions plugins share `dimensions/`.
  Moodle validates this one; getting it wrong makes it refuse the zip.

The short SHA is **required**, not optional: the `version.php` version is frozen
(many slices share one version number), so the version alone can't tell two
builds apart — the commit SHA is what does.

The snippet is plugin-agnostic; run it from any plugin clone:

```sh
comp=$(grep -oE "\$plugin->component[[:space:]]*=[[:space:]]*'[^']+'" version.php \
  | grep -oE "'[^']+'" | tr -d "'")
ver=$(grep -oE '\$plugin->version[[:space:]]*=[[:space:]]*[0-9]+' version.php | grep -oE '[0-9]+')
sha=$(git rev-parse --short HEAD)
git archive --format=zip --prefix="${comp#*_}/" HEAD -o ~/Downloads/moodle-$comp-$ver-$sha.zip
```

To package the **published** state instead, `git fetch origin` first and archive
`origin/main` in place of `HEAD` (and read the SHA from `origin/main`) — the fetch
is only needed there, to refresh the remote ref `origin/main` resolves to. For the JS dev loop, turning off *Site admin →
Appearance → AJAX and Javascript → Cache Javascript* (`cachejs`) stops Moodle caching the bundle,
but it still serves `amd/build`:
rebuild with `mdl grunt` after each `amd/src` edit, then reload (see "Building JavaScript assets").

## CI gating

`moodle-plugin-ci install` runs per job. The **static leg** gates on: `phplint`,
`phpmd` (informational), `phpcs --max-warnings 0` (**warnings fail**),
`phpdoc --max-warnings 0`, a development-leftover checker that fails on stray
to-do markers / merge-conflict markers in **any** file (docs included — never
write those tokens literally), `validate`, `savepoints`, `mustache`, and
`grunt --max-lint-warnings 0` (incl. stylelint). **Runtime legs** run PHPUnit
(`--fail-on-warning`) and Behat on every PHP × DB combination.
`.moodle-plugin-ci.yml` filters `node_modules`/`vendor` from the scan.

Every gate runs locally through the fleet's `mdl ci moodle-local_dimensions`
(`--only phpcs,phpdoc,mustache,grunt` for the static pass, `--matrix --behat`
before a push) and `mdl phpunit <stack> local_dimensions`; the rules below are
what to pre-empt at write time so the first run is green.

**Every job checks out `block_dimensions` under `plugin-dependencies`, and a test enforces that
it keeps doing so.** The two plugins share one colour-token contract under two frankenstyle
prefixes, and `colour_tokens_test::test_token_block_is_identical_to_the_sibling` compares the
blocks declaration by declaration — without the checkout it **skips**, and a skip nobody notices
is how a cross-repo lock quietly stops running, so `test_ci_checks_out_the_family_sibling` reads
`ci.yml` and fails the build for any job that drops the line. It is not a runtime dependency:
neither plugin declares the other in `$plugin->dependencies` and each installs standalone. Note
the asymmetry with the other entry there — `enrol_apply` declares `$plugin->supported = [501, 502]`
so it must **not** appear on the 4.05 job, while `block_dimensions` declares `[405, 502]` and
appears on all three.

## MDL Shield reviews

Pull request reviews by MDL Shield are **manual only**. Comment `!mdlshield review` (what is
new since the last review) or `!mdlshield review full` (the whole pull request) on a pull
request; the commands work for the repository owner and the `trusted_users` of
`.mdlshield/config.yml`, and a forced command ignores the filters and a draft's silence.
Nothing runs on its own because `include.branches` names a branch no pull request targets
(a non-empty include list is a requirement; an empty one was measured NOT to stop automatic
reviews).

- **A review is a counted resource, so ask for one on purpose.** The monthly quota is shared by every
  repository, and only a completed review uses one. The owner posts the command; a session never
  does without being told to for that pull request. Keep a pull request at or under **3,000 effective
  changed lines** (additions plus deletions after `exclude.paths`; the limit is MDL Shield's own
  and 12,000 is the hard one, forced reviews included): `mdl mdlshield size <repo-dir>` estimates it.
  One `review full` per pull request, after the local matrix is green. The rule and its reasons are
  in the fleet CLAUDE.md (section 4, "MDL Shield review budget").

- `.mdlshield/config.yml` and `.mdlshield/context.md` are read **from the default branch
  only** (`main`), so a pull request cannot change the rules that judge it. Both are
  `export-ignore`d and never reach the release zip. The file overrides the website for each
  key it names; an invalid file stops reviews for the repository until it is fixed, and an
  unknown key only raises a warning on the summary comment.
- **One Moodle version per repository.** There is no per-branch mapping, so the file pins
  `moodle.versions: ["5.2"]`, the highest supported core, although the plugin also runs on
  4.5 and 5.1. Read a finding about a core API on the older branches with that in mind.
- `fail_on.severity` is `high`: the check fails on an open finding at or above it. Code
  quality findings never block, only security findings do.
- The context file is project knowledge that **influences** the reviewer and is not a
  filter. Keep it in step with the code it states: capabilities, the web service count and
  the two name spellings. The website's own review context is replaced entirely by this
  file, not merged.
- On the website the repository still needs *Enable pull request reviews* and a granted
  preview access; the file cannot do either.

## Code layout

```
settings.php                 Admin tree — added under the 'competencies' admin
                             category (not 'localplugins'), gated on
                             get_config('core_competency', 'enabled'); only the
                             settings page and the two custom-field definition
                             pages sit behind $hassiteconfig — the hub page is
                             gated by its own capability at the system context
lib.php                      Procedural hooks + SCSS injection
styles.css                   A :root block (5 motion/loading tokens), a body
                             block (34 colour tokens), ONE activation rule
                             with body as its subject, one inert
                             prefers-color-scheme block, then the components,
                             then the Bootstrap 4 polyfill at the tail
version.php                  component / version / requires / supported
view-plan.php                Learner views (plan overview / competency tracker)
view-competency.php          Single-competency detail view
central.php                  The Competency hub (Structure / Learning plans /
                             Frameworks tabs — the whole admin surface). Two
                             entries: the admin tree (admin_externalpage_setup,
                             remembered context, 'self' listing) and a course
                             category's More menu via pagecontextid (tool_lp's
                             page setup, locked to the category, 'children'
                             listing, never written to the preference) — see
                             docs/superpowers/specs/2026-09-02-central-category-context-design.md
customfield*.php             Custom field config landing pages (core field defs)
classes/
  hook_callbacks.php         before_footer_html_generation → Return FAB
  helper.php                 Custom-field provisioning + return-context + queries
  observer.php               core_competency event observers (cache + cleanup)
  calculator.php             Real-time course/section progress
  constants.php              CFIELD_* shortnames + shared constants
  *_cache.php                MUC loader wrappers (template/competency metadata, plan_trail);
                             template_course_cache keeps its name and stores nothing
  scss_manager.php           Per-template/competency SCSS compile + cache
  picture_manager.php        Card image handling (builtin vs customfield_picture)
  chip_filters.php           Custom-field-driven chip filter model
  admin/                     setting_iconpicker (AJAX FontAwesome picker)
  customfield/               competency_handler + lp_handler (two CF areas)
  event/                     Audit events (cohort links/roles, customfields,
                             course/module links, duplication)
  external/                  Web-service functions (one class each)
  form/                      dynamic_form subclasses (competency/template/framework)
  local/                     plan_status, bootstrap, colour_mode (dark-mode
                             attribute names — constants only) and other value
                             helpers
  output/                    Renderables: learner (view_*_page) + hub
                             (central/, dynamictabs/ tab classes)
  task/                      Adhoc tasks (cohort role + template cohort sync)
  privacy/                   Preference-only provider (metadata\provider +
                             user_preference_provider) — no tables, no delete
                             or context providers: core_user owns preference
                             deletion (user/classes/privacy/provider.php)
  reportbuilder/             Datasources + entities (competencies, plans)
db/                          access, caches, events, hooks, services, install,
                             upgrade, uninstall  (NO install.xml — no own tables)
templates/                   Mustache (server-rendered UI)
amd/src/                     Plain AMD modules (define([], …)) — NOT Preact/React
amd/build/                   Committed minified output (grunt) — keep in sync
lang/{en,pt_br}/             English + Brazilian Portuguese, both kept in sync
docs/design-kit/             Hub design kit. tokens.html documents core's
                             palette under core's --mds-* NAMES — legitimate in
                             documentation, NEVER shipped in CSS (see below)
docs/learner-kit/            Learner-view design kit + token-migration.md, the
                             historical record of two colour migrations
tests/                       PHPUnit (observer, helper_*, local/colour_tokens_test
                             and local/bootstrap_compat_test et al) + behat/
                             (hub smoke-test .features incl. colour_mode.feature,
                             plus step definitions)
```

## Architecture gotchas

### Custom-field auto-provisioning
The plugin owns two `customfield` areas via `classes/customfield/`:
`competency_handler` and `lp_handler` (learning plan templates). Fields are
provisioned lazily: `helper::ensure_all_fields()` runs once per session from the
footer hook (guarded by `get_config('core_competency', 'enabled')`), and
`helper::ensure_custom_fields_on_setting_change()` runs from setting
`set_updatedcallback`s. Field shortnames are constants in
`classes/constants.php` (`CFIELD_*`) — reference those, never string literals.
Storage facts that bite: the both-areas fields (colors, tags, filters) reuse the
**same shortname** in the lp and competency areas — never `get_record` on
`customfield_field` by bare shortname (dml_multiple_records); scope through the
category (component+area) or the handler. Data rows carry `instanceid = <id>`
and **`itemid = 0`**; files embedded in field data are keyed by the **data row
id** (`customfield_textarea`/`value`, `customfield_picture`/`file`), not the
instance. Provisioning is serialised under a core Lock API lock and calls
`reset_configuration_cache()` after acquiring it (the plugin handlers override
`create()` as **singletons**, unlike core's per-call `create()`) — keep both
when touching `ensure_custom_fields_exist()`; neither `customfield_field` nor
`customfield_category` has a DB unique index to catch duplicates.
Both handlers resolve `can_edit()` in the **instance's own context** (the
template's, or the competency's framework's), never at the site: core filters
the rendered AND the saved fields through it, so a site-context check makes a
manager scoped to one course category see no fields and save nothing, silently.
Two mechanisms keep the create path honest, where core asks about instance 0:
`instance_form_save()` latches the id being saved, and the form calls
`set_edit_context_hint()` before rendering. Any new caller of a handler on a
create path must set the hint or the fields vanish for category managers.

### Custom-field data cleanup on delete (Moodle 5.1+)
Core destroys the instance context **before** firing `competency_deleted` /
`competency_template_deleted`, so a context-scoped `delete_instance()` cleanup
finds nothing. `observer.php` therefore sweeps `customfield_data` by instance id
+ area directly. Preserve that context-independent path when touching deletion.

### Return-to-Plan FAB (`hook_callbacks::before_footer_html_generation`)
Renders only when: feature enabled, logged-in non-guest, a course is in context,
the page is **course content** — a pagelayout **allowlist** (`course`/`incourse`,
fails closed so `secure` quiz windows, popups, `mypublic` profiles and
layout-less scripts never get the button) plus a pagetype blocklist for the
administrative core pages that ship layout `incourse` (participants, tool_lp,
`grade-*`, quiz editing…) — and a stored return context exists for that course.
Anti-loop invariant: every `view-competency.php` URL the button stores carries
`noredirect=1` (honoured in its `$willredirect` check) — keep this when touching
the redirect path. When it redirects, the destination course's stored URL
follows the same display-mode routing as the tracker's own button
(`helper::redirect_return_url()`, gated on `helper::plan_overview_is_routed()`):
the plan overview when the plan's learners are routed there, the tracker's own
URL — carrying `noredirect=1` — otherwise. Both views write contexts **only for
the plan's own user** (staff reviewing someone else's plan must not pollute
their session), and the `returncontext` session cache has a 4h defensive TTL.
The FAB is draggable; its position persists in `sessionStorage` (per-tab,
current session) — see `amd/src/return_button.js`.
**Passing every gate above does not make the button visible.** Core puts the hook's HTML inside
`#region-main`, and a course format may hide that whole subtree: `format_mtube` hides every child
of `#page` but its own `#content-wrapper` (`display: none !important`), so on its course page the
button rendered 0x0 with `display: flex` set and nothing in any log. `init()` therefore steps the
button out one ancestor at a time while `getClientRects()` is empty and stops at the first spot
where it renders — right after `#page` there. Keep it conditional: a plain `document.body` append
would move it out of the main landmark and to the end of tab order on every page, to fix one
format. The mtube corner offsets and the fullscreen `visibility` rule sit beside the FAB block in
`styles.css`; the offsets carry `:not(.editing)` like the format's own hide rule, because in editing
the format renders none of its chrome and the theme arms must keep clearing core's footer button; `visibility`, not `display`, because the inline `display` the script sets outranks
any stylesheet `display` without `!important`.
The tracker renders a **second, separate** return button of its own
(`helper::tracker_return_context`, echoed by `view-competency.php`), because the
hook cannot reach it: both learner views leave `$PAGE->pagelayout` at core's
default `base`, which the allowlist excludes. Two consequences are invariants.
**Never combine a course-content pagelayout with a course in `$PAGE->context` in a
learner view** — `get_current_course_id()` runs, and returns, before the pagelayout
check, so on the tracker (no course in context) the hook exits there regardless of
layout; it is that check, not the layout alone, that keeps it off the tracker today.
Both conditions together would render a second FAB sharing the fixed DOM id
`local-dimensions-return-fab`, and the tracker would become a destination for
itself. And **never add `related` to the tracker's `$PAGE->set_url`** — the
related-competency pill sets it to suppress the tracker's button in the new tab it
opens, and leaking it into the cached URL would suppress the button on the way back
from a course too. The course FAB's label is derived from the cached URL
(`helper::return_destination_kind`), so a context pointing at the tracker reads
"Return to competency"; keep the mapping a literal `match`, since the string
checker cannot verify a constructed identifier.
The tracker's button is further gated on `helper::plan_overview_is_routed()`: it
only appears when the plan overview is a page this learner is actually routed to.
`block_dimensions` routes learners by the plan's display mode — `DISPLAYMODE_PLAN`
yields a plan card leading to the overview, anything else (including a template
that never set the field) yields competency cards leading straight to the
tracker — and in competency-card mode the tracker *is* the learner's root, so
offering the overview from there would be offering a page they are never routed
to. This plugin owns the *value* (the `local_dimensions_displaymode` template
custom field) but `block_dimensions` owns the *routing*, so
`plan_overview_is_routed()` must keep agreeing with that plugin's
`dataset_provider::resolve_plan_display_context()`: no template means plan mode, a
template without the field means competency mode. If the two plugins' defaults
ever drift apart, the button lies again.

### Course category deletion (`classes/local/category_lifecycle.php`)
Core's `delete_full()` / `delete_move()` know nothing about competency data and would leave
frameworks and templates pointing at a deleted context. `lib.php` answers all five callbacks
core offers (`get_course_category_contents`, `can_course_category_delete`,
`pre_course_category_delete`, `can_course_category_delete_move`,
`pre_course_category_delete_move`) through that class: withhold and refuse "delete all" while
anything is in use (`competency::can_all_be_deleted()`, linked plans), delete the rest through
the competency API, re-home on "move contents" with one UPDATE per table the way core moves
cohorts (the persistents refuse a context change by validation, so neither the API nor
`update()` can do it). The callbacks are discovered by `get_plugins_with_function()`, cached per
`allversionshash`: adding one needs a `version.php` bump or it never runs. Deleting and moving
touch only the category's own context per call (`delete_full()` calls back for each child,
`delete_move()` moves children whole), but the in-use check (`can_delete_contents()` /
`inuse_in_tree()`) reads the whole subtree, because `delete_full()` runs the parent's callback,
which deletes, before any child's can refuse.

### A completed plan reads the frozen archive, not the live ratings

`plan_trail_cache::get_trail_data()` takes the plan's completeness as its fourth
argument. When it is true the query reads `{competency_usercompplan}` - the copy
`api::complete_plan()` writes at completion, keyed by plan id - for both the competency
list and the ratings, instead of the template's or plan's own competencies and the live
`{competency_usercomp}`; that is the list `plan::get_competencies()` returns for the same
status, in `user_competency_plan::list_competencies()`'s order. Reading live on a completed
plan makes the card disagree with core's own plan page about a plan that closed months ago
(competencies added to the template later appear, removed ones vanish), and neither page is
obviously the wrong one when they differ.

Two details are load-bearing. The archive query is scoped to the plan being read
(`ucp.planid`), because the same competency can be archived under several plans of the
same learner. And the two readings are cached under different keys (`_c` suffix), because
a plan completed mid-session would otherwise keep serving the live trail it cached minutes
earlier; `invalidate_plan()` and `invalidate_user()` delete both spellings.

The only caller is `block_dimensions`' plan card, and the argument defaults to false,
so an older sibling keeps working unchanged. `tests/plan_trail_cache_test.php` holds
it, mutation spec in the session record.

### Caches and invalidation
`observer.php` invalidates the metadata/trail caches on the relevant
`core\event\competency_*` events. When you add a query that reads cached
metadata, add the matching invalidation to the observer rather than relying on
the defensive TTL alone.

### Audit events (`classes/event/`)
The hub logs decisions core never does (cohort attach/detach, cohort-role
rules, customfield value changes, course/module links, duplication). Events
need **no registration** (`db/events.php` is observers-only); `objecttable`
over a core table is legal (mod_quiz precedent) but then `objectid` is
required — fetch link rows **before** deleting them. Core APIs that return
`false` on the idempotent duplicate path (`create_cohort_role_assignment`,
`add_competency_to_template`) must not reach a trigger's `->get()`. The two
`*_customfields_updated` events fire from the `instance_form_save()` override
in both handlers (covers modals, WSes, observer repost, CSV import — new
handler writes are auto-logged) and diff **effective** values via
`get_value()`, redacting textarea bodies to `'(updated)'`. In PHPUnit, core
refuses a module link unless the competency is on the course first.

### Learner view events (`classes/local/view_events.php`, `accordion.js`)
The learner pages log **core's** view events, the ones `tool_lp`'s pages log; the plugin defines
none of its own. `view-plan.php` logs `competency_plan_viewed` and `view-competency.php` logs the
competency view, both before `$OUTPUT->header()`. The tracker logs after its single-course redirect
and skips a related competency outside the plan. Core has **two** competency-in-plan events and
refuses the wrong one: `user_competency_plan_viewed` for a completed plan, `user_competency_viewed_in_plan`
for every other status. `api::user_competency_plan_viewed` called on an active plan does not throw
the `coding_exception` its code suggests. It fails earlier, with `dml_missing_record_exception` on
user id 0. The accordion's detail is lazy, so its view is logged from JS in `logCompetencyView()`.
That call goes through core's own web services, chained **after** the summary renders and never in
the parallel batch, so it cannot race `get_plan_competency()`'s insert of a missing user competency
row. It runs **once per (plan, competency) per page load** through `loggedViews`, which must stay
separate from the data cache (next section): a review request forgets a competency's data and its next
render fetches again, so a log tied to fetches would count that as a second view.
Its failures go to `Log.debug` only. `summary_view_logging_contract_test` pins the two summary fields
the JS reads (`plan.iscompleted`, `plan.userid`) and the two service names it sends. The Behat log-count
steps **poll**, because `core/ajax` registers no pending-JS token and the log store writes at request
end.

### Competency detail data (`accordion.js`)
Three maps answer three different questions, and none of them may absorb another.
- **`detailPanes`** (competency id → pane element) records which DOM pane holds a competency's detail,
  rendered or on its way. It describes the DOM. `tearDownAccordionPanes()` clears it on every layout
  switch, and every modal open or pager step builds a fresh cloned pane that replaces the entry. A pane
  no longer listed receives nothing, so a torn-down pane never regains the rendered ids that the
  one-surface invariant forbids. **The check runs twice**: when the data arrives, and again inside
  `renderCompetencySummary()` once its ~90 strings arrive, because that `Str.get_strings` call is a
  network round trip of its own on a cold string cache, and a layout switch can land during either.
  No test holds either check, because both close a timing race.
- **`competencyData`** ((plan, competency) → promise of `[summary, courses]`) holds what was fetched,
  for the page's life. Re-rendering a pane never calls `local_dimensions_get_user_competency_summary_in_plan`
  or `local_dimensions_get_competency_courses` again. A failed fetch is forgotten so the next open retries.
  **The one action on the page that changes that data is `core_competency_user_competency_request_review`,
  which forgets the entry on success.** Add any new in-detail action that writes competency state to
  that list, or the next pane shows the state from before it. A rating or course completion made
  elsewhere shows on the next page load, which is what an expanded list pane always did.
- **`ruleData`** does the same for `local_dimensions_get_competency_rule_data`. Whether a rules pane has
  asked is marked on the pane (`data-rules-requested`). Before 2026-09-14 that marker was a page-wide
  Set, so every rules pane built after the first stayed on its spinner.

Measured on m502 with a Behat walk (list: open A; grid: A, B, C, B, A, reopen C; list: A): the summary
and course services went from 8 calls each to 3, and the rules tab of the rebuilt list pane filled in.
The count came from the webserver's access log: `docker logs <stack>-webserver-1`, requests whose
`service.php?...info=<method>` carries a `view-plan.php` referer. `view_plan_detail_cache.feature`
asserts the counts in the browser, with the step "the page should have called the :methodname web
service :count time(s)", which reads resource timing entries. That step counts per method, not per
competency, because the arguments travel in the request body.

### Competency detail access (`candetail`)
Core reads a plan through `plan::can_read()`. For a draft, waiting-for-review or in-review plan that check
accepts the **draft** capabilities (`planviewdraft`, `planviewowndraft`, the `planmanage*draft` pair).
Every competency detail in the accordion and the grid goes through `api::get_plan_competency()`, which
checks `user_competency::can_read_user()`: `usercompetencyview` OR the **non-draft**
`plan::can_read_user()`. That check never consults the draft capabilities. A custom reviewer role holding
only `planviewdraft` therefore reads the plan overview and its list while core refuses it every detail.
`view_plan_summary_page` exports `candetail` from that exact check. When it is false the template renders
each header as a plain `div` and omits the `competency-content-{id}` region. The `div` keeps the
`local-dimensions-accordion-toggle` class for layout, but has no `aria-controls` and no chevron. The row
gets `local-dimensions-nodetail`, and one notice explains why.

**No JS knows about the flag.** The accordion's toggle handler returns when `aria-controls` resolves to
nothing. `openDetailModal()` returns before `Modal.create()` when the detail region is missing, and that
early return is the only thing stopping a nodetail grid card from opening an empty dialogue. The
`@javascript` scenario in `view_plan_detail_access.feature` holds it; keep both paths intact when touching
either. `view_events::competency_viewed_in_plan()` skips logging for the same viewer. Default archetypes
never reach this, since a manager holds every capability involved. The mutation spec is
`mutations/detail_access.conf`.

### Reading a plan (`plan_access`)
Both learner pages read their plan through `classes/local/plan_access.php`. **Never wrap `api::read_plan()`
in a `catch (\Exception)` that reports `invalidplan`**; that shape was the defect. It told a learner refused
their own draft, waiting-for-review or in-review plan that the plan did not exist, because no default
archetype holds `planviewowndraft`. It told an administrator the same thing when competencies were turned
off. Only a `dml_missing_record_exception` means there is no plan: it comes from the plan row for an unknown
id, and from `context_user::instance(0)` for an id below 1, which `core_competency\persistent` never loads.
Every other failure must surface as core's own error, the way `admin/tool/lp/plan.php` shows it.
Behat cannot assert on an exception page, so the refusals are pinned in `tests/local/plan_access_test.php`,
and the mutation spec is `mutations/plan_access.conf`.

**Reading a plan says nothing about a competency id.** `plan_access::competency_scope()` decides which
competencies a plan reaches, and `view-competency.php`, `get_competency_rule_data` and
`get_competency_courses` all ask it before reading anything about the competency: the plan's own (the
archive for a completed plan); a related competency only when `showrelated` AND `showrelatedlink` resolve
on for the template and the viewer has `competencyview` in its context (core's check before listing
related competencies); a direct child of a rule-bearing plan competency, because the Rules tab links there.
Outside the plan the enrolment-filter cascade skips the template (competency -> site). Specs:
`mutations/sec_scope.conf`, `mutations/sec_courses.conf`.

**Reading a plan says nothing about its owner either.** The tracker describes the plan OWNER, as the
accordion does (`get_competency_courses`): the course list's enrolment filter, section progress,
restrictions, completion and card shape are the owner's; whether a card opens, its lock date, enrol and
pending state are the viewer's (`calculator::get_course_section_progress($courseid, $ownerid)`,
`calculator::is_locked_for_viewer()`: the viewer's active enrolment, whatever its role, on every card). `read_plan()` accepts `planviewdraft` alone on a draft plan, which grants
nothing about the learner, so `view-competency.php` and the accordion's `get_competency_courses` also ask
`plan_access::require_owner_readable()` (`user_competency::can_read_user()`, what
`api::get_plan_competency()` asks) before describing the owner; `get_competency_rule_data` asks the same
inline. Every place that describes a plan owner to someone else goes through one of them.
The two card services (`get_course_progress`, `get_courses_completion_status`) take optional `planid` and
`competencyid`: with a plan they go through `plan_access::tracker_courses()` (read_plan, owner readable,
competency in scope, each course readable by the viewer AND linked to that competency, else the same
unavailable row as an unreadable course); without one they describe the caller as before. The redirect,
the return context and the view log stay the viewer's. Specs: `mutations/followups_T1.conf`,
`mutations/followups_T2.conf`.

### The cards' enrolment state (`local\enrolment_provider`, stage 5c of the enrolment matrix)

The design record is `moodle-dev/docs/enrolment-status-matrix/` (decisions D1-D8, the owner's answers of
2026-10-06, `cards/dimensions.md`, the mockup). What the code rests on:

- **The rule lives in local_unlistedcourses, never here.** `enrolment_provider::get()` returns
  `enrolment_provider_core` (the rule this plugin always had, FROZEN: an enrolment start date, a pending
  enrol_apply application, a self or apply route, all calculator predicates) or, when the
  `useunlistedcourses` setting is a stored `'1'` AND `unlisted_available()` says yes,
  `enrolment_provider_unlisted`, which only translates the plugin's `get_enrolment_state()`,
  `get_next_action()` and, for the plan accordion's list, `get_next_actions()`. Waitlisted, suspended,
  expired, free, key and conditional exist only through that plugin; adding a rule to the core provider is
  re-implementing the plugin, which the owner refused. Nothing outside the three classes knows which one runs.
- **The plugin is optional and absent from 4.5 and 5.1.** It is reached only through the string
  `UNLISTED_API`, behind `unlisted_available()` (branch >= 502 and every API method present;
  `method_exists()` autoloads and answers false with no class), and its values are mapped from LITERALS in
  `enrolment_provider_unlisted::RELATIONSHIPS` / `NEXT_ACTIONS`: a constant of a class that does not exist
  throws. `enrolment_provider_unlisted_test` holds the literals against the plugin's constants where it is
  installed, and `optional_unlistedcourses_test` fails any other reference. The settings checkbox is shown
  only where it is available, and the provider re-checks, so a stored `'1'` outlives a removed plugin.
- **Neither provider decides the lock.** A card opens on core's `is_enrolled()` (D7) whatever the provider;
  the provider is asked only about a locked card, for the current user (both rules are `$USER`-only), with
  the viewer handed in by the caller so a reviewer's card cannot ask about the owner (T1_11). A withheld
  course's row (`get_course_progress::unavailable_row()`) is the fixed none state and never reaches the
  provider (EP_19).
- **Facts, then one presenter.** A provider returns facts (`state`, `date`, `prerequisiteid`, `actionurl`,
  `routeurl`); `enrolment_state::export()` turns them into the payload both services return
  (`enrolment_state::returns()`): label, icon, family class, action, route line, every text plain. Each
  provider hands a route line only to a relationship, an offer being its own way in
  (`enrolment_provider_test::test_only_a_relationship_keeps_a_route_line`).
  The labels are the theme's (`category_state_*`), so a state reads the same on every card of the site.
- **The two cards render the same payload.** The tracker's overlay keeps its frame and swaps its contents
  (`progress_card_body.mustache`); `competency_view.js` lets learn-more mode, the admin's icon and the
  start date dress the none state only. The plan accordion (`accordion.js`) links only an enrolled card;
  any other state dims the image and carries its action as a link of its own, learn-more mode lending the
  course page to the none state.
- **Colours are aliases.** `--local-dimensions-state-*` live in a second bare `body` rule, each one a
  `var()` of a family token, because the token block is the 34-token contract shared with block_dimensions;
  `colour_tokens_test::test_state_tokens_alias_the_families_and_clear_their_floor` holds the aliases and
  the contrast of every painted pair, and the inset scanner reads a state token through its alias.
- **What `mdl ci` cannot run.** local_unlistedcourses is not installed there, so the real-plugin tests skip
  (`enrolment_provider_unlisted_test`'s last two, and the plugin half of
  `enrolment_provider_test::test_availability_follows_the_plugin_and_the_branch`): run the full suite on a
  5.2 stack that mounts it before merging. Specs: `mutations/enrolment_provider.conf` (`--fast`, both
  database families) and `mutations/enrolment_provider_stack.conf` (stack mode, with the plugin).

## Colour tokens and dark mode

**The plugin does not own a palette.** `styles.css` declares **34 colour tokens** on
`body` (a theme may redefine the `--bs-*` set there, as theme_moove does, and a `:root` block
would never see it) — `--local-dimensions-*`, byte-identical suffixes to `block_dimensions`'
`--block-dimensions-*` — and every component rule reads one. **A colour literal outside that
block fails the build.** Do not reintroduce one; do not add a per-site literal fallback at a
consumption site.

**How the chains work.** 30 of the 34 are `var(--bs-NEW, var(--BS4-OLD, #literal))`. Measured on
the running stacks: Moodle 4.5 declares **none** of these `--bs-*` names and Moodle 5.1/5.2
declare **none** of the Bootstrap 4 legacy names, so exactly one rung resolves per branch and the
literal is a safety net rather than a value the plugin expects to use. The literals are core's own
compiled 5.2 light values, so every rung of a chain means the same thing.

**Why there is almost no dark rule — read this before adding one.** Moodle 5.1/5.2 already compile
a complete `[data-bs-theme="dark"]` token block; no core theme writes the attribute before 5.3, so
on core those values are dormant, not absent. A colour written as `var(--bs-secondary-bg, #e9ecef)` is therefore
**already dark-correct with no rule of its own**: the plugin's card face *is* `--bs-body-bg`, the
same value `body`'s background uses, and the two cannot disagree because they are one value.
**Never add a dark rule for any of those 30 tokens.** Only `shadow`, `scrim` and `favourite` carry
a plugin-authored dark value — core has no equivalent for any of them — and they are the entire
contents of the one activation rule. That bound is the second, independent guarantee that this
plugin can never paint a dark surface on a light page: even if the rule fired on a branch with no
dark palette at all, the worst outcome is a deeper shadow, a darker veil and a brighter star.

**The activation rule is `body[data-bs-theme="dark"], [data-bs-theme="dark"] body`, and `body`
as its subject is load-bearing.** A bare `[data-bs-theme="dark"]` matches through **any** ancestor
at any depth, and CSS descendant combinators have no nearest-ancestor-wins rule. That is not
hypothetical: a Boost Union child theme in use sets `data-bs-theme="dark"` on the **navbar element
itself**, and `theme_boost_union` then re-pins `data-bs-theme="light"` by hand on five nested
templates (`core/moremenu`, `core/user_menu`, `theme_boost/language_menu` and the two smartmenu
children) to stop the dark scope leaking into its own submenus. With `body` as the subject the only
possible ancestor is `html`, so no nested scope can reach the plugin, while the first arm follows a
theme that writes the attribute on `<body>` (theme_moove). **`.theme-dark` and `body.dark` are not
accepted** — nothing in Moodle 4.5/5.0/5.1/5.2/5.3-dev, `theme_boost_union` has
ever emitted either.

`data-bs-theme` is written by the **host**, never by this plugin: core writes it from
`theme_boost`'s `before_html_attributes` listener plus a head script resolving `auto` with
`matchMedia`, gated behind `theme_boost/enablecolourmodes` (**default off**, and absent entirely
before 5.3). Whether a page is dark is not server-knowable, so `classes/local/colour_mode.php` is
**constants only** — `HOST_ATTRIBUTE`, `DARK`, `LIGHT` — and deliberately
exposes no `is_dark()`-style helper. Only Behat may name the attribute, because a scenario exercises
the host's side of the contract; a test fails the build if any shipped file writes it.

**No `@media (prefers-color-scheme: dark)` block.** The OS preference is the wrong signal on its own:
core treats it as an *input* to `data-bs-theme`, never as an independent trigger, so firing on it
directly would override an explicit user choice and would let the plugin be dark inside a light page.
That defect once shipped here (the WCAG contrast panel flipped from the OS preference while the page
stayed light). Until 5.3 the sheet carried an inert, opt-in block for it; on `main` (5.3 only) it was
deleted, since core resolves `auto` itself, and `colour_tokens_test::test_no_prefers_color_scheme_block`
keeps it out. `MOODLE_405_STABLE` still carries the inert block.

**Two names are transport, not tokens.** `--dimension-custombgcolor` and
`--dimension-customtextcolor` carry *admin instance data* — a colour a site chose. They are
**written by a template** (`block_dimensions`' competency card, and this plugin's own
`hero_header.mustache`) onto the element being painted, and read from there by `styles.css`. They
are never declared in the token block and never re-pointed in the dark rule, so a site's chosen
colour stays its colour in both modes and only the neutrals around the island adapt. Inside a
**branded island** nothing may read a mode token: "adapt" there means relative to the admin's
colour, not to the page — which is also why the hero's photo overlays and the glass chips
composited over an admin colour stay literals, under a named exemption.

**Usage rules the tokens cannot enforce by themselves** (all measured, all with a test):
`surface-inset` is a platter a control sits **in**, not a ground for coloured ink — in dark,
`accent` and `brand-ink` are 4.50:1 on it and `danger-ink` 4.20:1. `ink-faint` is for
inactive-control text and placeholders only (3.07:1 on `surface-inset` in **light**, riding WCAG
1.4.3's incidental exception); never a border, fill or icon. `brand-fill` is a solid fill under
`on-brand-fill` and nothing else — `--bs-primary` does not flip. Meaning rides `-ink` / `-tint` /
`-edge`, which is what core's own `.alert-*` is built from.

**Focus is one converged indicator: `outline: 2px solid var(--local-dimensions-focus-ring)` with
`outline-offset: 2px`.** The ring chains `--bs-emphasis-color`, **not** `--bs-focus-ring-color`:
core's own focus colour does not flip (measured, the same rgba in both modes, 1.02:1 on the dark
page), and a 3:1 obligation cannot be delegated to a colour the site owner picks either
(`--bs-link-color` is 2.33:1 on the fleet theme's dark card). Never draw a focus ring in the brand
colour or in a literal, and never let a `box-shadow` be a focus indicator's only signal — Windows
High Contrast Mode renders no `box-shadow` and does not restore an author's `outline: none`.

### The enforcement suite (`tests/local/colour_tokens_test.php`)

Twenty-one arms, every one mutation-checked. Prose has failed at this repeatedly in this fleet; these
are what actually hold the design. What each pins:

- `test_no_colour_literal_outside_the_token_block` — the literal ban, **checked both ways**: an
  unexempted literal fails, and so does an exemption matching nothing, so the allow-list cannot rot
  into a blanket as rules are deleted around it.
- `test_token_block_declares_exactly_the_contract` — equality on the declaration *string*, not a
  shape regex; the terminating literal is the whole of the plugin's Moodle 4.5 behaviour.
- `test_token_suffixes_match_the_family_contract` — the parity floor, needing no sibling checkout.
- `test_token_block_is_identical_to_the_sibling` — declarations compared under a prefix sentinel,
  with a residue check so an unprefixed name cannot pass by looking the same on both sides.
- `test_ci_checks_out_the_family_sibling` — the anti-vacuity control for the one above.
- `test_dark_activation_block_assigns_only_plugin_owned_tokens` — the three-token bound.
- `test_activation_selectors_have_body_as_subject` — `body` as the subject of every activation
  selector and the absence of `.theme-dark`.
- `test_media_fallback_is_written_and_unreachable` — three independent assertions: the block
  **exists**, every selector carries the gate, and no runtime file writes the gate attribute.
- `test_no_low_contrast_ink_on_the_inset_surface` — resolves the **effective** background through a
  selector-ancestry map, so the ancestor-background / descendant-colour split cannot slip past; a
  rule with no resolvable font-size counts as normal text, never large.
- `test_declared_values_clear_their_floor` — values read **out of the stylesheet** and followed one
  hop against core's measured `--bs-*` map, in all three resolutions (5.x light, 5.x dark, 4.5).
- `test_bs4_resolution_reads_the_bootstrap4_rung` — the 4.5 resolution (`resolve_bs4()` over
  `CORE_BS4`, as in `block_dimensions`' copy) takes a chain's Bootstrap 4 rung, not its literal, and
  the literal behind each rung is that rung's 4.5 colour.
- `test_focus_indicators_survive_forced_colors` and `test_focus_ring_is_never_brand_coloured`.
- `test_admin_colours_are_never_declared_by_the_mode_layer`, `test_admin_colour_transport_is_intact`
  and `test_branded_islands_use_no_mode_token` — the branded-island contract.
- `test_plugin_never_writes_the_host_signal`.
- `test_ink_faint_is_only_inactive_text`.
- `test_every_token_read_is_declared` — the typo net. **An unresolved `var()` does not fall back to
  anything**: the whole declaration is invalid at computed-value time, so a mistyped token name is
  not a wrong colour, it is *no* colour, and every gate in the pipeline is blind to it.
- `test_favourite_state_is_not_carried_by_colour_alone` — the star swaps `fa-star` / `fa-star-o`.
- `test_icon_only_controls_are_named`.

### Two traps no gate can see

**1. The hero's admin text colour had never worked.** `styles.css` read
`--dimension-customtextcolor` five times and **nothing wrote it**, so an admin's chosen hero text
colour was inert for the life of the feature. `templates/hero_header.mustache` now emits both
custom properties on the element it paints, and `test_admin_colour_transport_is_intact` pins both
halves of the transport. Nothing else in the pipeline can see that chain: phpcs does not read
Mustache, the mustache lint validates markup rather than cross-file cascade, and stylelint never
opens a template. **Any new template-to-stylesheet custom-property transport needs a test of its own
for the same reason.**

**2. `hero_header.mustache`'s inline `background-color` must stay inside its `{{^hasbgimage}}`
guard.** Both flags are a real, designed-for simultaneous state, and the wrapper already handles it
with an overlay. Drop the guard and an opaque inline `background-color` paints over the admin's
photograph — **and it cannot be mitigated from CSS**: a class selector never outranks an inline
`style` attribute and `!important` is banned fleet-wide. A comment claiming otherwise
(`background-color: transparent; /* Override inline style background */`) was in the file and was
simply wrong. The guard's presence is asserted by the same test.

### The design kits document core's `--mds-*` names — never ship them

`docs/design-kit/tokens.html` names core's palette under `--mds-*`. That is **core's** design-system
namespace: Moodle 5.2 ships `theme/boost/scss/design-system/` defining `$mds-*`, 5.1 has no such
directory, and 5.3 LTS brings MDS React. Naming them **in documentation** is legitimate and
deliberate — it keeps the kit legible against core's own vocabulary. **Declaring them in shipped CSS
is not**, and on `:root` it squats a namespace core is actively expanding, globally. The plugin's own
motion tokens were renamed away from `--mds-*` for exactly this reason on 2026-08-06. Do not
"finish the job" by moving that block into `styles.css`. `docs/learner-kit/token-migration.md` is a
**historical** record of two migrations, not a description of the current stylesheet: its line
numbers and its "where the value lives today" column are superseded, and its header says so.

## Coding style

### File header
Every PHP file starts with the GPL block, then a file docblock with
`@package local_dimensions`, `@copyright`, `@license` (no `@author`).
Namespaced class files add `namespace local_dimensions\<sub>;`. Use
`defined('MOODLE_INTERNAL') || die();` in every file **with side-effects**
(procedural files, `db/*.php`, files with `require_once`/globals). **Omit** it in
pure namespaced single-class files (constants/enums/handlers with no
side-effects) — the sniff `moodle.Files.MoodleInternal.MoodleInternalNotNeeded`
fails the build otherwise. (This plugin's classes do not use
`declare(strict_types=1)`; match the surrounding files.)

### PHPDoc (`phpdoc --max-warnings 0`)
- Every class, method, property, constant has a `/** */` docblock; `@param`,
  `@return`, `@throws` declared explicitly even when implied by the signature.
- **`@param` array types must be plain `array`** — `local_moodlecheck` can't pair
  `$var` to its parameter when the type is a generic (`array<int,string>`) or a
  shape (`array{...}`), and reports "incomplete parameters list (error)". Put the
  shape in the description prose. `@return array{...}`/`array<…>` is fine (no var
  to pair).
- Property docblocks need `@var` even with typed properties
  (`moodle.Commenting.VariableComment.MissingVar`).

### Naming
- Classes/methods: `lower_snake_case` (Moodle, not PSR-4 PascalCase).
- Constants: `UPPER_SNAKE_CASE`. Properties: single lowercase word where possible.
- Frankenstyle prefix on globals/functions: `local_dimensions_*`.

### CodeSniffer rules that routinely bite (pre-empt at write time)
1. **Variables are lower-case only** — no camelCase/snake_case
   (`...ValidVariableName.VariableNameLowerCase`). `$courseid`, not `$courseId`.
2. **PSR-2 multi-line calls** — `(` last on its line, one arg per line, `)` on its
   own line at call indent.
3. **Inline `//` comments**: one space, capital first letter, terminal
   punctuation. Lowercase-start / version-tagged / multi-line commentary belongs
   in a `/* … */` block (`moodle.Commenting.InlineComment.*`). The same applies to
   the leftover checker — never type to-do or merge-conflict tokens literally.
4. **Operator spacing**: exactly one space around `===`/`!==`/`?`/`:` — column
   alignment with extra spaces fails (`Squiz.WhiteSpace.OperatorSpacing`).
5. **Multi-line `if`**: first expression on the line after `(`, `)` on its own
   line (`PSR12.ControlStructures.ControlStructureSpacing.*`).
6. **Line length**: hard max **180** (error), soft max **132** (warning, and the
   warning count fails `phpdoc --max-warnings 0`). Wrap long `@return` shapes.
7. **No "commented-out code"** false positives: drop trivial trailing `//`
   comments containing `=` or PHP-looking text (`Squiz.PHP.CommentedOutCode`).

phpcs has no local runner here, so rules 3 and 6 are the ones that slip through
eyeballing and fail CI. **Before pushing, grep the changed PHP for both** — every
hit is a CI failure (`phpcs --max-warnings 0`):
```sh
# soft-max 132 line length (rule 6)
awk 'length($0)>132{print FILENAME":"FNR" ("length($0)")"}' <files>
# inline // comment starting lowercase — first line of a block only; continuation
# lines whose first line is capitalised are fine (rule 3)
grep -nE '^\s*// [a-z]' <files>   # ignore the GPL header lines 5-15
```

### Dynamic string references
The string checker can't verify constructed IDs. **Don't**
`get_string('foo_' . $x, …)` — use a literal `switch`/`match` returning each
fixed key.

## Lang strings
`lang/en/local_dimensions.php` and `lang/pt_br/local_dimensions.php` are kept in
**sync** and **alphabetically sorted** (the `validate` step enforces ordering).
Conventions here: a setting uses plain keys `<key>` + `<key>_desc` (e.g.
`enablereturnbutton` / `enablereturnbutton_desc`); each cache definition has a
`cachedef_<name>`; each capability a `dimensions:<capname>` (the `local/` prefix
is dropped in the lang key). When adding a string, insert it in the correct
alphabetic slot in **both** language files. Before deleting one, grep for its key: every key the
shipped code names literally (`get_string`, `string_for_js`, `lang_string`, `{{#str}}`, and the AMD
`getString` / `{key, component}` forms) must exist in both files, and
`tests/lang_string_references_test.php` checks it. Nothing else would: `string_for_js()` looks the
key up only when the page footer is written, so a missing one shows as a developer notice on every
render of that page and in no other test.

## Web services
- Function classes under `classes/external/`, one per file, extend
  `\core_external\external_api`; `execute_parameters()` →
  `external_function_parameters`, `execute_returns()` → an external structure.
- Every read function does `validate_context()` + `require_capability()`; writes
  add an event. Register in `db/services.php` (`type` read/write, `ajax => true`)
  — **services install only on upgrade, so a new function needs a `version.php`
  bump.**
- A WS that emits localised strings must include `current_language()` in any
  cache key.
- **`execute_returns()` is an allowlist**: `clean_returnvalue` silently strips
  keys the structure doesn't declare. When a shared builder (e.g.
  `helper::structure_nodes()`) gains a field, update the returns of **every**
  WS that channels it (`browse_structure` etc.). Symptom: server-rendered rows
  carry the new data, WS-rendered ones (lazily-fetched children) don't — e.g.
  drag grips appearing only on root nodes.

## MUC caches (`db/caches.php`)
Cache **keys must avoid `:`** (unsafe in file-store paths). This plugin's keys:
`returncontext` → `course_{id}`, `*_scss` → `css_{id}`, `plan_trail` →
`{planid}_{userid}` (`_c` appended for a completed plan), `fontawesome_iconmap` →
`iconmap`, metadata caches → bare id. Most application caches use defensive TTLs +
`staticacceleration`; `returncontext` is the one session cache (per-user transient state).
**`plan_trail` is application mode on purpose**: the change that stales a learner's trail (a
teacher's rating, course evidence) happens in another user's request, which cannot reach the
learner's session cache. A cache cannot be searched by key prefix, so `invalidate_user()` lists
the user's plans and deletes both keys of each. `fontawesome_iconmap` holds the icon picker's
map with no TTL: it is built from core alone (its icon map and `lib/bundles/fontawesome`), so it
changes only with core code, and an upgrade purges every cache. Each definition needs a
`cachedef_<name>` lang string whose words match its mode (`tests/cache_definition_names_test.php`),
and a new definition needs a `version.php` bump, or `cache::make()` reparses the definitions and
raises a developer notice.

## Mustache templates
Every `templates/*.mustache` needs an `Example context (json):` block in its
docblock — the Mustache lint renders against it and validates the HTML (supply
non-empty loop data so the preview produces valid markup). **Never write a `{{…}}`
tag inside the `{{! … }}` docblock** (e.g. describing the template with
"strings via `{{#str}}`"): Mustache comments don't nest and close at the *first*
`}}`, so the `}}` of the embedded tag ends the comment early and the rest of the
docblock (incl. `Example context (json): { }`) renders as visible text. Describe
tags in prose without the braces. Use triple-stash
`{{{html}}}` only for trusted server-rendered HTML (e.g. `moodleform::render()`).
Server-side rendering uses `renderable` + `templatable` + `render_from_template`
— **zero `html_writer`** in plugin code (moodleform's own markup excepted).

**An inline `style` attribute is the one thing CSS cannot take back.** A class selector never
outranks it and `!important` is banned fleet-wide, so a conditional inline declaration is a
cross-file contract with the stylesheet that no gate reads. `hero_header.mustache` holds two of
them and both are pinned by `colour_tokens_test::test_admin_colour_transport_is_intact`: the
`{{^hasbgimage}}` guard on `background-color` (without it an opaque colour paints over the admin's
hero photograph), and the two `--dimension-custom*color` custom properties the stylesheet reads —
one of which nothing wrote for the life of the feature. See "Colour tokens and dark mode" above.

## Forms (moodleform)
Form classes under `classes/form/` start with
`require_once($CFG->libdir . '/formslib.php')` (moodleform isn't autoloaded). The
submit-button label must differ from any collapsible section-header label (a11y +
Behat target the header toggle otherwise). Populate rich-text/editor fields via
`set_data()` (form-level), not `setDefault()`, so TinyMCE initialises with text +
format.

## Upgrade savepoints
Each `db/upgrade.php` step ends with
`upgrade_plugin_savepoint(true, <version>, 'local', 'dimensions');` — match
`<version>` to the `version.php` bump.

## PHPUnit tests
- `tests/<area>/<thing>_test.php`; class
  `local_dimensions\<ns>\<thing>_test extends \advanced_testcase`; `@covers`
  annotation on the class docblock; `$this->resetAfterTest()` in any DB test.
- `$DB->get_records()` / `getDataGenerator()->create_*()` return **string** ids
  under both drivers — cast to `(int)` for typed-int signatures and normalise
  haystacks before strict `assertContains`.
- Five suites are **file scanners** on `\basic_testcase`, not DB tests, and they exist because the
  pipeline is structurally blind to what they check: `local/colour_tokens_test.php` (the colour
  token contract, 21 arms), `local/bootstrap_compat_test.php` (Bootstrap 4/5 class vocabulary
  and badge text colours), `local/stylesheet_markup_contract_test.php` (timeline marker rules that
  style no rendered markup, rules for a plugin class nothing writes, template controls without an
  accessible name, export loaders that cannot be announced or hidden, HTML comments in templates,
  pane dividers that lose touch drags), `local/status_icons_test.php` (status icons, in templates
  and in the markup scripts build, are empty `aria-hidden` spans whose `pix/status` SVG mask is
  painted by the colour token of their state, or on the hero's branded island by `currentcolor`
  inherited from the admin's transported text colour; every `pix/status` SVG is a `currentColor`
  single-colour mask; no fill/stroke rule
  targets an HTML icon or `img`, glyph `::after` rules sit under `rtl:ignore`, and forced colours
  keep every icon; an SVG shown through `<img>` keeps the colours in the file, so an icon that must
  follow the theme is a mask)
  and `local/preference_queries_test.php` (every preference media query
  names a defined value — `prefers-contrast: high` matches in no browser, the value is `more` —
  no raised-contrast, reduced-motion, forced-colors or print override loses on specificity or
  source order (so the forced-colors block sits after the filter tabs' last rule) or drops an
  admin colour,
  and under `prefers-reduced-motion: reduce` every lift on interaction, transition of position,
  size or a transform, moving keyframe animation and smooth scroll is switched off, while the
  state a transition animated towards stays; its cascade helpers are `block_dimensions`'
  `card_layout_test`'s, so fix both together). Nothing in phpcs,
  the mustache lint or stylelint reads a class name out of a Mustache or JS file, a custom
  property across a template/stylesheet boundary, or whether a valid rule ever applies. **Every
  assertion in them was mutation-checked**, and that is not ceremony: earlier drafts of
  `bootstrap_compat_test` passed while blind to the very defect they were written for. When you
  add an arm, delete the production line it guards and confirm it actually reddens.
- Two neighbours of those scanners. `local/customscss_field_styles_test.php` (an
  `\advanced_testcase`) renders the custom SCSS field the way the hub modal forms do and matches
  every `customscss` selector in `styles.css` against that markup, because each of those rules was
  once keyed to a shortname, id or field type that no longer rendered. And with no JavaScript test
  runner, the hub's JS guards are read out of `amd/src/central` with comments dropped
  (`local/hub_javascript_guards_test.php`, `local/export_loader_script_test.php`): the function is
  extracted and the guard must sit where it takes effect. After a JS mutation, rebuild before
  trusting a browser, but these tests read the source and need no build.

## Behat (JS) — locator gotchas
Run locally with `mdl behat m501 /var/www/html/public/local/dimensions/tests/behat/<x>.feature`
(the ABSOLUTE container path — the relative forms match nothing) after `mdl behat-init m501`;
keep scenarios as thin smoke tests and put the logic in PHPUnit. A scenario that lands on a
Moodle exception page fails at that step whatever it asserts (Behat's after-step hook throws
on exception pages), so refusals belong in PHPUnit. `tests/generator/` provides
`"local_dimensions > frameworks"` / `"templates"` rows with a `category` idnumber column, the
only way to create competency objects in a course category from a feature.

**Step definitions are SITE-GLOBAL, and two plugins declaring an identically-worded step is a hard
failure that takes out BOTH plugins' entire suites.** Behat loads every installed plugin's context
file into one suite, so a duplicated `@Given` regex is an ambiguity error, not a shadowing — and it
kills the run, not the scenario. **Measured on m502, not theorised.** `local_dimensions` and
`block_dimensions` both needed colour-mode steps, so their wordings diverge on purpose and must
stay diverged:

| here (`local_dimensions`) | sibling (`block_dimensions`) |
|---|---|
| `the page colour mode is "<mode>"` | `the host colour mode is "<mode>"` |
| `I remember the page background colour` | `I remember the host page background colour` |
| `the "<sel>" element background should still match the page` | `… should still match the host page` |
| `the "<token>" colour token should resolve to "<value>"` | `… should resolve to "<value>" on the host` |
| `the site has a host colour mode` | `the host ships a colour mode` |

Before adding **any** step here, grep the sibling's `tests/behat/behat_block_dimensions.php` for the
wording. The same applies in reverse, and the cost of getting it wrong is paid by whichever plugin
did not change.

`tests/behat/colour_mode.feature` is the plugin's dark-mode coverage. Two things about it are
deliberate and must survive edits. It sets **`themedesignermode`**, because Behat saves the compiled
theme CSS at init and restores it around every run
(`lib/behat/classes/util.php::restore_saved_themes`) — measured: with the theme cache in play,
deleting the **whole** dark activation block left all four scenarios green, a suite certifying
nothing. And its first three scenarios assert a **relative** invariant (the plugin surface equals
the page surface), so they are correct on every supported branch with no skip and no branch tag,
including 4.5 which ships no dark palette at all; only the fourth needs a real dark palette and it
**detects one at runtime** rather than guessing from `$CFG->branch`. Do not "simplify" either into
an absolute colour assertion or a version gate.

Hard-won:
- **Autocomplete:** pick a value with **only** `I set the field "<label>" to
  "<text>"` — it types, clicks the auto-activated suggestion and presses ESC
  (`behat_form_autocomplete::add_value`). A following `I click on "…" item in the
  autocomplete list` hits a now-hidden `<li>` → `ElementNotInteractableException`.
- **Confirm dialog:** `… "button" in the "<X>" "dialogue"` matches the modal by its
  **title** (the first arg of `Notification.saveCancelPromise`/`deleteCancelPromise`),
  not the word "Confirmation".
- **Checkbox:** the `"checkbox"` named selector needs a real `<label>` (for/wrapping),
  **not** `aria-label`.
- **Progressive-disclosure UI:** controls inside dropdown menus or collapsed panels
  exist in the DOM but are **not interactable** — the step dies with
  `ElementNotInteractableException` (no retry). Open the container first: the ⋯
  overflow menu ("More actions"), a row kebab ("Actions" scoped to the
  `"list_item"`), the "Add competency" panel, the "Add to filter" picker. After
  any pane reload (add/remove/edit) collapsed panels **re-collapse** — re-open
  before the next interaction, and put a `Then I should see` barrier after the
  reload so the click doesn't race the re-render.
- **Icon-only buttons:** give them an `aria-label`; the `"button"` named selector
  matches it (Moodle 3.11+). Disambiguate per-row toggles by scoping to the row's
  `"list_item"`.
- **aria-labels that embed the row name hijack name-based clicks:** the button
  selector matches `aria-label` by `contains()` and takes the **first
  document-order hit** — a hover-revealed helper (opacity: 0 is still
  WebDriver-interactable!) whose label is "Move to position…: {name}" placed
  before the real row control steals `I click on "{name}" "button"`. Put such
  helpers **after** the main control in the DOM and pull them left visually
  with flex `order: -1` (see the drag grips).
- **Reworking a tab's UI breaks its `.feature` steps** — grep `tests/behat/` for
  every label/button you move, rename or collapse, and fix the scenarios in the
  same commit (this cost a full CI round on the Plans-tab redesign).
- Don't Behat tree expand / infinite scroll / shift-select / drag-drop (headless-fragile)
  — cover them in PHPUnit at the data layer.

## Hub front-end (AMD / modals)
New `amd/src` is **ESM**; the hub is **zero-YUI** — reused legacy YUI components
(`tool_lp/competencypicker`, `competencyruleconfig`) break embedded here, so wrap core
web services in a native `core/modal*` instead.
- **Autocomplete in a modal:** enhance on the `ModalEvents.shown` event —
  `core/form-autocomplete` `enhance()` resolves the element via `document.querySelector`,
  which finds nothing before `modal.show()` attaches the modal. A single-select autocomplete
  has no clear API → re-render the body to reset it.
- **Exclude list:** read `data-exclude` via `element.dataset` (fresh per search) in your own
  datasource; `core/form-cohort-selector` caches it via jQuery `.data()`.
- **Raw `<select>` chevron:** `form-select`, which the plugin polyfills for 4.5 (see
  the Bootstrap vocabulary rule below); never `custom-select`.
- **Bootstrap 4 vs 5 — BS5 *class names* are NOT bridged either.** The bridging is
  asymmetric, and this is the single fact to remember: **BS4 names resolve on both
  branches, BS5 names resolve only on 5.x.** Moodle 4.5's forward bridge
  (`theme/boost/scss/moodle/bs5-bridge.scss`) is **116 lines** and covers only
  `g-0`, `btn-close`, the `ms/me/ps/pe` spacers and `float/text/border/rounded-start/end`.
  Moodle 5.x's backward bridge (`theme/boost/scss/moodle/bs4-compat.scss`) is **1009
  lines** and covers ~38 BS4 names. Measured on the running 4.5 stack, these resolve to
  **nothing**: `visually-hidden`, `form-select`, `form-select-sm`, `gap-*`, `fw-*`,
  `font-monospace`, `form-switch`, `form-label`.
  The fix is **not** to write BS4 names — 5.x already wraps every one of them in
  `@include deprecated-styles(...)` and Moodle 6.0 deletes `bs4-compat.scss`
  (MDL-84465). The fix is the **Bootstrap 4 utility polyfill** block at the tail of
  `styles.css`, which defines those families for 4.5, scoped to the plugin's own
  surfaces. Add a family there before using it; `tests/local/bootstrap_compat_test.php`
  fails the build on a BS5 utility the polyfill does not cover.
- **Bootstrap 4 vs 5 — JS data attributes are NOT bridged:** Moodle 4.5 runs
  Bootstrap 4, whose data-API listens on `data-toggle`; 5.x listens on
  `data-bs-toggle`. Components wired via markup (dropdowns etc.) need **both**
  attributes side by side, and both alignment classes
  (`dropdown-menu-right dropdown-menu-end`). Symptom of forgetting: the toggle
  clicks fine but the menu never opens on 4.5 — CI's 4.05 Behat leg catches it
  as `ElementNotInteractableException` on the menu item.
- **`[hidden]` vs `.d-block`:** `.d-block { display:block !important }` overrides `[hidden]`;
  to toggle via `el.hidden` use a plain block (`<div>`). `.form-check` adds `margin-left:-1.5em`
  to its input (overlaps a preceding chevron) — use a plain `d-flex` row for custom rows.
  That rule stands, but it has a 4.5 consequence: an unwrapped `.form-check-input` is
  `position:absolute; margin-left:-20px` under Bootstrap 4 (BS5 leaves it in flow), so it
  escapes the row and overlaps its neighbour. Do **not** fix that by wrapping — the
  polyfill block restores in-flow layout for any `.form-check-input` whose parent is not
  a `.form-check`, which serves both branches with one rule and no markup change.
- **Feedback in modals (house pattern):** for success/error/info messages fired from inside a
  `core/modal`, **host a toast region in the modal body** so `core/toast` renders *above* the
  dialog. The page-level `.toast-wrapper` is `z-index:1051` (below the modal's `1055`), so a toast
  fired from a modal lands behind it. On `ModalEvents.shown` call
  `addToastRegion(modal.getBody()[0]).catch(notifyError)` (imported through
  `local_dimensions/central/toast`, the hub's wrapper over `core/toast`; `notifyError` from
  `central/errors` sends a connectivity drop to a toast and anything else to
  `Notification.exception`); core's
  `core/modal` auto-removes it on close (`removeToastRegion(this.getBody())`), so no leak and **no
  global z-index override**. The **host** modal owns the region — modules that only `mount()` into
  it (`cohort_manager`, `participants_users`) must not add their own. For an *in-place* change (a row
  added/edited without a full list reload) also briefly **flash** the affected element with
  `flashRow()` from `central/flash.js`, so the confirmation is visible where the user is looking. It
  reads its colour from `--local-dimensions-warning-tint` and its duration from
  `--local-dimensions-motion-flash`, and skips under reduced motion; never reintroduce a colour
  literal there (`local/hub_javascript_guards_test.php` pins it). JS-built `<select>`/inputs need an
  `id` or `name` or the browser logs an autofill warning.
- **dataset-as-truth panes:** seed `pane.dataset.<arg>` from the server-rendered selected value
  in `init`, or a WS receives 0 → `context::instance_by_id()` "Invalid context id".
- **PHP:** `array_flip([5])` → `[5 => 0]`, so `!empty($map[5])` is **false** — test membership
  with `isset`, or build an explicit `[$id => true]` map.

### The workspace over the page (S5, 2026-12-25)

"Expand" lays the workspace over the window with `position: fixed`, z-index 1035, from where core's tab put it: menus, windows and core's
dialogues are drawn on the body, so the browser's own full screen would hide them, and a React root moved to the body is another root.
It works only while no element between the body and the workspace makes a containing block or a stacking context of its own. What was
read for it, on the compiled sheet of a site with Boost, Boost Union 5.3 and theme_dimensions, and in their sources:

- `#page-wrapper`, `#page.drawers` (`position: relative`, no z-index), `#topofscroll`, `#page-content`, `#region-main-box`, `#region-main`,
  `.tab-content` and `.tab-pane.fade.show` have none of `transform`, `filter`, `contain`, `will-change`, `isolation` or a z-index.
  `.fade` moves only the opacity, and is at 1 once shown.
- Over it stand Bootstrap's dialogues (1050 and 1055), core's toasts (1051), a user tour (1040 and 1041), Boost Union's off-canvas menu
  (1055) and the workspace's own menus and lists (1040), windows (1050). Under it the navbar (1030, and 1031 as Boost Union's menu bar),
  the drawers (1021), the sticky footer, Boost Union's footer buttons (1000).
- `local_a11y`, where it is installed, puts `filter: var(...)` on `#page`. The variables are empty until somebody turns a colour filter on,
  which leaves no filter; with one on, the workspace covers `#page` and not the window. Its floating button (z-index 99990) is seen over
  the workspace and is inert with the page.

The place the workspace leaves is kept by an empty element as tall as it was, or the page would shrink and be scrolled elsewhere when it
is back. Everything beside it is `inert`, but for what stands over it (`OVER` in `coverpage.ts`).

## Cross-DB SQL
CI runs PostgreSQL and MariaDB. Avoid `SELECT :literal FROM t` (PG infers text);
avoid `ORDER BY … NULLS FIRST` (use `COALESCE(col, 0)`); cast numeric columns
read from the DB to `(int)`/`(float)` when typing matters.

## Git / version.php
The plugin repo (`main`) is separate from the Moodle checkout it's built inside —
run git from the plugin dir (or `git -C`), since `cd` doesn't persist between Bash
calls. When rebasing/cherry-picking conflicts on the `version.php` `$plugin->version`
line, keep the **higher** number so the upgrade still triggers.

**One branch serves every supported Moodle version, deliberately.** The fleet's per-Moodle-version
branches (Boost Union style) are deferred for this plugin until 5.3 work starts; through 5.2 the
Bootstrap 4/5 split is absorbed by the polyfill at the tail of `styles.css`. `aiplacement_dimensions`
declares `supported = [501, 503]` against this plugin's `[405, 502]`: the AI API has what it needs only
from 5.1, and the mismatch is accepted until the 5.3 branch is cut. Four conditions reopen the decision:
5.3 LTS work starting (5.3 releases 2026-10-05); a divergence that cannot be written once in the
plugin's **own** markup; Moodle 6.0 removing `bs4-compat.scss` while `405` is still supported; the
polyfill passing ~150 lines or needing a version scope. **The last one already holds** (measured
2026-09-26): the polyfill runs about 200 lines and is gated on `body.local-dimensions-bs4`, the class
`classes/local/bootstrap.php` adds from `$CFG->branch`, because an ungated rule would outrank core's on
5.x. So the branch decision is due with the 5.3 work, not after it.

## When in doubt
Follow the patterns in existing files. The codebase is internally consistent —
if a new file feels like it matches no existing shape, re-examine the approach.
