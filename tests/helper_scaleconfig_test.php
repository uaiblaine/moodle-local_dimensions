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

namespace local_dimensions;

use PHPUnit\Framework\Attributes\CoversMethod;

/**
 * What the plugin reads and writes of a scale's marks, in helper.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversMethod(\local_dimensions\helper::class, 'scaleconfig_is_complete')]
#[CoversMethod(\local_dimensions\helper::class, 'scaleconfig_as_core')]
#[CoversMethod(\local_dimensions\helper::class, 'scaleconfig_is_of')]
final class helper_scaleconfig_test extends \advanced_testcase {
    /**
     * A config with at least one default and one proficient value is complete.
     *
     * @return void
     */
    public function test_complete(): void {
        $json = json_encode([
            ['scaleid' => 2],
            ['id' => 1, 'scaledefault' => 1, 'proficient' => 0],
            ['id' => 2, 'scaledefault' => 0, 'proficient' => 1],
        ]);
        $this->assertTrue(helper::scaleconfig_is_complete($json));
    }

    /**
     * Missing default, missing proficient, or malformed JSON is incomplete.
     *
     * @return void
     */
    public function test_incomplete(): void {
        $nodefault = json_encode([
            ['scaleid' => 2],
            ['id' => 1, 'scaledefault' => 0, 'proficient' => 1],
        ]);
        $noproficient = json_encode([
            ['scaleid' => 2],
            ['id' => 1, 'scaledefault' => 1, 'proficient' => 0],
        ]);
        $this->assertFalse(helper::scaleconfig_is_complete($nodefault));
        $this->assertFalse(helper::scaleconfig_is_complete($noproficient));
        $this->assertFalse(helper::scaleconfig_is_complete(''));
        $this->assertFalse(helper::scaleconfig_is_complete('not json'));
    }

    /**
     * The scale's id becomes text, which core's dialogue compares with a select's; the marks stay, and what cannot be read is left
     * alone.
     *
     * Change that must make it fail: hand the configuration back as it is.
     *
     * @return void
     */
    public function test_the_scales_id_is_text(): void {
        $marks = '{"id":2,"scaledefault":1,"proficient":1}';
        $text = '[{"scaleid":"5"},' . $marks . ']';
        $this->assertSame($text, helper::scaleconfig_as_core('[{"scaleid":5},' . $marks . ']'));
        $this->assertSame($text, helper::scaleconfig_as_core($text), 'Text stays');
        foreach (['', 'null', '[]', '{}', '[5]', '[{"id":2}]', '[{"scaleid":null}]', '[{"scaleid":[5]}]', 'not json'] as $other) {
            $this->assertSame($other, helper::scaleconfig_as_core($other));
        }
    }

    /**
     * A configuration is of the scale its first part names, as a number or as text.
     *
     * @return void
     */
    public function test_a_configuration_names_its_scale(): void {
        $this->assertTrue(helper::scaleconfig_is_of('[{"scaleid":5},{"id":1}]', 5));
        $this->assertTrue(helper::scaleconfig_is_of('[{"scaleid":"5"},{"id":1}]', 5));
        foreach (['[{"scaleid":"6"},{"id":1}]', '[{"scaleid":true}]', '[{"id":1}]', '[]', '', 'not json'] as $other) {
            $this->assertFalse(helper::scaleconfig_is_of($other, 5), $other);
        }
    }
}
