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
 * Every AMD module of the plugin is asked for by something else of it: a dialogue whose place a window of the workspace took
 * leaves with it.
 *
 * A module is named whole wherever it is asked for: by another's import, by js_call_amd(), by a template's script, as the source
 * of an autocomplete, or in the workspace's one door to such modules (js/esm/src/hubv2/amd.ts). Its own file and comments do not
 * count.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class every_module_has_a_caller_test extends \basic_testcase {
    /**
     * Every file under a directory.
     *
     * @param string $directory The directory.
     * @return \Iterator
     */
    private function files_under(string $directory): \Iterator {
        $files = new \RecursiveDirectoryIterator($directory, \FilesystemIterator::SKIP_DOTS);
        return new \RecursiveIteratorIterator($files);
    }

    /**
     * The plugin's code without its comments, by path.
     *
     * @return string[]
     */
    private function sources(): array {
        $root = dirname(__DIR__, 2);
        $sources = [];
        foreach (['', '/amd/src', '/classes', '/templates', '/js/esm/src'] as $directory) {
            $files = $directory === '' ? new \DirectoryIterator($root) : $this->files_under($root . $directory);
            foreach ($files as $file) {
                if (in_array($file->getExtension(), ['php', 'js', 'ts', 'tsx', 'mustache'], true)) {
                    $sources[$file->getPathname()] = preg_replace(
                        ['~/\*.*?\*/~s', '~^\s*//.*$~m', '~\{\{!.*?\}\}~s'],
                        '',
                        file_get_contents($file->getPathname())
                    );
                }
            }
        }
        return $sources;
    }

    /**
     * The modules nobody asks for.
     *
     * @param string[] $modules Their names, by their files.
     * @return string[] Names.
     */
    private function orphans(array $modules): array {
        $sources = $this->sources();
        return array_values(array_filter($modules, static function (string $name) use ($sources, $modules): bool {
            $own = array_search($name, $modules, true);
            foreach ($sources as $path => $source) {
                if ($path !== $own && preg_match('~[\'"]' . preg_quote($name, '~') . '[\'"]~', $source)) {
                    return false;
                }
            }
            return true;
        }));
    }

    /**
     * None is left without a caller; one that is made up is.
     *
     * Change that must make it fail: leave a module behind whose last caller is gone.
     *
     * @return void
     */
    public function test_every_module_has_a_caller(): void {
        $base = dirname(__DIR__, 2) . '/amd/src/';
        $modules = [];
        foreach ($this->files_under($base) as $file) {
            $modules[$file->getPathname()] = 'local_dimensions/' . substr($file->getPathname(), strlen($base), -3);
        }
        $this->assertContains('local_dimensions/central/frameworks', $modules, 'Premise');
        $this->assertSame([], $this->orphans($modules));
        $nobody = 'local_dimensions/central/nobody';
        $this->assertSame([$nobody], $this->orphans(['' => $nobody]), 'Control');
    }

    /**
     * A build is of a module that is there: the one of a module that left would still be served.
     *
     * @return void
     */
    public function test_every_build_has_its_source(): void {
        $base = dirname(__DIR__, 2) . '/amd/build/';
        $lost = [];
        foreach ($this->files_under($base) as $file) {
            $name = preg_replace('/\.min\.js(\.map)?$/', '', substr($file->getPathname(), strlen($base)));
            if (!is_file(dirname(__DIR__, 2) . "/amd/src/{$name}.js")) {
                $lost[] = $name;
            }
        }
        $this->assertSame([], $lost);
    }
}
