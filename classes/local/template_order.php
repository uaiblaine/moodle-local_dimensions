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
use core_competency\competency;
use core_competency\competency_framework;
use core_competency\template;
use core_competency\template_competency;
use local_dimensions\event\template_competencies_reordered;
use local_dimensions\event\template_competency_added;
use local_dimensions\event\template_competency_removed;
use local_dimensions\helper;

/**
 * The one place that changes which competencies a learning plan template has, and their order.
 *
 * Core reads the order, decides and writes row by row, with no lock, no transaction and no unique index. Two people at once leave
 * two rows of one number, which its own move then answers with success and does not part, or one competency twice. So each act here
 * takes a lock of the template, reads its rows again, decides, and only then opens its transaction; whatever it writes, the whole
 * set is numbered from 0 and a competency that is there twice keeps its first row. {@see template_csv_importer} takes the same lock
 * for a template it updates, inside the site's own `template_import`; nothing takes the two in the other order.
 *
 * Not covered: core's page (tool_lp/templatecompetencies.php) and its web services, which take no lock. Against those the reading
 * right before the write leaves milliseconds, and the next act numbers the set again.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class template_order {
    /** @var int The most competencies one request names. */
    public const int MOST = 100;

    /** @var string The competency is where it was asked to be. */
    public const string PLACED = 'placed';

    /** @var string It was there already, and the order is as it was. */
    public const string SAME = 'same';

    /** @var string The order is another than the one the request was made over, and nothing is written. */
    public const string CHANGED = 'changed';

    /** @var string The competency is not there: in the template, for a move; for an addition, or the user may not be told of it. */
    public const string GONE = 'gone';

    /** @var string The competency was added. */
    public const string ADDED = 'added';

    /** @var string The template has it already. */
    public const string ALREADY = 'already';

    /** @var string Its structure is hidden, and core takes none from it. */
    public const string HIDDEN = 'hidden';

    /** @var string Competencies of the structure may be added. */
    public const string OPEN = 'open';

    /**
     * A template whose competencies the current user may change.
     *
     * @param int $templateid The template asked for.
     * @return template
     * @throws \moodle_exception template_gone, alike for one that is not there and one the user may not be told of.
     * @throws \required_capability_exception When the user reads the template and does not manage it.
     */
    public static function held(int $templateid): template {
        $template = template::get_record(['id' => $templateid]);
        if (!$template || !template_list::whole()->holds($template)) {
            throw new \moodle_exception('template_gone', 'local_dimensions');
        }
        if (!$template->can_manage()) {
            throw new \required_capability_exception(
                $template->get_context(),
                'moodle/competency:templatemanage',
                'nopermissions',
                ''
            );
        }
        return $template;
    }

    /**
     * Take the lock under which this plugin changes the competencies of a template.
     *
     * It is taken before the transaction and given back after its commit, or the next one reads the order from before.
     *
     * @param int $templateid The template.
     * @return \core\lock\lock The lock, for the caller to release.
     * @throws \moodle_exception locktimeout when somebody else still holds it.
     */
    public static function lock(int $templateid): \core\lock\lock {
        // The third argument bounds what a process that died leaves behind, where the site keeps its locks in a table.
        $lock = \core\lock\lock_config::get_lock_factory('local_dimensions')
            ->get_lock("template_order_{$templateid}", 10, 10 * MINSECS);
        return $lock ?: throw new \moodle_exception('locktimeout', 'local_dimensions');
    }

    /**
     * Of some structures, those a competency may be added from by the current user, and so put back once it was removed: visible,
     * as core asks, and one they may read and be told of, as core does not.
     *
     * @param competency_framework[] $frameworks The structures.
     * @return int[] The ids of those.
     */
    public static function open_structures(array $frameworks): array {
        return array_keys(self::standings($frameworks), self::OPEN, true);
    }

    /**
     * Put a competency of the template between the two the user saw it go between.
     *
     * Right after the one it follows where that is still there, else right before the other. A number would be another place once
     * somebody added one above it, and the whole order as a condition would refuse what has nothing to do with the change.
     *
     * @param template $template The template.
     * @param int $id The competency.
     * @param int|null $after The one it goes after, 0 for the start, null when that is not known.
     * @param int|null $before The one it goes before, null when that is not known.
     * @param int[] $expected The whole order this is made over, for the undo of a move; empty for any.
     * @return array Keys: status (PLACED, SAME, GONE or CHANGED) and order (the ids, as they are now).
     */
    public static function place(template $template, int $id, ?int $after, ?int $before, array $expected): array {
        return self::alone($template, static function (template $template, array $rows) use ($id, $after, $before, $expected) {
            $order = array_keys($rows);
            if (!isset($rows[$id])) {
                return [['status' => self::GONE, 'order' => $order], []];
            }
            $wanted = array_values(array_diff($order, [$id]));
            $at = self::slot($wanted, $after, $before);
            if ($at === null || ($expected && $expected !== $order)) {
                return [['status' => self::CHANGED, 'order' => $order], []];
            }
            array_splice($wanted, $at, 0, [$id]);
            $stored = array_keys(self::store($template, $wanted));
            if ($wanted === $order) {
                return [['status' => self::SAME, 'order' => $stored], []];
            }
            $event = template_competencies_reordered::create([
                'context' => $template->get_context(),
                'objectid' => (int) $template->get('id'),
                'other' => ['competencyid' => $id, 'afterid' => $at > 0 ? $wanted[$at - 1] : 0],
            ]);
            return [['status' => self::PLACED, 'order' => $stored], [$event]];
        });
    }

    /**
     * Take competencies out of the template.
     *
     * @param template $template The template.
     * @param int[] $ids The competencies, 1 to MOST.
     * @return array Keys: removed (those that were there, in the template's order, each with its id, and the one it came after, 0
     *     for none, and the one it came before, null for none, as they stood before any left: {@see add()} with these, one after
     *     the other, puts them back) and order (the ids, as they are now).
     * @throws \invalid_parameter_exception For no competency, or more than MOST.
     */
    public static function remove(template $template, array $ids): array {
        $ids = self::named($ids);
        return self::alone($template, static function (template $template, array $rows) use ($ids) {
            $order = array_keys($rows);
            $removed = [];
            foreach ($order as $at => $id) {
                if (in_array($id, $ids, true)) {
                    $removed[] = ['id' => $id, 'afterid' => $order[$at - 1] ?? 0, 'beforeid' => $order[$at + 1] ?? null];
                }
            }
            if (!$removed) {
                return [['removed' => [], 'order' => $order], []];
            }
            $templateid = (int) $template->get('id');
            $left = array_column($removed, 'id');
            $stored = self::store($template, array_values(array_diff($order, $left)), static function () use ($templateid, $left) {
                foreach ($left as $id) {
                    // Core takes one row away at a time, and the competency may be there twice.
                    while (api::remove_competency_from_template($templateid, $id)) {
                        continue;
                    }
                }
            });
            $events = array_map(static fn(int $id) => template_competency_removed::create([
                'context' => $template->get_context(),
                'objectid' => (int) $rows[$id][0]->get('id'),
                'other' => ['templateid' => $templateid, 'competencyid' => $id],
            ]), $left);
            return [['removed' => $removed, 'order' => array_keys($stored)], $events];
        });
    }

    /**
     * Add competencies to the template, as a block: where the neighbours say, as in {@see place()}, else at the end.
     *
     * One that may not come does not stop the others. That its structure is not the user's to read is told as that it is not there,
     * since core asks nothing of the kind and the template would then name it.
     *
     * @param template $template The template.
     * @param int[] $ids The competencies, 1 to MOST.
     * @param int|null $after The one they go after, 0 for the start, null when that is not known.
     * @param int|null $before The one they go before, null when that is not known.
     * @return array Keys: results (id and status of each, in the order asked for: ADDED, ALREADY, HIDDEN or GONE) and order (the
     *     ids, as they are now).
     * @throws \invalid_parameter_exception For no competency, or more than MOST.
     */
    public static function add(template $template, array $ids, ?int $after, ?int $before): array {
        $ids = self::named($ids);
        return self::alone($template, static function (template $template, array $rows) use ($ids, $after, $before) {
            $order = array_keys($rows);
            $results = [];
            foreach (self::sources($ids) as $id => $standing) {
                $status = isset($rows[$id]) ? self::ALREADY : ($standing === self::OPEN ? self::ADDED : $standing);
                $results[] = ['id' => $id, 'status' => $status];
            }
            $came = static fn(array $results): array => array_column(
                array_filter($results, static fn(array $result): bool => $result['status'] === self::ADDED),
                'id'
            );
            $added = $came($results);
            if (!$added) {
                return [['results' => $results, 'order' => $order], []];
            }
            $templateid = (int) $template->get('id');
            array_splice($order, self::slot($order, $after, $before) ?? count($order), 0, $added);
            $there = [];
            $stored = self::store($template, $order, static function () use ($templateid, $added, &$there) {
                foreach ($added as $id) {
                    if (!api::add_competency_to_template($templateid, $id)) {
                        $there[$id] = true;
                    }
                }
            });
            foreach ($results as $at => $result) {
                // Core's own page adds without this lock: what it added meanwhile is not this request's to tell, or to undo.
                if ($result['status'] === self::ADDED && isset($there[$result['id']])) {
                    $results[$at]['status'] = self::ALREADY;
                    continue;
                }
                // Core deletes a competency without this lock, so one may have gone since it was added.
                if ($result['status'] === self::ADDED && !isset($stored[$result['id']])) {
                    $results[$at]['status'] = self::GONE;
                }
            }
            $events = array_map(static fn(int $id) => template_competency_added::create([
                'context' => $template->get_context(),
                'objectid' => (int) $stored[$id][0]->get('id'),
                'other' => ['templateid' => $templateid, 'competencyid' => $id],
            ]), $came($results));
            return [['results' => $results, 'order' => array_keys($stored)], $events];
        });
    }

    /**
     * Run an act while nobody else of this plugin changes the template's competencies, and log what it did once that is over.
     *
     * @param template $template The template, as the request found it.
     * @param \Closure $act Given the template and its rows ({@see rows()}), both read under the lock; returns the answer and the
     *     events.
     * @return array The answer.
     */
    private static function alone(template $template, \Closure $act): array {
        $templateid = (int) $template->get('id');
        $lock = self::lock($templateid);
        try {
            // Somebody may have deleted it while this waited.
            [$answer, $events] = $act(self::held($templateid), self::rows($templateid));
        } finally {
            $lock->release();
        }
        foreach ($events as $event) {
            $event->trigger();
        }
        return $answer;
    }

    /**
     * The ids a request names, each once.
     *
     * @param array $ids The ids, counted as they were sent.
     * @return int[]
     * @throws \invalid_parameter_exception For none, or more than MOST.
     */
    private static function named(array $ids): array {
        if (!$ids || count($ids) > self::MOST) {
            throw new \invalid_parameter_exception('Between 1 and ' . self::MOST . ' competencies are named in a request');
        }
        return array_values(array_unique(array_map('intval', $ids)));
    }

    /**
     * The place two neighbours name.
     *
     * @param int[] $order The order, without what is placed.
     * @param int|null $after The one before the place, 0 for the start.
     * @param int|null $before The one after it.
     * @return int|null How many come before it, null when neither neighbour is there.
     */
    private static function slot(array $order, ?int $after, ?int $before): ?int {
        if ($after === 0) {
            return 0;
        }
        $at = array_search($after, $order, true);
        if ($at !== false) {
            return $at + 1;
        }
        $at = array_search($before, $order, true);
        return $at === false ? null : $at;
    }

    /**
     * The rows of the template's competencies, in its order.
     *
     * As in core's list, a row whose competency is gone counts for none: core refuses to store such a row again.
     *
     * @param int $templateid The template.
     * @return array Competency id => list of its {@see template_competency} rows: one, or more when it is there more than once.
     */
    private static function rows(int $templateid): array {
        $links = template_competency::get_records_select(
            'templateid = :templateid AND competencyid IN (SELECT c.id FROM {' . competency::TABLE . '} c)',
            ['templateid' => $templateid],
            'sortorder, id'
        );
        $rows = [];
        foreach ($links as $link) {
            $rows[(int) $link->get('competencyid')][] = $link;
        }
        return $rows;
    }

    /**
     * Write an act and the order it leaves, whole or not at all.
     *
     * The numbers are written by core's own class and not by its move, which cannot part two rows of one number.
     *
     * @param template $template The template.
     * @param int[] $order The order wanted. One that somebody put in by core's page meanwhile goes after it.
     * @param \Closure|null $write What is written before the numbers.
     * @return array The rows as stored, as {@see rows()} has them, each competency with one.
     */
    private static function store(template $template, array $order, ?\Closure $write = null): array {
        global $DB;

        $templateid = (int) $template->get('id');
        $transaction = $DB->start_delegated_transaction();
        try {
            if ($write) {
                $write();
            }
            $rows = self::rows($templateid);
            $doubles = array_merge(...array_map(static fn(array $own): array => array_slice($own, 1), array_values($rows)));
            if ($doubles) {
                foreach ($doubles as $link) {
                    $link->delete();
                }
                // Core moved up the numbers behind each.
                $rows = self::rows($templateid);
            }
            $rows = array_replace(array_intersect_key(array_flip($order), $rows), $rows);
            foreach (array_values($rows) as $number => [$link]) {
                if ((int) $link->get('sortorder') !== $number) {
                    $link->set('sortorder', $number);
                    $link->update();
                }
            }
            $transaction->allow_commit();
        } catch (\Throwable $e) {
            // Ends the transaction and throws the same exception again.
            $transaction->rollback($e);
        }
        return $rows;
    }

    /**
     * What may come from where each of some competencies is.
     *
     * @param int[] $ids The competencies asked for.
     * @return string[] Id => OPEN, HIDDEN or GONE, in the order asked for.
     */
    private static function sources(array $ids): array {
        global $DB;

        [$insql, $params] = $DB->get_in_or_equal($ids);
        $structures = $DB->get_records_select_menu(competency::TABLE, "id $insql", $params, '', 'id, competencyframeworkid');
        $standings = [];
        if ($structures) {
            [$insql, $params] = $DB->get_in_or_equal(array_values(array_unique($structures)));
            $standings = self::standings(competency_framework::get_records_select("id $insql", $params));
        }
        $sources = [];
        foreach ($ids as $id) {
            $sources[$id] = $standings[$structures[$id] ?? 0] ?? self::GONE;
        }
        return $sources;
    }

    /**
     * What may come from each of some structures, as the current user may be told of it. Three statements, whatever their number.
     *
     * @param competency_framework[] $frameworks The structures.
     * @return string[] Structure id => OPEN, HIDDEN or GONE; one that may not be read is GONE, hidden or not.
     */
    public static function standings(array $frameworks): array {
        helper::preload_contexts(array_map(
            static fn(competency_framework $framework): int => (int) $framework->get('contextid'),
            $frameworks
        ));
        $read = array_filter($frameworks, static function (competency_framework $framework): bool {
            // The category of a structure may have been deleted behind it.
            $context = \context::instance_by_id((int) $framework->get('contextid'), IGNORE_MISSING);
            return $context && competency_framework::can_read_context($context);
        });
        $read = unlisted_categories::filter_by_context($read);
        $standings = [];
        foreach ($frameworks as $key => $framework) {
            $standings[(int) $framework->get('id')] = match (true) {
                !isset($read[$key]) => self::GONE,
                !$framework->get('visible') => self::HIDDEN,
                default => self::OPEN,
            };
        }
        return $standings;
    }
}
