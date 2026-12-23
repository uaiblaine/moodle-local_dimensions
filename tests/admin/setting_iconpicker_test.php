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
 * Tests for the icon picker admin setting.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\admin;

use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The stored value reaches the widget's inputs escaped exactly once.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\admin\setting_iconpicker::class)]
final class setting_iconpicker_test extends \advanced_testcase {
    /**
     * Both inputs carry the value escaped once, never twice.
     *
     * Changes that must make it fail: escape the value in output_html() again (s() or
     * format_string()) before the template's double stashes.
     *
     * @return void
     */
    public function test_value_is_escaped_once(): void {
        global $CFG, $PAGE;
        require_once($CFG->libdir . '/adminlib.php');
        $this->resetAfterTest();
        $this->setAdminUser();
        $PAGE->set_url('/admin/settings.php');
        $PAGE->set_context(\context_system::instance());

        $setting = new setting_iconpicker('local_dimensions/testicon', 'Test icon', '', '');
        $html = $setting->output_html('R&D < Ops');

        $this->assertSame(2, substr_count($html, 'value="R&amp;D &lt; Ops"'), 'Both inputs carry the value escaped once.');
        $this->assertStringNotContainsString('&amp;amp;', $html);
        $this->assertStringNotContainsString('&amp;lt;', $html);
    }

    /**
     * The preview draws the icon of every form a stored value has.
     *
     * The last two are kept by sites that chose the icon while the list came from Boost Union.
     *
     * Changes that must make it fail: stop resolving a "core:" identifier through core's icon map; resolve
     * an identifier by its component instead of by its name.
     *
     * @return void
     */
    public function test_the_preview_draws_every_stored_form(): void {
        global $CFG, $PAGE;
        require_once($CFG->libdir . '/adminlib.php');
        $this->resetAfterTest();
        $this->setAdminUser();
        $PAGE->set_url('/admin/settings.php');
        $PAGE->set_context(\context_system::instance());

        $setting = new setting_iconpicker('local_dimensions/testicon', 'Test icon', '', '');
        $expected = [
            'core:i/checked' => 'fa fa-fw fa-check',
            'fa-star' => 'fa fa-fw fa-star',
            'local_dimensions:fa-address-book' => 'fa fa-fw fa-address-book',
            'local_dimensions:fab-github' => 'fa fa-fw fab fa-github',
            'theme_boost_union:fa-address-book' => 'fa fa-fw fa-address-book',
            'theme_boost_union:fab-github' => 'fa fa-fw fab fa-github',
        ];
        foreach ($expected as $stored => $class) {
            $this->assertStringContainsString('<i class="' . $class . ' fa-lg"', $setting->output_html($stored), $stored);
        }
    }
}
