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
 * A competency rule of another plugin's: nobody outside it knows what meets it.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_competency\competency_rule;
use core_competency\user_competency;

/**
 * Met or not as the test says, whatever the children are.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class house_competency_rule extends competency_rule {
    /** @var bool Whether it is met. */
    public static bool $met = false;

    /**
     * Whether the rule is met.
     *
     * @param user_competency $usercompetency The person's record of the competency.
     * @return bool
     */
    public function matches(user_competency $usercompetency) {
        return self::$met;
    }

    /**
     * Whether a configuration is one of this rule's, which has none.
     *
     * @param mixed $value The configuration.
     * @return bool
     */
    public function validate_config($value) {
        return $value === null;
    }
}
