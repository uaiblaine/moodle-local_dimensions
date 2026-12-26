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
use local_dimensions\helper;

/**
 * The structures the hub's workspace lists in one context, for the current user: the one rule behind the structure it
 * opens and behind its picker ({@see \local_dimensions\external\list_frameworks}).
 *
 * A structure is told by the context it lives in, never by the one the list was entered from: its category has to be
 * readable, and one local_unlistedcourses withholds from the viewer has none to tell. A hidden structure is listed only
 * to whoever manages it there. By its id it opens for whoever reads it, as core's own services answer, so the open one is
 * listed whatever it is.
 *
 * The caller has already admitted the viewer to the context. Nothing is cached beyond the object, which lives for one
 * request: the capabilities, the category's rule and the structures are read each time.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class framework_list {
    /** @var int The longest text searched for: what a structure's name and its ID number hold. */
    public const int QUERY_LENGTH = 100;

    /** @var bool Whether what is below the context is listed too. */
    private readonly bool $children;

    /** @var array|null The contexts listed ({@see contexts()}), once they are read. */
    private ?array $contexts = null;

    /**
     * Constructor.
     *
     * @param \context $context The system, or a course category.
     * @param bool $children Whether to list the categories below it, as the hub entered from a category's menu does. The
     *     site never lists its categories.
     */
    public function __construct(
        /** @var \context The context listed. */
        private readonly \context $context,
        bool $children,
    ) {
        $this->children = $children && (int) $context->contextlevel === CONTEXT_COURSECAT;
    }

    /**
     * The context and, when they are listed too, the categories below it, whoever may read there.
     *
     * api::get_related_contexts() answers the same, but reads each category's context again with a statement of its own: it
     * hands context_helper rows without the columns that one takes a context from.
     *
     * @return \context[]
     */
    private function scope(): array {
        global $DB;

        $contexts = [$this->context];
        if (!$this->children) {
            return $contexts;
        }
        $columns = \context_helper::get_preload_record_columns_sql('ctx');
        $below = $DB->sql_like('ctx.path', ':below');
        $rows = $DB->get_recordset_sql(
            "SELECT {$columns} FROM {context} ctx WHERE ctx.contextlevel = :level AND {$below}",
            ['level' => CONTEXT_COURSECAT, 'below' => $this->context->path . '/%']
        );
        foreach ($rows as $row) {
            $id = (int) $row->ctxid;
            \context_helper::preload_from_record($row);
            // Taken at once: core keeps a limited number of them.
            $contexts[] = \context::instance_by_id($id);
        }
        $rows->close();
        return $contexts;
    }

    /**
     * The contexts listed: those the viewer reads competencies in and may know of.
     *
     * One question to local_unlistedcourses for the whole list, and no statement for a single context.
     *
     * @return array Context id => array with the keys context (\context) and managed (bool).
     */
    private function contexts(): array {
        if ($this->contexts !== null) {
            return $this->contexts;
        }
        api::require_enabled();
        $related = array_filter(
            $this->scope(),
            static fn(\context $context): bool => competency_framework::can_read_context($context)
        );
        $categoryids = [];
        foreach ($related as $context) {
            if ((int) $context->contextlevel === CONTEXT_COURSECAT) {
                $categoryids[] = (int) $context->instanceid;
            }
        }
        $kept = array_flip(unlisted_categories::filter_ids($categoryids));
        $this->contexts = [];
        foreach ($related as $context) {
            if ((int) $context->contextlevel === CONTEXT_COURSECAT && !isset($kept[(int) $context->instanceid])) {
                continue;
            }
            $this->contexts[(int) $context->id] = [
                'context' => $context,
                'managed' => competency_framework::can_manage_context($context),
            ];
        }
        return $this->contexts;
    }

    /**
     * The ids of the contexts listed in which the viewer manages the structures.
     *
     * @return int[]
     */
    private function managed(): array {
        return array_keys(array_filter($this->contexts(), static fn(array $listed): bool => $listed['managed']));
    }

    /**
     * Whether the workspace may open a structure here, hidden or not: it lives in the list's scope, in a category the
     * viewer reads and may know of.
     *
     * Answered from the structure's own context, so that opening one reads no list of categories.
     *
     * @param competency_framework $framework The structure.
     * @return bool
     */
    public function holds(competency_framework $framework): bool {
        $context = $framework->get_context();
        $inscope = (int) $context->id === (int) $this->context->id
            || ($this->children && str_starts_with($context->path, $this->context->path . '/'));
        return $inscope
            && competency_framework::can_read_context($context)
            && ((int) $context->contextlevel !== CONTEXT_COURSECAT
                || unlisted_categories::is_discoverable((int) $context->instanceid));
    }

    /**
     * The structure the workspace opens: the one asked for when it is held here, else the first visible by name, else the
     * first hidden one the viewer manages.
     *
     * @param int $wanted The structure asked for, 0 for none.
     * @return competency_framework|null Null when there is none to show.
     * @throws \moodle_exception competenciesarenotenabled when competencies are off.
     */
    public function resolve(int $wanted): ?competency_framework {
        global $DB;

        // Before the one asked for is looked at: nothing else on its way asks.
        api::require_enabled();
        $framework = $wanted > 0 ? competency_framework::get_record(['id' => $wanted]) : false;
        if ($framework && $this->holds($framework)) {
            return $framework;
        }
        if (!$this->contexts()) {
            return null;
        }
        [$select, $params] = $this->listed_sql(true, 0);
        // The visible ones first: a hidden one is opened unasked only where there is nothing else.
        $first = $DB->get_records_select(
            competency_framework::TABLE,
            $select,
            $params,
            'visible DESC, shortname ASC, id ASC',
            '*',
            0,
            1
        );
        return $first ? new competency_framework(0, reset($first)) : null;
    }

    /**
     * One page of the structures listed, with how many there are.
     *
     * The rows, their total, the hidden ones' numbers and the competencies of the page: four statements, whatever the
     * number of structures.
     *
     * @param string $query A part of the name or of the ID number; '' for all.
     * @param bool $showhidden Whether to list the hidden ones the viewer manages.
     * @param int $currentid The open structure, listed whatever it is, and first when nothing is searched for; 0 for none.
     * @param int $from How many rows to pass over.
     * @param int $num How many rows to answer.
     * @return array Keys: items (list of id, shortname (plain), idnumber, competencycount, visible, canmanage), total (int,
     *     the structures that match, on every page), hidden (int, the hidden ones the viewer manages here, whatever is
     *     searched for) and hiddenmatching (int, those of them that match, listed or not).
     */
    public function page(string $query, bool $showhidden, int $currentid, int $from, int $num): array {
        global $DB;

        $contexts = $this->contexts();
        if (!$contexts) {
            return ['items' => [], 'total' => 0, 'hidden' => 0, 'hiddenmatching' => 0];
        }

        $query = \core_text::substr($query, 0, self::QUERY_LENGTH);
        [$select, $params] = $this->listed_sql($showhidden, $currentid);
        [$matching, $matchparams] = $this->matching_sql($query);
        $select .= " AND $matching";
        $params += $matchparams;

        // The id ends the order: without it two structures of one name could be on two pages, or on none.
        $order = 'shortname ASC, id ASC';
        $orderparams = [];
        if ($query === '' && $currentid > 0) {
            $order = 'CASE WHEN id = :currentfirst THEN 0 ELSE 1 END, ' . $order;
            $orderparams = ['currentfirst' => $currentid];
        }
        $rows = $DB->get_records_sql(
            'SELECT id, shortname, idnumber, contextid, visible
               FROM {' . competency_framework::TABLE . "}
              WHERE $select
           ORDER BY $order",
            $params + $orderparams,
            $from,
            $num
        );
        $total = $DB->count_records_select(competency_framework::TABLE, $select, $params);
        [$hidden, $hiddenmatching] = $this->count_hidden($query);

        $counts = helper::count_competencies_by_framework(array_keys($rows));
        $items = [];
        foreach ($rows as $row) {
            $listed = $contexts[(int) $row->contextid];
            $items[] = [
                'id' => (int) $row->id,
                'shortname' => plaintext::format($row->shortname, $listed['context']),
                'idnumber' => (string) $row->idnumber,
                'competencycount' => $counts[(int) $row->id] ?? 0,
                'visible' => (bool) $row->visible,
                'canmanage' => $listed['managed'],
            ];
        }
        return ['items' => $items, 'total' => $total, 'hidden' => $hidden, 'hiddenmatching' => $hiddenmatching];
    }

    /**
     * The condition a structure listed meets: it lives in one of the contexts, and it is visible, the open one, or, when
     * hidden ones are asked for, managed by the viewer in its own context.
     *
     * @param bool $showhidden Whether hidden ones are asked for.
     * @param int $currentid The open structure, 0 for none.
     * @return array{0: string, 1: array} The condition and its parameters.
     */
    private function listed_sql(bool $showhidden, int $currentid): array {
        global $DB;

        [$insql, $params] = $DB->get_in_or_equal(array_keys($this->contexts()), SQL_PARAMS_NAMED, 'readable');
        $kept = ['visible = 1'];
        if ($currentid > 0) {
            $kept[] = 'id = :currentid';
            $params['currentid'] = $currentid;
        }
        $managed = $showhidden ? $this->managed() : [];
        if ($managed) {
            [$managedsql, $managedparams] = $DB->get_in_or_equal($managed, SQL_PARAMS_NAMED, 'managed');
            $kept[] = "contextid $managedsql";
            $params += $managedparams;
        }
        return ["contextid $insql AND (" . implode(' OR ', $kept) . ')', $params];
    }

    /**
     * The condition a structure's name or ID number meets to match a text.
     *
     * @param string $query The text, '' for one that every structure matches.
     * @return array{0: string, 1: array} The condition and its parameters.
     */
    private function matching_sql(string $query): array {
        global $DB;

        if ($query === '') {
            return ['1 = 1', []];
        }
        $like = '%' . $DB->sql_like_escape($query) . '%';
        return [
            '(' . helper::sql_like_ai('shortname', ':queryname') . ' OR ' . helper::sql_like_ai('idnumber', ':queryidnumber') . ')',
            ['queryname' => $like, 'queryidnumber' => $like],
        ];
    }

    /**
     * How many hidden structures the viewer manages here, and how many of them match a text. A reader is told of none.
     *
     * @param string $query The text, '' for none.
     * @return int[] The two numbers.
     */
    private function count_hidden(string $query): array {
        global $DB;

        $managed = $this->managed();
        if (!$managed) {
            return [0, 0];
        }
        [$insql, $params] = $DB->get_in_or_equal($managed, SQL_PARAMS_NAMED, 'managed');
        [$matching, $matchparams] = $this->matching_sql($query);
        $counts = $DB->get_record_sql(
            "SELECT COUNT(1) AS hidden, SUM(CASE WHEN $matching THEN 1 ELSE 0 END) AS matching
               FROM {" . competency_framework::TABLE . "}
              WHERE visible = 0 AND contextid $insql",
            $params + $matchparams
        );
        return [(int) $counts->hidden, (int) $counts->matching];
    }
}
