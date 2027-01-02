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

use core_competency\competency;
use core_competency\competency_framework;
use core_competency\plan;
use core_competency\template;
use core_competency\template_competency;
use local_dimensions\competency_metadata_cache;
use local_dimensions\constants;
use local_dimensions\helper;
use local_dimensions\template_metadata_cache;

/**
 * What the Learning plans tab tells of one template: itself, its numbers, its competencies and where its windows may lead.
 *
 * Every right is asked and every text formatted in the template's own context, wherever the tab was entered from. Names are in the
 * plain spelling ({@see plaintext}); the description alone is HTML.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class template_detail {
    /**
     * Tell a template. The number of statements does not depend on how many competencies or structures it has.
     *
     * @param template $template The template, which the caller has found the viewer may be told of ({@see template_list::holds()}).
     * @return array Keys: template, counts, courseaccess, competencies and links, as
     *     {@see \local_dimensions\external\get_template::execute_returns()} declares them.
     */
    public static function export(template $template): array {
        $id = (int) $template->get('id');
        $context = $template->get_context();
        $plans = helper::count_plans_by_template_and_status([$id])[$id] ?? [];
        $active = $plans[plan::STATUS_ACTIVE] ?? 0;
        $complete = $plans[plan::STATUS_COMPLETE] ?? 0;
        $courseaccess = usage_access::of('courses');
        return [
            'template' => self::template($template, $context),
            'counts' => [
                'active' => $active,
                'complete' => $complete,
                'other' => array_sum($plans) - $active - $complete,
                'cohorts' => helper::count_cohorts_by_template([$id])[$id] ?? 0,
            ],
            'courseaccess' => $courseaccess,
            'competencies' => self::competencies($id, $context, $courseaccess !== usage_access::NONE),
            'links' => self::links($context),
        ];
    }

    /**
     * The template itself.
     *
     * @param template $template The template.
     * @param \context $context Its context.
     * @return array
     */
    private static function template(template $template, \context $context): array {
        $id = (int) $template->get('id');
        $duedate = (int) $template->get('duedate');
        $metadata = template_metadata_cache::get_metadata_for_many([$id])[$id] ?? [];
        $place = helper::context_places([$context])[(int) $context->id];
        $mode = (int) ($metadata['displaymode'] ?? constants::DISPLAYMODE_COMPETENCIES);
        $label = static fn(string $key): string => helper::plain_label((string) ($metadata[$key] ?? ''), $context);
        return [
            'id' => $id,
            'shortname' => plaintext::format($template->get('shortname'), $context),
            'idnumber' => (string) ($metadata['idnumber'] ?? ''),
            'description' => format_text(
                (string) $template->get('description'),
                (int) $template->get('descriptionformat'),
                ['context' => $context]
            ),
            'visible' => (bool) $template->get('visible'),
            'duedate' => $duedate,
            'duedatelong' => $duedate > 0 ? userdate($duedate, get_string('strftimedate', 'langconfig')) : '',
            'past' => $duedate > 0 && $duedate < \core\di::get(\core\clock::class)->time(),
            'contextid' => (int) $context->id,
            'kind' => $place['kind'],
            'categoryid' => $place['categoryid'],
            'contextname' => $place['name'],
            'contextpath' => $place['path'],
            'canmanage' => template::can_manage_context($context),
            'canread' => has_capability('moodle/competency:templateview', $context),
            'bgcolor' => (string) ($metadata['bgcolor'] ?? ''),
            'textcolor' => (string) ($metadata['textcolor'] ?? ''),
            'tag1' => $label('tag1'),
            'tag2' => $label('tag2'),
            'type' => $label('type'),
            'displaymode' => (string) (constants::display_mode_options()[$mode] ?? ''),
            'behaviours' => self::behaviours($id),
        ];
    }

    /**
     * How the plans made from the template behave, each choice in the words of the template's form.
     *
     * The stored index counts the form's options, which are in the order of the constants' lists
     * ({@see template_metadata_cache::get_template_metadata()}). With nothing stored, or an index past the last one, the choice
     * is the first, which each list has as its default.
     *
     * @param int $templateid The template.
     * @return array List of label, value and isdefault.
     */
    private static function behaviours(int $templateid): array {
        global $DB;

        $settings = [
            constants::CFIELD_ENROLLMENTFILTER => [
                get_string('enrollmentfilter', 'local_dimensions'),
                constants::enrollmentfilter_options(),
            ],
            constants::CFIELD_SINGLECOURSEREDIRECT => [
                get_string('singlecourseredirect', 'local_dimensions'),
                constants::singlecourseredirect_options(),
            ],
            constants::CFIELD_LOCKEDCARDMODE => [
                get_string('lockedcardmode', 'local_dimensions'),
                constants::lockedcardmode_options(),
            ],
            constants::CFIELD_SHOWLOCKEDDATE => [
                get_string('showlockeddate', 'local_dimensions'),
                constants::showlockeddate_options(),
            ],
            constants::CFIELD_SHOWRELATED => [
                get_string('showrelated', 'local_dimensions'),
                constants::showrelated_options(),
            ],
            constants::CFIELD_SHOWRELATEDLINK => [
                get_string('showrelatedlink', 'local_dimensions'),
                constants::showrelatedlink_options(),
            ],
            constants::CFIELD_SUBLINE_SOURCE => [
                get_string('subline_source', 'local_dimensions'),
                constants::subline_source_options(),
            ],
        ];
        [$insql, $params] = $DB->get_in_or_equal(array_keys($settings), SQL_PARAMS_NAMED, 'field');
        // The competencies' area has fields of the same names.
        $stored = $DB->get_records_sql_menu(
            "SELECT f.shortname, d.intvalue
               FROM {customfield_data} d
               JOIN {customfield_field} f ON f.id = d.fieldid
               JOIN {customfield_category} c ON c.id = f.categoryid
              WHERE d.instanceid = :templateid AND c.component = :component AND c.area = :area AND f.shortname $insql",
            $params + ['templateid' => $templateid, 'component' => 'local_dimensions', 'area' => helper::AREA_LP]
        );

        $behaviours = [];
        foreach ($settings as $shortname => [$label, $options]) {
            $options = array_values($options);
            $chosen = (int) ($stored[$shortname] ?? 0) - 1;
            $chosen = isset($options[$chosen]) ? $chosen : 0;
            $behaviours[] = [
                'label' => $label,
                'value' => (string) $options[$chosen],
                'isdefault' => $chosen === 0,
            ];
        }
        return $behaviours;
    }

    /**
     * The template's competencies, in its order, each with the structure it is of.
     *
     * @param int $templateid The template.
     * @param \context $context The template's context.
     * @param bool $courses Whether the viewer is told of courses; if not, each has null in place of their number, never 0.
     * @return array
     */
    private static function competencies(int $templateid, \context $context, bool $courses): array {
        global $DB;

        $paths = [];
        $frameworkids = [];
        $records = template_competency::list_competencies($templateid);
        foreach ($records as $competency) {
            $paths[(int) $competency->get('id')] = (string) $competency->get('path');
            $frameworkids[(int) $competency->get('competencyframeworkid')] = true;
        }
        if (!$records) {
            return [];
        }
        [$insql, $params] = $DB->get_in_or_equal(array_keys($frameworkids));
        $frameworks = competency_framework::get_records_select("id $insql", $params);
        helper::preload_contexts(array_map(
            static fn(competency_framework $framework): int => (int) $framework->get('contextid'),
            $frameworks
        ));
        $editable = array_map(static function (competency_framework $framework): bool {
            // The category of a structure may have been deleted behind it.
            $place = \context::instance_by_id((int) $framework->get('contextid'), IGNORE_MISSING);
            return $place && competency_framework::can_manage_context($place);
        }, $frameworks);
        $standings = template_order::standings($frameworks);
        $coursecounts = $courses ? helper::count_manageable_courses_by_competency(array_keys($paths)) : null;
        $breadcrumbs = helper::competency_breadcrumbs($paths, $context);
        $metadata = competency_metadata_cache::get_many(array_keys($paths));

        $rows = [];
        foreach ($records as $competency) {
            $id = (int) $competency->get('id');
            $frameworkid = (int) $competency->get('competencyframeworkid');
            $framework = $frameworks[$frameworkid] ?? null;
            $standing = $standings[$frameworkid] ?? template_order::GONE;
            $level = (int) $competency->get_level();
            $rows[] = [
                'id' => $id,
                'shortname' => plaintext::format($competency->get('shortname'), $context),
                'idnumber' => (string) $competency->get('idnumber'),
                'frameworkid' => $frameworkid,
                'frameworkname' => $framework ? plaintext::format($framework->get('shortname'), $context) : '',
                'path' => $breadcrumbs[$id]['path'] ?? '',
                'taxonomy' => $framework ? helper::get_taxonomy_at_level($framework, $level)['term'] : '',
                'bgcolor' => (string) ($metadata[$id]['bgcolor'] ?? ''),
                'canedit' => $editable[$frameworkid] ?? false,
                'parentid' => (int) $competency->get('parentid'),
                'structurehidden' => $standing === template_order::HIDDEN,
                'canputback' => $standing === template_order::OPEN,
                'coursecount' => $coursecounts[$id] ?? null,
                'byrule' => (string) $competency->get('ruletype') !== ''
                    && (int) $competency->get('ruleoutcome') === competency::OUTCOME_COMPLETE,
            ];
        }
        return $rows;
    }

    /**
     * Which of core's pages the windows of the template may lead the viewer to. Each link is shown only to who reaches its page.
     *
     * @param \context $context The template's context, whose cohorts core's page lists; the others are pages of the site.
     * @return array
     */
    private static function links(\context $context): array {
        $site = \context_system::instance();
        return [
            'canassignroles' => has_capability('moodle/role:manage', $site),
            'cancohortpage' => has_any_capability(['moodle/cohort:view', 'moodle/cohort:manage'], $context),
            'canuserpage' => has_any_capability(['moodle/user:update', 'moodle/user:delete'], $site),
            'canenrolpage' => has_capability('moodle/site:config', $site),
        ];
    }
}
