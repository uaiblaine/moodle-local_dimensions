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
 * Tests for what the full plan overview reads per competency.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output;

use core_competency\plan;
use local_dimensions\competency_metadata_cache;
use local_dimensions\constants;
use local_dimensions\customfield\competency_handler;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The rows of a long plan cost what the rows of a short one cost, and say the same things.
 */
#[CoversClass(\local_dimensions\output\view_plan_summary_page::class)]
final class view_plan_summary_reads_test extends \advanced_testcase {
    /**
     * Drop the handlers' cached field lists, which would outlive the rollback of the rows they hold.
     *
     * @return void
     */
    protected function tearDown(): void {
        competency_handler::create()->reset_configuration_cache();
        lp_handler::create()->reset_configuration_cache();
        parent::tearDown();
    }

    /**
     * A learner's active plan of rated competencies, each with a tag and a chip value, whose template
     * shows the tag under the name.
     *
     * The competencies alternate between two frameworks, and every second one of the first framework has
     * a scale of its own, so a rating read from the wrong scale is another word.
     *
     * @param int $size How many competencies.
     * @return array Keys: plan (plan), user (stdClass), ids (competency ids in plan order).
     */
    private function rated_plan(int $size): array {
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $user = $dg->create_user();
        $configuration = static fn(int $scaleid): string => json_encode([
            ['scaleid' => $scaleid],
            ['id' => 1, 'scaledefault' => 1, 'proficient' => 0],
            ['id' => 2, 'scaledefault' => 0, 'proficient' => 1],
        ]);
        $frameworks = [];
        foreach (['Low, High', 'Bad, Good'] as $items) {
            $scaleid = (int) $dg->create_scale(['scale' => $items])->id;
            $frameworks[] = $ccg->create_framework([
                'scaleid' => $scaleid,
                'scaleconfiguration' => $configuration($scaleid),
            ]);
        }
        $ownscaleid = (int) $dg->create_scale(['scale' => 'No, Yes'])->id;
        $template = $ccg->create_template();
        lp_handler::create()->instance_form_save((object) [
            'id' => (int) $template->get('id'),
            'customfield_' . constants::CFIELD_SUBLINE_SOURCE => 1 + (int) array_search(
                constants::SUBLINE_TAG1,
                array_keys(constants::subline_source_options()),
                true
            ),
        ], true);
        $ids = [];
        for ($i = 0; $i < $size; $i++) {
            $own = $i % 4 === 2 ? ['scaleid' => $ownscaleid, 'scaleconfiguration' => $configuration($ownscaleid)] : [];
            $ids[] = $id = (int) $ccg->create_competency([
                'competencyframeworkid' => $frameworks[$i % 2]->get('id'),
                'shortname' => 'Competency ' . $i,
            ] + $own)->get('id');
            $ccg->create_template_competency(['templateid' => $template->get('id'), 'competencyid' => $id]);
            $ccg->create_user_competency([
                'userid' => $user->id,
                'competencyid' => $id,
                'grade' => 2,
                'proficiency' => 1,
            ]);
            competency_handler::create()->instance_form_save((object) [
                'id' => $id,
                'customfield_' . constants::CFIELD_TAG1 => 1 + $i % 2,
                'customfield_' . constants::CFIELD_TAG2 => 1,
            ], true);
        }
        $plan = $ccg->create_plan([
            'userid' => $user->id,
            'templateid' => $template->get('id'),
            'status' => plan::STATUS_ACTIVE,
        ]);
        return ['plan' => $plan, 'user' => $user, 'ids' => $ids];
    }

    /**
     * A plan of 2 and a plan of 8 rated competencies make the same number of reads, cold and warm, and
     * each row keeps its own framework's or its own scale, tag and chip values.
     *
     * @return void
     */
    public function test_the_reads_do_not_grow_with_the_plan(): void {
        global $DB, $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_COMPETENCY);
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        set_config('viewplan_filter_fields', constants::CFIELD_TAG2, 'local_dimensions');
        $tags = array_map(trim(...), explode("\n", get_string('tag1_options', 'local_dimensions')));
        $chip = trim(explode("\n", get_string('tag2_options', 'local_dimensions'))[0]);
        $fixtures = ['small' => $this->rated_plan(2), 'large' => $this->rated_plan(8)];
        $renderer = $PAGE->get_renderer('core');

        $reads = [];
        foreach ($fixtures as $label => $fixture) {
            $this->setUser($fixture['user']);
            // The first export warms the site's own caches (settings, capabilities, contexts).
            (new view_plan_summary_page($fixture['plan']))->export_for_template($renderer);
            foreach (['warm', 'cold'] as $state) {
                if ($state === 'cold') {
                    competency_metadata_cache::purge_all();
                }
                $before = $DB->perf_get_reads();
                $data = (new view_plan_summary_page($fixture['plan']))->export_for_template($renderer);
                $reads[$state][$label] = $DB->perf_get_reads() - $before;
            }
            $this->assertSame($fixture['ids'], array_map('intval', array_column($data['competencies'], 'id')));
            foreach ($data['competencies'] as $i => $row) {
                $this->assertSame($i % 4 === 2 ? 'Yes' : ['High', 'Good'][$i % 2], $row['rating'], "Rating of $i");
                $this->assertSame($tags[$i % 2], $row['sublinetext'], "Tag of $i");
                $this->assertSame([constants::CFIELD_TAG2 => $chip], json_decode($row['filtervaluesjson'], true));
            }
        }
        $this->assertSame($reads['warm']['small'], $reads['warm']['large'], json_encode($reads));
        $this->assertSame($reads['cold']['small'], $reads['cold']['large'], json_encode($reads));
    }

    /**
     * A plan without competencies is still a page: nothing is looked up for no row.
     *
     * @return void
     */
    public function test_an_empty_plan_still_renders(): void {
        global $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('viewplan_filter_fields', constants::CFIELD_TAG2, 'local_dimensions');
        $plan = $this->getDataGenerator()->get_plugin_generator('core_competency')
            ->create_plan(['userid' => $this->getDataGenerator()->create_user()->id]);

        $data = (new view_plan_summary_page($plan))->export_for_template($PAGE->get_renderer('core'));

        $this->assertSame([], $data['competencies']);
    }
}
