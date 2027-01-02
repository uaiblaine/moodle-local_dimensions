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

use basic_testcase;
use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * The hub v2 canvas arrives in one file, and that file is fresh.
 *
 * Core's grunt regenerates the per-file outputs and CI fails on a diff, so those cannot go
 * stale unnoticed; the bundle is written by a build step outside core's grunt, which core's
 * check cannot see. The manifest that step writes beside the bundle - the SHA-1 of every
 * source - is what this test recomputes, so a source edited without a rebundle fails here. The
 * vendored React Flow module (js/esm/vendor/xyflow) is inlined too but is not a source: it is
 * rebuilt by hand (its README), never by the bundle step, so the manifest does not list it.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class bundle_test extends basic_testcase {
    /** @var string The plugin's root. */
    private const ROOT = __DIR__ . '/..';

    /** @var string What to do when the build is stale. */
    private const REBUILD = 'rebuild js/esm/build (the per-file outputs, and the bundle that js/esm/bundle.json names '
        . 'with its manifest) and commit it';

    /**
     * The marker names a bundle for each tab, its entry and its output.
     *
     * @return void
     */
    public function test_the_marker_names_a_bundle_for_each_tab(): void {
        $marker = json_decode((string) file_get_contents(self::ROOT . '/js/esm/bundle.json'), true);

        $this->assertSame([
            'entry' => 'src/hubv2/Hub.tsx',
            'outfile' => 'build/bundle.js',
            'others' => [['entry' => 'src/plans/PlansHub.tsx', 'outfile' => 'build/plans/bundle.js']],
        ], $marker);
        foreach (['bundle.js', 'bundle.js.map', 'plans/bundle.js', 'plans/bundle.js.map'] as $output) {
            $this->assertFileExists(self::ROOT . '/js/esm/build/' . $output);
        }
    }

    /**
     * Every source is in the manifest with the hash of the file on disk, and nothing else is.
     *
     * A source edited without a rebundle differs; a source added without one is missing; a
     * source deleted without one is listed for nothing. All three are the same finding: the
     * bundle the page loads was built from other sources than these.
     *
     * @return void
     */
    public function test_the_bundle_is_as_fresh_as_the_sources(): void {
        $manifest = json_decode((string) file_get_contents(self::ROOT . '/js/esm/build/bundle.manifest.json'), true);
        $this->assertIsArray($manifest, 'no manifest beside the bundle: ' . self::REBUILD);
        $this->assertSame('src/hubv2/Hub.tsx', $manifest['entry'] ?? null);
        $this->assertSame('src/plans/PlansHub.tsx', $manifest['others'][0]['entry'] ?? null);

        $ondisk = [];
        $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(self::ROOT . '/js/esm/src'));
        foreach ($iterator as $file) {
            if (!$file->isFile() || !preg_match('/\.tsx?$/', $file->getFilename())) {
                continue;
            }
            $relative = 'src/' . str_replace('\\', '/', substr($file->getPathname(), strlen(self::ROOT . '/js/esm/src/')));
            $ondisk[$relative] = sha1_file($file->getPathname());
        }
        ksort($ondisk);
        // Vacuity guard: the sources were read at all.
        $this->assertGreaterThan(10, count($ondisk), 'js/esm/src holds fewer sources than the canvas has');

        $listed = $manifest['sources'] ?? [];
        ksort($listed);
        $this->assertSame(
            array_keys($ondisk),
            array_keys($listed),
            'the manifest does not list exactly the sources on disk: ' . self::REBUILD
        );
        foreach ($ondisk as $relative => $hash) {
            $this->assertSame(
                $hash,
                $listed[$relative],
                "{$relative} was edited after the bundle was built: " . self::REBUILD
            );
        }
    }

    /**
     * The bundle carries the vendored React Flow release the vendor directory holds.
     *
     * The vendored module is not a source of the manifest, so its version is compared by its banner,
     * which esbuild keeps as a legal comment: a rebuilt vendor file without a rebundle differs here.
     *
     * @return void
     */
    public function test_the_bundle_inlines_the_vendored_library(): void {
        $vendor = (string) file_get_contents(self::ROOT . '/js/esm/vendor/xyflow/xyflow.js');
        $this->assertSame(1, preg_match('~^/\*! (@xyflow/react [0-9.]+)~', $vendor, $m), 'the vendored module lost its banner');
        $bundle = (string) file_get_contents(self::ROOT . '/js/esm/build/bundle.js');
        $this->assertStringContainsString($m[1], $bundle, 'the bundle does not inline ' . $m[1] . ': ' . self::REBUILD);
    }

    /**
     * The Learning plans tab, which has no map, loads neither the library nor the Competencies tab's workspace.
     *
     * @return void
     */
    public function test_the_learning_plans_tab_loads_its_own_part_only(): void {
        $own = (string) file_get_contents(self::ROOT . '/js/esm/build/plans/bundle.js');
        // The control: it is the tab's bundle, and the words looked for are told in the other one.
        $this->assertStringContainsString('local_dimensions:plans-changed', $own);
        $other = (string) file_get_contents(self::ROOT . '/js/esm/build/bundle.js');
        foreach (['@xyflow/react', 'react-flow__pane'] as $library) {
            $this->assertStringContainsString($library, $other);
            $this->assertStringNotContainsString($library, $own);
        }
        $this->assertStringNotContainsString('local_dimensions:plans-changed', $other);
    }

    /**
     * No source is named like a bundle: core's per-file task would overwrite it by name.
     *
     * @return void
     */
    public function test_no_source_is_named_after_the_bundle(): void {
        foreach (['bundle.ts', 'bundle.tsx', 'plans/bundle.ts', 'plans/bundle.tsx'] as $name) {
            $this->assertFileDoesNotExist(
                self::ROOT . '/js/esm/src/' . $name,
                "js/esm/src/{$name} would be compiled over the bundle of its name by core's build"
            );
        }
    }

    /**
     * The templates of the hub's two tabs mount each its own bundle. The one per-file
     * module a template names is the colour fields', a root of its own in forms that are drawn without the workspace, and it is
     * built.
     *
     * @return void
     */
    public function test_the_templates_mount_the_bundles_and_the_colour_fields(): void {
        $tab = (string) file_get_contents(self::ROOT . '/templates/central/structure.mustache');
        $this->assertStringContainsString('data-react-component="@moodle/lms/local_dimensions/bundle"', $tab);
        $this->assertFileDoesNotExist(self::ROOT . '/templates/hubv2.mustache');

        $mounted = [];
        $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator(self::ROOT . '/templates'));
        foreach ($iterator as $template) {
            if (!$template->isFile() || $template->getExtension() !== 'mustache') {
                continue;
            }
            $contents = (string) file_get_contents($template->getPathname());
            preg_match_all('/@moodle\/lms\/local_dimensions\/([A-Za-z0-9_\/]+)/', $contents, $matches);
            foreach ($matches[1] as $module) {
                $mounted[$template->getFilename()] = $module;
                $this->assertFileExists(self::ROOT . "/js/esm/build/{$module}.js", $template->getFilename() . " mounts {$module}");
            }
        }
        ksort($mounted);
        $this->assertSame(
            [
                'colour_fields.mustache' => 'hubv2/ColourFields',
                'plans.mustache' => 'plans/bundle',
                'structure.mustache' => 'bundle',
            ],
            $mounted,
            'a template mounts a module a bundle holds, or one nobody decided on'
        );
    }
}
