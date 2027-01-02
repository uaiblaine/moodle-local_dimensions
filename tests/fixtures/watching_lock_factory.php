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

use core\lock\lock;

/**
 * A lock factory that grants every key and writes down when each was taken and given back, and whether a transaction was open.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class watching_lock_factory implements \core\lock\lock_factory {
    /** @var string[] What happened to each key, in order. */
    public static array $said = [];

    /**
     * Nothing to set up.
     *
     * @param string $type The lock type.
     */
    public function __construct($type) {
    }

    /**
     * Waiting is supported.
     *
     * @return bool
     */
    public function supports_timeout() {
        return true;
    }

    /**
     * Locks would be released with the process.
     *
     * @return bool
     */
    public function supports_auto_release() {
        return true;
    }

    /**
     * Always available, so lock_config hands it out.
     *
     * @return bool
     */
    public function is_available() {
        return true;
    }

    /**
     * Grant a key.
     *
     * @param string $resource The resource.
     * @param int $timeout The wait.
     * @param int $maxlifetime The lifetime.
     * @return lock
     */
    public function get_lock($resource, $timeout, $maxlifetime = 86400) {
        self::say("{$resource} taken");
        return new lock($resource, $this);
    }

    /**
     * Take a key back.
     *
     * @param lock $lock The lock.
     * @return bool
     */
    public function release_lock(lock $lock) {
        self::say("{$lock->get_key()} released");
        return true;
    }

    /**
     * Write down what happened.
     *
     * @param string $what What happened.
     * @return void
     */
    private static function say(string $what): void {
        global $DB;
        self::$said[] = $what . ($DB->is_transaction_started() ? ' in a transaction' : '');
    }
}
