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
 * View full plan overview page renderable.
 *
 * Rendered by view-plan.php: the plan's competencies as an accordion list or a card grid.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output;

use renderable;
use templatable;
use renderer_base;
use core_competency\api;
use core_competency\competency_framework;
use core_competency\plan;
use core_competency\user_competency;
use local_dimensions\constants;
use local_dimensions\local\plaintext;
use local_dimensions\scss_manager;

/**
 * Renderable class for the full plan overview.
 *
 * Shows all competencies in a plan with proficiency status,
 * rating and details in an accordion layout.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class view_plan_summary_page implements renderable, templatable {
    use customfield_reader;

    /** @var plan The plan object */
    private readonly plan $plan;

    /** @var int The competency the address asked to open (view-plan.php's competencyid), not yet checked. */
    private readonly int $requestedcompetencyid;

    /**
     * Constructor.
     *
     * @param plan $plan The learning plan
     * @param int $requestedcompetencyid The competency the address asked to open, 0 for none; any value
     *     is accepted here and handed on only when export_for_template() finds it among the plan's rows.
     */
    public function __construct(plan $plan, int $requestedcompetencyid = 0) {
        $this->plan = $plan;
        $this->requestedcompetencyid = $requestedcompetencyid;
    }

    /**
     * The actions row between the hero and the filter line (local_dimensions/plan_actions).
     *
     * The plan's status is named only in the draft states the review actions are about; the actions
     * are core's (plan_access::review_actions()); the link to core's plan page is drawn for every
     * viewer, named after what core lets them do there. noredirect is read by a theme that sends plan
     * owners from core's page to this one, so it does not send them back; core ignores it.
     *
     * @param plan $plan The plan being viewed.
     * @return array The partial's context.
     */
    private static function plan_actions(plan $plan): array {
        $planid = (int) $plan->get('id');
        $review = \local_dimensions\local\plan_access::review_actions($plan);
        $tones = [
            plan::STATUS_DRAFT => 'neutral',
            plan::STATUS_WAITING_FOR_REVIEW => 'warning',
            plan::STATUS_IN_REVIEW => 'info',
        ];
        $status = (int) $plan->get('status');

        $actions = [
            'planid' => $planid,
            'hasstatus' => isset($tones[$status]),
            'isrequestreviewallowed' => $review['isrequestreviewallowed'],
            'iscancelreviewrequestallowed' => $review['iscancelreviewrequestallowed'],
            'hasreviewaction' => $review['isrequestreviewallowed'] || $review['iscancelreviewrequestallowed'],
            'planurl' => (new \moodle_url('/admin/tool/lp/plan.php', ['id' => $planid, 'noredirect' => 1]))->out(false),
            'planlinklabel' => $plan->can_manage()
                ? get_string('plan_link_manage', 'local_dimensions')
                : get_string('plan_link_core', 'local_dimensions'),
        ];
        if ($actions['hasstatus']) {
            // Core's own status name, the words its plan page uses.
            $actions['status'] = ['label' => $plan->get_statusname(), 'tone' => $tones[$status]];
        }
        return $actions;
    }

    /**
     * The competency the page module opens on load: the requested one, or 0.
     *
     * Handed on only when it is one of the rows this page lists and the viewer may open a detail. Any
     * other value - another plan's competency, one that does not exist, zero or less - is 0, the same
     * answer for each, so the page is exactly the plain overview and says nothing about the id.
     *
     * @param int $requested The requested competency id.
     * @param array $competencies The rows the page lists.
     * @param bool $candetail Whether the viewer may open a competency's detail.
     * @return int
     */
    private static function open_competency_id(int $requested, array $competencies, bool $candetail): int {
        if (!$candetail || $requested <= 0) {
            return 0;
        }
        $listed = array_map(fn($competency) => (int) $competency['id'], $competencies);
        return in_array($requested, $listed, true) ? $requested : 0;
    }

    /**
     * The learner's favourites, as the whole stored map plus this plan's own list.
     *
     * The map is handed to the client intact because a write has to preserve the other
     * plans' entries: the page only knows about one plan, and writing just its key would
     * silently drop every favourite the learner set elsewhere.
     *
     * @param int $planid The plan being viewed.
     * @return array Keys: map (plan id => competency ids), ids (this plan's list).
     */
    private static function resolve_favourites(int $planid): array {
        $stored = json_decode((string) get_user_preferences(constants::PREF_LEARNER_FAV, ''), true);
        $stored = is_array($stored) ? $stored : [];
        $ids = $stored[(string) $planid] ?? [];

        return [
            'map' => $stored,
            'ids' => is_array($ids) ? array_map('intval', $ids) : [],
        ];
    }

    /**
     * An admin-set label (a scale item, a select option) as the learner reads it.
     *
     * Both are stored as typed, so a multilang label must be filtered to one language. Plain
     * spelling: the template prints it through a double stash.
     *
     * @param string $label The stored label.
     * @param \core\context $context The context of the competency the label belongs to.
     * @return string
     */
    private static function plain_label(string $label, \core\context $context): string {
        if ($label === '') {
            return '';
        }
        return plaintext::format($label, $context);
    }

    /**
     * The context and the scale items of each competency, read once per framework and scale.
     *
     * core_competency\competency::get_context() and get_scale() read the framework and the scale again
     * on every call, which on a long plan is most of the page's statements.
     *
     * @param \core_competency\competency[] $competencies The plan's competencies.
     * @return array Competency id => ['context' => \core\context, 'scale' => array of scale items].
     */
    private static function frameworks_and_scales(array $competencies): array {
        global $DB;

        if (!$competencies) {
            return [];
        }
        $frameworkids = array_unique(array_map(fn($c) => (int) $c->get('competencyframeworkid'), $competencies));
        [$insql, $params] = $DB->get_in_or_equal($frameworkids, SQL_PARAMS_NAMED);
        $frameworks = competency_framework::get_records_select("id $insql", $params);

        // A competency without a scale of its own uses its framework's.
        $scaleids = [];
        foreach ($competencies as $competency) {
            $scaleids[(int) $competency->get('id')] = (int) ($competency->get('scaleid')
                ?? $frameworks[$competency->get('competencyframeworkid')]->get('scaleid'));
        }
        $items = [];
        foreach ($DB->get_records_list('scale', 'id', array_unique($scaleids)) as $scale) {
            $items[(int) $scale->id] = (new \grade_scale($scale, false))->load_items();
        }

        $resolved = [];
        foreach ($competencies as $competency) {
            $id = (int) $competency->get('id');
            $resolved[$id] = [
                'context' => $frameworks[$competency->get('competencyframeworkid')]->get_context(),
                'scale' => $items[$scaleids[$id]] ?? [],
            ];
        }
        return $resolved;
    }

    /**
     * Order the exported competency rows for the first paint.
     *
     * @param array $competencies Exported competency rows.
     * @param string $sort One of planorder, name, completed, favourites.
     * @return array The rows in display order.
     */
    private static function sort_competencies(array $competencies, string $sort): array {
        if ($sort === 'favourites') {
            // A stable partition, so each group keeps the plan's own order inside it.
            $starred = array_filter($competencies, fn($c) => !empty($c['isfavourite']));
            $rest = array_filter($competencies, fn($c) => empty($c['isfavourite']));
            return array_merge(array_values($starred), array_values($rest));
        }

        if ($sort === 'name') {
            // Sorting the names alone keeps the collator locale-aware without touching the rows.
            $names = array_column($competencies, 'shortname');
            \core_collator::asort($names, \core_collator::SORT_STRING);
            $sorted = [];
            foreach (array_keys($names) as $index) {
                $sorted[] = $competencies[$index];
            }
            return $sorted;
        }

        if ($sort === 'completed') {
            // A stable partition, so each group keeps the plan's own order inside it.
            $done = array_filter($competencies, fn($c) => !empty($c['isproficient']));
            $rest = array_filter($competencies, fn($c) => empty($c['isproficient']));
            return array_merge(array_values($done), array_values($rest));
        }

        return $competencies;
    }

    /**
     * The filter line's context (local_dimensions/filter_line), from the page's own export.
     *
     * The scope is "To do" then "All"; the star is drawn for the plan's owner and hidden until a
     * favourite exists; the organise menu is the sort menu, "Favourites first" only beside the
     * star; the view toggle is List, Cards and, for a viewer who gets the competencies' detail, Journey,
     * drawn hidden until local_dimensions/plan_journey is armed (a view that needs JavaScript is never a
     * dead button). Every starting state is the one the export already resolved from the stored
     * preference, so the line and the list below it agree at first paint.
     *
     * @param array $data The page's export, with its counts, flags and chip filters set.
     * @return array The partial's context.
     */
    private static function line(array $data): array {
        $sorts = [
            'planorder' => get_string('sort_planorder', 'local_dimensions'),
            'name' => get_string('sort_name', 'local_dimensions'),
            'completed' => get_string('sort_completedfirst', 'local_dimensions'),
        ];
        if ($data['showstar']) {
            $sorts['favourites'] = get_string('sort_favourites', 'local_dimensions');
        }
        $sortoptions = [];
        foreach ($sorts as $value => $label) {
            $sortoptions[] = ['value' => $value, 'label' => $label, 'checked' => ($data['sortmode'] === $value)];
        }

        $views = [
            [
                'value' => 'list',
                'label' => get_string('line_view_list', 'local_dimensions'),
                'icon' => 'fa-list',
                'current' => $data['view_is_list'],
                'hidden' => false,
            ],
            [
                'value' => 'grid',
                'label' => get_string('line_view_cards', 'local_dimensions'),
                'icon' => 'fa-th-large',
                'current' => $data['view_is_grid'],
                'hidden' => false,
            ],
        ];
        if ($data['candetail']) {
            // The Journey reads the competencies' evidence: the overview's detail rule (plan_journey::page()).
            $views[] = [
                'value' => 'journey',
                'label' => get_string('line_view_journey', 'local_dimensions'),
                'icon' => 'fa-history',
                'current' => $data['view_is_journey'],
                'hidden' => true,
            ];
        }

        return [
            'id' => 'local-dimensions-viewplan',
            'scopelabel' => get_string('filter_competencies', 'local_dimensions'),
            'scopehidden' => false,
            'scope' => [
                [
                    'value' => 'incomplete',
                    'label' => get_string('todo', 'local_dimensions'),
                    'count' => $data['incompletecount'],
                    'hascount' => true,
                    'checked' => $data['filter_is_incomplete'],
                    'absent' => $data['todoabsent'],
                ],
                [
                    'value' => 'all',
                    'label' => get_string('filter_all', 'local_dimensions'),
                    'count' => $data['competencycount'],
                    'hascount' => true,
                    'checked' => $data['filter_is_all'],
                    'absent' => false,
                ],
            ],
            'searchlabel' => get_string('line_search_competencies_label', 'local_dimensions'),
            'searchplaceholder' => get_string('line_search_competencies', 'local_dimensions'),
            'itemslabel' => get_string('line_suggest_competencies', 'local_dimensions'),
            'hasstar' => $data['showstar'],
            'star' => [
                'pressed' => $data['favonly'],
                'count' => $data['favouritecount'],
                'hidden' => !$data['hasfavourites'],
            ],
            'haschipfilters' => $data['haschipfilters'],
            'chipfilters' => $data['chipfilters'],
            'showcount' => $data['filter_is_incomplete'] ? $data['incompletecount'] : $data['competencycount'],
            'hasorganise' => true,
            'sortoptions' => $sortoptions,
            'hasviews' => true,
            'views' => $views,
        ];
    }

    /**
     * Export data for use in a Mustache template.
     *
     * @param renderer_base $output The renderer
     * @return array Template context data
     */
    #[\Override]
    public function export_for_template(renderer_base $output): array {
        global $DB, $USER;

        // Get percentage display mode setting.
        $percentagemode = get_config('local_dimensions', 'percentagedisplaymode');
        if (empty($percentagemode)) {
            $percentagemode = 'hover';
        }

        // Get plan template for hero header data.
        // For individual plans (no template), use the plan's own name and description.
        $template = $this->plan->get_template();
        $templatename = $template ? format_string($template->get('shortname')) : format_string($this->plan->get('name'));
        if ($template) {
            $templatedesc = format_text($template->get('description'), $template->get('descriptionformat'));
        } else {
            // Individual plan - use plan's own description.
            $templatedesc = format_text($this->plan->get('description'), $this->plan->get('descriptionformat'));
        }

        // Get template custom fields for styling.
        $bgcolor = null;
        $textcolor = null;
        if ($template) {
            $bgcolor = $this->get_colour_field((int) $template->get('id'), constants::CFIELD_CUSTOMBGCOLOR, 'lp');
            $textcolor = $this->get_colour_field((int) $template->get('id'), constants::CFIELD_CUSTOMTEXTCOLOR, 'lp');
        }

        // Get due date if set.
        $duedate = $this->plan->get('duedate');
        $duedateformatted = null;
        if ($duedate && $duedate > 0) {
            $duedateformatted = userdate($duedate, get_string('strftimedaydatetime', 'langconfig'));
        }

        $bgimage = $template ? $this->get_custom_field_image_url(
            $template->get('id'),
            constants::CFIELD_CUSTOMBGIMAGE,
            'lp'
        ) : null;

        // The fold is stored per plan, so this hero's key is the plan's own.
        $herostate = \local_dimensions\helper::resolve_hero_state('p' . (int) $this->plan->get('id'));

        $data = [
            'planid' => $this->plan->get('id'),
            'percentagemode' => $percentagemode,
            'hero' => [
                'title' => $templatename,
                'description' => [
                    'html' => $templatedesc,
                    'id' => 'local-dimensions-plan-' . (int) $this->plan->get('id') . '-desc',
                ],
                'hasdescription' => !empty($templatedesc),
                'bgcolor' => $bgcolor,
                'hasbgcolor' => !empty($bgcolor),
                'textcolor' => $textcolor,
                'hastextcolor' => !empty($textcolor),
                'duedate' => $duedateformatted,
                'hasduedate' => !empty($duedateformatted),
                'bgimage' => $bgimage,
                'hasbgimage' => !empty($bgimage),
                /* Resolved server-side so a hero the learner folded is already folded on the
                   first paint - toggling it after paint would show the tall header and then
                   snap it shut under the reader. */
                'slim' => $herostate['slim'],
                'herokey' => $herostate['key'],
                'herostatejson' => $herostate['statejson'],
            ],
            'competencies' => [],
            'competencycount' => 0,
            /* Whether this viewer may open a competency's detail. Every detail loads through
               api::get_plan_competency(), which checks user_competency::can_read_user(), while the
               plan itself was read through plan::can_read() - which accepts the draft capabilities
               for a draft plan and so admits viewers that check refuses. The template withholds
               the detail control from them rather than offer one that can only fail. */
            'candetail' => user_competency::can_read_user((int) $this->plan->get('userid')),
        ];

        // Determine which property to use based on plan status.
        $iscompleted = $this->plan->get('status') == plan::STATUS_COMPLETE;
        $ucproperty = $iscompleted ? 'usercompetencyplan' : 'usercompetency';

        // Resolve the configured accordion subline source for this template.
        // Individual plans (no template) use the "status" source.
        $sublinesource = $template
            ? \local_dimensions\helper::get_template_subline_source($template->get('id'))
            : constants::SUBLINE_STATUS;
        $data['subline_is_status'] = ($sublinesource === constants::SUBLINE_STATUS);
        $data['subline_is_rating'] = ($sublinesource === constants::SUBLINE_RATING);
        $data['subline_is_text'] = in_array(
            $sublinesource,
            [constants::SUBLINE_TAG1, constants::SUBLINE_TAG2],
            true
        );

        // Configured chip-filter shortnames for this view (competency area).
        $filtershortnames = \local_dimensions\chip_filters::parse_shortnames(
            (string) get_config('local_dimensions', 'viewplan_filter_fields')
        );

        /* Get all competencies in the plan with user data. A failure here is core's error to
           show, as tool_lp's plan page does: an empty list would read as a plan with nothing in it. */
        $pclist = api::list_plan_competencies($this->plan->get('id'));

        // Everything a row reads beside its rating comes from one read for the whole plan.
        $listed = array_map(fn($pc) => $pc->competency, $pclist);
        $listedids = array_map(fn($competency) => (int) $competency->get('id'), $listed);
        $resolved = self::frameworks_and_scales($listed);
        $metadata = $data['subline_is_text'] ? \local_dimensions\competency_metadata_cache::get_many($listedids) : [];
        $chipvalues = \local_dimensions\chip_filters::get_competencies_values($listedids, $filtershortnames);

        foreach ($pclist as $pc) {
            $comp = $pc->competency;
            $compid = (int) $comp->get('id');
            $context = $resolved[$compid]['context'];
            $usercomp = $pc->$ucproperty;

            // Proficiency drives the row's completed state and its badge.
            $isproficient = $usercomp ? $usercomp->get('proficiency') : false;

            // Get grade/rating.
            $grade = $usercomp ? $usercomp->get('grade') : null;
            $hasrating = !empty($grade);
            $ratingtext = get_string('not_evaluated', 'local_dimensions');
            if ($grade) {
                $scalevalues = $resolved[$compid]['scale'];
                if (isset($scalevalues[$grade - 1])) {
                    $ratingtext = self::plain_label($scalevalues[$grade - 1], $context);
                }
            }

            // Resolve the dynamic subline shown in the accordion header. The "status" source
            // is the rating badge or "to do" pill the template draws itself; rating and the
            // tags surface a text value.
            $sublinetext = '';
            switch ($sublinesource) {
                case constants::SUBLINE_RATING:
                    $sublinetext = $hasrating ? $ratingtext : '';
                    break;
                case constants::SUBLINE_TAG1:
                    // Tag1/tag2 are select custom fields: the metadata carries the chosen option's stored label.
                    $sublinetext = self::plain_label((string) $metadata[$compid]['tag1'], $context);
                    break;
                case constants::SUBLINE_TAG2:
                    $sublinetext = self::plain_label((string) $metadata[$compid]['tag2'], $context);
                    break;
                case constants::SUBLINE_NONE:
                case constants::SUBLINE_STATUS:
                default:
                    // STATUS uses the existing rating/todo template block;
                    // NONE is rendered as no subline at all.
                    break;
            }

            $data['competencies'][] = [
                'id' => $comp->get('id'),
                // The plan's own order, stamped before any sort so the client can restore it.
                'planorder' => count($data['competencies']),
                // Plain: the template's double stash escapes it, and the name sort compares it.
                'shortname' => plaintext::format($comp->get('shortname'), $context),
                'isproficient' => $isproficient,
                'rating' => $ratingtext,
                'hasrating' => $hasrating,
                'sublinetext' => $sublinetext,
                'hassublinetext' => ($sublinetext !== ''),
                'filtervaluesjson' => json_encode((object) ($chipvalues[$compid] ?? [])),
            ];
        }

        /* Other plugins may add status pills beside the rows. One dispatch for the whole page, before the
           sort, with the plan owner (the listener decides what the viewer may see) and every id shown. */
        $statushook = new \local_dimensions\hook\competency_status_badges(
            (int) $this->plan->get('userid'),
            array_map(fn($competency) => (int) $competency['id'], $data['competencies'])
        );
        \core\di::get(\core\hook\manager::class)->dispatch($statushook);
        foreach ($data['competencies'] as $index => $competency) {
            $badges = $statushook->get_badges((int) $competency['id']);
            $data['competencies'][$index]['statusbadges'] = $badges;
            $data['competencies'][$index]['hasstatusbadges'] = !empty($badges);
        }

        /* The star is the learner's own shortlist, so it is gated twice: by the admin toggle
           that turns the whole feature off (mirrors block_dimensions/enable_favourites), and
           by the own-plan guard view-plan.php uses for the return context - a manager reviewing
           someone else's plan must not star competencies out of it into their own list. When
           either fails the feature collapses to nothing, since every part keys off showstar. */
        $enablefavourites = get_config('local_dimensions', 'enablefavourites');
        // Default on when the config was never written, as the companion block does.
        $favouritesenabled = ($enablefavourites === false) ? true : (bool) $enablefavourites;
        $showfavourites = $favouritesenabled
            && ((int) $this->plan->get('userid') === (int) $USER->id);
        $favourites = self::resolve_favourites((int) $this->plan->get('id'));
        $favouriteids = $showfavourites ? $favourites['ids'] : [];
        foreach ($data['competencies'] as $index => $competency) {
            $data['competencies'][$index]['isfavourite'] = in_array((int) $competency['id'], $favouriteids, true);
            // One name per star, the same in both states: the pressed state says whether it is on.
            $data['competencies'][$index]['starlabel'] = get_string('fav_star', 'local_dimensions', $competency['shortname']);
        }

        /* Resolve the learner's stored chrome and apply it here rather than after paint:
           re-ordering client-side would show the plan order first and then rearrange it
           under the reader. */
        $view = \local_dimensions\local\learner_view::resolve();
        $sort = ($view['sort'] === 'favourites' && !$showfavourites) ? 'planorder' : $view['sort'];
        $data['competencies'] = self::sort_competencies($data['competencies'], $sort);
        $data['sortmode'] = $sort;
        $data['sort_is_planorder'] = ($sort === 'planorder');
        $data['sort_is_name'] = ($sort === 'name');
        $data['sort_is_completed'] = ($sort === 'completed');
        $data['sort_is_favourites'] = ($sort === 'favourites');
        $data['filter_is_incomplete'] = ($view['filter'] === 'incomplete');
        $data['filter_is_all'] = ($view['filter'] === 'all');
        /* Journey reads the competencies' evidence, so a viewer without the detail is painted the list; the
           stored choice itself is seeded below untouched, so a save on this page does not overwrite it. */
        $layout = ($view['view'] === 'journey' && !$data['candetail']) ? 'list' : $view['view'];
        $data['viewmode'] = $layout;
        $data['view_is_list'] = ($layout === 'list');
        $data['view_is_grid'] = ($layout === 'grid');
        $data['view_is_journey'] = ($layout === 'journey');
        $data['hasjourney'] = $data['candetail'];
        $data['journey'] = ['planid' => (int) $this->plan->get('id')];
        $data['showstar'] = $showfavourites;
        /* The filter appears only once there is something to filter to - the rule the
           companion block applies to its own favourites pill. */
        $data['favouritecount'] = count(array_filter($data['competencies'], fn($c) => !empty($c['isfavourite'])));
        $data['hasfavourites'] = ($data['favouritecount'] > 0);

        /* The whole resolved state, handed to the client as one object. A write replaces the
           entire preference, so seeding it key by key means any key the page forgot to read
           is silently reset on the next save. */
        $data['viewstatejson'] = json_encode([
            'sort' => $sort,
            'filter' => $view['filter'],
            'favonly' => $showfavourites && $view['favonly'] && $data['hasfavourites'],
            'view' => $view['view'],
            'expanded' => $view['expanded'],
            // The tracker's own scope, carried untouched: this page never changes it.
            'trackerfilter' => $view['trackerfilter'],
        ]);
        $data['favonly'] = $showfavourites && $view['favonly'] && $data['hasfavourites'];
        $data['favouritesjson'] = json_encode((object) $favourites['map']);
        // What releasing the star would bring under the scope painted, the rule accordion.js applies to every filter.
        $data['nonfavouritecount'] = count(array_filter(
            $data['competencies'],
            fn($c) => empty($c['isfavourite']) && !($data['filter_is_incomplete'] && $c['isproficient'])
        ));
        // The ghost card's title, printed escaped once; accordion.js rewrites it with the same string as the filters change.
        $data['nonfavouritelabel'] = get_string('fav_ghost', 'local_dimensions', $data['nonfavouritecount']);

        $data['competencycount'] = count($data['competencies']);
        $data['hascompetencies'] = !empty($data['competencies']);
        $data['opencompetencyid'] = self::open_competency_id(
            $this->requestedcompetencyid,
            $data['competencies'],
            $data['candetail']
        );
        $data['actions'] = self::plan_actions($this->plan);

        // Count incomplete (not proficient) competencies for filter UI.
        $data['incompletecount'] = count(array_filter($data['competencies'], function ($c) {
            return !$c['isproficient'];
        }));
        /* The filter line draws no zero cell of its scope unless it is the chosen one: "To do" with
           nothing left to do is an empty list on offer. "All" is never zero here, since a plan with no
           competency draws no line at all. */
        $data['todoabsent'] = ($data['incompletecount'] === 0) && ($view['filter'] !== 'incomplete');

        // Build chip-filter groups from the per-competency values collected above.
        $instancevalues = [];
        foreach ($data['competencies'] as $c) {
            $vals = json_decode($c['filtervaluesjson'], true);
            $instancevalues[$c['id']] = is_array($vals) ? $vals : [];
        }
        $fieldlabels = \local_dimensions\chip_filters::get_field_labels('competency', $filtershortnames);
        $chipgroups = \local_dimensions\chip_filters::build_filterfields_payload(
            $filtershortnames,
            $instancevalues,
            $fieldlabels
        );
        $data['chipfilters'] = [
            'id' => 'local-dimensions-viewplan-chip-filters',
            'controlsid' => 'local-dimensions-viewplan-accordion',
            'hasgroups' => !empty($chipgroups),
            'groups' => $chipgroups,
            'clearlabel' => get_string('filter_chip_clear', 'local_dimensions'),
        ];
        $data['haschipfilters'] = !empty($chipgroups);
        $data['line'] = self::line($data);

        // Get compiled custom CSS from template SCSS if feature is enabled.
        if (get_config('local_dimensions', 'enablecustomscss') && $template) {
            $customcss = scss_manager::get_compiled_css($template->get('id'));
            if (!empty($customcss)) {
                $data['customcss'] = $customcss;
                $data['hascustomcss'] = true;
            }
        }

        return $data;
    }
}
