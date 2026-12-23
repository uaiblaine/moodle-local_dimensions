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
 * Tests for the courses the "Return to plan" button is offered in.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

use core_competency\api;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The list follows the links as they are now, whoever changed them.
 */
#[CoversClass(\local_dimensions\template_course_cache::class)]
final class template_course_cache_test extends \advanced_testcase {
    /**
     * A course linked or unlinked through core's own services, and a competency taken off the template,
     * are in the answer at once.
     *
     * @return void
     */
    public function test_the_courses_follow_every_link_at_once(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $dg = $this->getDataGenerator();
        $ccg = $dg->get_plugin_generator('core_competency');
        $competencyid = (int) $ccg->create_competency([
            'competencyframeworkid' => $ccg->create_framework()->get('id'),
        ])->get('id');
        $templateid = (int) $ccg->create_template()->get('id');
        api::add_competency_to_template($templateid, $competencyid);
        $first = (int) $dg->create_course()->id;
        $second = (int) $dg->create_course()->id;
        api::add_competency_to_course($first, $competencyid);
        $plan = $ccg->create_plan(['userid' => $dg->create_user()->id, 'templateid' => $templateid]);
        $own = $ccg->create_plan(['userid' => $dg->create_user()->id]);
        $ccg->create_plan_competency(['planid' => $own->get('id'), 'competencyid' => $competencyid]);

        $this->assertSame([$first], template_course_cache::get_courses_for_template($templateid));
        $this->assertSame([$first], template_course_cache::get_courses_for_plan($plan));

        api::add_competency_to_course($second, $competencyid);
        $this->assertEqualsCanonicalizing([$first, $second], template_course_cache::get_courses_for_plan($plan));
        $this->assertEqualsCanonicalizing([$first, $second], template_course_cache::get_courses_for_plan($own));

        api::remove_competency_from_course($first, $competencyid);
        $this->assertSame([$second], template_course_cache::get_courses_for_plan($plan));

        api::remove_competency_from_template($templateid, $competencyid);
        $this->assertSame([], template_course_cache::get_courses_for_plan($plan));
        $this->assertSame([$second], template_course_cache::get_courses_for_plan($own));
    }
}
