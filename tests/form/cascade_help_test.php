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

namespace local_dimensions\form;

use local_dimensions\constants;
use local_dimensions\customfield\competency_handler;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tests that both forms say, above the inherited settings, where their values come from.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(template_dynamic_form::class)]
#[CoversClass(competency_dynamic_form::class)]
final class cascade_help_test extends \advanced_testcase {
    /**
     * Drop the handlers' cached field lists, which would outlive the rollback of the rows they hold.
     *
     * @return void
     */
    protected function tearDown(): void {
        lp_handler::create()->reset_configuration_cache();
        competency_handler::create()->reset_configuration_cache();
        parent::tearDown();
    }

    /**
     * The two forms with inherited settings.
     *
     * @return array Data sets of [form class, custom-field area, a phrase of the help].
     */
    public static function form_provider(): array {
        return [
            'template' => [template_dynamic_form::class, helper::AREA_LP, 'the plans of this template use'],
            'competency' => [competency_dynamic_form::class, helper::AREA_COMPETENCY, 'this competency uses the value of'],
        ];
    }

    /**
     * The line above the settings carries a help whose list and labels are written out.
     *
     * @param string $class The form.
     * @param string $area Its custom-field area.
     * @param string $phrase A phrase of its help.
     * @return void
     */
    #[DataProvider('form_provider')]
    public function test_the_inherited_settings_have_a_help(string $class, string $area, string $phrase): void {
        global $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        $PAGE->set_url('/local/dimensions/central.php');
        helper::ensure_custom_fields_exist($area);
        $framework = $this->getDataGenerator()->get_plugin_generator('core_competency')->create_framework();

        $context = \context_system::instance();
        $form = new $class(null, null, 'post', '', [], true, [
            'id' => 0,
            'contextid' => $context->id,
            'competencyframeworkid' => $framework->get('id'),
            'frameworkid' => $framework->get('id'),
            'parentid' => 0,
        ], true);
        $mform = (new \ReflectionProperty(\moodleform::class, '_form'))->getValue($form);
        $this->assertDebuggingNotCalled();

        $names = array_keys($mform->_elementIndex);
        $this->assertContains('local_dimensions_cascadehelp', $names);
        $this->assertLessThan(
            $mform->_elementIndex['customfield_' . constants::CFIELD_ENROLLMENTFILTER],
            $mform->_elementIndex['local_dimensions_cascadehelp']
        );

        $help = html_entity_decode($mform->getElement('local_dimensions_cascadehelp')->getHelpButton());
        $this->assertStringContainsString($phrase, $help);
        $this->assertMatchesRegularExpression('~<li>\s*<strong>Use global setting \(default\)</strong>~', $help);
        $this->assertStringContainsString('"Enrolments"', $help);
        $this->assertStringNotContainsString('{$a', $help);
        // The redirect acts in the tracker only, on a competency as on a template.
        $this->assertStringContainsString(get_string('singlecourseredirect', 'local_dimensions'), $help);
    }
}
