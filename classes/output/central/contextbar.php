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
 * Shared context selector for the Competency hub.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\central;

use renderable;
use templatable;
use renderer_base;
use core\context\system as context_system;
use core_competency\competency_framework;
use core_competency\template;
use local_dimensions\helper;

/**
 * Page-level context selector governing both the Structure and Plans tabs.
 *
 * Renders the System / Course category switch plus the category picker once, above the
 * dynamic tabs. The category options and the system totals carry both adaptive counts
 * (frameworks and learning plans) so the client swaps the displayed count for the active
 * tab without a round-trip.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class contextbar implements renderable, templatable {
    /** @var string Resolved context type ('system' or 'coursecat'). */
    private readonly string $contexttype;

    /** @var int Resolved (readable) course category id, or 0. */
    private readonly int $categoryid;

    /** @var bool Whether course-category mode is active without a chosen category. */
    private readonly bool $needscategory;

    /** @var bool Whether the "show hidden categories" toggle starts on (persisted preference). */
    private readonly bool $showhiddencats;

    /** @var bool Whether the page is locked to the category it was entered from (no switching). */
    private readonly bool $locked;

    /** @var \moodle_url|null The link to the other mode of the hub, null for none. */
    private ?\moodle_url $modeurl = null;

    /** @var string The link's words. */
    private string $modelabel = '';

    /** @var bool Whether the page is in classic mode (the link then leads to the workspace). */
    private bool $classic = false;

    /** @var bool Whether the bar is covered: the workspace on the page has one of its own. */
    private bool $covered = false;

    /**
     * Constructor.
     *
     * @param string $contexttype Either 'system' or 'coursecat'.
     * @param int $categoryid Selected course category id (course-category mode only).
     * @param bool $showhiddencats Whether the "show hidden categories" toggle starts on.
     * @param bool $locked Whether the page was entered from a category's menu and stays there.
     */
    public function __construct(string $contexttype, int $categoryid, bool $showhiddencats = false, bool $locked = false) {
        $resolved = helper::resolve_central_context($contexttype, $categoryid);
        $this->contexttype = $resolved['contexttype'];
        $this->categoryid = (int) $resolved['categoryid'];
        $this->needscategory = (bool) $resolved['needscategory'];
        $this->showhiddencats = $showhiddencats;
        $this->locked = $locked && $this->contexttype === 'coursecat' && $this->categoryid > 0;
    }

    /**
     * Add the quiet link to the hub's other mode ({@see \local_dimensions\local\hub_mode::switch_url()}).
     *
     * @param \moodle_url $url Where it leads.
     * @param string $label Its words.
     * @param bool $classic Whether the page is in classic mode.
     * @return void
     */
    public function set_mode_link(\moodle_url $url, string $label, bool $classic): void {
        $this->modeurl = $url;
        $this->modelabel = $label;
        $this->classic = $classic;
    }

    /**
     * Cover the bar, or not: the workspace names the context in a bar of its own. It stays in the page for the tabs and the
     * view that have none, and for the link to the other mode, which carries the session key
     * (amd/src/central/context.js follow() keeps it in step from then on).
     *
     * @param bool $covered Whether it is covered as the page is drawn.
     * @return void
     */
    public function cover(bool $covered): void {
        $this->covered = $covered;
    }

    /**
     * Whether "Show hidden categories" is offered: a hidden category is actually reachable, since the page is not locked,
     * one exists and the viewer may see hidden categories at the site.
     *
     * @param bool $locked Whether the page stays in the category it was entered from.
     * @return bool
     */
    public static function offers_hidden(bool $locked): bool {
        global $DB;
        return !$locked
            && has_capability('moodle/category:viewhiddencategories', context_system::instance())
            && $DB->record_exists('course_categories', ['visible' => 0]);
    }

    /**
     * Export the context selector state for the template.
     *
     * @param renderer_base $output
     * @return array
     */
    #[\Override]
    public function export_for_template(renderer_base $output): array {
        // The System button and its counts exist only for a viewer who may read something there;
        // a manager scoped to one category gets neither the button nor the site-wide totals.
        $systemcontext = context_system::instance();
        $cansystem = helper::can_read_competency_context($systemcontext);
        $systemframeworkcount = 0;
        $systemtemplatecount = 0;
        if ($cansystem) {
            $systemframeworkcount = competency_framework::count_records(['contextid' => $systemcontext->id, 'visible' => 1]);
        }
        // A template total only for a template reader: competencyview, which every authenticated
        // user holds, opens the bar, and core shows a learner no template.
        if (template::can_read_context($systemcontext)) {
            $systemtemplatecount = template::count_records(['contextid' => $systemcontext->id, 'visible' => 1]);
        }

        // Only the selected category is rendered; the rest of the picker is a search the client
        // runs as the viewer types (local_dimensions_search_categories), so a site with thousands
        // of categories costs this page nothing per category.
        $categoryoptions = [];
        $selected = $this->contexttype === 'coursecat' && $this->categoryid > 0
            ? helper::central_category_option($this->categoryid)
            : null;
        if ($selected !== null) {
            $selected['selected'] = true;
            $categoryoptions = [$selected];
        }
        $lockedcategoryname = '';
        if ($this->locked && $selected !== null) {
            $lockedcategoryname = $selected['name'];
            // The locked entry lists the category's descendants too, so its counts cover the
            // same subtree; the picker's per-category counts are 'self' counts.
            $lockedcontext = \context_coursecat::instance($this->categoryid);
            $categoryoptions[0]['frameworkcount'] = helper::count_frameworks_in_subtree($lockedcontext);
            $categoryoptions[0]['templatecount'] = template::can_read_context($lockedcontext)
                ? helper::count_templates_in_subtree($lockedcontext)
                : 0;
            $categoryoptions[0]['hasframeworks'] = $categoryoptions[0]['frameworkcount'] > 0;
            $categoryoptions[0]['hastemplates'] = $categoryoptions[0]['templatecount'] > 0;
        }

        // Counts of the currently selected context, in both modes. The Structure tab is
        // active first, so the headline counter starts in framework mode.
        $selectedframeworkcount = $systemframeworkcount;
        $selectedtemplatecount = $systemtemplatecount;
        if ($this->contexttype === 'coursecat' && $this->categoryid > 0) {
            $selectedframeworkcount = 0;
            $selectedtemplatecount = 0;
            foreach ($categoryoptions as $option) {
                if ($option['id'] === $this->categoryid) {
                    $selectedframeworkcount = $option['frameworkcount'];
                    $selectedtemplatecount = $option['templatecount'];
                    break;
                }
            }
        }

        // The "show hidden categories" toggle is null, so the template skips it, unless hidden ones are offered. It
        // starts on when the user last left it on, or when the selected category is itself hidden (else that context
        // would vanish from the picker). It reuses the shared showhidden_toggle partial.
        global $DB;
        $selectedhidden = $selected !== null && !empty($selected['hidden']);
        $hiddencatstoggle = null;
        if (self::offers_hidden($this->locked)) {
            $hiddencatstoggle = [
                'id' => 'local-dimensions-central-showhiddencats',
                'label' => get_string('central_bar_showhiddencategories', 'local_dimensions'),
                'action' => 'toggle-hidden-cats',
                'checked' => $this->showhiddencats || $selectedhidden,
            ];
        }

        return [
            'contexttype' => $this->contexttype,
            'issystem' => $this->contexttype === 'system',
            'iscoursecat' => $this->contexttype === 'coursecat',
            'locked' => $this->locked,
            'covered' => $this->covered,
            'lockedcategoryname' => $lockedcategoryname,
            'cansystem' => $cansystem,
            'needscategory' => $this->needscategory,
            'selectedcategoryid' => $this->categoryid,
            'hascategories' => $DB->count_records('course_categories') > 0,
            'categoryoptions' => $categoryoptions,
            'hiddencatstoggle' => $hiddencatstoggle,
            'systemframeworkcount' => (int) $systemframeworkcount,
            'systemtemplatecount' => (int) $systemtemplatecount,
            'selectedframeworkcount' => (int) $selectedframeworkcount,
            'selectedtemplatecount' => (int) $selectedtemplatecount,
            'modelink' => $this->modeurl ? [
                'url' => $this->modeurl->out(false),
                'label' => $this->modelabel,
                'icon' => $this->classic ? 'fa-diagram-project' : 'fa-table-list',
            ] : null,
        ];
    }
}
