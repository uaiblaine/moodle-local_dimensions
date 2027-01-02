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

/**
 * A database driver on which a fiber stops right before each statement on one table and before each commit; outside a fiber it is
 * the driver it extends.
 *
 * Every reading of core's goes through the two functions that read here, and every write through one of the others.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
trait stopping_database {
    /** @var string The table, as a statement names it. */
    public string $stopat = '';

    /** @var bool Whether a transaction is one; not where two fibers share the connection. */
    public bool $transacts = true;

    /**
     * Stop before a statement on the table.
     *
     * @param string $sql The statement, or the table's name in braces.
     * @param string $what What the fiber says: read, write or commit.
     * @return void
     */
    private function stop(string $sql, string $what): void {
        if (\Fiber::getCurrent() && str_contains($sql, $this->stopat)) {
            \Fiber::suspend($what);
        }
    }

    /**
     * Read, after a stop.
     *
     * @param string $sql The statement.
     * @param array|null $params Its parameters.
     * @param int $limitfrom How many rows to skip.
     * @param int $limitnum The most rows, 0 for all.
     * @return array
     */
    #[\Override]
    public function get_records_sql($sql, ?array $params = null, $limitfrom = 0, $limitnum = 0) {
        $this->stop($sql, 'read');
        return parent::get_records_sql($sql, $params, $limitfrom, $limitnum);
    }

    /**
     * Read one by one, after a stop.
     *
     * @param string $sql The statement.
     * @param array|null $params Its parameters.
     * @param int $limitfrom How many rows to skip.
     * @param int $limitnum The most rows, 0 for all.
     * @return \moodle_recordset
     */
    #[\Override]
    public function get_recordset_sql($sql, ?array $params = null, $limitfrom = 0, $limitnum = 0) {
        $this->stop($sql, 'read');
        return parent::get_recordset_sql($sql, $params, $limitfrom, $limitnum);
    }

    /**
     * Write, after a stop.
     *
     * @param string $sql The statement.
     * @param array|null $params Its parameters.
     * @return bool
     */
    #[\Override]
    public function execute($sql, ?array $params = null) {
        $this->stop($sql, 'write');
        return parent::execute($sql, $params);
    }

    /**
     * Add a row, after a stop.
     *
     * @param string $table The table.
     * @param array|null $params Its parameters.
     * @param bool $returnid Whether the id is given back.
     * @param bool $bulk Whether more follow.
     * @param bool $customsequence Whether the id is given.
     * @return bool|int
     */
    #[\Override]
    public function insert_record_raw($table, $params, $returnid = true, $bulk = false, $customsequence = false) {
        $this->stop('{' . $table . '}', 'write');
        return parent::insert_record_raw($table, $params, $returnid, $bulk, $customsequence);
    }

    /**
     * Change a row, after a stop.
     *
     * @param string $table The table.
     * @param array|null $params Its parameters.
     * @param bool $bulk Whether more follow.
     * @return bool
     */
    #[\Override]
    public function update_record_raw($table, $params, $bulk = false) {
        $this->stop('{' . $table . '}', 'write');
        return parent::update_record_raw($table, $params, $bulk);
    }

    /**
     * Delete rows, after a stop.
     *
     * @param string $table The table.
     * @param string $select The condition.
     * @param array|null $params Its parameters.
     * @return bool
     */
    #[\Override]
    public function delete_records_select($table, $select, ?array $params = null) {
        $this->stop('{' . $table . '}', 'write');
        return parent::delete_records_select($table, $select, $params);
    }

    /**
     * A transaction, or what stands for one where two fibers share the connection: theirs would be one inside the other.
     *
     * @return \moodle_transaction
     */
    #[\Override]
    public function start_delegated_transaction() {
        return $this->transacts ? parent::start_delegated_transaction() : new \moodle_transaction($this);
    }

    /**
     * End a transaction, after a stop.
     *
     * @param \moodle_transaction $transaction The transaction.
     * @return void
     */
    #[\Override]
    public function commit_delegated_transaction(\moodle_transaction $transaction) {
        $this->stop($this->stopat, 'commit');
        $this->transacts ? parent::commit_delegated_transaction($transaction) : $transaction->dispose();
    }

    /**
     * Take a transaction back, and throw what ended it.
     *
     * @param \moodle_transaction $transaction The transaction.
     * @param \Throwable $e What ends it.
     * @return void
     */
    #[\Override]
    public function rollback_delegated_transaction(\moodle_transaction $transaction, $e) {
        if ($this->transacts) {
            parent::rollback_delegated_transaction($transaction, $e);
        }
        $transaction->dispose();
        throw $e;
    }
}
