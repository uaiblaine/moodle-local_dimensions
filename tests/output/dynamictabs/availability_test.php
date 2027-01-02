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
 * Tests for the Competency hub tabs' availability in a course-category context.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use advanced_testcase;
use context_coursecat;
use context_system;
use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Both hub tabs must answer is_available() for the context the pane names.
 *
 * The fixture is a manager who holds the competency capabilities in one course category and has
 * the authenticated-user default for competencyview withdrawn at the system context. Without that
 * withdrawal a system-context check passes for everyone, so the Competencies cases
 * could not tell a category check from a system check.
 */
#[CoversClass(\local_dimensions\output\dynamictabs\structure::class)]
#[CoversClass(\local_dimensions\output\dynamictabs\plans::class)]
final class availability_test extends advanced_testcase {
    /**
     * Create a manager scoped to a fresh course category, with no competency access at the site.
     *
     * @return array Keys: user (stdClass), category (stdClass), other (stdClass, a category the
     *               user holds nothing in).
     */
    private function create_category_manager(): array {
        global $CFG;

        $generator = $this->getDataGenerator();
        $category = $generator->create_category();
        $other = $generator->create_category();
        $categorycontext = context_coursecat::instance((int) $category->id);

        $user = $generator->create_user();
        $roleid = $generator->create_role();
        foreach (['competencyview', 'competencymanage', 'templateview', 'templatemanage'] as $capname) {
            assign_capability('moodle/competency:' . $capname, CAP_ALLOW, $roleid, $categorycontext->id);
        }
        role_assign($roleid, (int) $user->id, $categorycontext->id);

        // Withdraw the authenticated-user default for competencyview at the site, so the system
        // context is genuinely unreadable to this manager; the category ALLOW still wins there.
        assign_capability(
            'moodle/competency:competencyview',
            CAP_PREVENT,
            (int) $CFG->defaultuserroleid,
            context_system::instance()->id,
            true
        );
        accesslib_clear_all_caches_for_unit_testing();

        return ['user' => $user, 'category' => $category, 'other' => $other];
    }

    /**
     * The tab classes, for the provider-driven tests.
     *
     * @return array
     */
    public static function tab_classes(): array {
        return [
            'structure' => [structure::class],
            'plans' => [plans::class],
        ];
    }

    /**
     * A category manager gets every tab in their category and none at the site.
     *
     * @param string $tabclass The tab class under test.
     * @return void
     */
    #[DataProvider('tab_classes')]
    public function test_a_category_manager_gets_the_tab_in_their_category_only(string $tabclass): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $fixture = $this->create_category_manager();
        $this->setUser($fixture['user']);

        $incategory = new $tabclass(['contexttype' => 'coursecat', 'categoryid' => (int) $fixture['category']->id]);
        $this->assertTrue($incategory->is_available(), "$tabclass must be available in the manager's own category");

        $atsystem = new $tabclass(['contexttype' => 'system', 'categoryid' => 0, 'wholesite' => 0]);
        $this->assertFalse($atsystem->is_available(), "$tabclass must be refused at the system context");

        // Nothing named: the Competencies pane defaults to the system context, and is refused the same way. The Learning plans pane
        // is the whole site, and shows of it what the manager reads (hub_plans_test).
        $this->assertSame($tabclass === plans::class, (new $tabclass([]))->is_available(), $tabclass);
    }

    /**
     * A category the manager holds nothing in is refused, and so is a category that does not exist.
     *
     * The resolver downgrades both to the system context, which the fixture has made unreadable,
     * so the answer is a refusal rather than a silent system listing. The pane is that of an entry locked to a category:
     * in any other, the Learning plans tab is over the whole site until a category is chosen.
     *
     * @param string $tabclass The tab class under test.
     * @return void
     */
    #[DataProvider('tab_classes')]
    public function test_an_unreadable_or_missing_category_is_refused(string $tabclass): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $fixture = $this->create_category_manager();
        $this->setUser($fixture['user']);

        $elsewhere = new $tabclass(['contexttype' => 'coursecat', 'categoryid' => (int) $fixture['other']->id, 'locked' => 1]);
        $this->assertFalse($elsewhere->is_available(), "$tabclass must be refused in a category the manager cannot read");

        $missing = new $tabclass(['contexttype' => 'coursecat', 'categoryid' => 987654, 'locked' => 1]);
        $this->assertFalse($missing->is_available(), "$tabclass must be refused for a category that does not exist");
    }

    /**
     * Control: the site administrator is admitted everywhere, including the guided empty state.
     *
     * @param string $tabclass The tab class under test.
     * @return void
     */
    #[DataProvider('tab_classes')]
    public function test_an_administrator_is_admitted_in_every_context(string $tabclass): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $category = $this->getDataGenerator()->create_category();

        $this->assertTrue((new $tabclass(['contexttype' => 'system', 'categoryid' => 0]))->is_available());
        $this->assertTrue((new $tabclass(['contexttype' => 'coursecat', 'categoryid' => (int) $category->id]))->is_available());
        $this->assertTrue((new $tabclass(['contexttype' => 'coursecat', 'categoryid' => 0]))->is_available());
    }

    /**
     * The path the browser actually takes: core's dynamic-tabs web service serves the Learning plans
     * pane to a category manager in their category, and refuses it at the site.
     *
     * Plans is the pane exercised because templateview has no authenticated-user default, so a
     * system-context check would refuse this manager even in their own category.
     * call_external_function() reports the refusal as an error result rather than throwing.
     *
     * @return void
     */
    public function test_the_plans_pane_is_served_over_the_web_service_in_the_category(): void {
        global $OUTPUT, $PAGE;
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $fixture = $this->create_category_manager();
        $this->setUser($fixture['user']);
        $_POST['sesskey'] = sesskey();

        $incategory = external_api::call_external_function('core_dynamic_tabs_get_content', [
            'tab' => plans::class,
            'jsondata' => json_encode([
                'contexttype' => 'coursecat',
                'categoryid' => (int) $fixture['category']->id,
                'wholesite' => '0',
            ]),
        ]);
        $this->assertFalse($incategory['error'], 'The Plans pane must be served in the manager\'s own category');
        $content = json_decode($incategory['data']['content'], true);
        $categorycontext = context_coursecat::instance((int) $fixture['category']->id);
        $scope = json_decode($content['plansprops'], true)['start']['asked']['scope'];
        $this->assertSame((int) $categorycontext->id, $scope['contextid']);
        $this->assertSame('coursecat', $content['contexttype']);

        $atsystem = external_api::call_external_function('core_dynamic_tabs_get_content', [
            'tab' => plans::class,
            'jsondata' => json_encode(['contexttype' => 'system', 'categoryid' => 0, 'wholesite' => '0']),
        ]);
        $this->assertTrue($atsystem['error'], 'The Plans pane must be refused at the system context');
        $this->assertSame('nopermissiontoaccesspage', $atsystem['exception']->errorcode);

        // Over the whole site it is served to the manager, and to nobody who reads no template anywhere.
        $whole = ['tab' => plans::class, 'jsondata' => json_encode(['contexttype' => 'system', 'wholesite' => '1'])];
        // A request of its own.
        $PAGE = new \moodle_page();
        $OUTPUT = new \bootstrap_renderer();
        $served = external_api::call_external_function('core_dynamic_tabs_get_content', $whole);
        $this->assertFalse($served['error'], json_encode($served['exception'] ?? null));
        $this->setUser($this->getDataGenerator()->create_user());
        $_POST['sesskey'] = sesskey();
        $refused = external_api::call_external_function('core_dynamic_tabs_get_content', $whole);
        $this->assertSame('nopermissiontoaccesspage', $refused['exception']->errorcode);
    }

    /**
     * The same door serves the Competencies pane to that manager in their category and refuses it at the site: a tab that the
     * page's strip offers or not is admitted by its own is_available() alone.
     *
     * @return void
     */
    public function test_the_competencies_pane_is_refused_at_the_site_over_the_web_service(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $fixture = $this->create_category_manager();
        $this->setUser($fixture['user']);
        $_POST['sesskey'] = sesskey();

        $incategory = external_api::call_external_function('core_dynamic_tabs_get_content', [
            'tab' => structure::class,
            'jsondata' => json_encode([
                'contexttype' => 'coursecat',
                'categoryid' => (int) $fixture['category']->id,
                'locked' => 1,
            ]),
        ]);
        $this->assertFalse($incategory['error'], 'Control: the Competencies pane is served in the manager\'s own category');
        $content = json_decode($incategory['data']['content'], true);
        $told = json_decode($content['mapprops'], true)['structures'];
        $this->assertSame(context_coursecat::instance((int) $fixture['category']->id)->id, (int) $told['contextid']);

        $atsystem = external_api::call_external_function('core_dynamic_tabs_get_content', [
            'tab' => structure::class,
            'jsondata' => json_encode(['contexttype' => 'system', 'categoryid' => 0]),
        ]);
        $this->assertTrue($atsystem['error'], 'The Competencies pane must be refused at the system context');
        $this->assertSame('nopermissiontoaccesspage', $atsystem['exception']->errorcode);
    }
}
