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
 * Tests for the Competency hub tabs' listing scope on the locked category entry.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output\dynamictabs;

use advanced_testcase;
use context_coursecat;
use local_dimensions\constants;
use local_dimensions\external\list_frameworks;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The locked category entry lists the category and its descendants; the site entry lists one context.
 */
#[CoversClass(\local_dimensions\output\dynamictabs\structure::class)]
#[CoversClass(\local_dimensions\output\dynamictabs\plans::class)]
final class scope_test extends advanced_testcase {
    /**
     * A category with a child category, one framework and one template in each.
     *
     * @return array Keys: parent (stdClass), child (stdClass).
     */
    private function fixture(): array {
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        $generator = $this->getDataGenerator();
        $ccg = $generator->get_plugin_generator('core_competency');
        $parent = $generator->create_category(['name' => 'Parent']);
        $child = $generator->create_category(['name' => 'Child', 'parent' => $parent->id]);
        foreach (['parent' => $parent, 'child' => $child] as $label => $category) {
            $contextid = context_coursecat::instance((int) $category->id)->id;
            $ccg->create_framework(['shortname' => "Framework in $label", 'contextid' => $contextid]);
            $ccg->create_template(['shortname' => "Template in $label", 'contextid' => $contextid]);
        }
        return ['parent' => $parent, 'child' => $child];
    }

    /**
     * The templates the Learning plans tab lists for a category, locked or not.
     *
     * @param int $categoryid The category id.
     * @param bool $locked Whether the pane is the locked category entry.
     * @return string[] Sorted names.
     */
    private function templates(int $categoryid, bool $locked): array {
        global $PAGE;
        // With the hidden ones, which the list leaves out of its first page until they are asked for.
        set_user_preference(constants::PREF_CENTRAL_DISPLAY, json_encode(['plansshowdisabled' => true]));
        $tab = new plans(['contexttype' => 'coursecat', 'categoryid' => $categoryid, 'locked' => (int) $locked, 'wholesite' => 0]);
        $props = json_decode($tab->export_for_template($PAGE->get_renderer('core'))['plansprops'], true);
        $names = array_column($props['start']['page']['items'], 'shortname');
        sort($names);
        return $names;
    }

    /**
     * The structures the workspace lists for a category, locked or not: what the list's service answers when it is asked with
     * what the Competencies tab tells the page of the place.
     *
     * @param int $categoryid The category id.
     * @param bool $locked Whether the pane is the locked category entry.
     * @return string[] Sorted names.
     */
    private function structures(int $categoryid, bool $locked): array {
        global $PAGE;
        $tab = new structure(['contexttype' => 'coursecat', 'categoryid' => $categoryid, 'locked' => (int) $locked]);
        $told = json_decode($tab->export_for_template($PAGE->get_renderer('core'))['mapprops'], true)['structures'];
        $names = array_column(list_frameworks::execute($told['contextid'], $told['children'])['items'], 'shortname');
        sort($names);
        return $names;
    }

    /**
     * The workspace lists the child category's structures only on the locked entry.
     *
     * @return void
     */
    public function test_structures_widen_to_descendants_only_when_locked(): void {
        $this->resetAfterTest();
        $parentid = (int) $this->fixture()['parent']->id;

        $this->assertSame(['Framework in parent'], $this->structures($parentid, false));
        $this->assertSame(['Framework in child', 'Framework in parent'], $this->structures($parentid, true));
    }

    /**
     * Learning plans list the child category's templates only on the locked entry.
     *
     * @return void
     */
    public function test_plans_widen_to_descendants_only_when_locked(): void {
        $this->resetAfterTest();
        $f = $this->fixture();
        $parentid = (int) $f['parent']->id;

        $this->assertSame(['Template in parent'], $this->templates($parentid, false));
        $this->assertSame(
            ['Template in child', 'Template in parent'],
            $this->templates($parentid, true)
        );
    }

    /**
     * Locked on the child category, the listing covers the child's subtree and never reaches up to
     * the parent.
     *
     * @return void
     */
    public function test_the_child_entry_does_not_see_the_parent(): void {
        $this->resetAfterTest();
        $f = $this->fixture();
        $childid = (int) $f['child']->id;

        $this->assertSame(['Framework in child'], $this->structures($childid, true));
        $this->assertSame(['Template in child'], $this->templates($childid, true));
    }

    /**
     * The locked entry of a category a user manages keeps out the hidden templates of a
     * subcategory where they only read templates; the subcategory's visible template and the
     * parent's hidden one (which they manage) stay, as the administrator (the control) sees all.
     *
     * @return void
     */
    public function test_a_hidden_template_follows_its_own_category_rights(): void {
        $this->resetAfterTest();
        $f = $this->fixture();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $parentcontext = context_coursecat::instance((int) $f['parent']->id);
        $childcontext = context_coursecat::instance((int) $f['child']->id);
        $ccg->create_template(['shortname' => 'Hidden in parent', 'contextid' => $parentcontext->id, 'visible' => 0]);
        $ccg->create_template(['shortname' => 'Hidden in child', 'contextid' => $childcontext->id, 'visible' => 0]);
        $all = ['Hidden in child', 'Hidden in parent', 'Template in child', 'Template in parent'];
        $this->assertSame($all, $this->templates((int) $f['parent']->id, true), 'Control');

        $user = $this->getDataGenerator()->create_user();
        $roleid = $this->getDataGenerator()->create_role();
        assign_capability('moodle/competency:templatemanage', CAP_ALLOW, $roleid, $parentcontext->id);
        assign_capability('moodle/competency:templateview', CAP_ALLOW, $roleid, $parentcontext->id);
        assign_capability('moodle/competency:templatemanage', CAP_PROHIBIT, $roleid, $childcontext->id);
        role_assign($roleid, (int) $user->id, $parentcontext->id);
        accesslib_clear_all_caches_for_unit_testing();
        $this->setUser($user);

        $this->assertSame(
            ['Hidden in parent', 'Template in child', 'Template in parent'],
            $this->templates((int) $f['parent']->id, true)
        );
    }
}
