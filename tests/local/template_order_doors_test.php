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

use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * Nothing of the plugin's PHP changes a template's competencies but the class that does it under the template's lock, and the two
 * that write a template nobody else has: the import, which takes that lock for one it updates, and the copy.
 *
 * Nor does its JavaScript ask core to: core's services write without that lock, which would then protect nobody.
 *
 * This reads the code, each file of the tree, so a new way in fails until it goes by {@see template_order} or is told here with its
 * reason.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class template_order_doors_test extends \basic_testcase {
    /** @var string[] What writes the rows: core's three functions, its persistent's class and the table by name. */
    private const array WRITES = [
        '/\b(?:add_competency_to_template|remove_competency_from_template|reorder_template_competency)\s*\(/',
        '/\bnew\s+(?:\\\\?core_competency\\\\)?template_competency\b/',
        '/\btemplate_competency::(?:delete_by_templateid|get_records?)\b/',
        '/->(?:insert_record\w*|insert_records|update_record\w*|set_field\w*|delete_records\w*)\(\s*(?:\'competency_templatecomp\''
            . '|\\\\?(?:core_competency\\\\)?template_competency::TABLE)/',
    ];

    /** @var string What the browser could ask of core instead, by the names of core's services. */
    private const string SERVICES = '/\bcore_competency_(?:add_competency_to|remove_competency_from|reorder)_template\w*/';

    /** @var string[] What a browser asks of this plugin in its place, which the scan must find, or it reads nothing. */
    private const array OWN = [
        'local_dimensions_add_template_competencies',
        'local_dimensions_place_template_competency',
        'local_dimensions_remove_template_competencies',
    ];

    /** @var string[] Who may, and by which road. */
    private const array DOORS = [
        'classes/external/duplicate_template.php', // A template nobody has seen yet.
        'classes/local/template_csv_importer.php', // Under the template's lock, or a template it made.
        'classes/local/template_order.php',
    ];

    /**
     * The files that write are the three.
     *
     * @return void
     */
    public function test_a_templates_competencies_are_written_in_one_place(): void {
        $root = dirname(__DIR__, 2);
        $files = array_merge(glob($root . '/*.php'), $this->files(['classes', 'cli', 'db'], ['php']));
        $this->assertGreaterThan(150, count($files), 'The scan must see the plugin');
        $found = [];
        foreach ($files as $file) {
            $code = php_strip_whitespace($file);
            foreach (self::WRITES as $pattern) {
                if (preg_match($pattern, $code)) {
                    $found[substr($file, strlen($root) + 1)] = true;
                }
            }
        }
        $this->assertEqualsCanonicalizing(self::DOORS, array_keys($found));
    }

    /**
     * No file of the browser's names one of core's three services, comments included; each of the plugin's own is named by some.
     *
     * @return void
     */
    public function test_the_browser_asks_core_for_none_of_it(): void {
        $root = dirname(__DIR__, 2);
        $files = $this->files(['amd/src', 'js/esm/src'], ['js', 'ts', 'tsx']);
        $this->assertGreaterThan(250, count($files), 'The scan must see the plugin');
        $asks = [];
        $own = [];
        foreach ($files as $file) {
            $code = file_get_contents($file);
            if (preg_match(self::SERVICES, $code)) {
                $asks[] = substr($file, strlen($root) + 1);
            }
            $own = array_merge($own, array_filter(self::OWN, static fn(string $name): bool => str_contains($code, "'{$name}'")));
        }
        $this->assertSame([], $asks);
        $this->assertEqualsCanonicalizing(self::OWN, array_values(array_unique($own)));
        // The pattern knows each of the three by the name core gives it.
        foreach (['add_competency_to_template', 'remove_competency_from_template', 'reorder_template_competency'] as $name) {
            $this->assertMatchesRegularExpression(self::SERVICES, "'core_competency_{$name}'");
        }
    }

    /**
     * The files of some directories.
     *
     * @param string[] $directories The directories, from the plugin's root.
     * @param string[] $extensions Of which kinds.
     * @return string[] Their paths.
     */
    private function files(array $directories, array $extensions): array {
        $root = dirname(__DIR__, 2);
        $files = [];
        foreach ($directories as $directory) {
            $tree = new \RecursiveDirectoryIterator("{$root}/{$directory}", \FilesystemIterator::SKIP_DOTS);
            foreach (new \RecursiveIteratorIterator($tree) as $file) {
                if (in_array($file->getExtension(), $extensions, true)) {
                    $files[] = $file->getPathname();
                }
            }
        }
        return $files;
    }
}
