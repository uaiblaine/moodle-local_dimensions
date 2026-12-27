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
 * A lock factory that refuses chosen keys, standing in for the locks another process holds.
 *
 * Core's database lock factories are re-entrant within one process, so a test cannot make the
 * code under test wait by taking the lock itself.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions;

/**
 * A lock factory that refuses the keys a test says another process holds, and records the others.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class held_lock_factory implements \core\lock\lock_factory {
    /** @var string[] The keys another process holds. */
    public static array $held = [];

    /** @var \Closure|null What another process does while the caller waits for its next lock; run once. */
    public static ?\Closure $meanwhile = null;

    /** @var string[] The keys granted so far. */
    public static array $taken = [];

    /** @var string[] The keys handed back so far. */
    public static array $released = [];

    /**
     * Nothing to set up.
     *
     * @param string $type The lock type.
     */
    public function __construct($type) {
    }

    /**
     * Waiting is supported, and still ends in a refusal.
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
     * Refuse a key held elsewhere and grant any other.
     *
     * @param string $resource The resource.
     * @param int $timeout The wait.
     * @param int $maxlifetime The lifetime.
     * @return \core\lock\lock|false
     */
    public function get_lock($resource, $timeout, $maxlifetime = 86400) {
        if (in_array($resource, self::$held, true)) {
            return false;
        }
        if ($meanwhile = self::$meanwhile) {
            self::$meanwhile = null;
            $meanwhile();
        }
        self::$taken[] = $resource;
        return new \core\lock\lock($resource, $this);
    }

    /**
     * Release a granted lock.
     *
     * @param \core\lock\lock $lock The lock.
     * @return bool
     */
    public function release_lock(\core\lock\lock $lock) {
        self::$released[] = $lock->get_key();
        return true;
    }
}
