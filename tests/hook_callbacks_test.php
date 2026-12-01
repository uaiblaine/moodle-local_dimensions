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

use core\hook\output\before_footer_html_generation;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Tests for the plugin's hook callbacks while the site is being installed or upgraded.
 *
 * Core dispatches the footer hook from the web installer's own pages, before the config table
 * exists: a single get_config() there throws and the installer stops. The callback must reach
 * no table at all in that state, which is why these tests count queries rather than look at the
 * output.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(hook_callbacks::class)]
final class hook_callbacks_test extends \advanced_testcase {
    /**
     * Put the site where the footer callback reads configuration and provisions fields.
     *
     * The two set_config() calls also purge the config cache of both plugins, so the callback's
     * next get_config() of either goes to the database and the query counter sees it.
     *
     * @return before_footer_html_generation A hook for a page of the site.
     */
    private function armed_hook(): before_footer_html_generation {
        global $PAGE, $SESSION;

        $this->resetAfterTest();
        $this->setAdminUser();
        set_config('enabled', 1, 'core_competency');
        set_config('enablereturnbutton', 1, 'local_dimensions');
        unset($SESSION->local_dimensions_fields_ensured);

        $PAGE->set_url('/');
        return new before_footer_html_generation($PAGE->get_renderer('core'));
    }

    /**
     * Control: on a running site the same setup reads the database and provisions the fields.
     *
     * Without this, the tests below could pass because the counter saw nothing or the
     * provisioning was off for another reason.
     *
     * @return void
     */
    public function test_a_running_site_reads_configuration(): void {
        global $DB, $SESSION;

        $hook = $this->armed_hook();
        $this->assertFalse(during_initial_install());

        $before = $DB->perf_get_queries();
        hook_callbacks::before_footer_html_generation($hook);

        $this->assertGreaterThan($before, $DB->perf_get_queries());
        $this->assertNotEmpty($SESSION->local_dimensions_fields_ensured ?? null);
    }

    /**
     * The two states in which the callback must not touch the database.
     *
     * @return array Each case: the $CFG property to change and the value to give it, null to unset it.
     */
    public static function site_not_ready_provider(): array {
        return [
            'initial install (no config table yet)' => ['rolesactive', null],
            'upgrade running' => ['upgraderunning', time()],
        ];
    }

    /**
     * While the site is installed or upgraded, the callback returns before any query.
     *
     * @param string $property The $CFG property that puts the site in that state.
     * @param int|null $value Its value, null to unset it.
     * @return void
     */
    #[DataProvider('site_not_ready_provider')]
    public function test_nothing_runs_while_the_site_is_not_ready(string $property, ?int $value): void {
        global $CFG, $DB, $SESSION;

        $hook = $this->armed_hook();
        if ($value === null) {
            unset($CFG->{$property});
        } else {
            $CFG->{$property} = $value;
        }

        $before = $DB->perf_get_queries();
        hook_callbacks::before_footer_html_generation($hook);

        $this->assertSame($before, $DB->perf_get_queries());
        $this->assertEmpty($SESSION->local_dimensions_fields_ensured ?? null);
        $this->assertSame('', $hook->get_output());
    }
}
