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

namespace local_dimensions\fixtures;

use local_dimensions\fiber_lock_factory;

/**
 * Two requests at once, as two fibers: each stops right before every statement on one table, and the test says which goes on.
 *
 * Apart, each has a connection to the database and a transaction of its own, as two requests have, and the fixture must be
 * committed. Two that write one row with no lock between them then wait for each other in the database, where no fiber goes on: the
 * database gives up on that after a second. For those there is one connection, where what one wrote is seen by the other at once.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
trait interleaved_requests {
    /** @var \moodle_database|null The site's own driver, while those that stop are in its place. */
    private ?\moodle_database $sitedatabase = null;

    /** @var \moodle_database[] The driver of each of the two requests. */
    private array $databases = [];

    /**
     * Put drivers that stop in the place of the site's own.
     *
     * @param string $table The table whose statements a fiber stops before, without its prefix.
     * @param bool $apart Whether each request has a connection and transactions of its own.
     * @return void
     */
    private function stop_before(string $table, bool $apart): void {
        global $CFG, $DB;

        $class = get_class($DB);
        $stopping = 'local_dimensions_stopping_' . strtolower(str_replace('\\', '_', $class));
        if (!class_exists($stopping, false)) {
            // The driver's class is known only here: pgsql or mariadb.
            $file = make_request_directory() . "/{$stopping}.php";
            $trait = stopping_database::class;
            file_put_contents($file, "<?php\nclass {$stopping} extends \\{$class} {\n    use \\{$trait};\n}\n");
            require_once($file);
        }
        foreach ($apart ? [0, 1] : [0] as $request) {
            $database = new $stopping();
            $database->connect($CFG->dbhost, $CFG->dbuser, $CFG->dbpass, $CFG->dbname, $CFG->prefix, $CFG->dboptions);
            $database->stopat = '{' . $table . '}';
            $database->transacts = $apart;
            $database->execute($database->get_dbfamily() === 'postgres'
                ? "SET lock_timeout = '1s'"
                : 'SET SESSION innodb_lock_wait_timeout = 1');
            $this->databases[$request] = $database;
        }
        $this->databases[1] ??= $this->databases[0];
        $this->sitedatabase = $DB;
        $DB = $this->databases[0];
    }

    /**
     * Give the site its own driver back.
     *
     * @return void
     */
    private function stop_no_more(): void {
        global $DB;
        if ($this->sitedatabase) {
            $DB = $this->sitedatabase;
            $this->sitedatabase = null;
            foreach ($this->databases as $database) {
                $database->dispose();
            }
            $this->databases = [];
        }
    }

    /**
     * Run two requests, the second of them whole in the middle of the first: the first goes on to its given stop, the second as far
     * as it can, then the first to its end, and the second to its own.
     *
     * @param \Closure $first The request that begins.
     * @param \Closure $second The one that comes in between.
     * @param int $stop After how many statements on the table the second comes.
     * @return bool Whether the first had not ended by then, so that the two did meet.
     * @throws \dml_exception When one waits in the database for a row the other holds.
     */
    private function interleave(\Closure $first, \Closure $second, int $stop): bool {
        $requests = [new \Fiber($first), new \Fiber($second)];
        $go = function (int $which) use ($requests): mixed {
            global $DB;
            $DB = $this->databases[$which];
            return $requests[$which]->isStarted() ? $requests[$which]->resume() : $requests[$which]->start();
        };
        $go(0);
        for ($i = 0; $i < $stop && !$requests[0]->isTerminated(); $i++) {
            $go(0);
        }
        $met = !$requests[0]->isTerminated();
        do {
            $said = $go(1);
        } while (!$requests[1]->isTerminated() && $said !== fiber_lock_factory::WAITS);
        foreach ($requests as $which => $request) {
            while (!$request->isTerminated()) {
                $go($which);
            }
        }
        return $met;
    }
}
