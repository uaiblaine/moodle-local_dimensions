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
 * What the services of the hub's tree tell a guest who was given the right to view competencies.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\external;

use context_coursecat;
use context_system;
use core_external\external_api;
use local_dimensions\helper;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * A site may give its guests the right to view competencies in a category. Core's own services then answer them, and the hub's
 * category page lets them in, where the tree is read on and searched by three services. Those do not refuse the guest: the page
 * would stop at its first branch. What tells of the whole structure, and what reads many by their ids for it, does.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(browse_structure::class)]
#[CoversClass(get_structure_node::class)]
#[CoversClass(search_structure::class)]
#[CoversClass(get_structure_nodes::class)]
#[CoversClass(get_framework_insights::class)]
final class guest_reads_test extends \advanced_testcase {
    /**
     * resetAfterTest() does not restore superglobals: drop the sesskey the calls plant in $_POST.
     *
     * @return void
     */
    protected function tearDown(): void {
        unset($_POST['sesskey']);
        parent::tearDown();
    }

    /**
     * Ask a service as a page does.
     *
     * @param string $service The service.
     * @param array $args Its arguments.
     * @return array The whole answer of external_api::call_external_function().
     */
    private function ask(string $service, array $args): array {
        $_POST['sesskey'] = sesskey();
        return external_api::call_external_function($service, $args);
    }

    /**
     * A guest who may view competencies in a category has the page and its tree, as core's own service answers them; without the
     * right they have none of it.
     *
     * @return void
     */
    public function test_a_guest_who_may_view_competencies_has_the_page_and_its_tree(): void {
        global $CFG;

        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $context = context_coursecat::instance((int) $this->getDataGenerator()->create_category()->id);
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $fwid = (int) $ccg->create_framework(['contextid' => $context->id])->get('id');
        $parent = (int) $ccg->create_competency(['competencyframeworkid' => $fwid, 'shortname' => 'Alpha'])->get('id');
        $ccg->create_competency(['competencyframeworkid' => $fwid, 'parentid' => $parent, 'shortname' => 'Alpha one']);
        $capability = 'moodle/competency:competencyview';
        assign_capability($capability, CAP_PREVENT, (int) $CFG->defaultuserroleid, context_system::instance()->id, true);
        $tree = [
            'branch' => ['local_dimensions_browse_structure', ['frameworkid' => $fwid, 'parentid' => $parent]],
            'search' => ['local_dimensions_search_structure', ['frameworkid' => $fwid, 'query' => 'Alpha one']],
            'one' => ['local_dimensions_get_structure_node', ['competencyid' => $parent]],
        ];
        // What the tree's services tell: how many under the parent, how many found, and whether the parent is.
        $told = fn(): array => [
            $this->ask(...$tree['branch'])['data']['total'], $this->ask(...$tree['search'])['data']['total'],
            $this->ask(...$tree['one'])['data']['found'],
        ];

        $this->setGuestUser();
        $this->assertFalse(helper::can_read_competency_context($context));
        $this->assertSame([0, 0, false], $told());
        $this->assertTrue($this->ask('core_competency_read_competency', ['id' => $parent])['error']);

        assign_capability($capability, CAP_ALLOW, (int) $CFG->guestroleid, $context->id, true);
        accesslib_clear_all_caches_for_unit_testing();
        // The page's own door, which throws for who is refused.
        helper::require_central_category($context);
        $this->assertSame('Alpha', $this->ask('core_competency_read_competency', ['id' => $parent])['data']['shortname']);
        $this->assertSame([1, 1, true], $told());

        $whole = [
            $this->ask('local_dimensions_get_framework_insights', ['frameworkid' => $fwid]),
            $this->ask('local_dimensions_get_structure_nodes', ['frameworkid' => $fwid, 'competencyids' => [$parent]]),
        ];
        $this->assertSame([true, true], array_column($whole, 'error'));
        $this->assertSame('noguest', $whole[1]['exception']->errorcode);
    }
}
