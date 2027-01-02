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
 * The structures a learning plan template is offered competencies from.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_competency\competency_framework;
use core_competency\template;
use local_dimensions\competency_metadata_cache;
use local_dimensions\helper;

/**
 * What the window that adds competencies to a template offers: the structures, for its list and for its search alike, and what it
 * shows beside each competency.
 *
 * It is a list and no guard: core takes a competency from any visible structure of the site, and {@see template_order::add()}
 * decides of each on its own. Nothing is kept beyond the request.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class template_structures {
    /**
     * The structures of the template's own context and of those above it, as core's picker has them, that a competency may be added
     * from by the current user ({@see template_order::open_structures()}): never one of a category beside it or below.
     *
     * The number of statements does not depend on how many structures there are.
     *
     * @param template $template The template, which the caller has found the user manages ({@see template_order::held()}).
     * @return competency_framework[] By their ids, in the order of their names.
     */
    public static function offered(template $template): array {
        global $DB;

        [$insql, $params] = $DB->get_in_or_equal($template->get_context()->get_parent_context_ids(true));
        // The id ends the order, as it does in the search, which groups by the same.
        $near = competency_framework::get_records_select("contextid $insql", $params, 'shortname ASC, id ASC');
        $open = array_flip(template_order::open_structures($near));
        $offered = [];
        foreach ($near as $framework) {
            $id = (int) $framework->get('id');
            if (isset($open[$id])) {
                $offered[$id] = $framework;
            }
        }
        return $offered;
    }

    /**
     * The structures offered, as the window's list names them. Names are in the plain spelling ({@see plaintext}).
     *
     * @param template $template The template, as in {@see offered()}.
     * @return array List of id, name, place (the category's name, empty for the site) and count (how many competencies it has).
     */
    public static function items(template $template): array {
        $offered = self::offered($template);
        $context = $template->get_context();
        $counts = helper::count_competencies_by_framework(array_keys($offered));
        $contexts = [];
        foreach ($offered as $framework) {
            $contexts[(int) $framework->get('contextid')] = $framework->get_context();
        }
        $places = helper::context_places($contexts);
        $items = [];
        foreach ($offered as $id => $framework) {
            $items[] = [
                'id' => $id,
                'name' => plaintext::format($framework->get('shortname'), $context),
                'place' => $places[(int) $framework->get('contextid')]['name'],
                'count' => $counts[$id] ?? 0,
            ];
        }
        return $items;
    }

    /**
     * What is shown beside each of some competencies, in a few statements for all of them.
     *
     * @param int[] $competencyids The competencies, whose structures the caller has found readable.
     * @return array Competency id => array with bgcolor (empty for none) and coursecount (how many courses it is linked to that
     *     the user manages; null, never 0, for who is told of no course at all).
     */
    public static function marks(array $competencyids): array {
        $metadata = competency_metadata_cache::get_many($competencyids);
        $counts = usage_access::of('courses') === usage_access::NONE
            ? null
            : helper::count_manageable_courses_by_competency($competencyids);
        $marks = [];
        foreach ($competencyids as $id) {
            $marks[$id] = [
                'bgcolor' => (string) ($metadata[$id]['bgcolor'] ?? ''),
                'coursecount' => $counts[$id] ?? null,
            ];
        }
        return $marks;
    }
}
