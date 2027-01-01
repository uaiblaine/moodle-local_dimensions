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

namespace local_dimensions\local;

use core_competency\api;
use core_competency\competency;
use core_competency\competency_rule_all;
use core_competency\competency_rule_points;
use core_competency\evidence;
use core_competency\user_competency;
use core_external\external_api;
use PHPUnit\Framework\Attributes\CoversNothing;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * What core does up a structure once somebody is rated proficient in some of its competencies, as the hub's simulation tells it.
 *
 * The simulation works it out in the browser (js/esm/src/hubv2/simulation.ts), so a core release that changes one of the facts
 * must fail here. The cases are fixtures/core_simulation_cases.json, which the Jest tests run through the simulation: the two
 * cannot drift apart. Core answers by its own code alone, so it is right wherever the two differ.
 *
 * A case names the competencies by a letter. `tree` has the children of each parent, `rules` the kind of rule, what it does and,
 * for points, how many are needed and [points, required] of each child it lists; `other` is another plugin's. `framework` and
 * `own` say whose scale has a default value that is not proficient (`weak`). `marks` are those somebody rates proficient by hand.
 * `then` is what became of each rule, `missing` the required children a rule lacks, `follows` who is proficient without a rating
 * by hand, `waiting` who waits for a review, and `says` how far the mark on a competency carries: each parent on the way up,
 * whether it is marked itself, and whether the way stops there.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class core_simulation_facts_test extends \advanced_testcase {
    /** @var int The value a person gives by hand: proficient, and no scale's default. */
    private const BY_HAND = 3;

    /** @var array Competency ids by their letter in the case. */
    private array $ids = [];

    #[\Override]
    public static function setUpBeforeClass(): void {
        parent::setUpBeforeClass();
        require_once(__DIR__ . '/../fixtures/house_competency_rule.php');
    }

    #[\Override]
    protected function tearDown(): void {
        house_competency_rule::$met = false;
        parent::tearDown();
    }

    /**
     * The table both sides run.
     *
     * @return array
     */
    public static function case_provider(): array {
        $cases = json_decode((string) file_get_contents(__DIR__ . '/../fixtures/core_simulation_cases.json'), true);
        return array_map(static fn(array $case): array => [$case], array_column($cases, null, 'name'));
    }

    /**
     * Core does what the table says, whichever of the marks comes first.
     *
     * @param array $case The case.
     * @return void
     */
    #[DataProvider('case_provider')]
    public function test_core_does_what_the_table_says(array $case): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $this->plant($case);
        foreach ([$case['marks'], array_reverse($case['marks'])] as $marks) {
            $userid = $this->rate($marks);
            $this->assert_table($case, $userid, implode($marks));

            // What is said to be missing is all that is.
            foreach ($case['missing'] ?? [] as $parent => $missing) {
                foreach ($missing as $letter) {
                    api::grade_competency($userid, $this->ids[$letter], self::BY_HAND);
                }
                $this->assertGreaterThan(0, $this->fired($userid, $parent), "{$parent} with what it missed");
            }
        }
    }

    /**
     * The rule is what completes: the same marks leave the parent as it was when its rule does nothing.
     *
     * @return void
     */
    public function test_the_same_marks_complete_nobody_when_the_rule_does_nothing(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $rated = [];
        foreach (['complete', 'none'] as $outcome) {
            $case = ['tree' => ['P' => ['A', 'B']], 'rules' => ['P' => ['all', $outcome]]];
            $this->plant($case);
            $rated[$outcome] = $this->record($this->rate(['A', 'B']), 'P');
        }
        $this->assertSame(['complete' => [2, 1, user_competency::STATUS_IDLE], 'none' => null], $rated);
    }

    /**
     * Another plugin's rule that is met: one that gives an evidence or asks for a review completes nobody all the same, one that
     * does nothing is not asked, and only of one that completes does it make a difference to who is proficient.
     *
     * @return void
     */
    public function test_another_plugins_rule_decides_only_where_it_completes(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $cases = array_filter(
            array_column(self::case_provider(), 0),
            static fn(array $case): bool => ($case['rules']['P'][0] ?? '') === 'other' && !in_array('P', $case['marks'])
        );
        $differs = [];
        foreach ($cases as $case) {
            $this->plant($case);
            $outcome = $case['rules']['P'][1];
            foreach ([false, true] as $met) {
                house_competency_rule::$met = $met;
                $userid = $this->rate($case['marks']);
                $found[$met] = $this->proficient($userid);
                $this->assertSame($met && $outcome !== 'none', $this->fired($userid, 'P') > 0, $outcome);
            }
            $differs[$outcome] = $found[true] !== $found[false];
        }
        $this->assertSame(['none' => false, 'evidence' => false, 'recommend' => false, 'complete' => true], $differs);
    }

    /**
     * Assert what the table says of somebody.
     *
     * @param array $case The case.
     * @param int $userid The person.
     * @param string $order The marks in the order they were given.
     * @return void
     */
    private function assert_table(array $case, int $userid, string $order): void {
        $proficient = $this->proficient($userid);
        $follows = array_values(array_diff($proficient, $case['marks']));
        $this->assertEqualsCanonicalizing($case['follows'], $follows, "{$order}: who is proficient");
        $waiting = array_filter(
            array_keys($this->ids),
            fn(string $letter): bool => ($this->record($userid, $letter)[2] ?? null) === user_competency::STATUS_WAITING_FOR_REVIEW
        );
        $this->assertEqualsCanonicalizing($case['waiting'], $waiting, "{$order}: who waits for a review");

        foreach ($case['then'] as $letter => $state) {
            $what = "{$order}: {$letter} {$state}";
            // A rule that is met leaves an evidence, but for one that does nothing.
            $this->assertSame(
                in_array($state, ['completes', 'weak', 'review', 'evidence']),
                $this->fired($userid, $letter) > 0,
                $what
            );
            [$grade, $isproficient] = $this->record($userid, $letter) ?? [null, null];
            // What a person gave by hand stays, whatever the rule does before or after it.
            $expected = in_array($letter, $case['marks']) ? [self::BY_HAND, 1] : match ($state) {
                'completes' => [2, 1],
                'weak' => [1, 0],
                default => [null, null],
            };
            $this->assertSame($expected, [$grade, $isproficient], $what);
        }

        foreach ($case['says'] ?? [] as $from => $steps) {
            foreach ($steps as $at => $step) {
                [$letter] = explode(' ', $step);
                $isdone = in_array($letter, $proficient);
                if ($letter === 'top' || str_ends_with($step, 'uncounted')) {
                    continue;
                }
                // The way goes on from a parent when it is proficient, and from no other.
                $this->assertSame(isset($steps[$at + 1]), $isdone, "{$order}: from {$from}, {$step}");
            }
        }
    }

    /**
     * Create the case's structure with core's generator and store its rules through core's own service.
     *
     * @param array $case The case.
     * @return void
     */
    private function plant(array $case): void {
        $generator = $this->getDataGenerator()->get_plugin_generator('core_competency');
        $weak = ($case['framework'] ?? '') === 'weak';
        $frameworkid = (int) $generator->create_framework($this->scale($weak))->get('id');
        $parents = [];
        foreach ($case['tree'] as $parent => $children) {
            $parents += [$parent => null];
            $parents = array_fill_keys($children, $parent) + $parents;
        }
        $this->ids = [];
        while (count($this->ids) < count($parents)) {
            foreach ($parents as $letter => $parent) {
                if (isset($this->ids[$letter]) || ($parent !== null && !isset($this->ids[$parent]))) {
                    continue;
                }
                $own = isset($case['own'][$letter]) ? $this->scale($case['own'][$letter] === 'weak') : [];
                $this->ids[$letter] = (int) $generator->create_competency([
                    'competencyframeworkid' => $frameworkid,
                    'shortname' => $letter,
                    'parentid' => $parent === null ? 0 : $this->ids[$parent],
                ] + $own)->get('id');
            }
        }
        foreach ($case['rules'] as $letter => $rule) {
            $this->store($letter, $rule);
        }
    }

    /**
     * A scale of three values, the last two proficient, with the marks core's own form writes.
     *
     * @param bool $weak Whether the default value is the first one, which is not proficient.
     * @return array The two fields a framework and a competency have for it.
     */
    private function scale(bool $weak): array {
        $scaleid = (int) $this->getDataGenerator()->create_scale(['scale' => 'Not yet,Competent,Excellent'])->id;
        $marks = array_map(static fn(int $value): array => [
            'id' => $value, 'scaledefault' => (int) ($value === ($weak ? 1 : 2)), 'proficient' => (int) ($value > 1),
        ], [1, 2, 3]);
        return ['scaleid' => $scaleid, 'scaleconfiguration' => json_encode([['scaleid' => (string) $scaleid], ...$marks])];
    }

    /**
     * Store a rule through core's own service, which takes none it would refuse a person.
     *
     * @param string $letter The competency.
     * @param array $rule The rule, as the table writes it.
     * @return void
     */
    private function store(string $letter, array $rule): void {
        [$kind, $outcome] = $rule;
        $config = null;
        if ($kind === 'points') {
            $listed = [];
            foreach ($rule[3] as $child => [$points, $required]) {
                $listed[] = ['id' => $this->ids[$child], 'points' => $points, 'required' => $required];
            }
            $config = json_encode(['base' => ['points' => $rule[2]], 'competencies' => $listed]);
        }
        $_POST['sesskey'] = sesskey();
        $response = external_api::call_external_function('core_competency_update_competency', ['competency' => [
            'id' => $this->ids[$letter],
            'ruletype' => match ($kind) {
                'all' => competency_rule_all::class,
                'points' => competency_rule_points::class,
                'other' => house_competency_rule::class,
            },
            'ruleoutcome' => match ($outcome) {
                'none' => competency::OUTCOME_NONE,
                'evidence' => competency::OUTCOME_EVIDENCE,
                'complete' => competency::OUTCOME_COMPLETE,
                'recommend' => competency::OUTCOME_RECOMMEND,
            },
            'ruleconfig' => $config,
        ]], true);
        $this->assertFalse($response['error'], "the rule of {$letter}");
    }

    /**
     * Rate a new person proficient by hand.
     *
     * @param array $marks The competencies, in order.
     * @return int The person.
     */
    private function rate(array $marks): int {
        $userid = (int) $this->getDataGenerator()->create_user()->id;
        foreach ($marks as $letter) {
            api::grade_competency($userid, $this->ids[$letter], self::BY_HAND);
        }
        return $userid;
    }

    /**
     * What core has of somebody in a competency.
     *
     * @param int $userid The person.
     * @param string $letter The competency.
     * @return array|null The value, whether it is proficient and the status; null without a record.
     */
    private function record(int $userid, string $letter): ?array {
        $record = user_competency::get_record(['userid' => $userid, 'competencyid' => $this->ids[$letter]]);
        $whole = static fn($value): ?int => $value === null ? null : (int) $value;
        return $record ? array_map($whole, [$record->get('grade'), $record->get('proficiency'), $record->get('status')]) : null;
    }

    /**
     * Who is proficient of a case's competencies.
     *
     * @param int $userid The person.
     * @return array Letters.
     */
    private function proficient(int $userid): array {
        return array_values(array_filter(
            array_keys($this->ids),
            fn(string $letter): bool => ($this->record($userid, $letter)[1] ?? 0) === 1
        ));
    }

    /**
     * How often a competency's rule was met for somebody: core leaves an evidence each time.
     *
     * @param int $userid The person.
     * @param string $letter The competency.
     * @return int The number.
     */
    private function fired(int $userid, string $letter): int {
        $record = user_competency::get_record(['userid' => $userid, 'competencyid' => $this->ids[$letter]]);
        return $record ? evidence::count_records([
            'usercompetencyid' => $record->get('id'), 'descidentifier' => 'evidence_competencyrule',
        ]) : 0;
    }
}
