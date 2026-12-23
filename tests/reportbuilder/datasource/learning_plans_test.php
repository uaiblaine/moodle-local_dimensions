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

namespace local_dimensions\reportbuilder\datasource;

use core_reportbuilder\local\filters\date;
use core_reportbuilder\local\filters\text;
use core_reportbuilder\local\helpers\format;
use core_reportbuilder\manager;
use core_reportbuilder\tests\core_reportbuilder_testcase;
use local_dimensions\constants;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tests for the learning plans report source.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(learning_plans::class)]
#[CoversClass(\local_dimensions\reportbuilder\local\entities\template_extras::class)]
final class learning_plans_test extends core_reportbuilder_testcase {
    /** @var string The template customfield the tests read. */
    private const string COLUMN = 'customfield_' . constants::CFIELD_TEMPLATE_IDNUMBER;

    /**
     * Two template-based plans, one per template, each template with its own identifier.
     *
     * @return void
     */
    private function create_plans(): void {
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_LP);

        /** @var \core_competency_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        foreach (['Alpha' => 'TPL-A', 'Beta' => 'TPL-B'] as $name => $idnumber) {
            $template = $generator->create_template(['shortname' => "Template {$name}"]);
            lp_handler::create()->instance_form_save((object) [
                'id' => $template->get('id'),
                'customfield_' . constants::CFIELD_TEMPLATE_IDNUMBER => $idnumber,
            ], true);
            $user = $this->getDataGenerator()->create_user();
            $generator->create_plan([
                'name' => "Plan {$name}",
                'userid' => $user->id,
                'templateid' => $template->get('id'),
            ]);
        }
    }

    /**
     * The template customfields are columns of `template_extras`, no longer of `template`.
     *
     * @return void
     */
    public function test_template_customfields_live_in_their_own_entity(): void {
        $this->resetAfterTest();
        $this->create_plans();

        /** @var \core_reportbuilder_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $generator->create_report(['name' => 'Plans', 'source' => learning_plans::class, 'default' => 0]);
        $generator->create_column(['reportid' => $report->get('id'), 'uniqueidentifier' => 'plan:name', 'sortenabled' => 1]);
        $generator->create_column(['reportid' => $report->get('id'), 'uniqueidentifier' => 'template_extras:' . self::COLUMN]);

        $this->assertEquals([
            ['Plan Alpha', 'TPL-A'],
            ['Plan Beta', 'TPL-B'],
        ], array_map('array_values', $this->get_custom_report_content($report->get('id'))));

        $source = manager::get_report_from_persistent($report);
        $this->assertNotNull($source->get_column('template_extras:' . self::COLUMN));
        $this->assertNull($source->get_column('template:' . self::COLUMN));
        $this->assertNotNull($source->get_filter('template_extras:' . self::COLUMN));
        $this->assertNull($source->get_filter('template:' . self::COLUMN));
    }

    /**
     * A condition on a template customfield narrows the plans to the matching template.
     *
     * @return void
     */
    public function test_template_customfield_condition(): void {
        $this->resetAfterTest();
        $this->create_plans();

        /** @var \core_reportbuilder_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $generator->create_report(['name' => 'Plans', 'source' => learning_plans::class, 'default' => 0]);
        $generator->create_column(['reportid' => $report->get('id'), 'uniqueidentifier' => 'plan:name']);
        $condition = 'template_extras:' . self::COLUMN;
        $generator->create_condition(['reportid' => $report->get('id'), 'uniqueidentifier' => $condition]);

        $source = manager::get_report_from_persistent($report);
        $source->set_condition_values([
            "{$condition}_operator" => text::IS_EQUAL_TO,
            "{$condition}_value" => 'TPL-B',
        ]);

        $this->assertEquals([['Plan Beta']], array_map('array_values', $this->get_custom_report_content($report->get('id'))));
    }

    /**
     * The fields that only style or steer the learner pages are not offered; the others are.
     *
     * The control: a field an administrator adds to the plugin's category is offered.
     *
     * @return void
     */
    public function test_presentation_fields_are_not_offered(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        $categoryid = (int) $DB->get_field_sql(
            "SELECT MIN(id) FROM {customfield_category} WHERE component = ? AND area = ?",
            ['local_dimensions', helper::AREA_LP]
        );
        $this->getDataGenerator()->get_plugin_generator('core_customfield')->create_field([
            'categoryid' => $categoryid,
            'shortname' => 'workload',
            'type' => 'text',
        ]);
        lp_handler::create()->reset_configuration_cache();

        /** @var \core_reportbuilder_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $generator->create_report(['name' => 'Plans', 'source' => learning_plans::class, 'default' => 0]);
        $source = manager::get_report_from_persistent($report);

        foreach (constants::REPORT_HIDDEN_CFIELDS as $shortname) {
            $this->assertNull($source->get_column("template_extras:customfield_{$shortname}"), $shortname);
            $this->assertNull($source->get_filter("template_extras:customfield_{$shortname}"), $shortname);
        }
        foreach ([constants::CFIELD_TAG1, constants::CFIELD_TAG2, constants::CFIELD_TYPE, 'workload'] as $shortname) {
            $this->assertNotNull($source->get_column("template_extras:customfield_{$shortname}"), $shortname);
            $this->assertNotNull($source->get_filter("template_extras:customfield_{$shortname}"), $shortname);
        }
    }

    /**
     * The template's cohorts and the owner's cohorts are two entities.
     *
     * @return void
     */
    public function test_template_and_owner_cohorts(): void {
        global $CFG;
        require_once($CFG->dirroot . '/cohort/lib.php');
        $this->resetAfterTest();
        $this->setAdminUser();

        /** @var \core_competency_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $template = $generator->create_template(['shortname' => 'Template']);
        $templatecohort = $this->getDataGenerator()->create_cohort(['name' => 'Linked to the template']);
        $generator->create_template_cohort(['templateid' => $template->get('id'), 'cohortid' => $templatecohort->id]);
        $user = $this->getDataGenerator()->create_user();
        $ownercohort = $this->getDataGenerator()->create_cohort(['name' => 'Holds the owner']);
        cohort_add_member($ownercohort->id, $user->id);
        $generator->create_plan(['name' => 'Plan', 'userid' => $user->id, 'templateid' => $template->get('id')]);

        /** @var \core_reportbuilder_generator $rbgenerator */
        $rbgenerator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $rbgenerator->create_report(['name' => 'Plans', 'source' => learning_plans::class, 'default' => 0]);
        foreach (['plan:name', 'cohort:name', 'usercohort:name'] as $column) {
            $rbgenerator->create_column(['reportid' => $report->get('id'), 'uniqueidentifier' => $column]);
        }

        $this->assertEquals(
            [['Plan', 'Linked to the template', 'Holds the owner']],
            array_map('array_values', $this->get_custom_report_content($report->get('id')))
        );
    }

    /**
     * A new report starts with the status condition only, and the plan has no numeric user filter.
     *
     * @return void
     */
    public function test_defaults_and_retired_filter(): void {
        global $DB;
        $this->resetAfterTest();
        $this->setAdminUser();

        /** @var \core_reportbuilder_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $generator->create_report(['name' => 'Default', 'source' => learning_plans::class, 'default' => 1]);

        $conditions = $DB->get_fieldset('reportbuilder_filter', 'uniqueidentifier', [
            'reportid' => $report->get('id'),
            'iscondition' => 1,
        ]);
        $this->assertSame(['plan:status'], $conditions);
        $this->assertNull(manager::get_report_from_persistent($report)->get_filter('plan:userid'));
    }

    /**
     * The source is offered only while competencies are enabled.
     *
     * @return void
     */
    public function test_is_available(): void {
        $this->resetAfterTest();
        set_config('enabled', 1, 'core_competency');
        $this->assertTrue(learning_plans::is_available());
        set_config('enabled', 0, 'core_competency');
        $this->assertFalse(learning_plans::is_available());
    }

    /**
     * Plan progress, origin and reviewer, and the template's counts.
     *
     * "Linked plan" follows a template with two competencies, one proficient now. "Unlinked plan"
     * was made from the same template and unlinked: it holds one competency itself, is complete,
     * and its archive marks it proficient.
     *
     * @return void
     */
    public function test_plan_and_template_columns(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        /** @var \core_competency_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $generator->create_framework();
        $alpha = $generator->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $beta = $generator->create_competency(['competencyframeworkid' => $framework->get('id')]);
        $template = $generator->create_template(['shortname' => 'Template']);
        foreach ([$alpha, $beta] as $competency) {
            $generator->create_template_competency([
                'templateid' => $template->get('id'),
                'competencyid' => $competency->get('id'),
            ]);
        }
        $cohort = $this->getDataGenerator()->create_cohort();
        $generator->create_template_cohort(['templateid' => $template->get('id'), 'cohortid' => $cohort->id]);

        $learner = $this->getDataGenerator()->create_user(['firstname' => 'Lea', 'lastname' => 'Learner']);
        $reviewer = $this->getDataGenerator()->create_user(['firstname' => 'Rita', 'lastname' => 'Reviewer']);
        $linked = $generator->create_plan([
            'name' => 'Linked plan',
            'userid' => $learner->id,
            'templateid' => $template->get('id'),
            'reviewerid' => $reviewer->id,
        ]);
        $generator->create_user_competency([
            'userid' => $learner->id,
            'competencyid' => $alpha->get('id'),
            'proficiency' => true,
            'grade' => 1,
        ]);
        $unlinked = $generator->create_plan([
            'name' => 'Unlinked plan',
            'userid' => $learner->id,
            'origtemplateid' => $template->get('id'),
            'status' => \core_competency\plan::STATUS_COMPLETE,
        ]);
        $generator->create_plan_competency(['planid' => $unlinked->get('id'), 'competencyid' => $beta->get('id')]);
        $generator->create_user_competency_plan([
            'userid' => $learner->id,
            'competencyid' => $beta->get('id'),
            'planid' => $unlinked->get('id'),
            'proficiency' => true,
            'grade' => 1,
        ]);

        /** @var \core_reportbuilder_generator $rbgenerator */
        $rbgenerator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $rbgenerator->create_report(['name' => 'Plans', 'source' => learning_plans::class, 'default' => 0]);
        $columns = [
            'plan:name',
            'plan:basedontemplate',
            'plan:origtemplate',
            'plan:competencies',
            'plan:proficient',
            'plan:progress',
            'planreviewer:fullname',
            'template:plans',
            'template:cohorts',
            'template:context',
        ];
        foreach ($columns as $index => $column) {
            $rbgenerator->create_column([
                'reportid' => $report->get('id'),
                'uniqueidentifier' => $column,
                'sortenabled' => (int) ($index === 0),
            ]);
        }
        $rbgenerator->create_column(['reportid' => $report->get('id'), 'uniqueidentifier' => 'plan:namewithlink']);

        $system = \core\context\system::instance()->get_context_name(false);
        $content = array_map('array_values', $this->get_custom_report_content($report->get('id')));
        $links = array_column($content, 10);
        $this->assertEquals([
            ['Linked plan', 'Yes', '', 2, 1, format::percent(50.0), 'Rita Reviewer', 1, 1, $system],
            ['Unlinked plan', 'No', 'Template', 1, 1, format::percent(100.0), '', '', '', ''],
        ], array_map(static fn(array $row): array => array_slice($row, 0, 10), $content));
        $this->assertStringContainsString('/admin/tool/lp/plan.php?id=' . $linked->get('id'), $links[0]);
    }

    /**
     * A due date filter leaves out a plan or a template with no due date, which core stores as 0.
     *
     * @param string $entity The entity whose due date is filtered: plan or template.
     * @return void
     */
    #[DataProvider('due_date_entities')]
    public function test_due_date_filter_leaves_out_the_undated(string $entity): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        /** @var \core_competency_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $now = \core\di::get(\core\clock::class)->time();
        foreach (['Overdue' => $now - WEEKSECS, 'Planned' => $now + WEEKSECS, 'Undated' => 0] as $name => $duedate) {
            // A template's due date must be in the future when it is saved, so it is set on the row.
            $template = $generator->create_template(['shortname' => $name]);
            $plan = $generator->create_plan([
                'name' => $name,
                'userid' => $this->getDataGenerator()->create_user()->id,
                'templateid' => $template->get('id'),
            ]);
            $this->set_due_date($entity, (int) ($entity === 'plan' ? $plan : $template)->get('id'), $duedate);
        }

        /** @var \core_reportbuilder_generator $rbgenerator */
        $rbgenerator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $rbgenerator->create_report(['name' => 'Due', 'source' => learning_plans::class, 'default' => 0]);
        $rbgenerator->create_column([
            'reportid' => $report->get('id'),
            'uniqueidentifier' => 'plan:name',
            'sortenabled' => 1,
        ]);
        $filter = "{$entity}:duedate";
        $rbgenerator->create_filter(['reportid' => $report->get('id'), 'uniqueidentifier' => $filter]);
        $listed = fn(array $values): array => array_map(
            static fn(array $row): string => (string) reset($row),
            $this->get_custom_report_content($report->get('id'), 0, $values)
        );

        $this->assertSame(['Overdue'], $listed(["{$filter}_operator" => date::DATE_PAST]));
        $this->assertSame(['Overdue'], $listed([
            "{$filter}_operator" => date::DATE_BEFORE,
            "{$filter}_value" => 1,
            "{$filter}_unit" => date::DATE_UNIT_DAY,
        ]));
        $this->assertSame(['Overdue'], $listed(["{$filter}_operator" => date::DATE_RANGE, "{$filter}_to" => $now]));
        // The controls: the other operators answer as before, "is empty" for the undated one included.
        $this->assertSame(['Planned'], $listed(["{$filter}_operator" => date::DATE_FUTURE]));
        $this->assertSame(['Undated'], $listed(["{$filter}_operator" => date::DATE_EMPTY]));
        $this->assertSame(['Overdue', 'Planned'], $listed(["{$filter}_operator" => date::DATE_NOT_EMPTY]));
        $this->assertSame(['Overdue', 'Planned', 'Undated'], $listed(["{$filter}_operator" => date::DATE_ANY]));
    }

    /**
     * The entities of the report with a due date.
     *
     * @return array
     */
    public static function due_date_entities(): array {
        return ['the plan' => ['plan'], 'the template' => ['template']];
    }

    /**
     * Store a due date, past core's own validation of it.
     *
     * @param string $entity plan or template.
     * @param int $id The row.
     * @param int $duedate The due date, 0 for none.
     * @return void
     */
    private function set_due_date(string $entity, int $id, int $duedate): void {
        global $DB;
        $DB->set_field("competency_{$entity}", 'duedate', $duedate, ['id' => $id]);
    }

    /**
     * The competency counts of each plan, as the report shows them, by plan name.
     *
     * @return array Rows of [competencies, proficient, progress], keyed by plan name.
     */
    private function read_plan_stats(): array {
        /** @var \core_reportbuilder_generator $rbgenerator */
        $rbgenerator = $this->getDataGenerator()->get_plugin_generator('core_reportbuilder');
        $report = $rbgenerator->create_report(['name' => 'Stats', 'source' => learning_plans::class, 'default' => 0]);
        foreach (['plan:name', 'plan:competencies', 'plan:proficient', 'plan:progress'] as $index => $column) {
            $rbgenerator->create_column([
                'reportid' => $report->get('id'),
                'uniqueidentifier' => $column,
                'sortenabled' => (int) ($index === 0),
            ]);
        }
        $stats = [];
        foreach ($this->get_custom_report_content($report->get('id')) as $row) {
            $row = array_values($row);
            $stats[$row[0]] = [(int) $row[1], (int) $row[2], $row[3]];
        }
        return $stats;
    }

    /**
     * A template with two competencies, one learner proficient in the first, and a plan of that template.
     *
     * @param \core_competency_generator $generator The competency generator.
     * @param string $name The plan name.
     * @return array The template, the plan and the competencies, in that order.
     */
    private function create_template_plan(\core_competency_generator $generator, string $name): array {
        $framework = $generator->create_framework();
        $competencies = [
            $generator->create_competency(['competencyframeworkid' => $framework->get('id')]),
            $generator->create_competency(['competencyframeworkid' => $framework->get('id')]),
        ];
        $template = $generator->create_template(['shortname' => "Template {$name}"]);
        foreach ($competencies as $competency) {
            $generator->create_template_competency([
                'templateid' => $template->get('id'),
                'competencyid' => $competency->get('id'),
            ]);
        }
        $learner = $this->getDataGenerator()->create_user();
        $plan = $generator->create_plan([
            'name' => $name,
            'userid' => $learner->id,
            'templateid' => $template->get('id'),
        ]);
        $generator->create_user_competency([
            'userid' => $learner->id,
            'competencyid' => $competencies[0]->get('id'),
            'proficiency' => true,
            'grade' => 1,
        ]);
        return [$template, $plan, $competencies];
    }

    /**
     * A completed template plan keeps the competencies archived at completion, whatever the template becomes.
     *
     * @return void
     */
    public function test_completed_template_plan_keeps_its_archived_competencies(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        /** @var \core_competency_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        [$template, $plan, $competencies] = $this->create_template_plan($generator, 'Completed');
        \core_competency\api::complete_plan($plan);

        // A competency added to the template after completion is not the plan's.
        $generator->create_template_competency([
            'templateid' => $template->get('id'),
            'competencyid' => $generator->create_competency([
                'competencyframeworkid' => $competencies[0]->get('competencyframeworkid'),
            ])->get('id'),
        ]);
        $this->assertEquals(['Completed' => [2, 1, format::percent(50.0)]], $this->read_plan_stats());

        // An archived proficient competency removed from the template is still the plan's.
        \core_competency\api::remove_competency_from_template($template->get('id'), $competencies[0]->get('id'));
        $this->assertEquals(['Completed' => [2, 1, format::percent(50.0)]], $this->read_plan_stats());
    }

    /**
     * An active template plan follows its template, so the archive rule cannot freeze every plan.
     *
     * @return void
     */
    public function test_active_template_plan_follows_the_template(): void {
        $this->resetAfterTest();
        $this->setAdminUser();

        /** @var \core_competency_generator $generator */
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        [$template, , $competencies] = $this->create_template_plan($generator, 'Active');
        $this->assertEquals(['Active' => [2, 1, format::percent(50.0)]], $this->read_plan_stats());

        $generator->create_template_competency([
            'templateid' => $template->get('id'),
            'competencyid' => $generator->create_competency([
                'competencyframeworkid' => $competencies[0]->get('competencyframeworkid'),
            ])->get('id'),
        ]);
        $this->assertEquals(['Active' => [3, 1, format::percent(100.0 / 3)]], $this->read_plan_stats());
    }

    /**
     * Every column, aggregation and condition of the source builds a report that runs.
     *
     * @return void
     */
    public function test_stress_datasource(): void {
        if (!PHPUNIT_LONGTEST) {
            $this->markTestSkipped('PHPUNIT_LONGTEST is not defined');
        }
        $this->resetAfterTest();
        $this->create_plans();

        $this->datasource_stress_test_columns(learning_plans::class);
        $this->datasource_stress_test_columns_aggregation(learning_plans::class);
        $this->datasource_stress_test_conditions(learning_plans::class, 'plan:name');
    }
}
