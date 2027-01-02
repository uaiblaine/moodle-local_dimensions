<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Competency hub — single-surface admin built on core dynamic tabs.
 *
 * The plugin's admin surface: the Competencies tab (the workspace) and the Learning plans tab, each acting in
 * place through dialogues and web services. The page writes nothing: what a viewer chooses is saved by its script.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

require_once('../../config.php');
require_once($CFG->libdir . '/adminlib.php');

use core_competency\api;
use local_dimensions\helper;
use local_dimensions\output\central\contextbar;
use local_dimensions\output\dynamictabs\plans;
use local_dimensions\output\dynamictabs\structure;
use local_dimensions\output\hub_map;

/*
 * Two entries, one page. Site administration links here with no context: the hub reopens in the
 * viewer's remembered context behind admin_externalpage_setup(), whose check_access() wants
 * competencymanage at the system context. A course category's "More" menu links here with
 * pagecontextid, the way tool_lp's category pages are linked, and that entry must never reach
 * admin_externalpage_setup(): it pins the page to the system context and throws accessdenied for
 * a manager holding the capabilities in one category only. The category entry follows tool_lp's
 * own sequence instead, is locked to that category, and is never written into the saved
 * preference.
 */
$pagecontextid = optional_param('pagecontextid', 0, PARAM_INT);
if ($pagecontextid) {
    // Before the lookup, so a visitor who is not logged in gets one answer for every context id.
    require_login(null, false);
}
if (isguestuser()) {
    // As core's own pages of plans do, and whatever the site lets its guests read.
    throw new require_login_exception('Guests are not allowed here.');
}
$entrycontext = helper::central_entry_context($pagecontextid);
$locked = $entrycontext !== null && $entrycontext->contextlevel === CONTEXT_COURSECAT;

if ($locked) {
    api::require_enabled();
    helper::require_central_category($entrycontext);
    $PAGE->set_context($entrycontext);
    $PAGE->set_pagelayout('admin');
    $PAGE->set_url(new moodle_url('/local/dimensions/central.php', ['pagecontextid' => $pagecontextid]));
    // The category name as heading, the category active in the navigation block, and the hub's
    // own node active in the category's secondary navigation - what tool_lp's category pages do.
    core_course_category::page_setup();
    $hubnode = $PAGE->settingsnav->find('local_dimensions_central', navigation_node::TYPE_SETTING);
    if ($hubnode) {
        $hubnode->make_active();
    }
} else {
    admin_externalpage_setup('local_dimensions_central');
    api::require_enabled();
    $PAGE->set_url(new moodle_url('/local/dimensions/central.php'));
    $PAGE->set_heading(get_string('central', 'local_dimensions'));
}
$PAGE->set_title(get_string('central', 'local_dimensions'));
$PAGE->add_body_class('local-dimensions-central-page');

// Restore the last-visited view (tab / context / selection) from the user's saved preference;
// an explicit URL param always wins so deep-links keep working. A locked entry neither reads nor
// writes the saved context: the category on the URL is the context, full stop.
$prefs = helper::get_central_prefs();
$nav = $prefs['nav'];
if ($locked) {
    $contexttype = 'coursecat';
    $categoryid = (int) $entrycontext->instanceid;
} else {
    $contexttype = optional_param('contexttype', $nav['contexttype'], PARAM_ALPHA);
    $categoryid = optional_param('categoryid', $nav['categoryid'], PARAM_INT);
}
$frameworkid = optional_param('frameworkid', $nav['frameworkid'], PARAM_INT);
$templateid = optional_param('templateid', $nav['templateid'], PARAM_INT);
$tabparam = optional_param('tab', '', PARAM_ALPHA);
$activetab = helper::central_tab($tabparam !== '' ? $tabparam : $nav['tab']);
// Whether the Learning plans tab shows the whole site instead of the context. An address of that tab that names a context and says
// nothing of the whole site means that context; one the Competencies tab wrote names its own, and says nothing of this. A locked
// entry is never the whole site.
$meanscontext = $tabparam === 'plans' && optional_param('contexttype', '', PARAM_ALPHA) !== '';
$wholesite = !$locked && optional_param('wholesite', $meanscontext ? 0 : (int) $nav['wholesite'], PARAM_BOOL);
// The template the address names, apart from the saved one: only that one is told to be missing.
$linkedtemplateid = max(0, optional_param('templateid', 0, PARAM_INT));
// The Competencies tab's view: the one the link names, else the viewer's saved one. The competency is the map's deep link: a key
// the tab checks against the framework it shows.
$view = optional_param('view', '', PARAM_ALPHA);
// Resolved here, and written in the panes, from which the tab is drawn again (amd/src/central/tabs.js).
$view = structure::resolve_view($view, (string) $prefs['display']['structure']['view']);
$competencyid = max(0, optional_param('competencyid', 0, PARAM_INT));
// The workspace's lens, when the link names one; without it the workspace opens the viewer's saved lens.
$lens = optional_param('lens', '', PARAM_ALPHA);
if (!in_array($lens, hub_map::LENSES, true)) {
    $lens = '';
}

// Resolve the shared context once so the page-level selector and every tab agree.
$resolved = helper::resolve_central_context($contexttype, $categoryid);
$contexttype = $resolved['contexttype'];
$categoryid = (int) $resolved['categoryid'];

/*
 * Build the strip's tabs, in its order. core/dynamic_tabs ignores the server's active flag and opens the first
 * enabled tab, unless the URL fragment names one; the tab_hash template below has the fragment and the
 * strip name one tab before core initialises: the one marked active here, unless the fragment names another.
 * Only that tab is pre-rendered: it paints immediately while core's unconditional getContent
 * re-fetches it.
 */
// The locked flag rides with the pane data: it widens the listing to the category's descendants
// (as tool_lp's category pages list) on the category entry only; the site entry stays 'self'.
$tabinstances = [
    'structure' => new structure([
        'contexttype' => $contexttype,
        'categoryid' => $categoryid,
        'locked' => (int) $locked,
        'frameworkid' => $frameworkid,
        'view' => $view,
        'competencyid' => $competencyid,
        'lens' => $lens,
    ]),
    'plans' => new plans([
        'contexttype' => $contexttype,
        'categoryid' => $categoryid,
        'locked' => (int) $locked,
        'wholesite' => (int) $wholesite,
        'templateid' => $templateid,
        'linkedtemplateid' => $linkedtemplateid,
    ]),
];

/*
 * Availability is decided per tab in the resolved context: a viewer may read learning plan
 * templates but not frameworks, or hold the capabilities in one course category only. The strip
 * renders an unavailable tab disabled, as core's own dynamic_tabs export does, and the active tab
 * falls back to the first available one instead of letting a saved or deep-linked tab throw from
 * require_access() and take the whole page down. Decide this before anything reads $activetab:
 * the preference seed, the fragment template and the pre-rendered pane all follow it.
 */
$available = array_map(static fn(\core\output\dynamic_tabs\base $tab): bool => $tab->is_available(), $tabinstances);
$activetab = helper::pick_available_tab($available, $activetab);
if ($activetab === '') {
    throw new required_capability_exception($resolved['context'], 'moodle/competency:competencyview', 'nopermissions', '');
}

// Init the shared view-state store first (before the context selector) with the resolved nav +
// display, so the client saves changes against the state the page actually rendered (e.g. a
// downgraded coursecat context).
$prefs['nav'] = [
    'tab' => $activetab,
    'contexttype' => $contexttype,
    'categoryid' => $categoryid,
    'frameworkid' => $frameworkid,
    'templateid' => $templateid,
    'wholesite' => $wholesite,
    'showhiddencats' => (bool) $nav['showhiddencats'],
];
// On a locked entry every preference write keeps the context the viewer had saved before, so a
// visit from a category's menu never becomes the default for the next Site administration visit.
$prefs['lockedcontext'] = $locked;
$prefs['storedcontext'] = [
    'contexttype' => $nav['contexttype'],
    'categoryid' => $nav['categoryid'],
    'wholesite' => $nav['wholesite'],
];
$PAGE->requires->js_call_amd('local_dimensions/central/preferences', 'init', [$prefs]);

// The context selector is page-level (governs every tab); init it once on load. Each tab's workspace has a bar of its own, which
// covers it.
$contextbar = new contextbar($contexttype, $categoryid, (bool) $nav['showhiddencats'], $locked);
$contextbar->cover(true);
$PAGE->requires->js_call_amd('local_dimensions/central/context', 'init');
// The page-level sticky footer is shared by every tab; init its coordinator once.
$PAGE->requires->js_call_amd('local_dimensions/central/action_footer', 'init');

$tablabels = [
    'structure' => get_string('managecompetencies_structure', 'local_dimensions'),
    'plans' => get_string('learningplans', 'local_dimensions'),
];
/*
 * A leading FontAwesome glyph per tab (decorative; the label carries the accessible name).
 * Core dynamic_tabs triple-stashes displayname, so the icon rides in the label, no template change.
 */
$tabicons = [
    'structure' => 'fa-crosshairs',
    'plans' => 'fa-graduation-cap',
];
// Ask for the renderer explicitly: before the header $OUTPUT is still core's bootstrap stand-in,
// which the tabs' typed export_for_template(renderer_base) refuses. The admin entry happened to
// initialise it inside admin_externalpage_setup(); the category entry does not.
$output = $PAGE->get_renderer('core');
$tabs = [];
foreach (array_keys($available) as $shortname) {
    $isactive = ($shortname === $activetab);
    $tab = $tabinstances[$shortname];
    $content = '';
    if ($isactive) {
        $tab->require_access();
        $content = $output->render_from_template($tab->get_template(), $tab->export_for_template($output));
    }
    $icon = '<i class="fa ' . $tabicons[$shortname] . ' me-1" aria-hidden="true"></i>';
    $tabs[] = [
        'shortname' => $shortname,
        'displayname' => $icon . $tablabels[$shortname],
        'tabclass' => get_class($tab),
        'enabled' => $available[$shortname],
        'active' => $isactive,
        'content' => $content,
    ];
}

$tabsdata = [
    'showtabsnavigation' => true,
    'dataattributes' => [
        ['name' => 'contexttype', 'value' => $contexttype],
        ['name' => 'categoryid', 'value' => $categoryid],
        ['name' => 'locked', 'value' => (int) $locked],
        ['name' => 'frameworkid', 'value' => $frameworkid],
        ['name' => 'templateid', 'value' => $templateid],
        // The Learning plans tab's alone, which the other tab's pane carries and leaves as they are.
        ['name' => 'wholesite', 'value' => (int) $wholesite],
        ['name' => 'linkedtemplateid', 'value' => $linkedtemplateid],
        ['name' => 'view', 'value' => $view],
        ['name' => 'competencyid', 'value' => $competencyid],
        ['name' => 'lens', 'value' => $lens],
        // An old address of the Structures tab, which was a list of the structures, opens with that list; the workspace takes
        // it from the pane, once (js/esm/src/hubv2/openlist.ts).
        ['name' => 'openlist', 'value' => $tabparam === 'frameworks' ? 1 : ''],
    ],
    'tabs' => $tabs,
];

echo $OUTPUT->header();
if ($locked) {
    // The page heading is the category's name here; the hub names itself below it, as tool_lp does.
    echo $OUTPUT->heading(get_string('central', 'local_dimensions'), 2);
}
echo $OUTPUT->render_from_template('local_dimensions/central/contextbar', $contextbar->export_for_template($OUTPUT));
echo $OUTPUT->render_from_template('core/dynamic_tabs', $tabsdata);
// Right after the tabs, whose strip it reads: core reads the fragment as it initialises, at the end of the page.
echo $OUTPUT->render_from_template('local_dimensions/central/tab_hash', ['activetab' => $activetab]);

// What says that one of them is being read again.
echo $OUTPUT->render_from_template('local_dimensions/central/tab_status', []);

// One page-level sticky footer shared by every tab; rendered disabled so it
// stays hidden until a tab enables it on selection.
$stickyfooter = new \core\output\sticky_footer();
$stickyfooter->set_auto_enable(false);
echo $OUTPUT->render($stickyfooter);

echo $OUTPUT->footer();
