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
 * A lock factory between the fibers of one test, each standing in for a request: whoever asks for a key another fiber holds
 * waits, by suspending, until that one is given back.
 *
 * Core's own factories are re-entrant within one process, so two fibers would both be granted the lock.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class fiber_lock_factory implements \core\lock\lock_factory {
    /** @var string What a fiber says as it waits for a lock. */
    public const WAITS = 'lock';

    /** @var bool[] The keys held. */
    private static array $held = [];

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
     * Grant a key once it is free.
     *
     * @param string $resource The resource.
     * @param int $timeout The wait, which here has no end.
     * @param int $maxlifetime The lifetime.
     * @return lock
     */
    public function get_lock($resource, $timeout, $maxlifetime = 86400) {
        while (isset(self::$held[$resource])) {
            \Fiber::suspend(self::WAITS);
        }
        self::$held[$resource] = true;
        return new lock($resource, $this);
    }

    /**
     * Give a key back.
     *
     * @param lock $lock The lock.
     * @return bool
     */
    public function release_lock(lock $lock) {
        unset(self::$held[$lock->get_key()]);
        return true;
    }
}
