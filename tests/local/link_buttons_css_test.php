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
 * Local Dimensions - Tests for the plugin's link buttons
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

/**
 * The plugin's own link buttons carry no underline, at rest or hovered, in either colour mode: the last rule of
 * styles.css lists them, outweighs Bootstrap's hover and the weight of Moodle 5.3.1+'s dark-mode underline of a
 * region's links, and every btn-link the plugin's markup draws is in that list. "Clear all" of the filter line follows
 * the same decision.
 *
 * They are actions standing on their own, never a link inside prose: WCAG 1.4.1 asks a cue other than colour only of
 * the latter, so the pointer changes their ink instead, and the focus ring marks the keyboard.
 *
 * Test metadata stays in docblocks while 405 is supported (moodle-cs cannot see attributes there).
 *
 * @package   local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @coversNothing
 */
final class link_buttons_css_test extends \advanced_testcase {
    /** @var string The two ids every page's content sits under. */
    private const PAGE = '#page-wrapper #page';

    /**
     * What tells each kind of link button apart, and the selector of the list that covers it: a class of its own
     * found on the line, or the file the line is in, whose region holds the control.
     *
     * @return array [line markers, path markers], each marker => selector.
     */
    private static function covered(): array {
        return [
            [
                'local-dimensions-central-chip-remove' => self::PAGE . ' .local-dimensions-central-chip-remove',
                'local-dimensions-central-plan-drag' => self::PAGE . ' .local-dimensions-central-plan-drag',
                'local-dimensions-central-structure-node-toggle' => self::PAGE
                    . ' .local-dimensions-central-structure-node-toggle',
                // An action drawn with text-decoration-none (an !important utility) has no underline already.
                'text-decoration-none' => 'text-decoration-none',
            ],
            [
                'central/competency_links' => '.modal .local-dimensions-central-links .btn-link',
                'central/related_competencies' => '.modal .local-dimensions-central-related .btn-link',
                'central/competency_tree_browser' => '.modal .local-dimensions-cb-scroll .btn-link',
                'central/enrol_methods' => self::PAGE . ' .local-dimensions-enrol .btn-link',
                'central/frameworks.js' => '.modal .local-dimensions-modal-footer-links .btn-link',
                'central/participants_manager' => '.modal .local-dimensions-modal-footer-links .btn-link',
            ],
        ];
    }

    /**
     * The stylesheet, comments removed.
     *
     * @return string
     */
    private function css(): string {
        $css = (string) file_get_contents(dirname(__DIR__, 2) . '/styles.css');

        return (string) preg_replace('#/\*.*?\*/#s', '', $css);
    }

    /**
     * The rule's selector list and its body, and the hover rule's, from the last rules of styles.css.
     *
     * @return array [selectors, rest body, hover selectors, hover body].
     */
    private function rule(): array {
        $pattern = '~\n(' . preg_quote(self::PAGE, '~') . ' \.local-dimensions-central-chip-remove,\n[^{]*)\{\n([^}]*)\}\n+'
            . '(' . preg_quote(self::PAGE, '~') . ' \.local-dimensions-central-chip-remove:hover,\n[^{]*)\{\n([^}]*)\}\s*$~';
        $this->assertSame(1, preg_match($pattern, $this->css(), $match), 'The link buttons\' rules end styles.css.');
        $selectors = array_map('trim', explode(",\n", trim($match[1])));
        $hovers = array_map('trim', explode(",\n", trim($match[3])));

        return [$selectors, trim($match[2]), $hovers, trim($match[4])];
    }

    /**
     * Every .btn-link the plugin's templates and client code draw is one of the kinds the rule lists.
     *
     * Changes that must make it fail: a kind taken out of the rule's list; a new btn-link in a region the list does
     * not name.
     *
     * @return void
     */
    public function test_every_link_button_the_plugin_draws_is_in_the_list(): void {
        [$selectors] = $this->rule();
        [$byline, $bypath] = self::covered();
        $root = dirname(__DIR__, 2);
        $files = [];
        foreach (['templates', 'amd/src', 'classes'] as $dir) {
            $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($root . '/' . $dir));
            foreach ($iterator as $file) {
                if ($file->isFile() && preg_match('~\.(mustache|js|php)$~', $file->getFilename())) {
                    $files[] = $file->getPathname();
                }
            }
        }
        $found = 0;
        foreach ($files as $path) {
            $relative = substr($path, strlen($root) + 1);
            foreach (file($path) as $number => $line) {
                if (!preg_match('~class(?:Name)?(?:=["{]|\s*=\s*[\'\x60])[^"\'\x60]*\bbtn-link\b~', $line)) {
                    continue;
                }
                $found++;
                $where = $relative . ':' . ($number + 1);
                $kinds = array_filter($byline, fn(string $marker): bool => str_contains($line, $marker), ARRAY_FILTER_USE_KEY);
                if (!$kinds) {
                    $kinds = array_filter(
                        $bypath,
                        fn(string $marker): bool => str_contains($relative, $marker),
                        ARRAY_FILTER_USE_KEY
                    );
                }
                $this->assertCount(1, array_unique($kinds), "{$where} draws a btn-link the link buttons' rule does not list.");
                $selector = reset($kinds);
                if ($selector !== 'text-decoration-none') {
                    $this->assertContains($selector, $selectors, "{$where}: its kind's selector is in the rule.");
                }
            }
        }
        $this->assertGreaterThanOrEqual(15, $found, 'Precondition: the scan finds the btn-links the plugin draws today.');
    }

    /**
     * The rule takes the underline off at rest and hovered and changes the ink on hover; each selector under #page
     * outweighs the weight of Moodle 5.3.1+'s dark-mode underline, each one in a dialogue hangs from .modal, and every
     * hover outweighs Bootstrap's .btn-link:hover.
     *
     * Changes that must make it fail: the second id dropped from a page selector; the underline back on hover; a
     * hover selector missing for a listed kind; the hover colour dropped.
     *
     * @return void
     */
    public function test_the_rule_outweighs_core_and_bootstrap(): void {
        [$selectors, $rest, $hovers, $hover] = $this->rule();
        $this->assertSame('text-decoration: none;', $rest);
        $this->assertSame(
            "color: var(--local-dimensions-accent-hover);\n    text-decoration: none;",
            $hover,
            'A link button changes its ink on hover and stays without an underline.'
        );
        $this->assertStringNotContainsString('underline', $rest . $hover);

        $expected = [];
        foreach ($selectors as $selector) {
            $expected[] = $selector . ':hover';
            $expected[] = $selector . ':focus';
        }
        $this->assertSame($expected, $hovers, 'Every listed kind has its hover and focus selector, in the same order.');

        $cores = $this->cores_dark_underline('#region-main');
        $bootstrap = self::specificity('.btn-link:hover');
        $this->assertSame([0, 2, 0], $bootstrap, 'Bootstrap\'s hover underline of a .btn-link.');
        $page = 0;
        $modal = 0;
        foreach ($selectors as $selector) {
            if (str_starts_with($selector, self::PAGE . ' ')) {
                $page++;
                $this->assertGreaterThan(0, self::specificity($selector) <=> $cores, "{$selector} outweighs core's underline.");
            } else {
                $modal++;
                $this->assertStringStartsWith('.modal ', $selector, 'A selector outside #page is a dialogue\'s.');
            }
            $this->assertGreaterThan(
                0,
                self::specificity($selector . ':hover') <=> $bootstrap,
                "{$selector} outweighs the hover."
            );
        }
        $this->assertSame(4, $page, 'Precondition: the four selectors under #page.');
        $this->assertSame(4, $modal, 'Precondition: the four selectors of a dialogue.');
    }

    /**
     * "Clear all" of the filter line has no underline at rest or hovered, is ink at rest and brand ink hovered, and is
     * a plain button: no .btn-link, which core's dark-mode underline and Bootstrap's hover would reach.
     *
     * Changes that must make it fail: the underline back at rest; the underline or another colour back on hover; the
     * template drawing it as a .btn-link.
     *
     * @return void
     */
    public function test_clear_all_has_no_underline_and_changes_its_ink(): void {
        $css = $this->css();
        $this->assertSame(1, preg_match('~\n\.local-dimensions-line-clearall \{\n([^}]*)\}~', $css, $rest));
        $this->assertStringContainsString('color: var(--local-dimensions-ink);', $rest[1]);
        $this->assertStringContainsString('text-decoration: none;', $rest[1]);
        $this->assertStringNotContainsString('underline', $rest[1]);

        $this->assertSame(1, preg_match('~\n\.local-dimensions-line-clearall:hover \{\n([^}]*)\}~', $css, $hover));
        $this->assertSame(
            "color: var(--local-dimensions-brand-ink);\n    text-decoration: none;",
            trim($hover[1]),
            'Hovered, "Clear all" is brand ink and has no underline.'
        );

        $template = (string) file_get_contents(dirname(__DIR__, 2) . '/templates/filter_line.mustache');
        $this->assertSame(
            1,
            preg_match('~<button type="button" class="([^"]*)" data-action="local-dimensions-clear-all"~', $template, $button),
            'Precondition: the template draws "Clear all".'
        );
        $this->assertSame('local-dimensions-line-clearall', $button[1], '"Clear all" is a plain button, no .btn-link.');
    }

    /**
     * A selector's specificity as [ids, classes, elements]: an attribute and a pseudo-class count as a class, a :not()
     * counts as its argument, and the universal selector and the combinators count nothing.
     *
     * The same as in the theme's link_buttons_scss_test: keep the copies in step.
     *
     * @param string $selector One complex selector, no list.
     * @return int[]
     */
    private static function specificity(string $selector): array {
        $total = [0, 0, 0];
        while (preg_match('~:not\(([^()]*)\)~', $selector, $not)) {
            $inner = self::specificity($not[1]);
            foreach ($inner as $i => $count) {
                $total[$i] += $count;
            }
            $selector = str_replace($not[0], ' ', $selector);
        }
        $selector = (string) preg_replace('~\[[^\]]*\]~', ' .attr ', $selector);
        $total[0] += preg_match_all('~#[\w-]+~', $selector);
        $total[1] += preg_match_all('~\.[\w-]+|:(?!:)[\w-]+~', $selector);
        $total[2] += preg_match_all('/(?:^|[\s>+~])([a-z][\w-]*)/i', $selector);

        return $total;
    }

    /**
     * The weight of Moodle 5.3.1+'s dark-mode underline of a region's links: the weight a plugin rule must outweigh
     * wherever that rule reaches the page.
     *
     * Core's rule (theme/boost/scss/moodle/dark.scss of 5.3) underlines the links of #page-header, #region-main and
     * #page-footer. Up to 5.3.1+ of 2026-11-17 it spared every .btn, at (1,6,1); from 5.3.1+ of 2026-12-03 it spares a
     * .btn but a .btn-link, and a .btn-icon, at (1,8,1). This branch's core has no dark mode and no such file, so the
     * weight is computed from the selector of today's 5.3 core rather than read from the core under test: a theme
     * that carries core's rule, and the site's upgrade to 5.3, meet a sheet that already outweighs it.
     *
     * @param string $region The id core's rule names, with its '#'.
     * @return array The three counts of today's selector under that id, ids first: [1, 8, 1].
     */
    private function cores_dark_underline(string $region): array {
        $new = 'a:not(.btn:not(.btn-link)):not(.nav-link):not(.dropdown-item):not(.list-group-item):not(.page-link)'
            . ':not(.btn-icon)';
        $old = 'a:not(.btn):not(.nav-link):not(.dropdown-item):not(.list-group-item):not(.page-link)';
        $this->assertSame([0, 2, 0], self::specificity(':not(.btn:not(.btn-link))'), 'A nested :not() counts its argument.');
        $this->assertSame([1, 6, 1], self::specificity('[data-bs-theme="dark"] ' . $region . ' ' . $old));
        $cores = self::specificity('[data-bs-theme="dark"] ' . $region . ' ' . $new);
        $this->assertSame([1, 8, 1], $cores, 'The helper reads core\'s weight as a browser does.');

        return $cores;
    }
}
