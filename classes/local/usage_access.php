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

use local_dimensions\helper;

/**
 * How much of a competency's usage the current user may be told, one word for each kind of use.
 *
 * The word describes the viewer and never a competency, so it is the same on every competency: a word that
 * depended on what was left out of one would tell that something was.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
final class usage_access {
    /** @var string The viewer reads nothing of the kind, and is told so in place of a zero. */
    public const string NONE = 'none';

    /** @var string The viewer reads what they have access to, and the rest may exist. */
    public const string SOME = 'some';

    /** @var string Nothing of the kind can be left out for this viewer. */
    public const string ALL = 'all';

    /** @var array The kinds of use, in the order they are shown. */
    public const array KINDS = ['courses', 'activities', 'templates'];

    /** @var array What {@see helper::manageable_course_constraint()} asks of a course; held at the site, it keeps every one. */
    private const array EVERY_COURSE = [
        'moodle/competency:coursecompetencymanage',
        'moodle/course:view',
        'moodle/course:viewhiddencourses',
    ];

    /** @var array What shows a hidden template, and one in a category local_unlistedcourses withholds. */
    private const array EVERY_TEMPLATE = [
        'moodle/competency:templatemanage',
        'moodle/category:viewhiddencategories',
    ];

    /**
     * The word of one kind, for the current user.
     *
     * "None" is about the courses of the whole site: somebody who manages a course that does not use a competency
     * reads a zero there, and saying "no access" instead would tell that uses exist.
     *
     * Only the administrator reads every activity: cm_info::$uservisible asks three capabilities more, one of them
     * different for each type of module. Not while they have switched to a role in some course: core then asks that role
     * there.
     *
     * @param string $kind One of KINDS.
     * @return string NONE, SOME or ALL.
     */
    public static function of(string $kind): string {
        global $USER;
        if (is_siteadmin()) {
            return $kind === 'activities' && !empty($USER->access['rsw']) ? self::SOME : self::ALL;
        }
        if ($kind === 'templates') {
            if (
                !helper::holds_anywhere('moodle/competency:templateview')
                && !helper::holds_anywhere('moodle/competency:templatemanage')
            ) {
                return self::NONE;
            }
            return self::holds_everywhere(self::EVERY_TEMPLATE) ? self::ALL : self::SOME;
        }
        if (!helper::manages_any_course()) {
            return self::NONE;
        }
        return $kind === 'courses' && self::holds_everywhere(self::EVERY_COURSE) ? self::ALL : self::SOME;
    }

    /**
     * The word of every kind, for the current user.
     *
     * @return array Kind => NONE, SOME or ALL.
     */
    public static function all(): array {
        return array_combine(self::KINDS, array_map(self::of(...), self::KINDS));
    }

    /**
     * Whether the current user holds capabilities at the site, and no role refuses one of them anywhere below.
     *
     * @param array $capabilities The capabilities.
     * @return bool
     */
    private static function holds_everywhere(array $capabilities): bool {
        return has_all_capabilities($capabilities, \core\context\system::instance())
            && !helper::is_refused_somewhere($capabilities);
    }
}
