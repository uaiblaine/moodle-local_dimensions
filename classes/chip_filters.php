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
 * Helpers for the custom-field driven chip filter UI.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

/**
 * Static helpers that read custom-field values for the chip filter UI.
 */
class chip_filters {
    /**
     * Parse a CSV admin setting into a list of safe shortnames.
     *
     * @param string|null $configvalue The raw setting value.
     * @return string[] Sanitised, deduplicated shortnames.
     */
    public static function parse_shortnames(?string $configvalue): array {
        if (empty($configvalue)) {
            return [];
        }
        $parts = preg_split('/[\s,]+/', trim((string) $configvalue));
        $out = [];
        foreach ($parts as $part) {
            $part = trim($part);
            // Core's field form only accepts lowercase letters, digits and underscores in a
            // shortname, so anything else could never match a field.
            if ($part !== '' && preg_match('/^[a-z0-9_]+$/', $part)) {
                $out[$part] = true;
            }
        }
        return array_keys($out);
    }

    /**
     * Read selected custom-field values for a single competency.
     *
     * @param int $competencyid
     * @param string[] $shortnames
     * @return array<string, string> Map of shortname => stringified value (empty when missing).
     */
    public static function get_competency_values(int $competencyid, array $shortnames): array {
        return self::get_competencies_values([$competencyid], $shortnames)[$competencyid] ?? [];
    }

    /**
     * Read selected custom-field values for several competencies, in one statement.
     *
     * @param int[] $competencyids
     * @param string[] $shortnames
     * @return array Map of competency id => map of shortname => stringified value (empty when missing).
     */
    public static function get_competencies_values(array $competencyids, array $shortnames): array {
        return self::read_values('competency', $competencyids, $shortnames);
    }

    /**
     * Read selected custom-field values for many courses.
     *
     * Uses the local_dimensions/course_customfields cache to avoid querying
     * the same course twice across requests. The cache holds the stored labels and is shared by
     * every language, so the values are formatted for the viewer only after they leave it.
     *
     * @param int[] $courseids
     * @param string[] $shortnames
     * @return array<int, array<string, string>> Map of courseid => map of shortname => value.
     */
    public static function get_course_values(array $courseids, array $shortnames): array {
        $result = [];
        if (empty($shortnames) || empty($courseids)) {
            return $result;
        }

        $cache = \cache::make('local_dimensions', 'course_customfields');
        $viewable = self::course_field_viewers($shortnames);
        $missing = [];
        foreach ($courseids as $cid) {
            $cid = (int) $cid;
            $cached = $cache->get($cid);
            if ($cached !== false && is_array($cached)) {
                $result[$cid] = self::pick_visible($cid, $shortnames, $cached, $viewable);
            } else {
                $missing[] = $cid;
            }
        }

        if (!empty($missing)) {
            $loaded = self::load_course_values_batch($missing);
            foreach ($missing as $cid) {
                $values = $loaded[$cid] ?? [];
                $cache->set($cid, $values);
                $result[$cid] = self::pick_visible($cid, $shortnames, $values, $viewable);
            }
        }

        return $result;
    }

    /**
     * Resolve, once per call, who may see each named course custom field.
     *
     * @param string[] $shortnames
     * @return array Per shortname: true when every viewer may see it, the field controller when it
     *         needs core's per-course check (visible to teachers), false when nobody may.
     *         Unknown shortnames are absent, which pick_visible() reads as not visible.
     */
    protected static function course_field_viewers(array $shortnames): array {
        $out = [];
        try {
            $fields = \core_course\customfield\course_handler::create()->get_fields();
        } catch (\Throwable $e) {
            return $out;
        }
        foreach ($fields as $field) {
            $sn = (string) $field->get('shortname');
            if (!in_array($sn, $shortnames, true)) {
                continue;
            }
            $visibility = $field->get_configdata_property('visibility')
                ?? \core_course\customfield\course_handler::VISIBLETOALL;
            if ($visibility == \core_course\customfield\course_handler::NOTVISIBLE) {
                $out[$sn] = false;
            } else if ($visibility == \core_course\customfield\course_handler::VISIBLETOTEACHERS) {
                $out[$sn] = $field;
            } else {
                $out[$sn] = true;
            }
        }
        return $out;
    }

    /**
     * Pick the configured fields of one course for the current viewer.
     *
     * @param int $courseid
     * @param string[] $shortnames
     * @param array $values Every stored value of the course by shortname, from the shared cache.
     * @param array $viewable See course_field_viewers().
     * @return array Shortname => viewer-formatted value, empty where the viewer may not see the field.
     */
    protected static function pick_visible(int $courseid, array $shortnames, array $values, array $viewable): array {
        $picked = [];
        foreach ($shortnames as $sn) {
            $rule = $viewable[$sn] ?? false;
            if ($rule !== true && $rule !== false) {
                // Visible to teachers: core's own per-course capability check.
                $rule = \core_course\customfield\course_handler::create()->can_view($rule, $courseid);
            }
            $picked[$sn] = $rule ? self::format_value((string) ($values[$sn] ?? '')) : '';
        }
        return $picked;
    }

    /**
     * Read every custom field value of the given courses, in one query for all of them.
     *
     * @param int[] $courseids
     * @return array<int, array<string, string>>
     */
    protected static function load_course_values_batch(array $courseids): array {
        $courseids = array_map('intval', $courseids);
        $out = array_fill_keys($courseids, []);

        // Every field, not only the visible ones: the cache is per course, not per viewer, so it keeps all
        // values and get_course_values() applies each field's visibility for the viewer on output.
        try {
            $instances = \core_course\customfield\course_handler::create()->get_instances_data($courseids, true);
        } catch (\Throwable $e) {
            return $out;
        }

        foreach ($instances as $cid => $datas) {
            foreach ($datas as $data) {
                $field = $data->get_field();
                // Same select-index-to-label resolution as the lp/competency path.
                $out[(int) $cid][$field->get('shortname')] = self::display_value(
                    (string) $field->get('type'),
                    $field->get('configdata'),
                    $data->get_value()
                );
            }
        }

        return $out;
    }

    /**
     * Read selected custom-field values for any local_dimensions area (lp/competency).
     *
     * @param string $area "lp" or "competency"
     * @param int[] $instanceids
     * @param string[] $shortnames
     * @return array Map of instance id => map of shortname => value; every id and shortname asked is there.
     */
    protected static function read_values(string $area, array $instanceids, array $shortnames): array {
        global $DB;

        if (empty($shortnames) || empty($instanceids)) {
            return [];
        }

        [$snsql, $snparams] = $DB->get_in_or_equal($shortnames, SQL_PARAMS_NAMED, 'sn');
        [$idsql, $idparams] = $DB->get_in_or_equal($instanceids, SQL_PARAMS_NAMED, 'inst');

        // Direct query on core's customfield tables: one round trip for all configured
        // shortnames of all the instances. Revisit it if core changes that schema again (5.1 added
        // component, area and itemid to customfield_data). configdata carries a select's
        // options, so display_value() can map the stored index to its label.
        $sql = "SELECT d.id, d.instanceid, f.shortname, f.type, f.configdata, d.value
                  FROM {customfield_field} f
                  JOIN {customfield_category} c ON c.id = f.categoryid
                  JOIN {customfield_data} d ON d.fieldid = f.id
                 WHERE c.component = :component
                   AND c.area = :area
                   AND f.shortname $snsql
                   AND d.instanceid $idsql";

        $params = $snparams + $idparams + [
            'component' => 'local_dimensions',
            'area' => $area,
        ];

        $values = array_fill_keys($instanceids, array_fill_keys($shortnames, ''));
        foreach ($DB->get_records_sql($sql, $params) as $row) {
            $config = json_decode((string) $row->configdata, true);
            $values[(int) $row->instanceid][$row->shortname] = self::format_value(
                self::display_value($row->type, is_array($config) ? $config : [], $row->value)
            );
        }
        return $values;
    }

    /**
     * A chip value as the viewer reads it: filtered (a multilang label resolves to one language)
     * and stripped of markup, as core's own export_value() does for text and select fields.
     *
     * Plain spelling: the chips and each instance's data-filtervalues print it through double
     * stashes, and both sides go through here, so they still match on the same value.
     *
     * @param string $value A stored value or select label from display_value().
     * @return string
     */
    protected static function format_value(string $value): string {
        if ($value === '') {
            return '';
        }
        return local\plaintext::format($value, \core\context\system::instance());
    }

    /**
     * The label a chip should carry for a stored custom-field value.
     *
     * A select field stores the chosen option as a 1-based index; every other field type
     * stores what it displays. The chip buttons and each instance's data-filtervalues both go
     * through here, so they match on the same label.
     *
     * @param string $type The custom-field type (e.g. select, text).
     * @param array $config The field's decoded config, holding a select's options (the field
     *                      persistent returns it decoded; a raw row carries it as JSON).
     * @param mixed $value The stored value.
     * @return string
     */
    protected static function display_value(string $type, array $config, $value): string {
        if ($type !== 'select') {
            return self::stringify_value($value);
        }
        $index = (int) $value;
        if ($index <= 0) {
            return '';
        }
        $options = helper::split_select_options((string) ($config['options'] ?? ''));
        return $options[$index - 1] ?? '';
    }

    /**
     * Coerce a stored custom-field value into a display-safe string.
     *
     * @param mixed $value
     * @return string
     */
    protected static function stringify_value($value): string {
        if ($value === null || $value === false) {
            return '';
        }
        if (is_array($value) || is_object($value)) {
            return '';
        }
        return trim((string) $value);
    }

    /**
     * Resolve human-readable labels (custom field "name") for the given
     * shortnames in a given area. Falls back to the shortname when the
     * field cannot be located or has an empty name.
     *
     * @param string $area "lp", "competency" (local_dimensions areas) or "course" (core_course area).
     * @param string[] $shortnames
     * @return array<string, string> Map of shortname => display label.
     */
    public static function get_field_labels(string $area, array $shortnames): array {
        global $DB;

        $labels = [];
        foreach ($shortnames as $sn) {
            $labels[$sn] = $sn;
        }
        if (empty($shortnames)) {
            return $labels;
        }

        [$insql, $inparams] = $DB->get_in_or_equal($shortnames, SQL_PARAMS_NAMED, 'sn');

        if ($area === 'course') {
            // Core course custom fields live in component=core_course, area=course.
            $component = 'core_course';
            $cfarea = 'course';
        } else {
            $component = 'local_dimensions';
            $cfarea = $area;
        }

        // Direct query on core's customfield tables because it also serves the core_course
        // area, which this plugin's handlers do not own.
        $sql = "SELECT f.shortname, f.name
                  FROM {customfield_field} f
                  JOIN {customfield_category} c ON c.id = f.categoryid
                 WHERE c.component = :component
                   AND c.area = :area
                   AND f.shortname $insql";
        $params = $inparams + ['component' => $component, 'area' => $cfarea];

        $rows = $DB->get_records_sql($sql, $params);
        foreach ($rows as $row) {
            if (!empty($row->name)) {
                // Plain: chip_filters.mustache prints the label through a double stash.
                $labels[$row->shortname] = local\plaintext::format($row->name, \core\context\system::instance());
            }
        }
        return $labels;
    }

    /**
     * Build a "filterfields" template payload from per-instance values.
     *
     * @param string[] $shortnames Configured shortnames in display order.
     * @param array $instancevalues Map of instanceid => {shortname => value}.
     * @param array $labels Optional shortname => human label override.
     * @return array<int, array{shortname:string,groupid:string,label:string,values:array<int,array{value:string}>}>
     */
    public static function build_filterfields_payload(
        array $shortnames,
        array $instancevalues,
        array $labels = []
    ): array {
        $out = [];
        foreach ($shortnames as $shortname) {
            $unique = [];
            foreach ($instancevalues as $values) {
                $value = $values[$shortname] ?? '';
                if ($value === '') {
                    continue;
                }
                $unique[$value] = true;
            }
            if (empty($unique)) {
                continue;
            }
            $valueslist = array_keys($unique);
            sort($valueslist, SORT_NATURAL | SORT_FLAG_CASE);
            $out[] = [
                'shortname' => $shortname,
                'groupid' => preg_replace('/[^a-z0-9_-]/i', '-', $shortname),
                'label' => $labels[$shortname] ?? $shortname,
                'values' => array_map(static function ($v) {
                    return ['value' => $v];
                }, $valueslist),
            ];
        }
        return $out;
    }
}
