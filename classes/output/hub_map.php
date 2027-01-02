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
 * The workspace of the hub's Competencies tab (its Outline, Map and Both views): the props, the strings
 * and the deep link.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output;

use core_competency\competency;
use core_competency\competency_framework;
use local_dimensions\helper;
use local_dimensions\local\plaintext;
use local_dimensions\local\usage_access;
use local_dimensions\output\central\contextbar;

/**
 * What the Competencies tab hands the React workspace (js/esm/src/hubv2/Hub.tsx) in its Outline, Map and
 * Both views.
 *
 * The tab ({@see \local_dimensions\output\dynamictabs\structure}) resolves the context and the framework to show
 * ({@see \local_dimensions\local\framework_list}); this class only shapes what it resolved into the canvas's props.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class hub_map {
    /**
     * @var string[] The workspace's lenses, in its switch's order; 'none' draws the tree as it is. Kept in step with
     * LENSES in js/esm/src/hubv2/insights.ts and STRUCTURE_LENSES in amd/src/central/preferences.js
     * (hub_workspace_contract_test).
     */
    public const array LENSES = ['none', 'usage', 'rules', 'relations'];

    /** @var string The lens shown when neither the address nor the saved preference names a known one. */
    public const string DEFAULT_LENS = 'none';

    /**
     * @var string[] The arrangements of the workspace's map that are kept from one visit to the next. Kept in step with
     * ARRANGEMENTS in js/esm/src/hubv2/mapview.ts and STRUCTURE_ARRANGEMENTS in amd/src/central/preferences.js
     * (hub_workspace_contract_test).
     */
    public const array ARRANGEMENTS = ['columns', 'board'];

    /** @var string The arrangement of a map nobody arranged in another way. */
    public const string DEFAULT_ARRANGEMENT = 'columns';

    /**
     * @var array The narrowest and the widest each pane may be saved at, in pixels, by its member of the display
     * preference. Kept in step with OUTLINE_WIDTH in js/esm/src/hubv2/outlinewidth.ts and PANEL_WIDTH in panelwidth.ts
     * (hub_workspace_contract_test).
     */
    public const array PANE_WIDTHS = ['outlinewidth' => [200, 560], 'panelwidth' => [280, 640]];

    /**
     * @var string[] The members of the display preference that nothing reads any more: the classic hub's, and those of the
     *     Learning plans tab before its workspace. No write stores them ({@see clean_display()}) and the repairs on upgrade drop
     *     them ({@see \local_dimensions\local\legacy_repair}).
     */
    private const array RETIRED_DISPLAY = ['classic', 'frameworksshowhidden', 'panels', 'planslist', 'plansdetail'];

    /**
     * The words of the window "Link courses and activities" that are its own (js/esm/src/hubv2/LinksWindow.tsx), for each page that
     * opens it to spread among its strings.
     *
     * It reads words of other windows too, which each page lists among the rest.
     */
    public const array LINKS_STRINGS = [
        'hubv2_links_activities',
        'hubv2_links_activities_of',
        'hubv2_links_add',
        'hubv2_links_addactivity',
        'hubv2_links_atonce',
        'hubv2_links_count',
        'hubv2_links_count_one',
        'hubv2_links_find',
        'hubv2_links_findactivity',
        'hubv2_links_findnew',
        'hubv2_links_gone',
        'hubv2_links_hidden',
        'hubv2_links_hiddenfw',
        'hubv2_links_islinked',
        'hubv2_links_leave',
        'hubv2_links_leave_title',
        'hubv2_links_link',
        'hubv2_links_link_of',
        'hubv2_links_linked',
        'hubv2_links_locked',
        'hubv2_links_made',
        'hubv2_links_moreactivities',
        'hubv2_links_never',
        'hubv2_links_noactivity',
        'hubv2_links_nochoice',
        'hubv2_links_nonehere',
        'hubv2_links_noneleft',
        'hubv2_links_noneseen',
        'hubv2_links_notsaved',
        'hubv2_links_now',
        'hubv2_links_onactivity',
        'hubv2_links_onactivity_of',
        'hubv2_links_oncourse',
        'hubv2_links_oncourse_of',
        'hubv2_links_opencompetencies',
        'hubv2_links_remove',
        'hubv2_links_remove_of',
        'hubv2_links_removeactivity',
        'hubv2_links_removeactivity_title',
        'hubv2_links_removecourse',
        'hubv2_links_removecourse_title',
        'hubv2_links_removeunseen',
        'hubv2_links_rulemissing',
        'hubv2_links_ruleset',
        'hubv2_links_saved',
        'hubv2_links_saving',
        'hubv2_links_see',
        'hubv2_links_see_of',
        'hubv2_links_setrule',
        'hubv2_links_shared',
        'hubv2_links_shared_one',
        'hubv2_links_title',
        'hubv2_links_unknown',
        'hubv2_links_unmade',
        'hubv2_links_unread',
        'hubv2_links_unread_activities',
        'hubv2_links_whole',
    ];

    /**
     * Every local_dimensions string the canvas reads, handed to the page with strings_for_js().
     *
     * Kept in step with KEYS in js/esm/src/hubv2/strings.ts, which reads them in one call at mount;
     * hub_map_test holds the two lists equal and every key present in both languages.
     */
    public const array STRINGS = [
        'central_bar_showhiddencategories',
        'central_browseframeworks_framework',
        'central_frameworks_configurescale',
        'central_frameworks_duplicate',
        'central_frameworks_edit',
        'central_frameworks_import_done',
        'central_frameworks_import_title',
        'central_frameworks_importing',
        'central_frameworks_new',
        'central_frameworks_openscales',
        'central_frameworks_saved',
        'central_frameworks_scaleconfigured',
        'central_frameworks_scaledefault',
        'central_frameworks_scaleproficient',
        'central_frameworks_scalevalue',
        'central_frameworks_tab',
        'central_links_nocourses',
        'central_rule_nochildren',
        'central_usage_col_activity',
        'central_usage_col_course',
        'central_usage_col_shortname',
        'central_usage_col_status',
        'central_usage_noactivities',
        'central_usage_noplans',
        'competency_add_parent_gone',
        'contrast_apply',
        'contrast_apply_bg',
        'contrast_apply_text',
        'contrast_attention',
        'contrast_clear_bg',
        'contrast_clear_text',
        'contrast_excellent',
        'contrast_fail',
        'contrast_heading',
        'contrast_invalid_bg',
        'contrast_invalid_both',
        'contrast_invalid_help',
        'contrast_invalid_text',
        'contrast_lowest',
        'contrast_means_attention',
        'contrast_means_excellent',
        'contrast_means_pass',
        'contrast_min',
        'contrast_missing',
        'contrast_none_measured',
        'contrast_none_serves',
        'contrast_pass',
        'contrast_passing',
        'contrast_pick_bg',
        'contrast_pick_text',
        'contrast_ratio',
        'contrast_set_one',
        'contrast_suggest_bg',
        'contrast_suggest_heading',
        'contrast_suggest_heading_all',
        'contrast_suggest_text',
        'contrast_unmeasured',
        'contrast_unmeasured_one',
        'contrast_wcag_aa',
        'contrast_wcag_aaa',
        'contrast_wcagversion',
        'custombgcolor',
        'customtextcolor',
        'framework_gone',
        'hubv2_a11y_blocks',
        'hubv2_a11y_board',
        'hubv2_a11y_choose',
        'hubv2_a11y_collapsed',
        'hubv2_a11y_controls',
        'hubv2_a11y_expanded',
        'hubv2_a11y_handle',
        'hubv2_a11y_level',
        'hubv2_a11y_mark',
        'hubv2_a11y_network',
        'hubv2_a11y_node',
        'hubv2_a11y_position',
        'hubv2_a11y_related',
        'hubv2_a11y_rule',
        'hubv2_a11y_select',
        'hubv2_actionsof',
        'hubv2_add_unread',
        'hubv2_aim_places',
        'hubv2_aim_relate',
        'hubv2_aim_search',
        'hubv2_appearance',
        'hubv2_appearance_contrast',
        'hubv2_appearance_fullform',
        'hubv2_appearance_images',
        'hubv2_appearance_notset',
        'hubv2_appearance_saved',
        'hubv2_appearance_title',
        'hubv2_area',
        'hubv2_area_off',
        'hubv2_area_on',
        'hubv2_arrange',
        'hubv2_arrange_board',
        'hubv2_arrange_columns',
        'hubv2_arrange_network',
        'hubv2_arrange_now',
        'hubv2_arrange_short',
        'hubv2_board_cut',
        'hubv2_board_held',
        'hubv2_board_held_small',
        'hubv2_board_lines',
        'hubv2_board_onedomain',
        'hubv2_board_onedomain_short',
        'hubv2_board_reading',
        'hubv2_board_some',
        'hubv2_board_some_short',
        'hubv2_branch_again',
        'hubv2_branch_failed',
        'hubv2_branch_findings',
        'hubv2_branch_gone',
        'hubv2_branch_led',
        'hubv2_branch_left',
        'hubv2_branch_nothere',
        'hubv2_branch_only',
        'hubv2_branch_opening',
        'hubv2_branches_failed',
        'hubv2_broken',
        'hubv2_broken_safe',
        'hubv2_bulk_act',
        'hubv2_bulk_appearance',
        'hubv2_bulk_appearance_commit',
        'hubv2_bulk_appearance_commit_one',
        'hubv2_bulk_appearance_done',
        'hubv2_bulk_appearance_done_field',
        'hubv2_bulk_appearance_done_field_one',
        'hubv2_bulk_appearance_done_one',
        'hubv2_bulk_appearance_intro',
        'hubv2_bulk_appearance_none',
        'hubv2_bulk_appearance_title',
        'hubv2_bulk_appearance_title_one',
        'hubv2_bulk_appearance_unknown',
        'hubv2_bulk_away',
        'hubv2_bulk_away_one',
        'hubv2_bulk_back',
        'hubv2_bulk_back_one',
        'hubv2_bulk_clear',
        'hubv2_bulk_cleared',
        'hubv2_bulk_clearvalue',
        'hubv2_bulk_contrast_low',
        'hubv2_bulk_current',
        'hubv2_bulk_delete',
        'hubv2_bulk_delete_can',
        'hubv2_bulk_delete_can_one',
        'hubv2_bulk_delete_changed',
        'hubv2_bulk_delete_checking',
        'hubv2_bulk_delete_commit',
        'hubv2_bulk_delete_commit_one',
        'hubv2_bulk_delete_done',
        'hubv2_bulk_delete_done_one',
        'hubv2_bulk_delete_kept',
        'hubv2_bulk_delete_none',
        'hubv2_bulk_delete_progress',
        'hubv2_bulk_delete_refused',
        'hubv2_bulk_delete_refused_one',
        'hubv2_bulk_delete_title',
        'hubv2_bulk_delete_title_one',
        'hubv2_bulk_delete_with',
        'hubv2_bulk_delete_with_one',
        'hubv2_bulk_dock',
        'hubv2_bulk_gone',
        'hubv2_bulk_gone_all',
        'hubv2_bulk_gone_one',
        'hubv2_bulk_gone_retry',
        'hubv2_bulk_inside',
        'hubv2_bulk_inside_one',
        'hubv2_bulk_keep',
        'hubv2_bulk_list',
        'hubv2_bulk_listed',
        'hubv2_bulk_more',
        'hubv2_bulk_move',
        'hubv2_bulk_move_along',
        'hubv2_bulk_move_along_one',
        'hubv2_bulk_move_astray',
        'hubv2_bulk_move_astray_one',
        'hubv2_bulk_move_commit',
        'hubv2_bulk_move_commitroot',
        'hubv2_bulk_move_commitroot_one',
        'hubv2_bulk_move_done',
        'hubv2_bulk_move_done_one',
        'hubv2_bulk_move_left',
        'hubv2_bulk_move_left_one',
        'hubv2_bulk_move_minute',
        'hubv2_bulk_move_noundo',
        'hubv2_bulk_move_progress',
        'hubv2_bulk_move_refused',
        'hubv2_bulk_move_skipped',
        'hubv2_bulk_move_skipped_one',
        'hubv2_bulk_move_title',
        'hubv2_bulk_move_title_one',
        'hubv2_bulk_move_tomove',
        'hubv2_bulk_move_toofar',
        'hubv2_bulk_move_went',
        'hubv2_bulk_move_went_one',
        'hubv2_bulk_move_why_elsewhere',
        'hubv2_bulk_move_why_gone',
        'hubv2_bulk_move_why_lost',
        'hubv2_bulk_move_why_parent',
        'hubv2_bulk_moveto_picked',
        'hubv2_bulk_notshown',
        'hubv2_bulk_notshown_one',
        'hubv2_bulk_now',
        'hubv2_bulk_now_none',
        'hubv2_bulk_now_on',
        'hubv2_bulk_only',
        'hubv2_bulk_others',
        'hubv2_bulk_outofsight',
        'hubv2_bulk_picked',
        'hubv2_bulk_released',
        'hubv2_bulk_released_one',
        'hubv2_bulk_removes',
        'hubv2_bulk_removes_one',
        'hubv2_bulk_replaces',
        'hubv2_bulk_replaces_one',
        'hubv2_bulk_select',
        'hubv2_bulk_selected',
        'hubv2_bulk_selected_one',
        'hubv2_bulk_setcolour',
        'hubv2_bulk_toomany',
        'hubv2_bulk_unselect',
        'hubv2_canvas',
        'hubv2_check_back',
        'hubv2_check_back_none',
        'hubv2_check_back_one',
        'hubv2_check_branch',
        'hubv2_check_colour_contrast',
        'hubv2_check_colour_contrast_about',
        'hubv2_check_description_empty',
        'hubv2_check_description_empty_desc',
        'hubv2_check_fix',
        'hubv2_check_fix_touch',
        'hubv2_check_idnumber_empty',
        'hubv2_check_idnumber_empty_desc',
        'hubv2_check_missing',
        'hubv2_check_missing_many',
        'hubv2_check_points',
        'hubv2_check_rule_cannot_fire',
        'hubv2_check_rule_cannot_fire_about',
        'hubv2_check_rule_single_child',
        'hubv2_check_rule_single_child_desc',
        'hubv2_check_rule_without_children',
        'hubv2_check_rule_without_children_desc',
        'hubv2_check_unused',
        'hubv2_check_unused_desc',
        'hubv2_checker',
        'hubv2_checker_again',
        'hubv2_checker_clean',
        'hubv2_checker_close',
        'hubv2_checker_none',
        'hubv2_checker_position',
        'hubv2_checker_title',
        'hubv2_children',
        'hubv2_children_one',
        'hubv2_classicgone',
        'hubv2_classicgone_reader',
        'hubv2_classicgone_touch',
        'hubv2_cmd_arrangeboard',
        'hubv2_cmd_arrangecolumns',
        'hubv2_cmd_arrangenetwork',
        'hubv2_cmd_backfindings',
        'hubv2_cmd_check',
        'hubv2_cmd_lensnone',
        'hubv2_cmd_lensrelations',
        'hubv2_cmd_lensrules',
        'hubv2_cmd_lensusage',
        'hubv2_cmd_lines',
        'hubv2_cmd_links',
        'hubv2_cmd_movepick',
        'hubv2_cmd_moveto',
        'hubv2_cmd_nextfinding',
        'hubv2_cmd_onlybranch',
        'hubv2_cmd_pickagain',
        'hubv2_cmd_pickagain_one',
        'hubv2_cmd_prevfinding',
        'hubv2_cmd_quickchild',
        'hubv2_cmd_quicksibling',
        'hubv2_cmd_relate',
        'hubv2_cmd_relatedone',
        'hubv2_cmd_rename',
        'hubv2_cmd_rule',
        'hubv2_cmd_summary',
        'hubv2_cmd_undomove',
        'hubv2_cmd_viewboth',
        'hubv2_cmd_viewmap',
        'hubv2_cmd_viewoutline',
        'hubv2_cmd_wholetree',
        'hubv2_collapse',
        'hubv2_column_edit',
        'hubv2_columns',
        'hubv2_commands',
        'hubv2_competencies',
        'hubv2_competencies_one',
        'hubv2_context_button',
        'hubv2_context_choose',
        'hubv2_context_failed',
        'hubv2_context_more',
        'hubv2_context_none',
        'hubv2_context_refused',
        'hubv2_context_search',
        'hubv2_delete',
        'hubv2_delete_blocked_badges',
        'hubv2_delete_blocked_changed',
        'hubv2_delete_blocked_closing_links',
        'hubv2_delete_blocked_closing_users',
        'hubv2_delete_blocked_courses',
        'hubv2_delete_blocked_courses_one',
        'hubv2_delete_blocked_courses_some',
        'hubv2_delete_blocked_hide',
        'hubv2_delete_blocked_intro',
        'hubv2_delete_blocked_intro_tree',
        'hubv2_delete_blocked_intro_tree_one',
        'hubv2_delete_blocked_plans',
        'hubv2_delete_blocked_plans_one',
        'hubv2_delete_blocked_plans_some',
        'hubv2_delete_blocked_templates',
        'hubv2_delete_blocked_templates_one',
        'hubv2_delete_blocked_templates_some',
        'hubv2_delete_blocked_title',
        'hubv2_delete_blocked_users',
        'hubv2_delete_blocked_users_one',
        'hubv2_delete_blocked_users_some',
        'hubv2_delete_changed',
        'hubv2_delete_checking',
        'hubv2_delete_commit',
        'hubv2_delete_confirm_leaf',
        'hubv2_delete_confirm_tree',
        'hubv2_delete_confirm_tree_one',
        'hubv2_delete_doing',
        'hubv2_delete_done',
        'hubv2_delete_done_tree',
        'hubv2_delete_done_tree_one',
        'hubv2_delete_not_changed',
        'hubv2_delete_not_checked',
        'hubv2_delete_parentrule',
        'hubv2_delete_seeuse',
        'hubv2_delete_title',
        'hubv2_delete_unanswered',
        'hubv2_delete_unknown',
        'hubv2_delete_unread',
        'hubv2_description',
        'hubv2_done',
        'hubv2_done_all',
        'hubv2_done_available',
        'hubv2_done_available_one',
        'hubv2_done_complete',
        'hubv2_done_evidence',
        'hubv2_done_norule',
        'hubv2_done_nothing',
        'hubv2_done_points',
        'hubv2_done_points_one',
        'hubv2_done_recommend',
        'hubv2_done_required',
        'hubv2_done_required_one',
        'hubv2_drag_first',
        'hubv2_drag_in',
        'hubv2_drag_into',
        'hubv2_drag_intop',
        'hubv2_drag_intotop',
        'hubv2_drag_picked',
        'hubv2_drag_self',
        'hubv2_drag_with',
        'hubv2_drag_with_one',
        'hubv2_drag_withsome',
        'hubv2_edit',
        'hubv2_editor_created',
        'hubv2_editor_name',
        'hubv2_editor_new',
        'hubv2_editor_placeunknown',
        'hubv2_editor_rename',
        'hubv2_editor_renameunknown',
        'hubv2_editor_unknown',
        'hubv2_editor_unread',
        'hubv2_empty_change',
        'hubv2_empty_context',
        'hubv2_empty_start',
        'hubv2_empty_title',
        'hubv2_expand',
        'hubv2_expandall_capped',
        'hubv2_expandview',
        'hubv2_findings',
        'hubv2_findings_one',
        'hubv2_fitback',
        'hubv2_fitview',
        'hubv2_form_discard',
        'hubv2_form_keepwaiting',
        'hubv2_form_leave',
        'hubv2_form_leave_button',
        'hubv2_form_leave_title',
        'hubv2_form_loading',
        'hubv2_form_ready',
        'hubv2_form_refusedlate',
        'hubv2_form_saving',
        'hubv2_form_unanswered',
        'hubv2_form_unsaved',
        'hubv2_form_unsaved_title',
        'hubv2_fw_button',
        'hubv2_fw_context',
        'hubv2_fw_count',
        'hubv2_fw_count_one',
        'hubv2_fw_delete',
        'hubv2_fw_delete_blocked',
        'hubv2_fw_delete_empty',
        'hubv2_fw_delete_with',
        'hubv2_fw_delete_with_one',
        'hubv2_fw_deleted',
        'hubv2_fw_duplicated',
        'hubv2_fw_export',
        'hubv2_fw_failed',
        'hubv2_fw_hidden',
        'hubv2_fw_hiddenmatch',
        'hubv2_fw_hiddenmatch_one',
        'hubv2_fw_hiddentip',
        'hubv2_fw_hide',
        'hubv2_fw_level',
        'hubv2_fw_loading',
        'hubv2_fw_none',
        'hubv2_fw_nowhidden',
        'hubv2_fw_nowvisible',
        'hubv2_fw_search',
        'hubv2_fw_show',
        'hubv2_fw_visibility',
        'hubv2_fw_visibilityunknown',
        'hubv2_goto_findings',
        'hubv2_goto_findings_one',
        'hubv2_goto_none',
        'hubv2_goto_relations',
        'hubv2_goto_relations_one',
        'hubv2_goto_rules',
        'hubv2_import_inlist',
        'hubv2_import_inlistof',
        'hubv2_import_leave',
        'hubv2_import_leave_first',
        'hubv2_import_leave_title',
        'hubv2_import_leave_update',
        'hubv2_import_lost',
        'hubv2_import_lost_first',
        'hubv2_import_refusedlate',
        'hubv2_import_show',
        'hubv2_import_updated',
        'hubv2_import_waiting',
        'hubv2_import_waiting_update',
        'hubv2_insights_failed',
        'hubv2_insights_loading',
        'hubv2_insights_retry',
        'hubv2_keys',
        'hubv2_keys_blocks',
        'hubv2_keys_choose',
        'hubv2_keys_click',
        'hubv2_keys_close',
        'hubv2_keys_connect',
        'hubv2_keys_doubleclick',
        'hubv2_keys_drag',
        'hubv2_keys_ends',
        'hubv2_keys_escape',
        'hubv2_keys_firstwidth',
        'hubv2_keys_fn',
        'hubv2_keys_group_find',
        'hubv2_keys_group_item',
        'hubv2_keys_group_link',
        'hubv2_keys_group_panes',
        'hubv2_keys_group_pick',
        'hubv2_keys_group_walk',
        'hubv2_keys_hide',
        'hubv2_keys_intree',
        'hubv2_keys_letters',
        'hubv2_keys_mark',
        'hubv2_keys_menu',
        'hubv2_keys_move',
        'hubv2_keys_open',
        'hubv2_keys_or',
        'hubv2_keys_pick',
        'hubv2_keys_pickarea',
        'hubv2_keys_picklevel',
        'hubv2_keys_pickon',
        'hubv2_keys_pickto',
        'hubv2_keys_resize',
        'hubv2_keys_rightclick',
        'hubv2_keys_show',
        'hubv2_keys_space',
        'hubv2_keys_step',
        'hubv2_keys_typeahead',
        'hubv2_keys_wheel',
        'hubv2_keys_where',
        'hubv2_keys_widest',
        'hubv2_keys_zoom',
        'hubv2_lens',
        'hubv2_lens_bucket_high',
        'hubv2_lens_bucket_low',
        'hubv2_lens_bucket_mid',
        'hubv2_lens_bucket_unused',
        'hubv2_lens_bucket_used',
        'hubv2_lens_count_courses',
        'hubv2_lens_count_courses_one',
        'hubv2_lens_count_modules',
        'hubv2_lens_count_modules_one',
        'hubv2_lens_count_plans',
        'hubv2_lens_count_plans_one',
        'hubv2_lens_count_templates',
        'hubv2_lens_count_templates_one',
        'hubv2_lens_elsewhere_said',
        'hubv2_lens_elsewhere_said_one',
        'hubv2_lens_legend',
        'hubv2_lens_list',
        'hubv2_lens_list_back',
        'hubv2_lens_list_close',
        'hubv2_lens_list_relations',
        'hubv2_lens_list_rules',
        'hubv2_lens_list_usage',
        'hubv2_lens_measure',
        'hubv2_lens_measure_courses',
        'hubv2_lens_measure_modules',
        'hubv2_lens_measure_plans',
        'hubv2_lens_measure_templates',
        'hubv2_lens_none',
        'hubv2_lens_offmap',
        'hubv2_lens_pair',
        'hubv2_lens_pairaway',
        'hubv2_lens_pairline',
        'hubv2_lens_pairs',
        'hubv2_lens_pairs_empty',
        'hubv2_lens_related',
        'hubv2_lens_relations',
        'hubv2_lens_rule_all',
        'hubv2_lens_rule_cannotfire',
        'hubv2_lens_rule_childpoints',
        'hubv2_lens_rule_childpoints_one',
        'hubv2_lens_rule_childsaid',
        'hubv2_lens_rule_counted',
        'hubv2_lens_rule_countedsaid',
        'hubv2_lens_rule_counts',
        'hubv2_lens_rule_gives',
        'hubv2_lens_rule_points',
        'hubv2_lens_rule_required',
        'hubv2_lens_rule_with',
        'hubv2_lens_rule_without',
        'hubv2_lens_rulelist',
        'hubv2_lens_rules',
        'hubv2_lens_rules_empty',
        'hubv2_lens_unrelated',
        'hubv2_lens_unused_partial',
        'hubv2_lens_unused_said',
        'hubv2_lens_unusedlist',
        'hubv2_lens_usage',
        'hubv2_lens_usage_none',
        'hubv2_lens_usage_presence',
        'hubv2_lens_usageof',
        'hubv2_lens_used_said',
        'hubv2_line_away',
        'hubv2_line_away_one',
        'hubv2_line_full',
        'hubv2_line_goto',
        'hubv2_line_name',
        'hubv2_line_next',
        'hubv2_line_none',
        'hubv2_line_open',
        'hubv2_line_openedsome',
        'hubv2_line_openedsome_one',
        'hubv2_line_undo',
        'hubv2_line_undo_of',
        'hubv2_line_unopened',
        'hubv2_line_unread',
        'hubv2_link_again',
        'hubv2_link_child',
        'hubv2_link_chosen',
        'hubv2_link_first',
        'hubv2_link_kinds',
        'hubv2_link_letgo',
        'hubv2_link_made',
        'hubv2_link_made_one',
        'hubv2_link_madetitle',
        'hubv2_link_many',
        'hubv2_link_note',
        'hubv2_link_reading',
        'hubv2_link_search',
        'hubv2_link_searchfirst',
        'hubv2_link_searchname',
        'hubv2_link_unread',
        'hubv2_link_waits',
        ...self::LINKS_STRINGS,
        'hubv2_loadmore',
        'hubv2_minimap',
        'hubv2_more_failed',
        'hubv2_moreactions',
        'hubv2_move',
        'hubv2_move_elsewhere',
        'hubv2_move_gone',
        'hubv2_move_goneafter',
        'hubv2_move_held',
        'hubv2_move_lost',
        'hubv2_move_noanswer',
        'hubv2_move_not',
        'hubv2_move_partly',
        'hubv2_move_partlytop',
        'hubv2_move_readagain',
        'hubv2_move_reason',
        'hubv2_move_unknown',
        'hubv2_movecancelled',
        'hubv2_moved_back',
        'hubv2_moved_backtop',
        'hubv2_moved_to',
        'hubv2_moved_totop',
        'hubv2_moved_within',
        'hubv2_movedown',
        'hubv2_movedshort_back',
        'hubv2_movedshort_backtop',
        'hubv2_movedshort_to',
        'hubv2_movedshort_totop',
        'hubv2_movedshort_within',
        'hubv2_moveroot',
        'hubv2_moveroot_short',
        'hubv2_moverule_final',
        'hubv2_moverule_newparent',
        'hubv2_moverule_oldparent',
        'hubv2_moveto_after',
        'hubv2_moveto_commit',
        'hubv2_moveto_commitroot',
        'hubv2_moveto_current',
        'hubv2_moveto_end',
        'hubv2_moveto_first',
        'hubv2_moveto_firstposition',
        'hubv2_moveto_follows',
        'hubv2_moveto_followsnone',
        'hubv2_moveto_lastposition',
        'hubv2_moveto_of',
        'hubv2_moveto_parent',
        'hubv2_moveto_pick',
        'hubv2_moveto_position',
        'hubv2_moveto_search',
        'hubv2_moveto_self',
        'hubv2_moveto_title',
        'hubv2_moveto_top',
        'hubv2_moveup',
        'hubv2_moving',
        'hubv2_network_back',
        'hubv2_network_failed',
        'hubv2_network_group',
        'hubv2_network_led',
        'hubv2_network_ledboth',
        'hubv2_network_ledroot',
        'hubv2_network_none',
        'hubv2_network_nonehere',
        'hubv2_network_noparent',
        'hubv2_network_nothere',
        'hubv2_network_nothere_short',
        'hubv2_network_notnear',
        'hubv2_network_outside',
        'hubv2_network_reading',
        'hubv2_network_relate',
        'hubv2_network_relatedmore',
        'hubv2_network_see',
        'hubv2_network_some',
        'hubv2_network_somelost',
        'hubv2_nocolour',
        'hubv2_noderole',
        'hubv2_outline',
        'hubv2_outline_related',
        'hubv2_outline_related_one',
        'hubv2_outline_remaining',
        'hubv2_outline_remaining_one',
        'hubv2_palette_commands',
        'hubv2_palette_field',
        'hubv2_palette_goto',
        'hubv2_palette_keys_close',
        'hubv2_palette_keys_move',
        'hubv2_palette_keys_run',
        'hubv2_palette_none',
        'hubv2_palette_on',
        'hubv2_panel_hide',
        'hubv2_panel_locate',
        'hubv2_panel_show',
        'hubv2_path',
        'hubv2_peek_templates',
        'hubv2_peek_templates_one',
        'hubv2_peek_unread',
        'hubv2_rel_already',
        'hubv2_rel_lost',
        'hubv2_rel_made',
        'hubv2_rel_making',
        'hubv2_rel_notmade',
        'hubv2_rel_notthere',
        'hubv2_rel_notundone',
        'hubv2_rel_still',
        'hubv2_rel_undoing',
        'hubv2_rel_undone',
        'hubv2_rel_unknown',
        'hubv2_relate',
        'hubv2_relate_already',
        'hubv2_relate_off',
        'hubv2_relate_on',
        'hubv2_relate_press',
        'hubv2_relate_second',
        'hubv2_relate_secondkeys',
        'hubv2_relate_short',
        'hubv2_relate_start',
        'hubv2_relate_startkeys',
        'hubv2_relate_startpress',
        'hubv2_relate_structure',
        'hubv2_related_failed',
        'hubv2_related_in',
        'hubv2_reorder_elsewhere',
        'hubv2_reorder_first',
        'hubv2_reorder_last',
        'hubv2_reordered_down',
        'hubv2_reordered_up',
        'hubv2_reparent',
        'hubv2_reparent_attop',
        'hubv2_reparent_child',
        'hubv2_reparent_done',
        'hubv2_reparent_enter',
        'hubv2_reparent_entertop',
        'hubv2_reparent_off',
        'hubv2_reparent_on',
        'hubv2_reparent_root',
        'hubv2_reparent_second',
        'hubv2_reparent_secondkeys',
        'hubv2_reparent_start',
        'hubv2_reparent_startkeys',
        'hubv2_reparent_startpress',
        'hubv2_resizeoutline',
        'hubv2_resizepanel',
        'hubv2_restoreview',
        'hubv2_reveal_gone',
        'hubv2_rootlevel',
        'hubv2_rule_came',
        'hubv2_rule_came_points',
        'hubv2_rule_changed',
        'hubv2_rule_changed_had',
        'hubv2_rule_changed_kept',
        'hubv2_rule_changed_over',
        'hubv2_rule_changed_taken',
        'hubv2_rule_child',
        'hubv2_rule_erases',
        'hubv2_rule_erasespoints',
        'hubv2_rule_fault_needed',
        'hubv2_rule_fault_points',
        'hubv2_rule_fault_short',
        'hubv2_rule_later',
        'hubv2_rule_left',
        'hubv2_rule_needed',
        'hubv2_rule_new',
        'hubv2_rule_none',
        'hubv2_rule_notproficient',
        'hubv2_rule_notputback',
        'hubv2_rule_notsaved',
        'hubv2_rule_notsaved_changed',
        'hubv2_rule_notundone',
        'hubv2_rule_notundone_children',
        'hubv2_rule_saved',
        'hubv2_rule_sum',
        'hubv2_rule_then',
        'hubv2_rule_title',
        'hubv2_rule_undone',
        'hubv2_rule_unknown',
        'hubv2_rule_unread',
        'hubv2_rule_unsaved',
        'hubv2_rule_which',
        'hubv2_scale',
        'hubv2_scale_choose',
        'hubv2_scale_default_of',
        'hubv2_scale_inuse',
        'hubv2_scale_nodefault',
        'hubv2_scale_noproficient',
        'hubv2_scale_notproficient',
        'hubv2_scale_proficient_of',
        'hubv2_scale_title',
        'hubv2_scale_unread',
        'hubv2_scale_values',
        'hubv2_scale_values_one',
        'hubv2_search',
        'hubv2_search_clear',
        'hubv2_search_failed',
        'hubv2_search_none',
        'hubv2_search_nonehelp',
        'hubv2_search_waiting',
        'hubv2_searchnone',
        'hubv2_searchresults',
        'hubv2_searchresults_one',
        'hubv2_sections_failed',
        'hubv2_several',
        'hubv2_several_done',
        'hubv2_several_none',
        'hubv2_sheet_hint',
        'hubv2_sheet_open',
        'hubv2_sheet_see',
        'hubv2_showbefore',
        'hubv2_showmore',
        'hubv2_sim',
        'hubv2_sim_already',
        'hubv2_sim_brief_about',
        'hubv2_sim_brief_norule',
        'hubv2_sim_brief_top',
        'hubv2_sim_brief_uncounted',
        'hubv2_sim_card_complete',
        'hubv2_sim_card_evidence',
        'hubv2_sim_card_lacks',
        'hubv2_sim_card_marked',
        'hubv2_sim_card_nothing',
        'hubv2_sim_card_review',
        'hubv2_sim_card_rule',
        'hubv2_sim_card_sofar',
        'hubv2_sim_card_unknown',
        'hubv2_sim_card_weak',
        'hubv2_sim_children',
        'hubv2_sim_children_one',
        'hubv2_sim_clear',
        'hubv2_sim_cleared',
        'hubv2_sim_completes',
        'hubv2_sim_completesmore',
        'hubv2_sim_does_complete',
        'hubv2_sim_does_evidence',
        'hubv2_sim_does_never',
        'hubv2_sim_does_nothing',
        'hubv2_sim_does_review',
        'hubv2_sim_does_wait',
        'hubv2_sim_does_weak',
        'hubv2_sim_entry_byrule',
        'hubv2_sim_entry_marked',
        'hubv2_sim_entry_stops',
        'hubv2_sim_factmarked',
        'hubv2_sim_factnot',
        'hubv2_sim_follows',
        'hubv2_sim_foot',
        'hubv2_sim_go',
        'hubv2_sim_here',
        'hubv2_sim_hint',
        'hubv2_sim_isdone',
        'hubv2_sim_ismarked',
        'hubv2_sim_its',
        'hubv2_sim_kept',
        'hubv2_sim_kept_one',
        'hubv2_sim_keptaway',
        'hubv2_sim_keptaway_one',
        'hubv2_sim_lacking',
        'hubv2_sim_lacks',
        'hubv2_sim_leave',
        'hubv2_sim_leaveshort',
        'hubv2_sim_list',
        'hubv2_sim_marked',
        'hubv2_sim_markedalone',
        'hubv2_sim_markedrule',
        'hubv2_sim_markrated',
        'hubv2_sim_missing',
        'hubv2_sim_missing_one',
        'hubv2_sim_missingone',
        'hubv2_sim_never',
        'hubv2_sim_norule',
        'hubv2_sim_notsaved',
        'hubv2_sim_off',
        'hubv2_sim_on',
        'hubv2_sim_own',
        'hubv2_sim_points',
        'hubv2_sim_points_one',
        'hubv2_sim_pointsunit',
        'hubv2_sim_press',
        'hubv2_sim_rulereal',
        'hubv2_sim_setrule',
        'hubv2_sim_start',
        'hubv2_sim_startkeys',
        'hubv2_sim_startof',
        'hubv2_sim_startofkeys',
        'hubv2_sim_stops',
        'hubv2_sim_stopshere',
        'hubv2_sim_structure',
        'hubv2_sim_takeoff',
        'hubv2_sim_top',
        'hubv2_sim_uncounted',
        'hubv2_sim_unknown_children',
        'hubv2_sim_unknown_met',
        'hubv2_sim_unknown_rule',
        'hubv2_sim_unknown_scale',
        'hubv2_sim_unmarked',
        'hubv2_sim_unpress',
        'hubv2_sim_unread',
        'hubv2_sim_unread_one',
        'hubv2_sim_unreadmore',
        'hubv2_sim_unreadmore_one',
        'hubv2_sim_waiting',
        'hubv2_sim_waits',
        'hubv2_sim_whom',
        'hubv2_structures_import',
        'hubv2_structures_scales',
        'hubv2_summary_levels',
        'hubv2_summary_title',
        'hubv2_tag1',
        'hubv2_tag2',
        'hubv2_type',
        'hubv2_undo',
        'hubv2_undo_key',
        'hubv2_unread',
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
        'hubv2_viewmenu_back',
        'hubv2_viewmenu_context',
        'hubv2_zoomin',
        'hubv2_zoomnow',
        'hubv2_zoomout',
        'hubv2_zoomreset',
        'hubv2_zoomtip',
        'managecompetencies_addchild',
        'managecompetencies_addcompetency',
        'managecompetencies_category_placeholder',
        'managecompetencies_collapseall',
        'managecompetencies_context',
        'managecompetencies_context_system',
        'managecompetencies_displayoptions',
        'managecompetencies_expandall',
        'managecompetencies_norule',
        'managecompetencies_searchplaceholder',
        'managecompetencies_selectcategory_help',
        'managecompetencies_showhiddenframeworks',
        'managecompetencies_showids',
        'managecompetencies_showrule',
        'managecompetencies_showtaxonomy',
        'managecompetencies_view',
        'managecompetencies_view_both',
        'managecompetencies_view_map',
        'managecompetencies_view_outline',
        'noframeworks',
        'tag1',
        'tag2',
        'type',
    ];

    /**
     * The other components' strings the canvas reads, by component: the wording core's own
     * competency dialogues use.
     *
     * Kept in step with OTHER in js/esm/src/hubv2/strings.ts (hub_map_test).
     */
    public const array OTHER_STRINGS = [
        'core' => [
            'actions', 'apply', 'cancel', 'changessaved', 'closebuttontitle', 'continue', 'idnumber', 'import', 'loading',
            'no', 'opensinnewwindow', 'refresh', 'required', 'save', 'savechanges', 'show', 'yes',
        ],
        'core_langconfig' => ['decsep'],
        'tool_lp' => [
            'addcompetency',
            'addingcompetencywillresetparentrule',
            'aisrequired',
            'competencyoutcome_complete',
            'competencyoutcome_evidence',
            'competencyoutcome_none',
            'competencyoutcome_recommend',
            'deletecompetency',
            'editcompetency',
            'hidden',
            'points',
            'pointsgivenfor',
            'visible',
        ],
    ];

    /**
     * Hand the canvas's strings to the page, so its one read at mount asks the server nothing.
     *
     * Over AJAX (a pane re-rendered by core_dynamic_tabs_get_content) the fragment requirements
     * manager adds them to M.str in the JavaScript the response carries.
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
     * The competency a deep link asks the map to reveal, when it belongs to the framework shown.
     *
     * The id arrives from the URL; it is only a key. What decides is the competency's own record: it
     * is revealed only when it exists and its framework is the one the tab selected, which the tab
     * already checked the viewer may read. Anything else, another framework's competency included, is
     * dropped without a word, as a missing one is.
     *
     * @param competency_framework $framework The framework the map shows.
     * @param int $competencyid The competency the link names; 0 for none.
     * @return array|null Keys: id (int), pathids (int[], its ancestors, root first); null when nothing is revealed.
     */
    public static function reveal_target(competency_framework $framework, int $competencyid): ?array {
        if ($competencyid <= 0) {
            return null;
        }
        $competency = competency::get_record(['id' => $competencyid]);
        if (!$competency || (int) $competency->get('competencyframeworkid') !== (int) $framework->get('id')) {
            return null;
        }
        $path = trim((string) $competency->get('path'), '/');
        $pathids = array_values(array_filter(
            array_map('intval', $path === '' ? [] : explode('/', $path)),
            static fn(int $id): bool => $id > 0
        ));
        return ['id' => (int) $competency->get('id'), 'pathids' => $pathids];
    }

    /**
     * The lens the workspace opens with: the one the pane names (the address's, or the one the workspace last
     * chose), else the viewer's saved one, else none.
     *
     * Each value is only a word: anything but a lens of LENSES counts as none named, so a mistyped link opens the
     * saved lens. The saved value is sanitised on read (helper::get_central_prefs()) and checked again here, so
     * this method alone decides.
     *
     * @param string $requested The pane's lens value, '' when it names none.
     * @param string $saved The viewer's saved lens, '' when none.
     * @return string One of LENSES.
     */
    public static function resolve_lens(string $requested, string $saved): string {
        if (in_array($requested, self::LENSES, true)) {
            return $requested;
        }
        if (in_array($saved, self::LENSES, true)) {
            return $saved;
        }
        return self::DEFAULT_LENS;
    }

    /**
     * What a structure section of the display preference says of the workspace's panes, each member only when it is valid.
     *
     * A width is a whole number within PANE_WIDTHS, or 0 for the pane's first one.
     *
     * @param array $structure The section, stored or sent.
     * @return array Any of outlinewidth (int), panelwidth (int) and panelhidden (bool).
     */
    public static function clean_panes(array $structure): array {
        $panes = [];
        foreach (self::PANE_WIDTHS as $member => [$minimum, $maximum]) {
            $width = $structure[$member] ?? null;
            if (is_int($width) && ($width === 0 || ($width >= $minimum && $width <= $maximum))) {
                $panes[$member] = $width;
            }
        }
        if (is_bool($structure['panelhidden'] ?? null)) {
            $panes['panelhidden'] = $structure['panelhidden'];
        }
        return $panes;
    }

    /**
     * How a structure section of the display preference has the map arranged. It is only a word, matched exactly.
     *
     * @param array $structure The section, stored or sent.
     * @return string One of ARRANGEMENTS, '' when it names none of them.
     */
    public static function clean_arrangement(array $structure): string {
        $named = $structure['arrangement'] ?? null;
        return in_array($named, self::ARRANGEMENTS, true) ? $named : '';
    }

    /**
     * A stored or sent display preference without the members nothing reads any more.
     *
     * @param array $display The preference, decoded.
     * @return array It, every other member as it was.
     */
    public static function without_retired(array $display): array {
        return array_diff_key($display, array_flip(self::RETIRED_DISPLAY));
    }

    /**
     * Clean a client write of the display preference (core_user::clean_preference() calls it, lib.php): the lens, how the map
     * is arranged and what the workspace's panes are drawn at are the stored ones, each unless the write carries a valid one,
     * as is each choice of the Learning plans tab ({@see hub_plans::keep_display()}), and what nothing reads any more is
     * dropped, which a page left open over the upgrade still sends.
     *
     * The mark that the classic view is gone (`classicgone`) is the upgrade's to make: a write takes it away by naming it
     * false, and no write makes it or, by leaving it out, loses it.
     *
     * The hub's script writes through core_user_set_user_preferences, which stores what this returns. Core's REST
     * route for preferences refuses a write this changes, which is every write once a lens is stored, so
     * amd/src/central/preferences.js never uses it.
     *
     * The client sends each of them only in the write that follows its choice (amd/src/central/preferences.js), so a
     * page left open since an earlier visit, saving another display choice, never writes back what it loaded
     * with over one chosen since. The preference is writable by its owner only, so the stored value read here is the
     * writer's own.
     *
     * @param mixed $value The value the client sent (JSON), or null.
     * @param string $name The preference's name.
     * @return string|null The value to store.
     */
    public static function clean_display($value, string $name): ?string {
        if ($value === null) {
            return null;
        }
        $decoded = json_decode((string) $value, true);
        $display = self::without_retired(is_array($decoded) ? $decoded : []);
        $stored = helper::get_central_prefs()['display'];
        $closed = ($display['classicgone'] ?? null) === false;
        unset($display['classicgone']);
        if ($stored['classicgone'] && !$closed) {
            $display['classicgone'] = true;
        }
        $structure = is_array($display['structure'] ?? null) ? $display['structure'] : [];
        $kept = self::clean_panes($structure);
        if (in_array($structure['lens'] ?? null, self::LENSES, true)) {
            $kept['lens'] = $structure['lens'];
        }
        // An unknown one is '', which is filtered out: the stored one stays.
        $kept += array_filter(['arrangement' => self::clean_arrangement($structure)]);
        $members = ['lens' => '', 'arrangement' => '', 'outlinewidth' => 0, 'panelwidth' => 0, 'panelhidden' => false];
        // What was never chosen is not written down as if it had been.
        $kept += array_filter(array_intersect_key($stored['structure'], $members));
        $structure = array_diff_key($structure, $members) + $kept;
        if ($structure !== [] || array_key_exists('structure', $display)) {
            $display['structure'] = $structure;
        }
        $plans = hub_plans::keep_display($display['plans'] ?? null, $stored['plans']);
        unset($display['plans']);
        if ($plans !== []) {
            $display['plans'] = $plans;
        }
        return (string) json_encode($display);
    }

    /**
     * Core's own page of the structures of a context: the way out of a workspace that does not start. It is drawn by the
     * server, for the site as for a category, and asks for the right this tab asks for
     * (competency_framework::can_read_context()).
     *
     * @param \context $context The context the tab resolved, never one the request names.
     * @return \moodle_url
     */
    public static function core_page_url(\context $context): \moodle_url {
        return new \moodle_url('/admin/tool/lp/competencyframeworks.php', ['pagecontextid' => $context->id]);
    }

    /**
     * What stands in the workspace's place, for the page's frame and for the workspace's own: the way out, and what is said while
     * it is waited for and when it never comes. The words go with the address, since the workspace's strings may be what is
     * missing.
     *
     * @param \context $context The context the tab resolved.
     * @return array Keys: url, label, waiting, slow (it takes long), lost (it did not come), reload and refresh (the buttons that
     *     load the page and the tab again); strings.
     */
    public static function way_out(\context $context): array {
        return [
            'url' => self::core_page_url($context)->out(false),
            'label' => get_string('competencyframeworks', 'tool_lp'),
            'waiting' => get_string('hubv2_loading', 'local_dimensions'),
            'slow' => get_string('hubv2_frame_slow', 'local_dimensions'),
            'lost' => get_string('hubv2_frame_lost', 'local_dimensions'),
            'reload' => get_string('hubv2_frame_reload', 'local_dimensions'),
            'refresh' => get_string('hubv2_frame_refresh', 'local_dimensions'),
        ];
    }

    /**
     * What the frame in the workspace's place shows of what is coming: the names the server knows, and which panes.
     *
     * The page's template and the workspace's own script draw one frame from it (workspace_skeleton.mustache, Skeleton.tsx;
     * hub_workspace_contract_test).
     *
     * @param array|null $framework The facts of the framework shown ({@see framework_facts()}), or null.
     * @param array $context Where the hub is ({@see context_facts()}).
     * @param string $layout The view shown; it counts for nothing without a framework.
     * @param array $panes The panes as they were saved ({@see clean_panes()}).
     * @return array Keys: context, contexticon, structure, view, narrowview (strings, '' for a name there is none of), layout (the
     *     view, or 'none'), outline, map, work, panel, rail, none (bool, what is drawn), outlinewidth, panelwidth (int, 0 for the
     *     first one).
     */
    public static function frame(?array $framework, array $context, string $layout, array $panes): array {
        $system = $context['type'] === 'system';
        $names = [
            'outline' => 'managecompetencies_view_outline',
            'map' => 'managecompetencies_view_map',
            'both' => 'managecompetencies_view_both',
        ];
        if ($system) {
            $name = get_string('managecompetencies_context_system', 'local_dimensions');
        } else {
            $name = $context['needscategory'] ? get_string('hubv2_context_choose', 'local_dimensions') : $context['name'];
        }
        $hidden = $panes['panelhidden'] ?? false;
        return [
            'context' => $name,
            'contexticon' => $system ? 'fa-globe' : 'fa-folder',
            'structure' => $framework ? $framework['shortname'] : '',
            'view' => $framework ? get_string($names[$layout], 'local_dimensions') : '',
            // A narrow page shows one pane, the outline for both (js/esm/src/hubv2/useview.ts drawnLayout()).
            'narrowview' => $framework ? get_string($names[$layout === 'both' ? 'outline' : $layout], 'local_dimensions') : '',
            'layout' => $framework ? $layout : 'none',
            'outline' => $framework && $layout !== 'map',
            'map' => $framework && $layout !== 'outline',
            // The Learning plans tab's alone.
            'work' => false,
            'panel' => $framework && !$hidden,
            'rail' => $framework && $hidden,
            'none' => !$framework,
            'outlinewidth' => $panes['outlinewidth'] ?? 0,
            'panelwidth' => $panes['panelwidth'] ?? 0,
        ];
    }

    /**
     * Whether an address names a competency that is not to be shown here.
     *
     * One answer for one that is not there, one of another structure and one the viewer may not read: which of them it was is
     * not told.
     *
     * @param int $competencyid The competency the address names, 0 for none.
     * @param array|null $reveal What was found of it ({@see reveal_target()}), or null.
     * @return bool
     */
    public static function link_gone(int $competencyid, ?array $reveal): bool {
        return $competencyid > 0 && $reveal === null;
    }

    /**
     * The canvas's props, from what the tab resolved for the selected framework, or for none.
     *
     * Without a framework the workspace draws its bar and why it is empty, and nothing else is told: the keys are
     * framework (null), context, wayout, frame, structures, rtl and linkgone. The two shapes are HubProps and EmptyProps in
     * js/esm/src/hubv2/types.ts, told apart by `framework`.
     *
     * @param competency_framework|null $framework The framework shown, null when the context lists none or waits for a
     *     category.
     * @param int $competencycount How many competencies it holds.
     * @param array $roots Its first page of root nodes (helper::structure_nodes()).
     * @param int $roottotal How many roots it has.
     * @param bool $canmanage Whether the viewer manages competencies in the framework's context.
     * @param array|null $reveal The deep link's target ({@see reveal_target()}), or null.
     * @param string $layout The view shown, one of structure::WORKSPACE_VIEWS; anything else is the map.
     * @param array $structures The commands not about one framework (structure::structures_commands()).
     * @param array $context Where the hub is ({@see context_facts()}).
     * @param array $wayout Where to go when the workspace does not start ({@see way_out()}).
     * @param string $lens The lens to open with ({@see resolve_lens()}); anything else is none.
     * @param array $display The viewer's saved structure section (helper::get_central_prefs()); empty for none saved.
     * @param bool $classicgone Whether the viewer is still to be told that the classic view is gone.
     * @param bool $linkgone Whether the address names a competency that is not here ({@see link_gone()}).
     * @return array Keys: framework, context, wayout, frame ({@see frame()}), structures, rtl, linkgone, roots, pagesize,
     *     rulesmodules, courseoutcomes, moduleoutcomes, reveal, layout, lens, arrangement, appearance (null for a reader),
     *     sections (whether a plugin adds panel sections), usageaccess ({@see usage_access::all()}), panes (outline, panel,
     *     panelhidden), classicgone.
     */
    public static function props(
        ?competency_framework $framework,
        int $competencycount,
        array $roots,
        int $roottotal,
        bool $canmanage,
        ?array $reveal,
        string $layout,
        array $structures,
        array $context,
        array $wayout,
        string $lens = self::DEFAULT_LENS,
        array $display = [],
        bool $classicgone = false,
        bool $linkgone = false
    ): array {
        $facts = $framework ? self::framework_facts($framework, $competencycount, $canmanage) : null;
        // The workspace's first layout; the tab's switch tells it of every later one without a reload.
        $layout = in_array($layout, \local_dimensions\output\dynamictabs\structure::WORKSPACE_VIEWS, true) ? $layout : 'map';
        $panes = self::clean_panes($display);
        $everywhere = [
            'framework' => $facts,
            'context' => $context,
            'wayout' => $wayout,
            'frame' => self::frame($facts, $context, $layout, $panes),
            // Creating and importing a framework where the tab lists them, what it lists, and the scales page; nothing of
            // these for a reader but where.
            'structures' => [
                'contextid' => (int) ($structures['contextid'] ?? 0),
                'children' => !empty($structures['children']),
                'cancreate' => !empty($structures['cancreate']),
                'canscalespage' => !empty($structures['canscalespage']),
                'scalesurl' => (string) ($structures['scalesurl'] ?? ''),
            ],
            // The page's language decides the direction the tree grows in, as it decides the page's.
            'rtl' => right_to_left(),
            'linkgone' => $linkgone,
        ];
        if (!$framework) {
            return $everywhere;
        }

        return $everywhere + [
            'roots' => [
                'items' => array_values($roots),
                'total' => $roottotal,
            ],
            'pagesize' => helper::STRUCTURE_PAGE_SIZE,
            'rulesmodules' => $canmanage ? helper::get_competency_rule_modules() : [],
            'courseoutcomes' => helper::course_outcome_options(),
            'moduleoutcomes' => helper::module_outcome_options(),
            'reveal' => $reveal,
            'layout' => $layout,
            // The workspace's first lens; it then keeps the address, the pane and the preference in step itself.
            'lens' => in_array($lens, self::LENSES, true) ? $lens : self::DEFAULT_LENS,
            // How its map is arranged at first; what is chosen on the page then has the word (usearrange.ts).
            'arrangement' => self::clean_arrangement($display) ?: self::DEFAULT_ARRANGEMENT,
            // The bulk dock's "Set appearance" choices; a reader has no dock, so none.
            'appearance' => $canmanage ? self::appearance_options() : null,
            // Whether any plugin listens for the panel's companion sections: without one the panel never asks.
            'sections' => self::has_panel_sections(),
            // How much of any competency's usage this viewer may be told: a reader's panel says so without asking.
            'usageaccess' => usage_access::all(),
            // For the first paint alone: once it runs, the workspace reads the page's own store (amd/src/central/preferences.js).
            'panes' => [
                'outline' => $panes['outlinewidth'] ?? 0,
                'panel' => $panes['panelwidth'] ?? 0,
                'panelhidden' => $panes['panelhidden'] ?? false,
            ],
            'classicgone' => $classicgone,
        ];
    }

    /**
     * Where the hub is, for the workspace's bar: the site or a course category, and what may be done about it.
     *
     * Names are the plain spelling. `name` is the category's own and `path` the nested one, its ancestors first; the site
     * has neither, since its name in the bar is a word of the interface.
     *
     * @param array $resolved The tab's context (helper::resolve_central_context()).
     * @param bool $locked Whether the hub was entered from a category's menu and stays there.
     * @return array Keys: type ('system' or 'coursecat'), id (int, the category, 0 for none), name, path (strings),
     *     hidden (bool), locked (bool), needscategory (bool, a category is still to be chosen), cansystem (bool, whether
     *     the viewer may go to the site), offershidden (bool, whether hidden categories are offered).
     */
    public static function context_facts(array $resolved, bool $locked): array {
        $categoryid = (int) $resolved['categoryid'];
        $category = $categoryid > 0 ? \core_course_category::get($categoryid, IGNORE_MISSING, true) : null;
        $locked = $locked && $categoryid > 0;
        return [
            'type' => (string) $resolved['contexttype'],
            'id' => $categoryid,
            'name' => $category ? plaintext::format($category->name, $resolved['context']) : '',
            'path' => $category ? plaintext::from_formatted($category->get_nested_name(false, ' / ', ['escape' => false])) : '',
            'hidden' => $category && !$category->visible,
            'locked' => $locked,
            'needscategory' => (bool) $resolved['needscategory'],
            'cansystem' => helper::can_read_competency_context(\context_system::instance()),
            'offershidden' => contextbar::offers_hidden($locked),
        ];
    }

    /**
     * Whether a plugin listens for {@see \local_dimensions\hook\competency_panel_sections}, so the panel's reader
     * asks for the sections of each selection; a site without one sends no request for them.
     *
     * Read from the hook manager's list of callbacks, which costs no statement.
     *
     * @return bool
     */
    public static function has_panel_sections(): bool {
        $callbacks = \core\di::get(\core\hook\manager::class)
            ->get_callbacks_for_hook(\local_dimensions\hook\competency_panel_sections::class);
        foreach ($callbacks as $definition) {
            if (empty($definition['disabled'])) {
                return true;
            }
        }
        return false;
    }

    /**
     * The options of the appearance fields that are selects, for the bulk dock's "Set appearance" dialogue.
     *
     * Each list is the field's option labels in its own order, plain text, so position + 1 is what
     * local_dimensions_set_competencies_appearance takes as the value (helper::select_raw_options()); a field
     * that is not provisioned has none.
     *
     * @return array Keys: tag1, tag2, type; each a list of strings.
     */
    public static function appearance_options(): array {
        $system = \context_system::instance();
        $options = [];
        foreach (['tag1', 'tag2', 'type'] as $name) {
            $field = helper::find_field_by_shortname(
                \local_dimensions\external\set_competencies_appearance::FIELDS[$name],
                helper::AREA_COMPETENCY
            );
            $labels = $field ? helper::select_raw_options($field) : [];
            $options[$name] = array_map(static fn(string $label): string => plaintext::format($label, $system), $labels);
        }
        return $options;
    }

    /**
     * What the root node says of the framework: the facts core's framework page shows.
     *
     * Names are the plain spelling (the canvas writes text, never markup). The taxonomy terms are core's, level by
     * level as competency_framework::get_taxonomy() reads them, localised with core's strings; a level past the
     * ones the framework names is core's fallback, `taxonomyfallback`. The scale's values carry the framework's
     * configuration (which value is the default, which are proficient), read from its scaleconfiguration.
     *
     * @param competency_framework $framework The framework.
     * @param int $competencycount How many competencies it holds.
     * @param bool $canmanage Whether the viewer manages competencies in the framework's context.
     * @return array Keys: id, shortname, idnumber, description (formatted, trusted HTML; '' when it says nothing),
     *     competencycount, canmanage, visible, contextname, scale (name, values: id, name, isdefault, proficient),
     *     taxonomies (string[], level 1 first), taxonomyfallback.
     */
    public static function framework_facts(competency_framework $framework, int $competencycount, bool $canmanage): array {
        $context = $framework->get_context();

        $terms = competency_framework::get_taxonomies_list();
        // The persistent's getter for 'taxonomies' is competency_framework::get_taxonomies(): an array of the
        // levels the framework names, keyed from 1, never the stored comma list. Each level is then read through
        // get_taxonomy(), core's own fallback included.
        $levels = count((array) $framework->get('taxonomies'));
        $taxonomies = [];
        for ($level = 1; $level <= $levels; $level++) {
            $taxonomies[] = (string) $terms[$framework->get_taxonomy($level)];
        }

        $description = format_text(
            (string) $framework->get('description'),
            (int) $framework->get('descriptionformat'),
            ['context' => $context]
        );

        return [
            'id' => (int) $framework->get('id'),
            'shortname' => plaintext::format($framework->get('shortname'), $context),
            'idnumber' => (string) $framework->get('idnumber'),
            'description' => trim(strip_tags($description)) === '' ? '' : $description,
            'competencycount' => $competencycount,
            'canmanage' => $canmanage,
            'visible' => (bool) $framework->get('visible'),
            'contextname' => plaintext::from_formatted($context->get_context_name(false, false, false)),
            'scale' => self::scale_facts($framework),
            'taxonomies' => $taxonomies,
            'taxonomyfallback' => (string) $terms[competency_framework::TAXONOMY_COMPETENCY],
        ];
    }

    /**
     * The framework's scale: its name and values, each with the framework's default and proficiency marks.
     *
     * @param competency_framework $framework The framework.
     * @return array Keys: name (string), values ({@see helper::scale_values()}); an empty name and no values when
     *     the scale is gone.
     */
    private static function scale_facts(competency_framework $framework): array {
        global $DB;
        $scale = $DB->get_record('scale', ['id' => (int) $framework->get('scaleid')]);
        if (!$scale) {
            return ['name' => '', 'values' => []];
        }
        $system = \context_system::instance();
        return [
            'name' => plaintext::format((string) $scale->name, $system),
            'values' => helper::scale_values((string) $scale->scale, (string) $framework->get('scaleconfiguration'), $system),
        ];
    }

    /**
     * The hub's map view for what the retired hubv2.php link carried.
     *
     * Only the three navigation values the old page read are carried, each only when it was given;
     * the hub resolves and checks them itself, exactly as it does for a hand-typed link.
     *
     * @param string $contexttype 'system', 'coursecat', or '' when the link named none.
     * @param int $categoryid The category, 0 when the link named none.
     * @param int $frameworkid The framework, 0 when the link named none.
     * @return \moodle_url central.php on the Competencies tab, in the map view.
     */
    public static function legacy_url(string $contexttype, int $categoryid, int $frameworkid): \moodle_url {
        $params = ['tab' => 'structure', 'view' => 'map'];
        if (in_array($contexttype, ['system', 'coursecat'], true)) {
            $params['contexttype'] = $contexttype;
        }
        if ($categoryid > 0) {
            $params['categoryid'] = $categoryid;
        }
        if ($frameworkid > 0) {
            $params['frameworkid'] = $frameworkid;
        }
        return new \moodle_url('/local/dimensions/central.php', $params);
    }
}
