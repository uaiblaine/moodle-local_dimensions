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

namespace local_dimensions\external;

use core\event\competency_template_created;
use core_competency\api;
use core_competency\competency_framework;
use core_competency\template;
use local_dimensions\event\template_duplicated;
use local_dimensions\fixtures\plan_template_places;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/../fixtures/plan_template_places.php');

/**
 * A template is copied whole or not at all, and one whose date has passed is copied without it.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(duplicate_template::class)]
final class duplicate_template_test extends \advanced_testcase {
    use plan_template_places;

    /**
     * Dates of a source, from now, and the copy's.
     *
     * @return array Data sets of [seconds from now, 0 for no date; whether the copy keeps it].
     */
    public static function date_provider(): array {
        return [
            'none' => [0, true],
            'to come' => [WEEKSECS, true],
            'just past, which core would still accept' => [-MINSECS, false],
            'long past, which core refuses' => [-WEEKSECS, false],
        ];
    }

    /**
     * The copy has the name core gives it, the description, the visibility, the colour and the competencies in their order, and
     * the date when that is still to come; the answer says when it went. Each event is fired once.
     *
     * @param int $from The source's date, from now.
     * @param bool $kept Whether the copy keeps it.
     * @return void
     */
    #[DataProvider('date_provider')]
    public function test_a_past_date_is_left_out_of_the_copy(int $from, bool $kept): void {
        global $DB;
        $category = $this->category('Arts');
        $id = $this->template('Painter', $category, [
            'description' => '<p>Paints</p>', 'visible' => 0, 'bgcolor' => '#112233', 'idnumber' => 'P-1',
        ]);
        $duedate = $from ? time() + $from : 0;
        $DB->set_field('competency_template', 'duedate', $duedate, ['id' => $id]);
        // Held in an order that is not the one of their ids.
        $first = $this->competency('First');
        $second = $this->competency('Second', [$id]);
        $this->competencies()->create_template_competency(['templateid' => $id, 'competencyid' => $first]);

        $sink = $this->redirectEvents();
        $result = $this->answer('duplicate_template', ['templateid' => $id]);
        $events = array_map('get_class', $sink->get_events());
        $sink->close();

        $this->assertSame(!$kept, $result['duedatecleared']);
        $copy = new template($result['id']);
        $this->assertSame(
            [get_string('duplicateditemname', 'core_competency', 'Painter'), '<p>Paints</p>', (int) FORMAT_HTML,
                $kept ? $duedate : 0, false, (int) $category->id],
            [$copy->get('shortname'), $copy->get('description'), (int) $copy->get('descriptionformat'),
                (int) $copy->get('duedate'), (bool) $copy->get('visible'), (int) $copy->get('contextid')]
        );
        $held = array_map(static fn($competency): int => (int) $competency->get('id'), api::list_competencies_in_template($copy));
        $this->assertSame([$second, $first], $held);
        $row = array_column($this->answer('list_templates', ['showhidden' => true])['items'], null, 'id')[$result['id']];
        $this->assertSame(['#112233', ''], [$row['bgcolor'], $row['idnumber']]);
        $this->assertSame($duedate, (int) $DB->get_field('competency_template', 'duedate', ['id' => $id]), 'The source');
        $count = array_count_values($events);
        $this->assertSame([1, 1], [$count[competency_template_created::class] ?? 0, $count[template_duplicated::class] ?? 0]);
    }

    /**
     * With a competency of a structure that was hidden since, which core refuses to add, no half of a copy is left, whatever the
     * date; once the structure is shown the same call copies.
     *
     * @param int $from The source's date, from now.
     * @return void
     */
    #[DataProvider('date_provider')]
    public function test_a_refusal_half_way_leaves_nothing(int $from): void {
        global $DB;
        // The test's own transaction would stand round the service's, which then could take nothing back.
        $this->preventResetByRollback();
        $id = $this->template('Painter', $this->site, ['bgcolor' => '#112233']);
        $DB->set_field('competency_template', 'duedate', $from ? time() + $from : 0, ['id' => $id]);
        $this->competency('First', [$id]);
        $frameworkid = (int) $this->competencies()->create_framework()->get('id');
        $this->competency('Second', [$id], $frameworkid);
        $counts = static fn(): array => array_map(
            static fn(string $table): int => $DB->count_records($table),
            ['competency_template', 'competency_templatecomp', 'customfield_data']
        );
        $before = $counts();

        $DB->set_field(competency_framework::TABLE, 'visible', 0, ['id' => $frameworkid]);
        $this->assertSame('codingerror', $this->refusal('duplicate_template', ['templateid' => $id]));
        $this->assertFalse($DB->is_transaction_started());
        $this->assertSame($before, $counts());

        $DB->set_field(competency_framework::TABLE, 'visible', 1, ['id' => $frameworkid]);
        $this->answer('duplicate_template', ['templateid' => $id]);
        $this->assertSame([2, 4, 2], $counts(), 'Control: with the structure shown');
    }

    /**
     * Who only reads templates makes none.
     *
     * @return void
     */
    public function test_a_reader_copies_nothing(): void {
        global $DB;
        $category = $this->category('Arts');
        $id = $this->template('Painter', $category);
        $this->become([['competency:templateview', $category]]);
        $this->assertSame('nopermissions', $this->refusal('duplicate_template', ['templateid' => $id]));
        $this->assertSame(1, $DB->count_records('competency_template'));

        $this->become([['competency:templatemanage', $category]]);
        $this->answer('duplicate_template', ['templateid' => $id]);
        $this->assertSame(2, $DB->count_records('competency_template'));
    }
}
