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
 * The workspace of the hub's Learning plans tab: its props, its strings, its frame and its saved choices.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output;

use core_competency\template;
use local_dimensions\external\list_templates;
use local_dimensions\helper;
use local_dimensions\local\template_detail;
use local_dimensions\local\template_list;
use local_dimensions\local\usage_access;

/**
 * What the Learning plans tab hands its React workspace (js/esm/src/plans/PlansHub.tsx).
 *
 * The tab ({@see \local_dimensions\output\dynamictabs\plans}) resolves the scope and the template to open, by
 * {@see template_list}; this class only shapes them, with the list's first page and the open template's detail, which are the
 * answers of local_dimensions_list_templates and local_dimensions_get_template: the first paint asks for nothing.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class hub_plans {
    /**
     * Every local_dimensions string the workspace reads, handed to the page with strings_for_js().
     *
     * Kept in step with KEYS in js/esm/src/plans/strings.ts, which reads them in one call at mount; hub_plans_test holds the
     * two lists equal and every key present in both languages.
     */
    public const array STRINGS = [
        'central_bar_showhiddencategories',
        'central_links_nocourses',
        'central_plans_countcohorts',
        'central_plans_countcohorts_one',
        'central_plans_nocompetencies',
        'central_plans_removefilter',
        'central_plans_showdisabled',
        'central_removecompetency',
        'central_removecompetency_confirm',
        'central_rule_nochildren',
        'central_usage_col_activity',
        'central_usage_col_course',
        'central_usage_col_shortname',
        'central_usage_col_status',
        'central_usage_noactivities',
        'central_usage_noplans',
        'contrast_attention',
        'contrast_excellent',
        'contrast_fail',
        'contrast_pass',
        'contrast_ratio',
        'custombgcolor',
        'customtextcolor',
        'hubplans_about',
        'hubplans_active',
        'hubplans_active_one',
        'hubplans_activeplans',
        'hubplans_activeplans_one',
        'hubplans_add',
        'hubplans_add_already',
        'hubplans_add_chosen',
        'hubplans_add_chosen_one',
        'hubplans_add_effect',
        'hubplans_add_effect_plans',
        'hubplans_add_effect_plans_one',
        'hubplans_add_every',
        'hubplans_add_find',
        'hubplans_add_go',
        'hubplans_add_gone',
        'hubplans_add_hidden',
        'hubplans_add_most',
        'hubplans_add_nostructure',
        'hubplans_add_refused',
        'hubplans_add_structure',
        'hubplans_add_title',
        'hubplans_add_tostructures',
        'hubplans_add_unknown',
        'hubplans_add_unread',
        'hubplans_addcompetencies',
        'hubplans_added',
        'hubplans_added_one',
        'hubplans_added_some',
        'hubplans_addundone',
        'hubplans_addundone_one',
        'hubplans_addundone_stillin',
        'hubplans_addundone_stillin_one',
        'hubplans_addundone_unknown',
        'hubplans_addundone_unknown_one',
        'hubplans_allcontexts',
        'hubplans_allhidden',
        'hubplans_back',
        'hubplans_behaviour',
        'hubplans_called',
        'hubplans_cohortsget',
        'hubplans_competencies',
        'hubplans_completed',
        'hubplans_completed_one',
        'hubplans_corepage',
        'hubplans_count',
        'hubplans_count_one',
        'hubplans_counthidden',
        'hubplans_counthidden_one',
        'hubplans_coursecount',
        'hubplans_coursecount_one',
        'hubplans_courses',
        'hubplans_courses_all',
        'hubplans_courses_failed',
        'hubplans_courses_open',
        'hubplans_created',
        'hubplans_delete',
        'hubplans_drag_at',
        'hubplans_due_none',
        'hubplans_due_on',
        'hubplans_due_on_none',
        'hubplans_due_on_one',
        'hubplans_due_past',
        'hubplans_due_soon',
        'hubplans_due_soon_one',
        'hubplans_duplicate',
        'hubplans_duplicated',
        'hubplans_duplicated_nodate',
        'hubplans_edit',
        'hubplans_editcompetency',
        'hubplans_empty_reader',
        'hubplans_empty_text',
        'hubplans_empty_title',
        'hubplans_ended',
        'hubplans_ended_label',
        'hubplans_ended_on',
        'hubplans_exportlimit',
        'hubplans_exportlist',
        'hubplans_exportone',
        'hubplans_exportready',
        'hubplans_failed',
        'hubplans_failed_text',
        'hubplans_gone',
        'hubplans_hidden',
        'hubplans_hidden_note',
        'hubplans_hide',
        'hubplans_howseen',
        'hubplans_ifleaves',
        'hubplans_ifleaves_active',
        'hubplans_ifleaves_active_one',
        'hubplans_ifleaves_done',
        'hubplans_ifleaves_done_one',
        'hubplans_ifleaves_ratings',
        'hubplans_import',
        'hubplans_isback',
        'hubplans_keys_back',
        'hubplans_keys_courses',
        'hubplans_keys_drag',
        'hubplans_keys_follow',
        'hubplans_keys_into',
        'hubplans_keys_letters',
        'hubplans_keys_out',
        'hubplans_keys_panes',
        'hubplans_keys_show',
        'hubplans_keys_undo',
        'hubplans_keys_where',
        'hubplans_late',
        'hubplans_late_label',
        'hubplans_late_on',
        'hubplans_linkgone',
        'hubplans_links',
        'hubplans_links_everywhere',
        'hubplans_list',
        'hubplans_loading',
        'hubplans_move_changed',
        'hubplans_move_inplan',
        'hubplans_move_unknown',
        'hubplans_moved',
        'hubplans_movetoposition',
        'hubplans_new',
        'hubplans_new_nowhere',
        'hubplans_new_where',
        'hubplans_new_where_note',
        'hubplans_nocourse',
        'hubplans_nocourse_of',
        'hubplans_nocourse_rule',
        'hubplans_nocourse_yours',
        'hubplans_none_has',
        'hubplans_none_here',
        'hubplans_notin',
        'hubplans_notundone',
        'hubplans_nowhidden',
        'hubplans_nowvisible',
        'hubplans_numbers',
        'hubplans_options',
        'hubplans_order',
        'hubplans_order_plan',
        'hubplans_order_structure',
        'hubplans_people',
        'hubplans_position',
        'hubplans_position_field',
        'hubplans_position_go',
        'hubplans_position_title',
        'hubplans_putback',
        'hubplans_putback_unknown',
        'hubplans_reading',
        'hubplans_refused',
        'hubplans_remove',
        'hubplans_remove_forgood',
        'hubplans_remove_unknown',
        'hubplans_removed',
        'hubplans_removed_plans',
        'hubplans_removed_plans_one',
        'hubplans_removenow',
        'hubplans_resizelist',
        'hubplans_search',
        'hubplans_search_competencies',
        'hubplans_search_hidden',
        'hubplans_search_hidden_one',
        'hubplans_search_morefound',
        'hubplans_search_none',
        'hubplans_search_templates',
        'hubplans_show',
        'hubplans_showit',
        'hubplans_sort',
        'hubplans_sort_due',
        'hubplans_sort_name',
        'hubplans_stillin',
        'hubplans_tags',
        'hubplans_templatefailed',
        'hubplans_until',
        'hubplans_using',
        'hubplans_visibility_unknown',
        'hubplans_wholesite',
        'hubv2_actionsof',
        'hubv2_appearance',
        'hubv2_appearance_contrast',
        'hubv2_appearance_notset',
        'hubv2_branch_failed',
        'hubv2_broken',
        'hubv2_broken_safe',
        'hubv2_bulk_more',
        'hubv2_bulk_unselect',
        'hubv2_competencies',
        'hubv2_competencies_one',
        'hubv2_context_button',
        'hubv2_context_choose',
        'hubv2_context_failed',
        'hubv2_context_more',
        'hubv2_context_none',
        'hubv2_context_search',
        'hubv2_description',
        'hubv2_empty_title',
        'hubv2_expandview',
        'hubv2_form_discard',
        'hubv2_form_keepwaiting',
        'hubv2_form_leave',
        'hubv2_form_leave_button',
        'hubv2_form_leave_title',
        'hubv2_form_unsaved',
        'hubv2_form_unsaved_title',
        'hubv2_fw_context',
        'hubv2_fw_hidden',
        'hubv2_fw_visibility',
        'hubv2_insights_retry',
        'hubv2_keys',
        'hubv2_keys_click',
        'hubv2_keys_doubleclick',
        'hubv2_keys_drag',
        'hubv2_keys_ends',
        'hubv2_keys_firstwidth',
        'hubv2_keys_fn',
        'hubv2_keys_group_item',
        'hubv2_keys_group_walk',
        'hubv2_keys_hide',
        'hubv2_keys_letters',
        'hubv2_keys_menu',
        'hubv2_keys_or',
        'hubv2_keys_resize',
        'hubv2_keys_rightclick',
        'hubv2_keys_space',
        'hubv2_keys_step',
        'hubv2_keys_wheel',
        'hubv2_keys_widest',
        ...hub_map::LINKS_STRINGS,
        'hubv2_loadmore',
        'hubv2_more_failed',
        'hubv2_moreactions',
        'hubv2_move_readagain',
        'hubv2_movecancelled',
        'hubv2_movedown',
        'hubv2_moveup',
        'hubv2_moving',
        'hubv2_nocolour',
        'hubv2_outline_remaining',
        'hubv2_outline_remaining_one',
        'hubv2_panel_hide',
        'hubv2_panel_show',
        'hubv2_path',
        'hubv2_resizepanel',
        'hubv2_restoreview',
        'hubv2_search_clear',
        'hubv2_search_failed',
        'hubv2_search_nonehelp',
        'hubv2_search_waiting',
        'hubv2_searchresults',
        'hubv2_searchresults_one',
        'hubv2_sheet_open',
        'hubv2_tag1',
        'hubv2_tag2',
        'hubv2_type',
        'hubv2_undo',
        'hubv2_undo_key',
        'hubv2_usage',
        'hubv2_usage_activities',
        'hubv2_usage_activities_one',
        'hubv2_usage_clear',
        'hubv2_usage_col_template',
        'hubv2_usage_courses',
        'hubv2_usage_courses_one',
        'hubv2_usage_failed',
        'hubv2_usage_find_activities',
        'hubv2_usage_find_courses',
        'hubv2_usage_find_templates',
        'hubv2_usage_foundsofar',
        'hubv2_usage_loading',
        'hubv2_usage_newtab',
        'hubv2_usage_noaccess',
        'hubv2_usage_noaccess_courses',
        'hubv2_usage_noaccess_templates',
        'hubv2_usage_nomatch',
        'hubv2_usage_nothingyet',
        'hubv2_usage_opens',
        'hubv2_usage_ormore',
        'hubv2_usage_read',
        'hubv2_usage_readnext',
        'hubv2_usage_readnext_one',
        'hubv2_usage_scoped',
        'hubv2_usage_search_activities',
        'hubv2_usage_search_courses',
        'hubv2_usage_search_templates',
        'hubv2_usage_seewindow',
        'hubv2_usage_shown',
        'hubv2_usage_templates',
        'hubv2_usage_templates_one',
        'hubv2_usage_title',
        'hubv2_viewmenu',
        'managecompetencies_context',
        'managecompetencies_context_system',
        'managetemplates_duedate',
        'managetemplates_duedate_none',
    ];

    /** The other components' strings the workspace reads, by component. Kept in step with OTHER in the same file. */
    public const array OTHER_STRINGS = [
        'core' => [
            'add', 'cancel', 'closebuttontitle', 'coresystem', 'default', 'idnumber', 'loading', 'opensinnewwindow', 'refresh',
            'remove',
        ],
        'core_competency' => ['competencies'],
        'core_langconfig' => ['decsep'],
        'tool_lp' => ['hidden', 'visible'],
    ];

    /**
     * Hand the workspace's strings to the page, over AJAX too ({@see hub_map::require_strings()}).
     *
     * @param \moodle_page $page The page the tab renders on.
     * @return void
     */
    public static function require_strings(\moodle_page $page): void {
        $page->requires->strings_for_js(self::STRINGS, 'local_dimensions');
        foreach (self::OTHER_STRINGS as $component => $keys) {
            $page->requires->strings_for_js($keys, $component);
        }
    }

    /**
     * The valid choices of the tab's section of the display preference, each only when it was made.
     *
     * The panes are within the bounds of the Competencies tab's ({@see hub_map::PANE_WIDTHS}).
     *
     * @param mixed $section The section, stored or sent.
     * @return array Any of sort (string), outlinewidth (int), panelwidth (int) and panelhidden (bool).
     */
    public static function clean_display(mixed $section): array {
        if (!is_array($section)) {
            return [];
        }
        $sort = $section['sort'] ?? null;
        return (in_array($sort, template_list::SORTS, true) ? ['sort' => $sort] : []) + hub_map::clean_panes($section);
    }

    /**
     * What a write of the display preference leaves of the tab's section: each choice it carries, and the stored one where it
     * carries none or an invalid one.
     *
     * A panel somebody showed is a choice as much as one they hid: where nobody chose, a narrow workspace starts without it.
     *
     * @param mixed $sent The section as the write has it, null for none.
     * @param array $stored The section as helper::get_central_prefs() reads it.
     * @return array The section to store, empty when nothing of it was ever chosen.
     */
    public static function keep_display(mixed $sent, array $stored): array {
        return self::clean_display($sent)
            + array_filter(self::clean_display($stored), static fn(string|int|bool $choice): bool => $choice !== 0);
    }

    /**
     * Where the tab is, for the workspace's bar ({@see hub_map::context_facts()}). The site is offered to whoever reads
     * templates in it, since everybody reads structures.
     *
     * @param array $resolved The context both tabs share (helper::resolve_central_context()).
     * @param bool $locked Whether the hub was entered from a category's menu and stays there.
     * @return array The keys of hub_map::context_facts().
     */
    public static function context_facts(array $resolved, bool $locked): array {
        return ['cansystem' => template::can_read_context(\context_system::instance())]
            + hub_map::context_facts($resolved, $locked);
    }

    /**
     * What stands in the workspace's place: core's own page of the templates, which asks for the right the tab asks for, and
     * what is said meanwhile ({@see hub_map::way_out()}).
     *
     * @param \context $context The context whose templates core's page lists, never one the request names.
     * @return array The keys of hub_map::way_out().
     */
    public static function way_out(\context $context): array {
        $url = new \moodle_url('/admin/tool/lp/learningplans.php', ['pagecontextid' => $context->id]);
        return [
            'url' => $url->out(false),
            'label' => get_string('hubplans_corepage', 'local_dimensions'),
            'waiting' => get_string('hubplans_loading', 'local_dimensions'),
        ] + hub_map::way_out($context);
    }

    /**
     * What the frame in the workspace's place shows of what is coming ({@see hub_map::frame()}): the list, the open template and
     * the panel, or the empty tab.
     *
     * @param array $context Where the tab is ({@see context_facts()}).
     * @param bool $whole Whether the whole site is shown.
     * @param bool $open Whether there is a template to show.
     * @param array $panes The panes as they were saved ({@see clean_display()}).
     * @return array The keys of hub_map::frame().
     */
    public static function frame(array $context, bool $whole, bool $open, array $panes): array {
        $hidden = $panes['panelhidden'] ?? false;
        $name = $whole
            ? ['context' => get_string('hubplans_wholesite', 'local_dimensions'), 'contexticon' => 'fa-layer-group']
            : [];
        return $name + [
            'layout' => $open ? 'plans' : 'none',
            'outline' => $open,
            'work' => $open,
            'panel' => $open && !$hidden,
            'rail' => $open && $hidden,
            'none' => !$open,
            'outlinewidth' => $panes['outlinewidth'] ?? 0,
            'panelwidth' => $panes['panelwidth'] ?? 0,
        ] + hub_map::frame(null, $context, 'both', []);
    }

    /**
     * The workspace's props: PlansProps in js/esm/src/plans/props.ts.
     *
     * @param template_list $list What the tab lists.
     * @param template|null $open The template it opens ({@see template_list::resolve()}), or null.
     * @param \context|null $place The context listed, null for the whole site.
     * @param array $context Where the tab is ({@see context_facts()}).
     * @param \context $way The context whose page of core's is the way out ({@see way_out()}).
     * @param array $display The viewer's saved display choices (helper::get_central_prefs()).
     * @param bool $linkgone Whether the address names a template that is not here; which way it is not is never told.
     * @return array Keys: app ('plans'), start, context, sitecontextid (the system's, 0 for whoever may not go to it), managessite
     *     (whether the viewer manages its templates), usageaccess ({@see usage_access::all()}), courseoutcomes, moduleoutcomes,
     *     pagesize, linkgone, panes (outline, panel, panelhidden: null when nobody chose), wayout, frame and rtl. What the store
     *     begins with is start: asked (scope: kind, and for a place contextid and context; has; withhidden; sort), page (the
     *     answer of local_dimensions_list_templates to that) and detail (that of local_dimensions_get_template without found, or
     *     null).
     */
    public static function props(
        template_list $list,
        ?template $open,
        ?\context $place,
        array $context,
        \context $way,
        array $display,
        bool $linkgone
    ): array {
        $choices = self::clean_display($display['plans'] ?? null);
        $sort = $choices['sort'] ?? template_list::SORTS[0];
        $showhidden = !empty($display['plansshowdisabled']);
        $openid = $open ? (int) $open->get('id') : 0;
        $system = \context_system::instance();
        $scope = ['kind' => 'whole'];
        if ($place) {
            $scope = [
                'kind' => $context['locked'] ? 'locked' : 'context',
                'contextid' => (int) $place->id,
                'context' => $context,
            ];
        }
        return [
            'app' => 'plans',
            'start' => [
                'asked' => ['scope' => $scope, 'has' => [], 'withhidden' => $showhidden, 'sort' => $sort],
                'page' => $list->page('', [], $showhidden, $sort, $openid, 0, list_templates::PAGE_SIZE)
                    + ['cancreate' => $list->can_create()],
                'detail' => $open ? template_detail::export($open) : null,
            ],
            // The context both tabs share, which the whole site leaves as it is.
            'context' => $context,
            // The services take a place by its context, and nothing else of the page names the system's.
            'sitecontextid' => $context['cansystem'] ? (int) $system->id : 0,
            'managessite' => template::can_manage_context($system),
            'usageaccess' => usage_access::all(),
            // For the window of a competency's links, as the other tab hands them over.
            'courseoutcomes' => helper::course_outcome_options(),
            'moduleoutcomes' => helper::module_outcome_options(),
            'pagesize' => list_templates::PAGE_SIZE,
            'linkgone' => $linkgone,
            // For the first paint alone: once it runs, the workspace reads the page's own store.
            'panes' => [
                'outline' => $choices['outlinewidth'] ?? 0,
                'panel' => $choices['panelwidth'] ?? 0,
                'panelhidden' => $choices['panelhidden'] ?? null,
            ],
            'wayout' => self::way_out($way),
            'frame' => self::frame($context, $place === null, $open !== null, $choices),
            'rtl' => right_to_left(),
        ];
    }
}
