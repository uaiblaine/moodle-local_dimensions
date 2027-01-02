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

namespace local_dimensions\local;

use core_competency\api;
use core_competency\competency_framework;
use core_competency\plan;
use core_competency\template;
use local_dimensions\competency_metadata_cache;
use local_dimensions\constants;
use local_dimensions\helper;
use local_dimensions\template_metadata_cache;

/**
 * The learning plan templates the Learning plans tab lists, for the current user: the one rule behind the page, its list
 * ({@see \local_dimensions\external\list_templates}), its search and the template it opens.
 *
 * A template is told by the context it lives in, never by the one the list was entered from. A context counts when the viewer
 * reads templates there, and when its category may be named to them ({@see admits()}); local_unlistedcourses may withhold it
 * besides. A hidden template is listed only to whoever manages it there; by its id it opens for whoever reads it, as in core.
 *
 * The caller has already admitted the viewer to the place, where there is one ({@see require_place()}). Nothing is cached
 * beyond the object, which lives for one request.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class template_list {
    /** @var int The longest text searched for: what a template's name and its ID number hold. */
    public const int QUERY_LENGTH = 100;

    /** @var int The shortest text {@see search()} looks for. */
    public const int QUERY_LEAST = 2;

    /** @var int The most competencies a list is filtered by. */
    public const int FILTERS_MAX = 10;

    /** @var string[] The orders of a list: by context and then name, and by due date over all the contexts. */
    public const array SORTS = ['name', 'due'];

    /** @var array|null The contexts listed ({@see contexts()}), once they are read. */
    private ?array $contexts = null;

    /**
     * Constructor.
     *
     * @param \context|null $place The context asked for, null for every context.
     * @param bool $children Whether what is below the place is listed too.
     * @param bool $empty Whether nothing at all is listed.
     */
    private function __construct(
        /** @var \context|null The context asked for, null for every context. */
        private readonly ?\context $place,
        /** @var bool Whether what is below the place is listed too. */
        private readonly bool $children,
        /** @var bool Whether nothing at all is listed. */
        private readonly bool $empty = false,
    ) {
    }

    /**
     * The templates of every context one lives in.
     *
     * @return self
     */
    public static function whole(): self {
        return new self(null, false);
    }

    /**
     * The templates of a context.
     *
     * @param \context $context The system, or a course category.
     * @param bool $children Whether to list what is below it too.
     * @return self
     */
    public static function within(\context $context, bool $children): self {
        return new self($context, $children);
    }

    /**
     * A list of nothing, for whoever has no place: it holds, opens and offers to make no template.
     *
     * @return self
     */
    public static function nowhere(): self {
        return new self(null, false, true);
    }

    /**
     * The first context the list reads templates of, in the order of the site's tree.
     *
     * @return \context|null Null where it has none.
     */
    public function first_context(): ?\context {
        $contexts = $this->contexts();
        $first = reset($contexts);
        return $first ? $first['context'] : null;
    }

    /**
     * Refuse a place the current user may not list the templates of.
     *
     * @param \context $context The system, or a course category.
     * @return void
     * @throws \moodle_exception invalidcontext for a category withheld from the viewer, as for one that is not there.
     * @throws \required_capability_exception When the viewer may read no template there.
     */
    public static function require_place(\context $context): void {
        if (
            (int) $context->contextlevel === CONTEXT_COURSECAT
            && !unlisted_categories::is_discoverable((int) $context->instanceid)
        ) {
            throw new \moodle_exception('invalidcontext');
        }
        if (!template::can_read_context($context)) {
            throw new \required_capability_exception($context, 'moodle/competency:templateview', 'nopermissions', '');
        }
    }

    /**
     * Whether the viewer may read templates somewhere in the list, whether or not there is one yet: an empty category is where
     * its manager makes the first.
     *
     * @return bool
     */
    public function any(): bool {
        api::require_enabled();
        if ($this->place === null) {
            return helper::holds_anywhere('moodle/competency:templateview')
                || helper::holds_anywhere('moodle/competency:templatemanage');
        }
        return template::can_read_context($this->place) || $this->contexts() !== [];
    }

    /**
     * Whether the viewer may make a template in the place, or somewhere, over the whole site: asked of the roles and not of the
     * list, since a category with no template yet is where the first one is made.
     *
     * @return bool
     */
    public function can_create(): bool {
        if ($this->empty) {
            return false;
        }
        return $this->place
            ? template::can_manage_context($this->place)
            : helper::holds_anywhere('moodle/competency:templatemanage');
    }

    /**
     * Whether a template may be opened here, hidden or not: it lives in the list's scope, in a context the viewer reads and
     * may be told of.
     *
     * Answered from the template's own context, so that opening one reads no list of contexts.
     *
     * @param template $template The template.
     * @return bool
     */
    public function holds(template $template): bool {
        global $DB;

        api::require_enabled();
        // A category deleted behind core's back leaves templates with no context, whose get_context() throws.
        $context = \context::instance_by_id((int) $template->get('contextid'), IGNORE_MISSING);
        if (!$context || !$this->reaches($context)) {
            return false;
        }
        if ((int) $context->contextlevel === CONTEXT_SYSTEM) {
            return $this->admits($context, true);
        }
        $visible = (int) $context->contextlevel === CONTEXT_COURSECAT
            ? $DB->get_field('course_categories', 'visible', ['id' => $context->instanceid])
            : false;
        return $visible !== false
            && $this->admits($context, (bool) $visible)
            && unlisted_categories::is_discoverable((int) $context->instanceid);
    }

    /**
     * The template the page opens: the one asked for when it is held here, else the first visible one in the order of the
     * names, else the first hidden one the viewer manages.
     *
     * @param int $wanted The template asked for, 0 for none.
     * @return template|null Null when there is none to show.
     * @throws \moodle_exception competenciesarenotenabled when competencies are off.
     */
    public function resolve(int $wanted): ?template {
        global $DB;

        api::require_enabled();
        $template = $wanted > 0 ? template::get_record(['id' => $wanted]) : false;
        if ($template && $this->holds($template)) {
            return $template;
        }
        if (!$this->contexts()) {
            return null;
        }
        [$select, $params] = $this->listed_sql(true, 0);
        [$join, $order, $orderparams] = self::order_sql('name');
        // The visible ones first: a hidden one is opened unasked only where there is nothing else.
        $first = $DB->get_records_sql(
            'SELECT t.* FROM {' . template::TABLE . "} t $join WHERE $select ORDER BY t.visible DESC, $order",
            $params + $orderparams,
            0,
            1
        );
        return $first ? new template(0, reset($first)) : null;
    }

    /**
     * One page of the templates listed, with how many there are.
     *
     * The number of statements does not depend on how many templates, contexts or competencies there are.
     *
     * @param string $query A part of the name or of the ID number; '' for all.
     * @param array $has Ids of competencies: only the templates that hold every one of them. One that is not there, or whose
     *     structure the viewer may not read, is left out; {@see FILTERS_MAX} at the most are read.
     * @param bool $showhidden Whether to list the hidden ones the viewer manages.
     * @param string $sort One of {@see SORTS}.
     * @param int $currentid The open template, listed hidden or not where the rest of the conditions list it; 0 for none.
     * @param int $from How many rows to pass over.
     * @param int $num How many rows to answer.
     * @return array Keys: items (the rows), groups (the contexts of those rows, in the order of the site's tree, each with the
     *     number of its templates on every page), filters (the competencies that were kept, id and shortname), total (int, the
     *     templates that match, on every page), hidden (int, the hidden ones the viewer manages here, whatever is asked for) and
     *     hiddenmatching (int, those of them that match, listed or not).
     */
    public function page(
        string $query,
        array $has,
        bool $showhidden,
        string $sort,
        int $currentid,
        int $from,
        int $num
    ): array {
        global $DB;

        $filters = self::filters($has);
        $contexts = $this->contexts();
        if (!$contexts) {
            return ['items' => [], 'groups' => [], 'filters' => $filters, 'total' => 0, 'hidden' => 0, 'hiddenmatching' => 0];
        }

        $competencyids = array_column($filters, 'id');
        [$select, $params] = $this->listed_sql($showhidden, $currentid);
        [$matching, $matchparams] = self::matching_sql($query, $competencyids);
        $select .= " AND $matching";
        $params += $matchparams;

        [$join, $order, $orderparams] = self::order_sql($sort);
        $rows = $DB->get_records_sql(
            'SELECT t.id, t.shortname, t.contextid, t.visible, t.duedate
               FROM {' . template::TABLE . "} t $join
              WHERE $select
           ORDER BY $order",
            $params + $orderparams,
            $from,
            $num
        );
        $totals = $DB->get_records_sql_menu(
            'SELECT t.contextid, COUNT(1) FROM {' . template::TABLE . "} t WHERE $select GROUP BY t.contextid",
            $params
        );
        [$hidden, $hiddenmatching] = $this->count_hidden($query, $competencyids);

        return [
            'items' => $this->items($rows),
            'groups' => $this->groups($rows, $totals),
            'filters' => $filters,
            'total' => (int) array_sum($totals),
            'hidden' => $hidden,
            'hiddenmatching' => $hiddenmatching,
        ];
    }

    /**
     * What a text finds: the first templates, and the first competencies of the templates listed.
     *
     * A competency comes with the number of the templates listed that hold it, which is how many {@see page()} lists when it
     * is filtered by that one. So one whose structure the viewer may not read, which the filter leaves out, is no hit; nor is one
     * whose structure is in a withheld category, which the filter takes by its id, as core tells it.
     *
     * @param string $query A part of a name or of an ID number, {@see QUERY_LEAST} characters at the least.
     * @param bool $showhidden Whether the hidden templates the viewer manages count too.
     * @param int $num The most hits of each kind.
     * @return array Keys: templates (list of id, shortname, idnumber, visible, bgcolor), moretemplates (int, how many others
     *     match), competencies (list of id, shortname, idnumber, bgcolor, templatecount), morecompetencies (int) and
     *     hiddenmatching (int, the hidden templates the viewer manages that match, listed or not).
     */
    public function search(string $query, bool $showhidden, int $num): array {
        global $DB;

        $found = ['templates' => [], 'moretemplates' => 0, 'competencies' => [], 'morecompetencies' => 0, 'hiddenmatching' => 0];
        $contexts = $this->contexts();
        if (!$contexts || \core_text::strlen($query) < self::QUERY_LEAST) {
            return $found;
        }

        [$select, $params] = $this->listed_sql($showhidden, 0);
        [$matching, $matchparams] = self::matching_sql($query, []);
        [$join, $order, $orderparams] = self::order_sql('name');
        $rows = $DB->get_records_sql(
            'SELECT t.id, t.shortname, t.contextid, t.visible
               FROM {' . template::TABLE . "} t $join
              WHERE $select AND $matching
           ORDER BY $order",
            $params + $matchparams + $orderparams,
            0,
            $num
        );
        $total = $DB->count_records_sql(
            'SELECT COUNT(1) FROM {' . template::TABLE . "} t WHERE $select AND $matching",
            $params + $matchparams
        );
        $metadata = template_metadata_cache::get_metadata_for_many(array_keys($rows));
        foreach ($rows as $row) {
            $found['templates'][] = [
                'id' => (int) $row->id,
                'shortname' => plaintext::format($row->shortname, $contexts[(int) $row->contextid]['context']),
                'idnumber' => (string) ($metadata[(int) $row->id]['idnumber'] ?? ''),
                'visible' => (bool) $row->visible,
                'bgcolor' => (string) ($metadata[(int) $row->id]['bgcolor'] ?? ''),
            ];
        }
        $found['moretemplates'] = $total - count($rows);
        $found['hiddenmatching'] = $this->count_hidden($query, [])[1];
        [$found['competencies'], $found['morecompetencies']] = $this->search_competencies($query, $select, $params, $num);
        return $found;
    }

    /**
     * The competencies of the templates listed that a text finds.
     *
     * @param string $query The text.
     * @param string $select The condition of the templates listed ({@see listed_sql()}).
     * @param array $params Its parameters.
     * @param int $num The most hits.
     * @return array{0: array, 1: int} The hits, and how many others there are.
     */
    private function search_competencies(string $query, string $select, array $params, int $num): array {
        global $DB;

        $structures = self::structure_contexts();
        if (!$structures) {
            return [[], 0];
        }
        [$insql, $inparams] = $DB->get_in_or_equal(array_keys($structures), SQL_PARAMS_NAMED, 'structure');
        $text = self::text_like($query);
        $from = '{competency_templatecomp} tc
                 JOIN {' . template::TABLE . '} t ON t.id = tc.templateid
                 JOIN {competency} c ON c.id = tc.competencyid
                 JOIN {' . competency_framework::TABLE . '} f ON f.id = c.competencyframeworkid';
        $where = "$select AND f.contextid $insql
                  AND (" . helper::sql_like_ai('c.shortname', ':competencyname') . '
                       OR ' . helper::sql_like_ai('c.idnumber', ':competencynumber') . ')';
        $params += $inparams + ['competencyname' => $text, 'competencynumber' => $text];
        // Core has no unique index on a template and its competency, so a pair may be there twice.
        $rows = $DB->get_records_sql(
            "SELECT c.id, c.shortname, c.idnumber, f.contextid, COUNT(DISTINCT t.id) AS templatecount
               FROM $from
              WHERE $where
           GROUP BY c.id, c.shortname, c.idnumber, f.contextid
           ORDER BY c.shortname, c.id",
            $params,
            0,
            $num
        );
        $total = $DB->count_records_sql("SELECT COUNT(DISTINCT c.id) FROM $from WHERE $where", $params);

        $metadata = competency_metadata_cache::get_many(array_keys($rows));
        $hits = [];
        foreach ($rows as $row) {
            $hits[] = [
                'id' => (int) $row->id,
                'shortname' => plaintext::format($row->shortname, $structures[(int) $row->contextid]),
                'idnumber' => (string) $row->idnumber,
                'bgcolor' => (string) ($metadata[(int) $row->id]['bgcolor'] ?? ''),
                'templatecount' => (int) $row->templatecount,
            ];
        }
        return [$hits, $total - count($rows)];
    }

    /**
     * The contexts structures live in that the viewer reads competencies in, without the categories local_unlistedcourses
     * withholds from them: what a search lists goes by the rule of every list of the hub.
     *
     * @return \context[] By their ids.
     */
    private static function structure_contexts(): array {
        global $DB;

        $columns = \context_helper::get_preload_record_columns_sql('ctx');
        $rows = $DB->get_recordset_sql(
            "SELECT {$columns}
               FROM {context} ctx
              WHERE EXISTS (SELECT 1 FROM {" . competency_framework::TABLE . '} f WHERE f.contextid = ctx.id)'
        );
        $contexts = [];
        $categoryids = [];
        foreach ($rows as $row) {
            $id = (int) $row->ctxid;
            \context_helper::preload_from_record($row);
            $context = \context::instance_by_id($id);
            if (!competency_framework::can_read_context($context)) {
                continue;
            }
            $contexts[$id] = $context;
            if ((int) $context->contextlevel === CONTEXT_COURSECAT) {
                $categoryids[$id] = (int) $context->instanceid;
            }
        }
        $rows->close();
        return array_diff_key($contexts, array_diff($categoryids, unlisted_categories::filter_ids($categoryids)));
    }

    /**
     * The contexts listed: those that hold a template, in the order of the site's tree, that the viewer reads templates in and
     * may be told of.
     *
     * One statement and one question to local_unlistedcourses, whatever the number of contexts.
     *
     * @return array Context id => array with the keys context (\context) and managed (bool).
     */
    private function contexts(): array {
        global $DB;

        if ($this->contexts !== null) {
            return $this->contexts;
        }
        api::require_enabled();
        if ($this->empty) {
            return $this->contexts = [];
        }
        $scope = '';
        $params = ['categorylevel' => CONTEXT_COURSECAT, 'systemlevel' => CONTEXT_SYSTEM, 'systemfirst' => CONTEXT_SYSTEM];
        if ($this->place) {
            $scope = 'ctx.id = :placeid';
            $params['placeid'] = $this->place->id;
            if ($this->children) {
                $scope .= ' OR ' . $DB->sql_like('ctx.path', ':below');
                $params['below'] = $this->place->path . '/%';
            }
            $scope = "AND ($scope)";
        }
        $columns = \context_helper::get_preload_record_columns_sql('ctx');
        $rows = $DB->get_recordset_sql(
            "SELECT {$columns}, cc.visible AS categoryvisible
               FROM {context} ctx
          LEFT JOIN {course_categories} cc ON ctx.contextlevel = :categorylevel AND cc.id = ctx.instanceid
              WHERE (ctx.contextlevel = :systemlevel OR cc.id IS NOT NULL)
                    AND EXISTS (SELECT 1 FROM {" . template::TABLE . "} t WHERE t.contextid = ctx.id)
                    $scope
           ORDER BY CASE WHEN ctx.contextlevel = :systemfirst THEN 0 ELSE 1 END, cc.sortorder, ctx.id",
            $params
        );
        $admitted = [];
        $categoryids = [];
        foreach ($rows as $row) {
            $id = (int) $row->ctxid;
            $visible = $row->categoryvisible === null || (bool) $row->categoryvisible;
            \context_helper::preload_from_record($row);
            // Taken at once: core keeps a limited number of them.
            $context = \context::instance_by_id($id);
            if (!$this->admits($context, $visible)) {
                continue;
            }
            $admitted[$id] = $context;
            if ((int) $context->contextlevel === CONTEXT_COURSECAT) {
                $categoryids[$id] = (int) $context->instanceid;
            }
        }
        $rows->close();

        $withheld = array_diff($categoryids, unlisted_categories::filter_ids($categoryids));
        $this->contexts = array_map(
            static fn(\context $context): array => [
                'context' => $context,
                'managed' => template::can_manage_context($context),
            ],
            array_diff_key($admitted, $withheld)
        );
        return $this->contexts;
    }

    /**
     * Whether a context is in the list's scope.
     *
     * @param \context $context The context.
     * @return bool
     */
    private function reaches(\context $context): bool {
        if ($this->empty) {
            return false;
        }
        return $this->place === null
            || (int) $context->id === (int) $this->place->id
            || ($this->children && str_starts_with($context->path, $this->place->path . '/'));
    }

    /**
     * Whether the viewer reads templates in a context and core would name its category to them: it is visible, it is the one
     * asked for, or they may see hidden categories or manage templates there.
     *
     * What local_unlistedcourses withholds is asked apart, for all the contexts at once.
     *
     * @param \context $context The context.
     * @param bool $visible Whether its category is visible; true for the system.
     * @return bool
     */
    private function admits(\context $context, bool $visible): bool {
        return template::can_read_context($context)
            && ($visible
                || ($this->place && (int) $this->place->id === (int) $context->id)
                || has_capability('moodle/category:viewhiddencategories', $context)
                || template::can_manage_context($context));
    }

    /**
     * The ids of the contexts listed in which the viewer manages the templates.
     *
     * @return int[]
     */
    private function managed(): array {
        return array_keys(array_filter($this->contexts(), static fn(array $listed): bool => $listed['managed']));
    }

    /**
     * The competencies a list may be filtered by, of those asked for.
     *
     * @param array $ids Their ids.
     * @return array List of id and shortname (plain), in the order asked for.
     */
    private static function filters(array $ids): array {
        global $DB;

        $ids = array_filter(array_map('intval', $ids), static fn(int $id): bool => $id > 0);
        $ids = array_slice(array_values(array_unique($ids)), 0, self::FILTERS_MAX);
        if (!$ids) {
            return [];
        }
        [$insql, $params] = $DB->get_in_or_equal($ids, SQL_PARAMS_NAMED, 'asked');
        $rows = $DB->get_records_sql(
            'SELECT c.id, c.shortname, f.contextid
               FROM {competency} c
               JOIN {' . competency_framework::TABLE . "} f ON f.id = c.competencyframeworkid
              WHERE c.id $insql",
            $params
        );
        helper::preload_contexts(array_column($rows, 'contextid'));
        $filters = [];
        foreach ($ids as $id) {
            $context = isset($rows[$id]) ? \context::instance_by_id((int) $rows[$id]->contextid, IGNORE_MISSING) : false;
            if ($context && competency_framework::can_read_context($context)) {
                $filters[] = ['id' => $id, 'shortname' => plaintext::format($rows[$id]->shortname, $context)];
            }
        }
        return $filters;
    }

    /**
     * The rows of a page, each with what its line in the list tells.
     *
     * @param array $rows The templates of the page: id, shortname, contextid, visible and duedate.
     * @return array List of the keys of {@see \local_dimensions\external\list_templates::execute_returns()}'s items.
     */
    private function items(array $rows): array {
        $ids = array_keys($rows);
        $competencies = helper::count_competencies_by_template($ids);
        $plans = helper::count_plans_by_template_and_status($ids);
        $metadata = template_metadata_cache::get_metadata_for_many($ids);
        $format = get_string('strftimedatemonthabbr', 'langconfig');
        $now = \core\di::get(\core\clock::class)->time();

        $items = [];
        foreach ($rows as $row) {
            $id = (int) $row->id;
            $listed = $this->contexts()[(int) $row->contextid];
            $duedate = (int) $row->duedate;
            $items[] = [
                'id' => $id,
                'shortname' => plaintext::format($row->shortname, $listed['context']),
                'idnumber' => (string) ($metadata[$id]['idnumber'] ?? ''),
                'contextid' => (int) $row->contextid,
                'visible' => (bool) $row->visible,
                'canmanage' => $listed['managed'],
                'competencycount' => $competencies[$id] ?? 0,
                'activeplans' => $plans[$id][plan::STATUS_ACTIVE] ?? 0,
                'duedate' => $duedate,
                'duedatetext' => $duedate > 0 ? userdate($duedate, $format) : '',
                'past' => $duedate > 0 && $duedate < $now,
                'bgcolor' => (string) ($metadata[$id]['bgcolor'] ?? ''),
            ];
        }
        return $items;
    }

    /**
     * The contexts of the rows of a page, in the order of the site's tree.
     *
     * @param array $rows The templates of the page.
     * @param array $totals Context id => number of its templates that match, on every page.
     * @return array List of contextid, kind (system or coursecat), categoryid, name, path (both empty for the system) and count.
     */
    private function groups(array $rows, array $totals): array {
        $onpage = array_intersect_key($this->contexts(), array_flip(array_column($rows, 'contextid')));
        $places = helper::context_places(array_column($onpage, 'context'));
        $groups = [];
        foreach (array_keys($onpage) as $contextid) {
            $groups[] = ['contextid' => $contextid] + $places[$contextid] + ['count' => (int) $totals[$contextid]];
        }
        return $groups;
    }

    /**
     * The condition a template listed meets: it lives in one of the contexts, and it is visible, the open one, or, when hidden
     * ones are asked for, managed by the viewer in its own context. Asked only where there are contexts.
     *
     * @param bool $showhidden Whether hidden ones are asked for.
     * @param int $currentid The open template, 0 for none.
     * @return array{0: string, 1: array} The condition on the table as t, and its parameters.
     */
    private function listed_sql(bool $showhidden, int $currentid): array {
        global $DB;

        [$insql, $params] = $DB->get_in_or_equal(array_keys($this->contexts()), SQL_PARAMS_NAMED, 'readable');
        $kept = ['t.visible = 1'];
        if ($currentid > 0) {
            $kept[] = 't.id = :currentid';
            $params['currentid'] = $currentid;
        }
        $managed = $showhidden ? $this->managed() : [];
        if ($managed) {
            [$managedsql, $managedparams] = $DB->get_in_or_equal($managed, SQL_PARAMS_NAMED, 'managed');
            $kept[] = "t.contextid $managedsql";
            $params += $managedparams;
        }
        return ["t.contextid $insql AND (" . implode(' OR ', $kept) . ')', $params];
    }

    /**
     * An order of the templates. Each ends in the id: without it two of one name could be on two pages, or on none.
     *
     * @param string $sort One of {@see SORTS}.
     * @return array{0: string, 1: string, 2: array} What it joins to the table as t, the order, and the parameters.
     */
    private static function order_sql(string $sort): array {
        if ($sort === 'due') {
            return ['', 'CASE WHEN t.duedate = 0 THEN 1 ELSE 0 END, t.duedate, t.shortname, t.id', []];
        }
        // The context's id parts two categories of one place, which core has until it puts its tree in order again.
        return [
            'JOIN {context} ctx ON ctx.id = t.contextid
        LEFT JOIN {course_categories} cc ON ctx.contextlevel = :ordercategory AND cc.id = ctx.instanceid',
            'CASE WHEN ctx.contextlevel = :ordersystem THEN 0 ELSE 1 END, cc.sortorder, ctx.id, t.shortname, t.id',
            ['ordercategory' => CONTEXT_COURSECAT, 'ordersystem' => CONTEXT_SYSTEM],
        ];
    }

    /**
     * The condition a template meets to match a text and to hold every one of some competencies.
     *
     * @param string $query The text, '' for one that every template matches.
     * @param int[] $competencyids The competencies ({@see filters()}).
     * @return array{0: string, 1: array} The condition on the table as t, and its parameters.
     */
    private static function matching_sql(string $query, array $competencyids): array {
        $conditions = ['1 = 1'];
        $params = [];
        if ($query !== '') {
            $text = self::text_like($query);
            $either = helper::sql_like_ai('t.shortname', ':queryname');
            $params['queryname'] = $text;
            // Only looked up, never made here: this is a reading.
            $field = helper::find_field_by_shortname(constants::CFIELD_TEMPLATE_IDNUMBER, helper::AREA_LP);
            if ($field) {
                $either .= ' OR EXISTS (SELECT 1 FROM {customfield_data} d
                                         WHERE d.fieldid = :numberfield AND d.instanceid = t.id
                                               AND ' . helper::sql_like_ai('d.charvalue', ':querynumber') . ')';
                $params['numberfield'] = (int) $field->get('id');
                $params['querynumber'] = $text;
            }
            $conditions[] = "($either)";
        }
        foreach (array_values($competencyids) as $i => $competencyid) {
            $conditions[] = "EXISTS (SELECT 1 FROM {competency_templatecomp} tc{$i}
                                      WHERE tc{$i}.templateid = t.id AND tc{$i}.competencyid = :has{$i})";
            $params["has{$i}"] = $competencyid;
        }
        return [implode(' AND ', $conditions), $params];
    }

    /**
     * A text as the statements look for it: cut to what a name holds, its wildcards being letters.
     *
     * @param string $query The text.
     * @return string The value of the parameter.
     */
    private static function text_like(string $query): string {
        global $DB;
        return '%' . $DB->sql_like_escape(\core_text::substr($query, 0, self::QUERY_LENGTH)) . '%';
    }

    /**
     * How many hidden templates the viewer manages here, and how many of them match. A reader is told of none.
     *
     * @param string $query The text, '' for none.
     * @param int[] $competencyids The competencies they have to hold.
     * @return int[] The two numbers.
     */
    private function count_hidden(string $query, array $competencyids): array {
        global $DB;

        $managed = $this->managed();
        if (!$managed) {
            return [0, 0];
        }
        [$insql, $params] = $DB->get_in_or_equal($managed, SQL_PARAMS_NAMED, 'managed');
        [$matching, $matchparams] = self::matching_sql($query, $competencyids);
        $counts = $DB->get_record_sql(
            "SELECT COUNT(1) AS hidden, SUM(CASE WHEN $matching THEN 1 ELSE 0 END) AS matching
               FROM {" . template::TABLE . "} t
              WHERE t.visible = 0 AND t.contextid $insql",
            $params + $matchparams
        );
        return [(int) $counts->hidden, (int) $counts->matching];
    }
}
