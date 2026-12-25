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
 * Tests for the counts of learning plan templates the hub shows.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use local_dimensions\external\search_categories;
use local_dimensions\helper;
use local_dimensions\output\central\contextbar;

/**
 * The hub counts templates only for whoever may read them.
 *
 * Any logged-in user passes the hub's readability check at a category (core grants competencyview to the authenticated
 * user everywhere), while core shows a learner no template, so neither may a number.
 *
 * @covers \local_dimensions\helper
 * @covers \local_dimensions\external\search_categories
 * @covers \local_dimensions\output\central\contextbar
 */
final class hub_template_counts_test extends \advanced_testcase {
    /**
     * A category "Open day" with a template, and a plain user.
     *
     * @return array Keys: open (stdClass category), user (stdClass).
     */
    private function fixture(): array {
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $open = $generator->create_category(['name' => 'Open day']);
        $generator->get_plugin_generator('core_competency')
            ->create_template(['contextid' => \context_coursecat::instance((int) $open->id)->id]);
        return ['open' => $open, 'user' => $generator->create_user()];
    }

    /**
     * Export a context bar as the current user.
     *
     * @param contextbar $bar
     * @return array
     */
    private function export(contextbar $bar): array {
        global $PAGE;
        return $bar->export_for_template($PAGE->get_renderer('core'));
    }

    /**
     * Template counts go only to a viewer who may read templates in the category.
     *
     * @return void
     */
    public function test_template_counts_need_template_readability(): void {
        $this->resetAfterTest();
        $f = $this->fixture();
        $openid = (int) $f['open']->id;
        $this->assertSame(1, helper::central_category_option($openid)['templatecount'], 'Control: the administrator');
        $adminbar = $this->export(new contextbar('coursecat', $openid, false, true));
        $this->assertSame(1, $adminbar['categoryoptions'][0]['templatecount']);

        $this->setUser($f['user']);
        $option = helper::central_category_option($openid);
        $this->assertSame(0, $option['templatecount']);
        $this->assertFalse($option['hastemplates']);
        foreach (search_categories::execute('Open')['items'] as $item) {
            $this->assertSame(0, $item['templatecount']);
        }
        $bar = $this->export(new contextbar('coursecat', $openid, false, true));
        $this->assertTrue($bar['locked'], 'Precondition: the learner reaches the locked bar');
        $this->assertSame(0, $bar['categoryoptions'][0]['templatecount']);
        $this->assertSame(0, $bar['selectedtemplatecount']);
    }

    /**
     * The site's template total goes only to a viewer who may read templates at the site.
     *
     * @return void
     */
    public function test_the_system_template_total_needs_template_readability(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $this->getDataGenerator()->get_plugin_generator('core_competency')->create_template();
        $this->assertSame(1, $this->export(new contextbar('system', 0))['systemtemplatecount'], 'Control');

        $this->setUser($this->getDataGenerator()->create_user());
        $bar = $this->export(new contextbar('system', 0));
        $this->assertTrue($bar['cansystem'], 'Precondition: the learner reads frameworks at the site');
        $this->assertSame(0, $bar['systemtemplatecount']);
    }
}
