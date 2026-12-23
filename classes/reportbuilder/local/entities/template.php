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

declare(strict_types=1);

namespace local_dimensions\reportbuilder\local\entities;

use core\lang_string;
use core_reportbuilder\local\entities\base;
use core_reportbuilder\local\filters\{boolean_select, date, number, text};
use core_reportbuilder\local\helpers\format;
use core_reportbuilder\local\report\{column, filter};
use local_dimensions\local\plaintext;
use local_dimensions\reportbuilder\local\helpers\link;
use moodle_url;
use stdClass;

/**
 * Learning plan template entity.
 *
 * Wraps the core `competency_template` table. The customfields local_dimensions
 * defines in the `lp` area live in their own entity, {@see template_extras}.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template extends base {
    /**
     * Database tables that this entity uses.
     *
     * @return string[]
     */
    #[\Override]
    protected function get_default_tables(): array {
        return ['competency_template'];
    }

    /**
     * The default title for this entity.
     */
    #[\Override]
    protected function get_default_entity_title(): lang_string {
        return new lang_string('entityname_template', 'local_dimensions');
    }

    /**
     * Initialise the entity.
     */
    #[\Override]
    public function initialise(): base {
        foreach ($this->get_all_columns() as $col) {
            $this->add_column($col);
        }
        foreach ($this->get_all_filters() as $f) {
            $this->add_filter($f)->add_condition($f);
        }
        return $this;
    }

    /**
     * Native columns for the entity.
     *
     * @return column[]
     */
    protected function get_all_columns(): array {
        $tablealias = $this->get_table_alias('competency_template');

        $columns = [];

        $columns[] = (new column(
            'shortname',
            new lang_string('column_shortname', 'local_dimensions'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->add_field("{$tablealias}.shortname")
            ->set_is_sortable(true)
            ->add_callback(static fn(?string $value): string => $value === null ? '' : format_string($value));

        $columns[] = (new column(
            'description',
            new lang_string('description'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_LONGTEXT)
            ->add_fields("{$tablealias}.description, {$tablealias}.descriptionformat, {$tablealias}.contextid")
            ->set_is_sortable(false)
            ->add_callback(static function (?string $description, stdClass $row): string {
                if ($description === null) {
                    return '';
                }
                // A row whose context is gone (an interrupted deletion) still renders, in the site context.
                $context = \core\context::instance_by_id((int) $row->contextid, IGNORE_MISSING) ?: \core\context\system::instance();
                return format_text($description, $row->descriptionformat ?? FORMAT_HTML, ['context' => $context]);
            });

        $columns[] = (new column(
            'visible',
            new lang_string('visible'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_BOOLEAN)
            ->add_field("{$tablealias}.visible")
            ->set_is_sortable(true)
            ->set_callback([format::class, 'boolean_as_text']);

        $columns[] = (new column(
            'duedate',
            new lang_string('column_duedate', 'local_dimensions'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_TIMESTAMP)
            ->add_field("{$tablealias}.duedate")
            ->set_is_sortable(true)
            ->set_callback([format::class, 'userdate']);

        $columns[] = (new column(
            'timecreated',
            new lang_string('timecreated', 'core_reportbuilder'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_TIMESTAMP)
            ->add_field("{$tablealias}.timecreated")
            ->set_is_sortable(true)
            ->set_callback([format::class, 'userdate']);

        $columns[] = (new column(
            'timemodified',
            new lang_string('timemodified', 'core_reportbuilder'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_TIMESTAMP)
            ->add_field("{$tablealias}.timemodified")
            ->set_is_sortable(true)
            ->set_callback([format::class, 'userdate']);

        $columns[] = (new column(
            'shortnamewithlink',
            new lang_string('column_shortnamewithlink', 'local_dimensions'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->add_fields("{$tablealias}.shortname, {$tablealias}.id, {$tablealias}.contextid")
            ->set_is_sortable(true, ["{$tablealias}.shortname"])
            ->add_callback(static function (?string $shortname, stdClass $row): string {
                if ($shortname === null) {
                    return '';
                }
                $url = new moodle_url('/admin/tool/lp/templatecompetencies.php', [
                    'templateid' => $row->id,
                    'pagecontextid' => $row->contextid,
                ]);
                return link::to_page($url, plaintext::format($shortname));
            });

        $columns[] = (new column(
            'context',
            new lang_string('column_templatecontext', 'local_dimensions'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->add_field("{$tablealias}.contextid")
            ->add_callback(static function ($contextid): string {
                if (!$contextid) {
                    return '';
                }
                $context = \core\context::instance_by_id((int) $contextid, IGNORE_MISSING);
                return $context ? $context->get_context_name(false) : '';
            });

        $columns[] = (new column(
            'plans',
            new lang_string('column_plancount', 'local_dimensions'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_INTEGER)
            ->add_field($this->plans_sql(), 'plans')
            ->set_is_sortable(true);

        $columns[] = (new column(
            'cohorts',
            new lang_string('column_cohortcount', 'local_dimensions'),
            $this->get_entity_name()
        ))
            ->add_joins($this->get_joins())
            ->set_type(column::TYPE_INTEGER)
            ->add_field($this->cohorts_sql(), 'cohorts')
            ->set_is_sortable(true);

        return $columns;
    }

    /**
     * Native filters for the entity.
     *
     * @return filter[]
     */
    protected function get_all_filters(): array {
        $tablealias = $this->get_table_alias('competency_template');

        $filters = [];

        $filters[] = (new filter(
            text::class,
            'shortname',
            new lang_string('column_shortname', 'local_dimensions'),
            $this->get_entity_name(),
            "{$tablealias}.shortname"
        ))->add_joins($this->get_joins());

        $filters[] = (new filter(
            boolean_select::class,
            'visible',
            new lang_string('visible'),
            $this->get_entity_name(),
            "{$tablealias}.visible"
        ))->add_joins($this->get_joins());

        $filters[] = (new filter(
            date::class,
            'duedate',
            new lang_string('column_duedate', 'local_dimensions'),
            $this->get_entity_name(),
            // No due date is stored as 0, which reads as a date before any other: NULL matches no date operator.
            "NULLIF({$tablealias}.duedate, 0)"
        ))->add_joins($this->get_joins());

        $filters[] = (new filter(
            date::class,
            'timecreated',
            new lang_string('timecreated', 'core_reportbuilder'),
            $this->get_entity_name(),
            "{$tablealias}.timecreated"
        ))->add_joins($this->get_joins());

        $filters[] = (new filter(
            date::class,
            'timemodified',
            new lang_string('timemodified', 'core_reportbuilder'),
            $this->get_entity_name(),
            "{$tablealias}.timemodified"
        ))->add_joins($this->get_joins());

        $filters[] = (new filter(
            number::class,
            'plans',
            new lang_string('column_plancount', 'local_dimensions'),
            $this->get_entity_name(),
            $this->plans_sql()
        ))->add_joins($this->get_joins());

        $filters[] = (new filter(
            number::class,
            'cohorts',
            new lang_string('column_cohortcount', 'local_dimensions'),
            $this->get_entity_name(),
            $this->cohorts_sql()
        ))->add_joins($this->get_joins());

        return $filters;
    }

    /**
     * SQL counting the plans based on the template, or null for a row without a template.
     *
     * A plan unlinked from its template keeps it only in `origtemplateid` and is not counted.
     *
     * @return string A scalar subquery.
     */
    private function plans_sql(): string {
        $alias = $this->get_table_alias('competency_template');
        return "(CASE WHEN {$alias}.id IS NULL THEN NULL
                 ELSE (SELECT COUNT(1) FROM {competency_plan} tpn WHERE tpn.templateid = {$alias}.id) END)";
    }

    /**
     * SQL counting the cohorts linked to the template, or null for a row without a template.
     *
     * @return string A scalar subquery.
     */
    private function cohorts_sql(): string {
        $alias = $this->get_table_alias('competency_template');
        return "(CASE WHEN {$alias}.id IS NULL THEN NULL
                 ELSE (SELECT COUNT(1) FROM {competency_templatecohort} tcn WHERE tcn.templateid = {$alias}.id) END)";
    }
}
