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
 * Local Dimensions - Tests for what the hub's design kit says of the classic hub
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * The kit records the hub as it is, with the file behind each claim: whoever changes a dialogue follows its map. A page that
 * leads to a template of the classic hub says that it is gone.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class design_kit_history_test extends \basic_testcase {
    /** @var string[] The templates that went with the classic hub. */
    private const array GONE = ['structure_node', 'structure_footer_actions', 'structure_related_chips', 'competency_usage_modal',
        'frameworks', 'frameworks_row', 'frameworks_footer_actions', 'frameworks_export'];

    /** @var string The version they went in, which every note names. */
    private const string SINCE = '2026100572';

    /**
     * Every page of the kit that names a template of the classic hub has the note: a map at its own head, a card or a screen in
     * the kit's README.
     *
     * Change that must make it fail: take the note out of docs/design-kit/maps/mod-links.md.
     *
     * @return void
     */
    public function test_what_names_the_classic_hub_says_that_it_is_gone(): void {
        $root = __DIR__ . '/../../';
        $kit = $root . 'docs/design-kit/';
        if (!is_dir($kit)) {
            $this->markTestSkipped('A package of the plugin has no docs.');
        }
        foreach (self::GONE as $template) {
            $this->assertFileDoesNotExist("{$root}templates/central/{$template}.mustache");
        }
        $readme = (string) file_get_contents($kit . 'README.md');
        $this->assertSame(1, preg_match('/^\*\*Since \x60' . self::SINCE . '\x60.*?\n\n/ms', $readme, $note));
        $names = '/(?<![\w-])(?:' . implode('|', self::GONE) . ')\.mustache/';
        $naming = [];
        $silent = [];
        foreach (array_merge(glob($kit . '*.html'), glob($kit . 'screens/*.html'), glob($kit . 'maps/*.md')) as $file) {
            $text = (string) file_get_contents($file);
            if (!preg_match($names, $text)) {
                continue;
            }
            $page = substr($file, strlen($kit));
            $naming[] = $page;
            $said = str_ends_with($page, '.md')
                ? str_contains(implode("\n", array_slice(explode("\n", $text), 0, 6)), self::SINCE)
                : str_contains($note[0], "`{$page}`");
            if (!$said) {
                $silent[] = $page;
            }
        }
        $this->assertContains('maps/mod-links.md', $naming, 'Control: the pages were read');
        $this->assertContains('sticky-footer.html', $naming, 'Control: the cards were read');
        $this->assertSame([], $silent);
    }
}
