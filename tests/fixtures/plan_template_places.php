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

namespace local_dimensions\fixtures;

use core_external\external_api;
use local_dimensions\constants;
use local_dimensions\customfield\lp_handler;
use local_dimensions\helper;

/**
 * Learning plan templates in several categories, and the people who read or manage them: what the tests of the Learning plans
 * tab's services and of their rule are made of.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
trait plan_template_places {
    /** @var \context_system The site. */
    private \context_system $site;

    /**
     * An administrator, with competencies on and the templates' custom fields there.
     *
     * @return void
     */
    #[\Override]
    protected function setUp(): void {
        parent::setUp();
        $this->forget_unlisted();
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        helper::ensure_custom_fields_exist(helper::AREA_LP);
        $this->site = \context_system::instance();
    }

    /**
     * Drop what a rollback does not put back: the session key, local_unlistedcourses' memos, the handler's list of fields and
     * whether the database has unaccent().
     *
     * @return void
     */
    #[\Override]
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        $this->forget_unlisted();
        lp_handler::create()->reset_configuration_cache();
        helper::reset_unaccent_memo();
        parent::tearDown();
    }

    /**
     * Empty local_unlistedcourses' memos, where it is installed.
     *
     * @return void
     */
    private function forget_unlisted(): void {
        if (class_exists('\local_unlistedcourses\category_access')) {
            \local_unlistedcourses\category_discoverability::reset_caches();
            \local_unlistedcourses\category_access::reset_caches();
        }
    }

    /**
     * Unlist a category, or skip where local_unlistedcourses is not installed.
     *
     * @param \context_coursecat $context The category's context.
     * @return void
     */
    private function unlist(\context_coursecat $context): void {
        if (!class_exists('\local_unlistedcourses\category_discoverability')) {
            $this->markTestSkipped('local_unlistedcourses is not installed on this site.');
        }
        \local_unlistedcourses\category_discoverability::set_state(
            (int) $context->instanceid,
            \local_unlistedcourses\category_discoverability::STATE_UNLISTED
        );
    }

    /**
     * A course category's context.
     *
     * @param string $name Its name.
     * @param \context_coursecat|null $parent The category it goes under, null for the top.
     * @param array $more Anything else of it.
     * @return \context_coursecat
     */
    private function category(string $name, ?\context_coursecat $parent = null, array $more = []): \context_coursecat {
        $record = $more + ['name' => $name, 'parent' => $parent ? (int) $parent->instanceid : 0];
        return \context_coursecat::instance((int) $this->getDataGenerator()->create_category($record)->id);
    }

    /**
     * A learning plan template.
     *
     * @param string $name Its name.
     * @param \context $context Where it lives.
     * @param array $more Anything else of it; idnumber and bgcolor go to its custom fields.
     * @return int Its id.
     */
    private function template(string $name, \context $context, array $more = []): int {
        $fields = [
            'idnumber' => constants::CFIELD_TEMPLATE_IDNUMBER,
            'bgcolor' => constants::CFIELD_CUSTOMBGCOLOR,
        ];
        $record = array_diff_key($more, $fields) + ['shortname' => $name, 'contextid' => $context->id];
        $id = (int) $this->competencies()->create_template($record)->get('id');
        $custom = [];
        foreach (array_intersect_key($more, $fields) as $key => $value) {
            $custom['customfield_' . $fields[$key]] = $value;
        }
        if ($custom) {
            lp_handler::create()->instance_form_save((object) (['id' => $id] + $custom), true);
        }
        return $id;
    }

    /**
     * A competency, held by some templates.
     *
     * @param string $name Its name.
     * @param int[] $templateids The templates that hold it.
     * @param int $frameworkid Its structure, 0 for one of its own at the site.
     * @param array $more Anything else of it.
     * @return int Its id.
     */
    private function competency(string $name, array $templateids = [], int $frameworkid = 0, array $more = []): int {
        $frameworkid = $frameworkid ?: (int) $this->competencies()->create_framework()->get('id');
        $record = $more + ['shortname' => $name, 'competencyframeworkid' => $frameworkid];
        $id = (int) $this->competencies()->create_competency($record)->get('id');
        foreach ($templateids as $templateid) {
            $this->competencies()->create_template_competency(['templateid' => $templateid, 'competencyid' => $id]);
        }
        return $id;
    }

    /**
     * Core's generator of competencies.
     *
     * @return \core_competency_generator
     */
    private function competencies(): \core_competency_generator {
        return $this->getDataGenerator()->get_plugin_generator('core_competency');
    }

    /**
     * Go on as a user with some rights, each where it is given and below.
     *
     * @param array $rights List of [capability without "moodle/", context].
     * @return \stdClass The user.
     */
    private function become(array $rights): \stdClass {
        $user = $this->getDataGenerator()->create_user();
        foreach ($rights as [$right, $context]) {
            $roleid = (int) $this->getDataGenerator()->create_role();
            assign_capability("moodle/{$right}", CAP_ALLOW, $roleid, $context->id);
            role_assign($roleid, (int) $user->id, $context->id);
        }
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);
        return $user;
    }

    /**
     * Go on as a user with a right over the whole site by no role of their own, which relates them to no category.
     *
     * @param string $right The capability, without "moodle/".
     * @return void
     */
    private function become_unrelated(string $right): void {
        global $CFG;
        assign_capability("moodle/{$right}", CAP_ALLOW, (int) $CFG->defaultuserroleid, $this->site->id, true);
        $this->become([]);
    }

    /**
     * Ask a service, as the page does.
     *
     * @param string $service The service, without the plugin's name.
     * @param array $args Its arguments.
     * @return array Core's answer: error, and data or exception.
     */
    private function call(string $service, array $args): array {
        global $PAGE;

        // Each request has a page of its own.
        $PAGE = new \moodle_page();
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function("local_dimensions_{$service}", $args, true);
    }

    /**
     * What a service answers somebody it does answer.
     *
     * @param string $service The service, without the plugin's name.
     * @param array $args Its arguments.
     * @return array The data.
     */
    private function answer(string $service, array $args): array {
        $response = $this->call($service, $args);
        $this->assertFalse($response['error'], (string) json_encode($response['exception'] ?? null));
        return $response['data'];
    }

    /**
     * The code of a service's refusal.
     *
     * @param string $service The service, without the plugin's name.
     * @param array $args Its arguments.
     * @return string The error code, or a word that is none when the call is answered.
     */
    private function refusal(string $service, array $args): string {
        $response = $this->call($service, $args);
        return $response['error'] ? (string) $response['exception']->errorcode : 'answered';
    }
}
