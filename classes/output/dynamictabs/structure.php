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
 * Structure dynamic tab — context switch + framework switcher + competency tree.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;
use local_dimensions\helper;
use local_dimensions\local\framework_list;
use local_dimensions\local\hub_mode;
use local_dimensions\local\plaintext;
use local_dimensions\local\unlisted_categories;
use local_dimensions\output\hub_map;

/**
 * Structure tab: navigate frameworks and their competencies without reloading.
 *
 * Args (from the pane data attributes / getContent): contexttype, categoryid, locked, frameworkid,
 * showhidden, view (one of VIEWS), competencyid (the workspace's deep link), lens (the workspace's lens,
 * {@see hub_map::LENSES}), classic (the hub's mode for the visit, {@see \local_dimensions\local\hub_mode}).
 *
 * The views share the context, the mode and the view this class resolves. The React workspace ({@see hub_map}) in one of
 * its three layouts opens one structure by {@see framework_list}'s rule and reads the others as they are asked for; the
 * classic list reads them all, for its select.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class structure extends \core\output\dynamic_tabs\base {
    /**
     * @var string[] The tab's views, in the switch's order. 'list', the classic list, is offered in classic mode only
     * ({@see \local_dimensions\local\hub_mode}); 'map' is the map alone, as links and saved preferences from
     * before the outline name it.
     */
    public const array VIEWS = ['list', 'outline', 'map', 'both'];

    /**
     * @var string[] The views the React workspace draws, one mount for the three: the tab's switch moves among
     * them without reloading the pane (amd/src/central/structure.js), and only a move to or from the list does.
     */
    public const array WORKSPACE_VIEWS = ['outline', 'map', 'both'];

    /** @var string The view shown when neither the pane nor the saved preference names one the mode offers. */
    public const string DEFAULT_VIEW = 'both';

    /** @var string The default view in classic mode, which is the hub as it was: the classic list. */
    public const string CLASSIC_DEFAULT_VIEW = 'list';

    /**
     * The views the switch offers in a mode: all four in classic mode, the workspace's three otherwise.
     *
     * @param bool $classic Whether the hub is in classic mode.
     * @return string[] Views, in the switch's order.
     */
    public static function views(bool $classic): array {
        return $classic ? self::VIEWS : self::WORKSPACE_VIEWS;
    }

    /**
     * The view the tab shows: the one the pane names, else the viewer's saved one, else the mode's default.
     *
     * The pane names a view when the URL or the view switch did; any value the mode does not offer counts as
     * none, so a mistyped link opens what the viewer last chose, and outside classic mode a link or a saved
     * choice naming the classic list opens the workspace. The saved value is sanitised on read, and is
     * checked again here so that this method alone decides.
     *
     * @param string $requested The pane's view value, '' when it names none.
     * @param string $saved The viewer's saved view (helper::get_central_prefs()), '' when none.
     * @param bool $classic Whether the hub is in classic mode.
     * @return string One of views($classic).
     */
    public static function resolve_view(string $requested, string $saved, bool $classic = false): string {
        $offered = self::views($classic);
        if (in_array($requested, $offered, true)) {
            return $requested;
        }
        if (in_array($saved, $offered, true)) {
            return $saved;
        }
        return $classic ? self::CLASSIC_DEFAULT_VIEW : self::DEFAULT_VIEW;
    }

    /**
     * The view switch's cells, in VIEWS' order: each view's value, label, icon and whether it is shown.
     *
     * @param string $view The view shown.
     * @param bool $classic Whether the hub is in classic mode; without it the classic list has no cell.
     * @return array Each: value (string), label (string), icon (string, a Font Awesome class), pressed (bool).
     */
    public static function view_cells(string $view, bool $classic = true): array {
        $cells = [];
        foreach (self::views($classic) as $value) {
            $cells[] = [
                'value' => $value,
                'label' => match ($value) {
                    'list' => get_string('managecompetencies_view_list', 'local_dimensions'),
                    'outline' => get_string('managecompetencies_view_outline', 'local_dimensions'),
                    'map' => get_string('managecompetencies_view_map', 'local_dimensions'),
                    'both' => get_string('managecompetencies_view_both', 'local_dimensions'),
                },
                'icon' => match ($value) {
                    'list' => 'fa-list',
                    'outline' => 'fa-folder-tree',
                    'map' => 'fa-sitemap',
                    'both' => 'fa-table-columns',
                },
                'pressed' => $value === $view,
            ];
        }
        return $cells;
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
        return competency_framework::can_read_context($resolved['context']);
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
     * Export the tab: the workspace in its views, the classic list in its own.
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
        $prefs = helper::get_central_prefs();
        // The visit's mode rides in the pane data (central.php resolved it, the address included); a pane
        // asked for without it reads the saved one. Display only: is_available() admitted the viewer.
        $classic = array_key_exists('classic', $data) ? (bool) (int) $data['classic'] : (bool) $prefs['display']['classic'];
        $view = self::resolve_view(
            (string) ($data['view'] ?? ''),
            (string) $prefs['display']['structure']['view'],
            $classic
        );

        $PAGE->requires->js_call_amd('local_dimensions/central/structure', 'init');

        $shared = [
            'contexttype' => $resolved['contexttype'],
            'contextid' => $resolved['context']->id,
            'classic' => $classic,
            'view' => $view,
            'views' => self::view_cells($view, $classic),
            'selectedcategoryid' => (int) $resolved['categoryid'],
            'needscategoryselection' => (bool) $resolved['needscategory'],
        ];
        return $shared + (in_array($view, self::WORKSPACE_VIEWS, true)
            ? $this->workspace_view($resolved, $classic, $view, $prefs['display']['structure'])
            : $this->list_view($resolved));
    }

    /**
     * What the workspace's views draw: the props of the React workspace, with or without a structure to show, and the plain way
     * out that stands in its place until it starts.
     *
     * One structure is resolved by {@see framework_list}, and the list of them is not read for it.
     *
     * @param array $resolved The tab's context (helper::resolve_central_context()).
     * @param bool $classic The hub's mode.
     * @param string $view The view shown, one of WORKSPACE_VIEWS.
     * @param array $display The viewer's saved structure section (helper::get_central_prefs()).
     * @return array
     */
    private function workspace_view(array $resolved, bool $classic, string $view, array $display): array {
        global $PAGE;

        $data = $this->get_data();
        $locked = !empty($data['locked']);
        $structures = self::structures_commands($resolved['context'], $resolved['needscategory'], $locked);
        $selected = $resolved['needscategory']
            ? null
            : (new framework_list($resolved['context'], $locked))->resolve((int) ($data['frameworkid'] ?? 0));
        $count = $selected ? competency::count_records(['competencyframeworkid' => $selected->get('id')]) : 0;
        [$rootnodes, $roottotal] = $selected ? $this->first_page_of_roots($selected) : [[], 0];
        $canmanage = $selected && competency_framework::can_manage_context($selected->get_context());

        hub_map::require_strings($PAGE);
        $props = hub_map::props(
            $selected,
            $count,
            $rootnodes,
            $roottotal,
            $canmanage,
            $selected ? hub_map::reveal_target($selected, (int) ($data['competencyid'] ?? 0)) : null,
            $view,
            $structures,
            hub_map::context_facts($resolved, $locked),
            $classic,
            hub_map::resolve_lens((string) ($data['lens'] ?? ''), (string) $display['lens']),
            $display
        );

        return [
            'isworkspace' => true,
            // Read back by core's React helper with JSON.parse; the hex flags keep the markup inert, and a
            // stray invalid byte in admin text must not empty the whole props, and the mount with them.
            'mapprops' => (string) json_encode(
                $props,
                JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_INVALID_UTF8_SUBSTITUTE
            ),
            'canmanage' => (int) $canmanage,
            'selectedframeworkid' => $selected ? (int) $selected->get('id') : 0,
            'classicurl' => hub_mode::visit_url(
                $resolved['context'],
                $locked && $resolved['iscoursecat'],
                $resolved['contexttype'],
                (int) $resolved['categoryid'],
                $selected ? (int) $selected->get('id') : 0
            )->out(false),
        ];
    }

    /**
     * What the classic list draws: the structure select with its toggle, the first page of the tree and the detail pane.
     *
     * @param array $resolved The tab's context (helper::resolve_central_context()).
     * @return array
     */
    private function list_view(array $resolved): array {
        $data = $this->get_data();
        $frameworkid = (int) ($data['frameworkid'] ?? 0);
        $showhidden = (bool) ($data['showhidden'] ?? false);

        // All of them, the hidden ones included, are sent so the "show hidden" toggle can reveal them client-side
        // without reloading the tab; the default selection still prefers a visible framework.
        $frameworks = $resolved['needscategory'] ? [] : $this->readable_frameworks($resolved['context']);
        $hidden = array_filter($frameworks, static fn(competency_framework $framework): bool => !$framework->get('visible'));
        if ($frameworkid <= 0 || !isset($frameworks[$frameworkid])) {
            $frameworkid = (int) (array_key_first(array_diff_key($frameworks, $hidden)) ?? array_key_first($frameworks) ?? 0);
        }
        $selected = $frameworks[$frameworkid] ?? null;
        $counts = helper::count_competencies_by_framework(array_keys($frameworks));
        $count = $counts[$frameworkid] ?? 0;

        [$rootnodes, $roottotal] = $selected ? $this->first_page_of_roots($selected) : [[], 0];

        // Load-more affordance: the size of the next root page and a "Showing N of T" hint.
        $rootshown = count($rootnodes);
        $rootloadmorehint = get_string('central_structure_loadmoreshown', 'local_dimensions', (object) [
            'shown' => $rootshown,
            'total' => $roottotal,
        ]);

        $canmanage = $selected && competency_framework::can_manage_context($selected->get_context());
        $jsonoptions = JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;

        return [
            'isworkspace' => false,
            'mapprops' => '',
            // Flags for the shared detail partial: the inline pane has clickable usage
            // counters and the referenced-competencies section (the referenced-competency
            // modal reuses the same partial with both switched off).
            'detailconfig' => ['linksclickable' => true, 'showrelated' => true],
            'showhidden' => $showhidden,
            'hashiddenframeworks' => $hidden !== [],
            'showhiddentoggle' => $hidden !== [] ? [
                'id' => 'local-dimensions-structure-showhidden',
                'label' => get_string('managecompetencies_showhiddenframeworks', 'local_dimensions'),
                'action' => 'toggle-hidden',
                'checked' => $showhidden,
            ] : null,
            'hasframeworks' => $frameworks !== [],
            'frameworks' => self::framework_options($frameworks, $frameworkid, $counts),
            'selectedframeworkid' => $frameworkid,
            'selectedframeworkname' => $selected
                ? plaintext::format($selected->get('shortname'), $selected->get_context())
                : '',
            'selectedframeworkidnumber' => $selected ? (string) $selected->get('idnumber') : '',
            'hascompetencies' => $count > 0,
            'competencycount' => $count,
            'competencies' => $rootnodes,
            'rootshown' => $rootshown,
            'roottotal' => $roottotal,
            'hasmoreroots' => $roottotal > $rootshown,
            'rootmorecount' => max(0, min(helper::STRUCTURE_PAGE_SIZE, $roottotal - $rootshown)),
            'rootloadmorehint' => $rootloadmorehint,
            'canmanage' => (int) $canmanage,
            'rulesmodulesjson' => json_encode(
                $canmanage ? helper::get_competency_rule_modules() : [],
                $jsonoptions
            ),
            'courseoutcomesjson' => json_encode(helper::course_outcome_options(), $jsonoptions),
            'moduleoutcomesjson' => json_encode(helper::module_outcome_options(), $jsonoptions),
        ];
    }

    /**
     * Every framework of a context the viewer may read and may know of, hidden ones included, by name.
     *
     * The locked category entry lists the category and its descendants, as tool_lp's category
     * page does; the site entry lists the resolved context alone.
     *
     * @param \context $context The tab's resolved context.
     * @return competency_framework[] Framework id => framework.
     */
    private function readable_frameworks(\context $context): array {
        $includes = empty($this->get_data()['locked']) ? 'self' : 'children';
        // A framework in a subcategory local_unlistedcourses withholds from the viewer is left out.
        $listed = unlisted_categories::filter_by_context(
            api::list_frameworks('shortname', 'ASC', 0, 0, $context, $includes, false)
        );
        $frameworks = [];
        foreach ($listed as $framework) {
            if (competency_framework::can_read_context($framework->get_context())) {
                $frameworks[(int) $framework->get('id')] = $framework;
            }
        }
        return $frameworks;
    }

    /**
     * The options of the framework select.
     *
     * @param competency_framework[] $frameworks Framework id => framework.
     * @param int $selectedid The one shown.
     * @param int[] $counts How many competencies each holds, by framework id.
     * @return array Each: id, name (plain), idnumber, selected, competencycount, hidden.
     */
    private static function framework_options(array $frameworks, int $selectedid, array $counts): array {
        $options = [];
        foreach ($frameworks as $id => $framework) {
            // Plain spelling: the option label is a double stash, and the tab's JS copies it
            // back through textContent when "show hidden" filters the list.
            $options[] = [
                'id' => $id,
                'name' => plaintext::format($framework->get('shortname'), $framework->get_context()),
                'idnumber' => (string) $framework->get('idnumber'),
                'selected' => $id === $selectedid,
                'competencycount' => $counts[$id] ?? 0,
                'hidden' => !$framework->get('visible'),
            ];
        }
        return $options;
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
        // The scales page's own gate, as the Structures tab reads it.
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
