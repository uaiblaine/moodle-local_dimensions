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
 * The hub's Competencies tab: one structure in the workspace.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use core_competency\competency;
use core_competency\competency_framework;
use local_dimensions\helper;
use local_dimensions\local\framework_list;
use local_dimensions\output\hub_map;

/**
 * Competencies tab: the React workspace ({@see hub_map}) in one of its three layouts, over one structure.
 *
 * Args (from the pane data attributes / getContent): contexttype, categoryid, locked, frameworkid,
 * view (one of WORKSPACE_VIEWS), competencyid (the workspace's deep link), lens (the workspace's lens,
 * {@see hub_map::LENSES}).
 *
 * The structure is opened by {@see framework_list}'s rule; the workspace reads the others as they are asked for.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class structure extends \core\output\dynamic_tabs\base {
    /**
     * @var string[] The tab's views, in the switch's order: one mount for the three, which the switch moves among without
     * reloading the pane (amd/src/central/structure.js). 'map' is the map alone, as links and saved preferences from before
     * the outline name it.
     */
    public const array WORKSPACE_VIEWS = ['outline', 'map', 'both'];

    /** @var string The view shown when neither the pane nor the saved preference names one. */
    public const string DEFAULT_VIEW = 'both';

    /**
     * The view the tab shows: the one the pane names, else the viewer's saved one, else the default.
     *
     * The pane names a view when the URL or the view switch did; any other value counts as none, the classic list's of before
     * (`list`) included, so a mistyped or an old link opens what the viewer last chose. The saved value is sanitised on read,
     * and is checked again here so that this method alone decides.
     *
     * @param string $requested The pane's view value, '' when it names none.
     * @param string $saved The viewer's saved view (helper::get_central_prefs()), '' when none.
     * @return string One of WORKSPACE_VIEWS.
     */
    public static function resolve_view(string $requested, string $saved): string {
        foreach ([$requested, $saved] as $view) {
            if (in_array($view, self::WORKSPACE_VIEWS, true)) {
                return $view;
            }
        }
        return self::DEFAULT_VIEW;
    }

    /**
     * The label shown on the tab.
     *
     * @return string
     */
    #[\Override]
    public function get_tab_label(): string {
        return get_string('managecompetencies_structure', 'local_dimensions');
    }

    /**
     * Whether the current user may see this tab in the context the pane names.
     *
     * Resolved from the pane's own contexttype/categoryid, never from the system context: a manager
     * holding the competency capabilities in one course category only must get this tab there, and
     * core's dynamic-tabs web service re-instantiates the tab from the same pane data before calling
     * require_access(). The resolver downgrades an unreadable category to the system context, so the
     * check then correctly refuses a category-scoped viewer instead of leaking a system listing.
     *
     * @return bool
     */
    #[\Override]
    public function is_available(): bool {
        $data = $this->get_data();
        $resolved = helper::resolve_central_context(
            (string) ($data['contexttype'] ?? 'system'),
            (int) ($data['categoryid'] ?? 0)
        );
        return !isguestuser() && competency_framework::can_read_context($resolved['context']);
    }

    /**
     * Template used to render the tab body.
     *
     * @return string
     */
    #[\Override]
    public function get_template(): string {
        return 'local_dimensions/central/structure';
    }

    /**
     * Export the tab: the props of the workspace, with or without a structure to show, and the plain way out that stands in
     * its place until it starts.
     *
     * One structure is resolved by {@see framework_list}, and the list of them is not read for it.
     *
     * @param \renderer_base $output
     * @return array
     */
    #[\Override]
    public function export_for_template(\renderer_base $output): array {
        global $PAGE;

        $data = $this->get_data();

        // The System / Course category context is resolved by the shared page-level
        // selector helper; this tab only navigates frameworks within it.
        $resolved = helper::resolve_central_context(
            (string) ($data['contexttype'] ?? 'system'),
            (int) ($data['categoryid'] ?? 0)
        );
        $saved = helper::get_central_prefs()['display'];
        $display = $saved['structure'];
        $view = self::resolve_view((string) ($data['view'] ?? ''), (string) $display['view']);

        $PAGE->requires->js_call_amd('local_dimensions/central/structure', 'init');

        $locked = !empty($data['locked']);
        $structures = self::structures_commands($resolved['context'], $resolved['needscategory'], $locked);
        $selected = $resolved['needscategory']
            ? null
            : (new framework_list($resolved['context'], $locked))->resolve((int) ($data['frameworkid'] ?? 0));
        $count = $selected ? competency::count_records(['competencyframeworkid' => $selected->get('id')]) : 0;
        [$rootnodes, $roottotal] = $selected ? $this->first_page_of_roots($selected) : [[], 0];
        $canmanage = $selected && competency_framework::can_manage_context($selected->get_context());
        $wayout = hub_map::way_out($resolved['context']);
        $asked = (int) ($data['competencyid'] ?? 0);
        $reveal = $selected ? hub_map::reveal_target($selected, $asked) : null;

        hub_map::require_strings($PAGE);
        $props = hub_map::props(
            $selected,
            $count,
            $rootnodes,
            $roottotal,
            $canmanage,
            $reveal,
            $view,
            $structures,
            hub_map::context_facts($resolved, $locked),
            $wayout,
            hub_map::resolve_lens((string) ($data['lens'] ?? ''), (string) $display['lens']),
            $display,
            $saved['classicgone'],
            // While a category is still to be chosen nothing was looked for, so nothing is known of it.
            !$resolved['needscategory'] && hub_map::link_gone($asked, $reveal)
        );

        return [
            'contexttype' => $resolved['contexttype'],
            'view' => $view,
            'selectedcategoryid' => (int) $resolved['categoryid'],
            // Read back by core's React helper with JSON.parse; the hex flags keep the markup inert, and a
            // stray invalid byte in admin text must not empty the whole props, and the mount with them.
            'mapprops' => (string) json_encode(
                $props,
                JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_INVALID_UTF8_SUBSTITUTE
            ),
            'selectedframeworkid' => $selected ? (int) $selected->get('id') : 0,
            'wayout' => $wayout,
            'frame' => $props['frame'],
        ];
    }

    /**
     * What the commands that are not about one framework need: creating or importing one in the tab's context,
     * and the scales page.
     *
     * Creating and importing are offered to whoever manages competencies in the context the tab lists, which is
     * the context the framework form and the import form check again on submission
     * (framework_dynamic_form and import_framework_dynamic_form, check_access_for_dynamic_submission()).
     *
     * @param \context $context The tab's resolved context.
     * @param bool $needscategory Whether category mode still waits for a category (nothing can be created then).
     * @param bool $locked Whether the hub was entered from a category's menu, and lists what is below it.
     * @return array Keys: contextid (int), children (bool; the two name what the tab lists to
     *     local_dimensions_list_frameworks), cancreate (bool), canscalespage (bool), scalesurl (string).
     */
    public static function structures_commands(\context $context, bool $needscategory, bool $locked = false): array {
        // The scales page's own gate.
        $canscalespage = has_capability('moodle/course:managescales', \context_system::instance());
        return [
            'contextid' => (int) $context->id,
            'children' => $locked && (int) $context->contextlevel === CONTEXT_COURSECAT,
            'cancreate' => !$needscategory && competency_framework::can_manage_context($context),
            'canscalespage' => $canscalespage,
            'scalesurl' => $canscalespage ? (new \moodle_url('/grade/edit/scale/index.php'))->out(false) : '',
        ];
    }

    /**
     * Build the first page of root competency nodes for the selected framework.
     *
     * The tree is lazy: only the first page of roots is rendered server-side; deeper levels
     * and overflow roots are fetched by the client via local_dimensions_browse_structure.
     *
     * @param competency_framework $framework
     * @return array{0: array, 1: int} [root nodes for the first page, total root count]
     */
    private function first_page_of_roots(competency_framework $framework): array {
        $filters = ['competencyframeworkid' => (int) $framework->get('id'), 'parentid' => 0];
        $total = competency::count_records($filters);
        if ($total === 0) {
            return [[], 0];
        }
        $records = competency::get_records($filters, 'sortorder', 'ASC', 0, helper::STRUCTURE_PAGE_SIZE);
        $nodes = helper::structure_nodes($records, $framework, $framework->get_context());
        return [$nodes, (int) $total];
    }
}
