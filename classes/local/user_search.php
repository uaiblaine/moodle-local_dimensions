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
 * The search of people behind the hub's pickers: a page of active accounts, by name and by what identity fields the viewer may see.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;
use local_dimensions\helper;

/**
 * One page of the active accounts a text matches.
 *
 * It checks no capability: each service asks its own before it, and narrows the accounts to those it may offer.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class user_search {
    /** @var int Hard cap on the page size. */
    const MAX_LIMIT = 100;

    /**
     * The user table columns core offers as identity fields (showuseridentity in admin/settings/users.php).
     *
     * The only column names this search ever puts into SQL: showuseridentity is free text in config.php,
     * so a listed name outside this set (password, lastip) is dropped rather than selected and shown.
     *
     * @var array
     */
    const IDENTITY_COLUMNS = [
        'username', 'idnumber', 'email', 'phone1', 'phone2', 'department', 'institution', 'city', 'country',
    ];

    /**
     * Search the active, confirmed accounts, the guest's left out.
     *
     * Matches the query against the user's full name and against the identity fields the viewer
     * may see, which are then returned in identity for the suggestion label.
     *
     * @param \context $context Where the viewer's right to identity fields is asked.
     * @param string $query Search text.
     * @param int $limitfrom Offset.
     * @param int $limitnum Page size, 25 for none.
     * @param string $condition What else an account has to meet, over the alias u; empty for nothing.
     * @param array $conditionparams The named parameters of the condition.
     * @return array Keys: items (list of {id, fullname, identity}), total (int, one above the last row of the
     *     page when more users match, not how many do).
     */
    public static function page(
        \context $context,
        string $query,
        int $limitfrom,
        int $limitnum,
        string $condition = '',
        array $conditionparams = []
    ): array {
        global $CFG, $DB;

        $limitfrom = max(0, $limitfrom);
        $limitnum = $limitnum > 0 ? min($limitnum, self::MAX_LIMIT) : 25;

        /* Core's identity rule: nothing without moodle/site:viewuseridentity, then only the fields
           listed in showuseridentity (default: email alone) and not hidden by hiddenuserfields. A
           field is searched only when it is also shown, or the search would confirm a username or ID
           number the caller may not see. Custom profile fields are left out, as in tool_lp's user
           search (MDL-70456). */
        $identityfields = array_values(array_intersect(
            \core_user\fields::get_identity_fields($context, false),
            self::IDENTITY_COLUMNS
        ));

        $where = 'u.deleted = 0 AND u.suspended = 0 AND u.confirmed = 1 AND u.id <> :guestid';
        $sqlparams = ['guestid' => (int) $CFG->siteguest] + $conditionparams;
        if ($condition !== '') {
            $where .= " AND $condition";
        }

        if ($query !== '') {
            $fullname = $DB->sql_fullname('u.firstname', 'u.lastname');
            $likes = [helper::sql_like_ai($fullname, ':q1')];
            $likevalue = '%' . $DB->sql_like_escape($query) . '%';
            $sqlparams['q1'] = $likevalue;
            foreach ($identityfields as $index => $field) {
                // One placeholder per field: a named placeholder may appear only once per statement.
                $likes[] = helper::sql_like_ai('u.' . $field, ':qf' . $index);
                $sqlparams['qf' . $index] = $likevalue;
            }
            $where .= ' AND (' . implode(' OR ', $likes) . ')';
        }

        $namefields = \core_user\fields::for_name()->get_sql('u', false, '', '', false)->selects;
        $identityselects = '';
        foreach ($identityfields as $field) {
            $identityselects .= ', u.' . $field;
        }
        /* One row more than the page says whether others follow, which is all the picker asks of the total: no index
           helps a "contains" search, so counting every match would read the user table a second time. */
        $records = $DB->get_records_sql(
            "SELECT u.id, $namefields $identityselects
               FROM {user} u
              WHERE $where
           ORDER BY u.lastname ASC, u.firstname ASC, u.id ASC",
            $sqlparams,
            $limitfrom,
            $limitnum + 1
        );
        $total = $limitfrom + count($records);

        $items = [];
        foreach (array_slice($records, 0, $limitnum) as $record) {
            $identity = [];
            foreach ($identityfields as $field) {
                $value = (string) ($record->$field ?? '');
                if ($value !== '') {
                    $identity[] = $value;
                }
            }
            $items[] = [
                'id' => (int) $record->id,
                'fullname' => fullname($record),
                'identity' => implode(', ', $identity),
            ];
        }

        return ['items' => $items, 'total' => $total];
    }

    /**
     * The return structure of a service that answers with a page.
     *
     * @return external_single_structure
     */
    public static function returns(): external_single_structure {
        return new external_single_structure([
            'items' => new external_multiple_structure(new external_single_structure([
                'id' => new external_value(PARAM_INT, 'User id'),
                'fullname' => new external_value(PARAM_RAW, 'User full name'),
                'identity' => new external_value(PARAM_RAW, 'Identity fields shown next to the name (may be empty)'),
            ])),
            'total' => new external_value(PARAM_INT, 'Matches up to the end of the page, one more when others follow'),
        ]);
    }
}
