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

namespace local_dimensions\event;

use core\event\base;

/**
 * Event: the competencies of a learning plan template were put in another order.
 *
 * Core fires no event for a template's competencies. The object is the template; 'other' carries competencyid, the one that was
 * moved, and afterid, the one it comes after now, 0 when it is the first.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class template_competencies_reordered extends base {
    /**
     * Initialise the event static data.
     */
    #[\Override]
    protected function init() {
        $this->data['objecttable'] = \core_competency\template::TABLE;
        $this->data['crud'] = 'u';
        $this->data['edulevel'] = self::LEVEL_OTHER;
    }

    /**
     * Localised event name.
     *
     * @return string
     */
    #[\Override]
    public static function get_name() {
        return get_string('eventtemplatecompetenciesreordered', 'local_dimensions');
    }

    /**
     * Non-localised description of what happened.
     *
     * @return string
     */
    #[\Override]
    public function get_description() {
        return "The user with id '$this->userid' moved the competency with id '{$this->other['competencyid']}' after the one "
            . "with id '{$this->other['afterid']}' (0 for the start) in the learning plan template with id '$this->objectid'.";
    }

    /**
     * No restore mapping: logged in the template's system or category context, never in a course backup.
     *
     * @return int
     */
    #[\Override]
    public static function get_objectid_mapping() {
        return base::NOT_MAPPED;
    }

    /**
     * No restore mapping of the ids in 'other', for the same reason.
     *
     * @return bool
     */
    #[\Override]
    public static function get_other_mapping() {
        return false;
    }
}
