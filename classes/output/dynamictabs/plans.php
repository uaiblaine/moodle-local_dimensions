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
 * The hub's Learning plans tab: the templates of the whole site, or of one context, in the workspace.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use core_competency\template;
use local_dimensions\helper;
use local_dimensions\local\template_list;
use local_dimensions\output\hub_plans;

/**
 * Learning plans tab: the React workspace ({@see hub_plans}) over the learning plan templates.
 *
 * Args (from the pane data attributes / getContent): contexttype, categoryid, locked, wholesite (1 for the whole site, whatever
 * the context), templateid, linkedtemplateid (the template the page's address named, 0 for none).
 *
 * The entry of a category whose category cannot be read is nowhere: no tab, and nothing listed or opened.
 *
 * What is listed and opened is {@see template_list}'s rule, whatever the scope. The workspace then asks its services: nothing but
 * core and "Refresh the tab" draws this again.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class plans extends \core\output\dynamic_tabs\base {
    /**
     * The label shown on the tab.
     *
     * @return string
     */
    #[\Override]
    public function get_tab_label(): string {
        return get_string('learningplans', 'local_dimensions');
    }

    /**
     * Where the tab is: the context both tabs share, and whether the whole site is shown instead of it.
     *
     * A hub entered from a category stays in it. Anywhere else the whole site is shown unless the pane says that it is not, and
     * where a course category is still to be chosen, or is none the viewer may be told of.
     *
     * @return array Keys: those of helper::resolve_central_context(), locked (bool), whole (bool) and nowhere (bool: the entry
     *     of a category that cannot be read, which falls back on no other place).
     */
    private function scope(): array {
        $data = $this->get_data();
        $resolved = helper::resolve_central_context(
            (string) ($data['contexttype'] ?? 'system'),
            (int) ($data['categoryid'] ?? 0)
        );
        $locked = !empty($data['locked']);
        return $resolved + [
            'locked' => $locked,
            'whole' => !$locked && (!empty($data['wholesite'] ?? 1) || $resolved['needscategory']),
            'nowhere' => $locked && $resolved['needscategory'],
        ];
    }

    /**
     * Whether the current user may see this tab: whoever reads templates in the context the pane names, resolved from the pane and
     * never the system's ({@see structure::is_available()}), or anywhere when the whole site is shown.
     *
     * It matters most here: templateview has no default outside the manager archetype, so a check at the site would refuse a
     * manager who holds templatemanage in one course category only.
     *
     * @return bool
     */
    #[\Override]
    public function is_available(): bool {
        $resolved = $this->scope();
        return !isguestuser() && !$resolved['nowhere'] && (template::can_read_context($resolved['context'])
            || ($resolved['whole'] && template_list::whole()->any()));
    }

    /**
     * Template used to render the tab body.
     *
     * @return string
     */
    #[\Override]
    public function get_template(): string {
        return 'local_dimensions/central/plans';
    }

    /**
     * Export the tab: the props of the workspace, where it is, and the frame that stands in its place until it starts.
     *
     * @param \renderer_base $output
     * @return array
     */
    #[\Override]
    public function export_for_template(\renderer_base $output): array {
        global $PAGE;

        $data = $this->get_data();
        $resolved = $this->scope();
        $context = $resolved['context'];
        $place = $resolved['whole'] ? null : $context;
        // The category entry lists what is below it, as tool_lp's category page does; the site entry one context alone.
        $below = $resolved['locked'] && (int) $context->contextlevel === CONTEXT_COURSECAT;
        $list = $place ? template_list::within($place, $below) : template_list::whole();
        if ($resolved['nowhere']) {
            $list = template_list::nowhere();
        }

        $asked = (int) ($data['templateid'] ?? 0);
        $open = $list->resolve($asked);
        $openid = $open ? (int) $open->get('id') : 0;
        // Only what the address named is told to be missing: the one the viewer had open last may have been deleted since.
        $linkgone = $asked > 0 && $asked === (int) ($data['linkedtemplateid'] ?? 0) && $asked !== $openid;
        /* Core's page is of one context. For the whole site: the system's where the viewer may open it, else that of what is
           shown, else of the first the list reads, else the one both tabs share where that is read. */
        $way = $context;
        if (!$place) {
            $system = \context_system::instance();
            $way = $system;
            if (!template::can_read_context($system)) {
                $shared = template::can_read_context($context) ? $context : $system;
                $way = $open ? $open->get_context() : ($list->first_context() ?? $shared);
            }
        }

        $PAGE->requires->js_call_amd('local_dimensions/central/plans', 'init');
        hub_plans::require_strings($PAGE);
        $props = hub_plans::props(
            $list,
            $open,
            $place,
            hub_plans::context_facts($resolved, $resolved['locked']),
            $way,
            helper::get_central_prefs()['display'],
            $linkgone
        );

        return [
            'contexttype' => $resolved['contexttype'],
            'selectedcategoryid' => (int) $resolved['categoryid'],
            'wholesite' => (int) $resolved['whole'],
            'templateid' => $openid,
            'linkgone' => $linkgone,
            // Read back by core's React helper with JSON.parse ({@see structure::export_for_template()}).
            'plansprops' => (string) json_encode(
                $props,
                JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_INVALID_UTF8_SUBSTITUTE
            ),
            'wayout' => $props['wayout'],
            'frame' => $props['frame'],
        ];
    }
}
