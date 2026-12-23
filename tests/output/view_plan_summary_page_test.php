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
 * Tests for the full plan overview renderable.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\output;

use advanced_testcase;
use core_competency\plan;
use local_dimensions\constants;
use local_dimensions\fixtures\status_badges_listener;
use local_dimensions\hook\competency_status_badges;
use PHPUnit\Framework\Attributes\CoversClass;

/**
 * Unit tests for the plan overview's sort order, view state and favourites resolution.
 *
 * The three resolvers are private statics, but the gates deciding whether they apply at all -
 * the admin setting and the own-plan guard - live in export_for_template. Driving the export is
 * therefore both the shorter test and the one that covers the wiring between them.
 */
#[CoversClass(\local_dimensions\output\view_plan_summary_page::class)]
final class view_plan_summary_page_test extends advanced_testcase {
    /**
     * Build a template-backed plan whose competency names sort against their plan order.
     *
     * Plan order is Charlie, Alpha, Bravo, so a name sort has to move every row and cannot
     * pass by accident.
     *
     * @param array $proficient Shortnames to mark proficient for the plan's user.
     * @return array Keys: plan (plan), user (stdClass), ids (shortname => competency id).
     */
    private function create_plan_with_competencies(array $proficient = []): array {
        $this->setAdminUser();
        $ccg = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $framework = $ccg->create_framework(['visible' => 1]);
        $template = $ccg->create_template();
        $user = $this->getDataGenerator()->create_user();

        $ids = [];
        foreach (['Charlie', 'Alpha', 'Bravo'] as $shortname) {
            $competency = $ccg->create_competency([
                'competencyframeworkid' => $framework->get('id'),
                'shortname' => $shortname,
            ]);
            $ids[$shortname] = (int) $competency->get('id');
            $ccg->create_template_competency([
                'templateid' => $template->get('id'),
                'competencyid' => $ids[$shortname],
            ]);
        }

        $plan = $ccg->create_plan([
            'userid' => $user->id,
            'templateid' => $template->get('id'),
            // Active (not draft) so the owning user can read it under the default planviewown
            // capability, with no extra role assignment needed here.
            'status' => plan::STATUS_ACTIVE,
        ]);

        foreach ($proficient as $shortname) {
            /* Core's validate_proficiency refuses a proficiency without a grade and a grade
               without a proficiency, so the pair has to be set together. The generator's
               default framework scale is A,B,C,D, which makes 4 its top item. */
            $ccg->create_user_competency([
                'userid' => $user->id,
                'competencyid' => $ids[$shortname],
                'grade' => 4,
                'proficiency' => 1,
            ]);
        }

        return ['plan' => $plan, 'user' => $user, 'ids' => $ids];
    }

    /**
     * Export the renderable for a plan.
     *
     * @param plan $plan The plan to render.
     * @return array The Mustache context.
     */
    private function export(plan $plan): array {
        global $PAGE;
        $page = new view_plan_summary_page($plan);
        return $page->export_for_template($PAGE->get_renderer('core'));
    }

    /**
     * The competency shortnames of an exported context, in display order.
     *
     * @param array $data The exported Mustache context.
     * @return array The shortnames.
     */
    private function order_of(array $data): array {
        return array_column($data['competencies'], 'shortname');
    }

    /**
     * With nothing stored, the plan keeps its own order and the view its defaults.
     *
     * The star is on: enablefavourites has never been written, and an unwritten config reads
     * as false, which the renderable has to treat as the documented default of on.
     *
     * @return void
     */
    public function test_defaults_keep_plan_order_and_enable_the_star(): void {
        $this->resetAfterTest();
        // The test site's install stored the checkbox default, so it has to be removed here.
        unset_config('enablefavourites', 'local_dimensions');
        $this->assertFalse(get_config('local_dimensions', 'enablefavourites'));
        $fixture = $this->create_plan_with_competencies();
        $this->setUser($fixture['user']);

        $data = $this->export($fixture['plan']);

        $this->assertSame(['Charlie', 'Alpha', 'Bravo'], $this->order_of($data));
        $this->assertSame('planorder', $data['sortmode']);
        $this->assertTrue($data['sort_is_planorder']);
        $this->assertTrue($data['filter_is_incomplete']);
        $this->assertTrue($data['view_is_list']);
        $this->assertTrue($data['showstar']);
        $this->assertSame(0, $data['favouritecount']);
        $this->assertFalse($data['hasfavourites']);
    }

    /**
     * A competency list core refuses surfaces as core's error, not as a plan with nothing in it.
     *
     * @return void
     */
    public function test_a_refused_competency_list_is_not_an_empty_plan(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->setUser($fixture['user']);
        // Control: the same viewer reads all three competencies while competencies are on.
        $this->assertCount(3, $this->export($fixture['plan'])['competencies']);

        set_config('enabled', 0, 'core_competency');

        $this->expectException(\moodle_exception::class);
        $this->expectExceptionMessage(get_string('competenciesarenotenabled', 'core_competency'));
        $this->export($fixture['plan']);
    }

    /**
     * Sorting by name orders on the shortname, not on the plan's order.
     *
     * @return void
     */
    public function test_name_sort_orders_by_shortname(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->setUser($fixture['user']);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode(['sort' => 'name']));

        $data = $this->export($fixture['plan']);

        $this->assertSame(['Alpha', 'Bravo', 'Charlie'], $this->order_of($data));
        $this->assertSame('name', $data['sortmode']);
        $this->assertTrue($data['sort_is_name']);
    }

    /**
     * Sorting by completion lifts the proficient rows and leaves each group in plan order.
     *
     * @return void
     */
    public function test_completed_sort_is_a_stable_partition(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies(['Bravo']);
        $this->setUser($fixture['user']);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode(['sort' => 'completed']));

        $data = $this->export($fixture['plan']);

        $this->assertSame(['Bravo', 'Charlie', 'Alpha'], $this->order_of($data));
        $this->assertTrue($data['sort_is_completed']);
    }

    /**
     * Sorting by favourites lifts the starred rows and leaves each group in plan order.
     *
     * @return void
     */
    public function test_favourites_sort_is_a_stable_partition(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $planid = (int) $fixture['plan']->get('id');
        $this->setUser($fixture['user']);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode(['sort' => 'favourites']));
        set_user_preference(
            constants::PREF_LEARNER_FAV,
            json_encode([(string) $planid => [$fixture['ids']['Alpha']]])
        );

        $data = $this->export($fixture['plan']);

        $this->assertSame(['Alpha', 'Charlie', 'Bravo'], $this->order_of($data));
        $this->assertTrue($data['sort_is_favourites']);
        $this->assertSame(1, $data['favouritecount']);
        $this->assertTrue($data['hasfavourites']);
        $this->assertSame(2, $data['nonfavouritecount']);
    }

    /**
     * The ghost card counts what releasing the star brings under the scope in force, not the rest of the plan.
     *
     * Change that must make it fail: a count that leaves the scope out.
     *
     * @return void
     */
    public function test_the_ghost_card_counts_the_scope_painted(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies(['Bravo']);
        $this->setUser($fixture['user']);
        $planid = (string) $fixture['plan']->get('id');
        set_user_preference(constants::PREF_LEARNER_FAV, json_encode([$planid => [$fixture['ids']['Alpha']]]));

        // Bravo is completed, so "To do" would bring Charlie alone.
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode(['filter' => 'incomplete', 'favonly' => true]));
        $data = $this->export($fixture['plan']);
        $this->assertTrue($data['favonly']);
        $this->assertSame(1, $data['nonfavouritecount']);
        $this->assertSame(get_string('fav_ghost', 'local_dimensions', 1), $data['nonfavouritelabel']);
        // The words beside the count promise what it counts, not the whole rest of the plan.
        foreach (['en' => 'plan', 'pt_br' => 'plano'] as $lang => $word) {
            $string = [];
            include(__DIR__ . "/../../lang/{$lang}/local_dimensions.php");
            $this->assertStringNotContainsString($word, $string['fav_ghost_note'], $lang);
        }

        // The control: "All" brings Bravo too.
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode(['filter' => 'all', 'favonly' => true]));
        $this->assertSame(2, $this->export($fixture['plan'])['nonfavouritecount']);
    }

    /**
     * Favourites stored for one plan do not follow the learner into another.
     *
     * @return void
     */
    public function test_favourites_are_scoped_to_their_own_plan(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $planid = (int) $fixture['plan']->get('id');
        $this->setUser($fixture['user']);
        // A different plan id, carrying this plan's competency ids.
        set_user_preference(
            constants::PREF_LEARNER_FAV,
            json_encode([(string) ($planid + 1) => array_values($fixture['ids'])])
        );

        $data = $this->export($fixture['plan']);

        $this->assertSame(0, $data['favouritecount']);
        foreach ($data['competencies'] as $competency) {
            $this->assertFalse($competency['isfavourite']);
        }
    }

    /**
     * An unrecognised stored value falls back to the default rather than being trusted.
     *
     * The preference is user-writable through core's own repository, so a hand-edited value and
     * a value left over from a redesign both arrive here the same way.
     *
     * @return void
     */
    public function test_unusable_view_preference_falls_back_to_defaults(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->setUser($fixture['user']);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode([
            'sort' => 'byhandwriting',
            'filter' => 'sometimes',
            'view' => 'carousel',
        ]));

        $data = $this->export($fixture['plan']);

        $this->assertSame('planorder', $data['sortmode']);
        $this->assertTrue($data['filter_is_incomplete']);
        $this->assertTrue($data['view_is_list']);

        // Not JSON at all, and JSON that decodes to a scalar, take the same path.
        set_user_preference(constants::PREF_LEARNER_VIEW, 'not json');
        $this->assertSame('planorder', $this->export($fixture['plan'])['sortmode']);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode('grid'));
        $this->assertSame('planorder', $this->export($fixture['plan'])['sortmode']);
    }

    /**
     * Someone else's plan carries no star, and the viewer's own favourites do not bleed into it.
     *
     * @return void
     */
    public function test_another_users_plan_gets_no_star(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $planid = (int) $fixture['plan']->get('id');

        // The reviewer has favourites of their own recorded against this very plan id.
        $this->setAdminUser();
        set_user_preference(
            constants::PREF_LEARNER_FAV,
            json_encode([(string) $planid => array_values($fixture['ids'])])
        );

        $data = $this->export($fixture['plan']);

        $this->assertFalse($data['showstar']);
        $this->assertSame(0, $data['favouritecount']);
        foreach ($data['competencies'] as $competency) {
            $this->assertFalse($competency['isfavourite']);
        }
    }

    /**
     * Turning the setting off collapses the whole feature, including a stored sort that needs it.
     *
     * A learner who left the plan sorted by favourites must not be stranded on an order the
     * page can no longer explain, so the sort falls back to the plan's own order.
     *
     * @return void
     */
    public function test_disabled_setting_clears_star_filter_and_sort(): void {
        $this->resetAfterTest();
        set_config('enablefavourites', 0, 'local_dimensions');
        $fixture = $this->create_plan_with_competencies();
        $planid = (int) $fixture['plan']->get('id');
        $this->setUser($fixture['user']);
        set_user_preference(constants::PREF_LEARNER_VIEW, json_encode([
            'sort' => 'favourites',
            'favonly' => true,
        ]));
        set_user_preference(
            constants::PREF_LEARNER_FAV,
            json_encode([(string) $planid => [$fixture['ids']['Alpha']]])
        );

        $data = $this->export($fixture['plan']);

        $this->assertFalse($data['showstar']);
        $this->assertFalse($data['favonly']);
        $this->assertSame('planorder', $data['sortmode']);
        $this->assertTrue($data['sort_is_planorder']);
        $this->assertSame(['Charlie', 'Alpha', 'Bravo'], $this->order_of($data));
        $this->assertSame(0, $data['favouritecount']);
        $this->assertFalse(json_decode($data['viewstatejson'], true)['favonly']);
    }

    /**
     * The whole favourites map is handed to the client, not just this plan's slice.
     *
     * A preference write replaces the entire value, so a page holding only its own plan's list
     * would silently delete every favourite the learner set elsewhere.
     *
     * @return void
     */
    public function test_the_client_receives_the_whole_favourites_map(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $planid = (int) $fixture['plan']->get('id');
        $this->setUser($fixture['user']);
        $map = [
            (string) $planid => [$fixture['ids']['Alpha']],
            (string) ($planid + 1) => [$fixture['ids']['Bravo']],
        ];
        set_user_preference(constants::PREF_LEARNER_FAV, json_encode($map));

        $data = $this->export($fixture['plan']);

        $this->assertSame($map, json_decode($data['favouritesjson'], true));
    }

    /**
     * Every key the client can write is seeded, so a save cannot reset one by omission.
     *
     * The store writes the preference back entire, so a key missing here is reset to its default
     * on the next save - the tracker's scope (trackerfilter) included, which this page never
     * changes but must carry.
     *
     * @return void
     */
    public function test_the_seeded_view_state_carries_every_key(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->setUser($fixture['user']);

        $state = json_decode($this->export($fixture['plan'])['viewstatejson'], true);

        $this->assertSame(
            ['expanded', 'favonly', 'filter', 'sort', 'trackerfilter', 'view'],
            $this->sorted_keys($state)
        );
        // The list the tracker seeds from too: a key one page left out, its next save would reset.
        $keys = \local_dimensions\local\learner_view::KEYS;
        sort($keys);
        $this->assertSame($keys, $this->sorted_keys($state));
    }

    /**
     * The hero opens by default and stays folded once the learner folded this plan.
     *
     * The state has to reach the first paint: applying it after the page renders would show
     * the tall header and then snap it shut under the reader. The fold is per plan, so another
     * plan's key must not fold this one - and the whole stored list has to travel to the client,
     * which writes the preference back entire.
     *
     * @return void
     */
    public function test_the_hero_carries_the_stored_fold_for_this_plan(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->setUser($fixture['user']);
        $key = 'p' . (int) $fixture['plan']->get('id');

        $data = $this->export($fixture['plan'])['hero'];
        $this->assertFalse($data['slim']);
        $this->assertSame($key, $data['herokey']);

        // A fold on another plan, and on a competency, leaves this hero open.
        set_user_preference(constants::PREF_LEARNER_HERO, json_encode(['p999', 'c1']));
        $data = $this->export($fixture['plan'])['hero'];
        $this->assertFalse($data['slim']);
        $this->assertSame(['p999', 'c1'], json_decode($data['herostatejson'], true));

        set_user_preference(constants::PREF_LEARNER_HERO, json_encode(['p999', $key]));
        $this->assertTrue($this->export($fixture['plan'])['hero']['slim']);

        // A corrupt value is a lost preference, not a broken page.
        set_user_preference(constants::PREF_LEARNER_HERO, 'not-json');
        $data = $this->export($fixture['plan'])['hero'];
        $this->assertFalse($data['slim']);
        $this->assertSame([], json_decode($data['herostatejson'], true));
    }

    /**
     * Register the status badges test listener in place of the site's hook manager.
     *
     * @return void
     */
    private function register_status_listener(): void {
        require_once(__DIR__ . '/../fixtures/hook/status_badges_listener.php');
        status_badges_listener::reset();
        \core\di::set(
            \core\hook\manager::class,
            \core\hook\manager::phpunit_get_instance([
                'local_dimensions' => __DIR__ . '/../fixtures/hook/status_badges_hooks.php',
            ]),
        );
    }

    /**
     * A listener's badges reach the row of their own competency, and the hook carries the plan's owner and ids.
     *
     * The viewer here is the admin who built the fixture, so a hook carrying the viewer would show.
     *
     * @return void
     */
    public function test_status_badges_reach_their_own_row_and_the_hook_carries_the_owner(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->register_status_listener();
        status_badges_listener::$answers = [
            $fixture['ids']['Alpha'] => [['Validity: Compliant', 'success'], ['Second', 'info']],
        ];

        $data = $this->export($fixture['plan']);

        $rows = array_column($data['competencies'], null, 'shortname');
        $this->assertTrue($rows['Alpha']['hasstatusbadges']);
        $this->assertSame(
            [['label' => 'Validity: Compliant', 'tone' => 'success'], ['label' => 'Second', 'tone' => 'info']],
            $rows['Alpha']['statusbadges']
        );
        $this->assertFalse($rows['Bravo']['hasstatusbadges']);
        $this->assertSame([], $rows['Charlie']['statusbadges']);

        $this->assertCount(1, status_badges_listener::$seen);
        $hook = status_badges_listener::$seen[0];
        $this->assertInstanceOf(competency_status_badges::class, $hook);
        $this->assertSame((int) $fixture['user']->id, $hook->get_userid());
        $this->assertNotSame((int) $fixture['user']->id, status_badges_listener::$viewers[0]);
        $ids = $hook->get_competencyids();
        sort($ids);
        $expected = array_values($fixture['ids']);
        sort($expected);
        $this->assertSame($expected, $ids);
    }

    /**
     * Without a listener no row has a badge (control).
     *
     * @return void
     */
    public function test_without_a_listener_no_row_has_status_badges(): void {
        $this->resetAfterTest();
        $fixture = $this->create_plan_with_competencies();
        $this->register_status_listener();

        foreach ($this->export($fixture['plan'])['competencies'] as $row) {
            $this->assertFalse($row['hasstatusbadges']);
            $this->assertSame([], $row['statusbadges']);
        }
    }

    /**
     * The keys of an array, sorted, so an assertion does not depend on insertion order.
     *
     * @param array $value The array to read.
     * @return array The sorted keys.
     */
    private function sorted_keys(array $value): array {
        $keys = array_keys($value);
        sort($keys);
        return $keys;
    }
}
