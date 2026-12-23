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

namespace local_dimensions;

use PHPUnit\Framework\Attributes\CoversMethod;

/**
 * Tests for helper::framework_rows.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversMethod(\local_dimensions\helper::class, 'framework_rows')]
final class helper_framework_rows_test extends \advanced_testcase {
    /**
     * framework_rows reports competency count and visibility, and works out nothing about a deletion.
     *
     * @return void
     */
    public function test_framework_rows(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $context = \context_system::instance();

        $empty = $ccg->create_framework(['visible' => 0]);
        $used = $ccg->create_framework(['visible' => 1]);
        $competency = $ccg->create_competency(['competencyframeworkid' => $used->get('id')]);
        $course = $this->getDataGenerator()->create_course();
        $ccg->create_course_competency(['courseid' => $course->id, 'competencyid' => $competency->get('id')]);

        // Pass includehidden=true so both visible and hidden frameworks are returned.
        $rows = helper::framework_rows($context, true);
        $byid = [];
        foreach ($rows as $row) {
            $byid[(int) $row['id']] = $row;
        }

        $this->assertArrayHasKey((int) $empty->get('id'), $byid);
        $this->assertSame(0, $byid[(int) $empty->get('id')]['competencycount']);
        $this->assertFalse($byid[(int) $empty->get('id')]['visible']);

        $this->assertSame(1, $byid[(int) $used->get('id')]['competencycount']);
        $this->assertTrue($byid[(int) $used->get('id')]['visible']);
        // Asked when Delete is pressed (framework_delete_check), never for each row.
        $this->assertArrayNotHasKey('deletable', $byid[(int) $used->get('id')]);
    }

    /**
     * framework_rows with default (visible-only) hides hidden frameworks;
     * with includehidden=true both visible and hidden frameworks are returned.
     *
     * @return void
     */
    public function test_framework_rows_includehidden(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $context = \context_system::instance();

        $visible = $ccg->create_framework(['visible' => 1]);
        $hidden = $ccg->create_framework(['visible' => 0]);

        // Default: visible-only — hidden framework must not appear.
        $rows = helper::framework_rows($context);
        $ids = [];
        foreach ($rows as $row) {
            $ids[] = (int) $row['id'];
        }
        $this->assertContains((int) $visible->get('id'), $ids);
        $this->assertNotContains((int) $hidden->get('id'), $ids);

        // With includehidden=true — both frameworks must appear.
        $rowsall = helper::framework_rows($context, true);
        $idsall = [];
        foreach ($rowsall as $row) {
            $idsall[] = (int) $row['id'];
        }
        $this->assertContains((int) $visible->get('id'), $idsall);
        $this->assertContains((int) $hidden->get('id'), $idsall);
    }

    /**
     * The tree's number of templates costs the same for two and for eight categories, and the list of structures
     * one read more per category, for a manager as for a reader.
     *
     * @return void
     */
    public function test_the_reads_do_not_grow_with_the_categories(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework();
        $sets = [];
        foreach (['few' => 2, 'many' => 8] as $label => $size) {
            $parent = $dg->create_category();
            $competency = $ccg->create_competency(['competencyframeworkid' => $framework->get('id')]);
            for ($i = 0; $i < $size; $i++) {
                $contextid = \context_coursecat::instance($dg->create_category(['parent' => $parent->id])->id)->id;
                $listed = $ccg->create_framework(['contextid' => $contextid]);
                for ($child = 0; $child < $i; $child++) {
                    $ccg->create_competency(['competencyframeworkid' => $listed->get('id')]);
                }
                $template = $ccg->create_template(['contextid' => $contextid]);
                $ccg->create_template_competency([
                    'templateid' => $template->get('id'),
                    'competencyid' => $competency->get('id'),
                ]);
            }
            $sets[$label] = [\context_coursecat::instance($parent->id), $competency, $size];
        }
        // Reads and manages structures everywhere: what a manager alone is offered costs nothing per row.
        $reader = $dg->create_user();
        $roleid = $dg->create_role();
        foreach (['competencyview', 'competencymanage', 'templateview'] as $capability) {
            assign_capability('moodle/competency:' . $capability, CAP_ALLOW, $roleid, \context_system::instance()->id);
        }
        role_assign($roleid, $reader->id, \context_system::instance()->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($reader);

        $lists = [
            'structures' => static fn($context) => helper::framework_rows($context, false, 'children'),
            'tree' => static fn($context, $competency) => helper::structure_nodes(
                [$competency],
                $framework,
                $framework->get_context()
            ),
        ];
        $reads = [];
        foreach ($sets as $label => [$context, $competency, $size]) {
            foreach ($lists as $list => $read) {
                $read($context, $competency);
                \context_helper::reset_caches();
                $context = \context_coursecat::instance($context->instanceid);
                $framework->get_context();
                $before = $DB->perf_get_reads();
                $rows = $read($context, $competency);
                $reads[$list][$label] = $DB->perf_get_reads() - $before;
                if ($list === 'structures') {
                    $counts = array_column($rows, 'competencycount');
                    sort($counts);
                    $this->assertSame(range(0, $size - 1), $counts);
                    $this->assertSame([true], array_values(array_unique(array_column($rows, 'canmanage'))));
                } else {
                    $this->assertSame($size, $rows[0]['templatecount']);
                }
            }
        }
        $this->assertSame($reads['tree']['few'], $reads['tree']['many'], 'Tree: ' . json_encode($reads));
        // Each name is formatted in its own category, whose filter settings core reads one category at a time.
        $this->assertSame(6, $reads['structures']['many'] - $reads['structures']['few'], 'Structures: ' . json_encode($reads));
    }
}
