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
 * Contracts between the templates and the stylesheet that no linter reads.
 *
 * The mustache lint validates each template as a document on its own and stylelint reads CSS
 * syntax, so neither sees a rule styling markup that no longer renders, a control with no
 * accessible name, a status region that cannot be announced, or a divider whose touch drag the
 * browser takes over. Each test names the change that must make it fail.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class stylesheet_markup_contract_test extends \basic_testcase {
    /**
     * Absolute path to the plugin root.
     *
     * @return string Plugin directory without a trailing separator.
     */
    private function plugin_root(): string {
        return dirname(__DIR__, 2);
    }

    /**
     * Every template of the plugin.
     *
     * @return array Absolute path => contents with Mustache comments removed.
     */
    private function templates(): array {
        $templates = [];
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($this->plugin_root() . '/templates')
        );
        foreach ($iterator as $file) {
            if (!$file->isFile() || $file->getExtension() !== 'mustache') {
                continue;
            }
            /* The docblocks carry example markup and prose about attributes; only rendered markup counts. */
            $contents = preg_replace('/\{\{!.*?\}\}/s', '', file_get_contents($file->getPathname()));
            $templates[$file->getPathname()] = $contents;
        }
        ksort($templates);
        return $templates;
    }

    /**
     * The rules of styles.css, with comments removed and at-rule wrappers unwrapped.
     *
     * @return array List of arrays with keys selector (whitespace collapsed), body and nested
     *               (true inside an at-rule such as a media query).
     */
    private function rules(): array {
        $css = preg_replace('~/\*.*?\*/~s', '', file_get_contents($this->plugin_root() . '/styles.css'));
        $rules = [];
        $stack = [];
        $start = 0;
        $length = strlen($css);
        for ($i = 0; $i < $length; $i++) {
            if ($css[$i] === '{') {
                $stack[] = [trim(substr($css, $start, $i - $start)), $i];
                $start = $i + 1;
            } else if ($css[$i] === '}') {
                if ($stack) {
                    [$selector, $open] = array_pop($stack);
                    $body = substr($css, $open + 1, $i - $open - 1);
                    if (!str_contains($body, '{')) {
                        $rules[] = [
                            'selector' => trim(preg_replace('/\s+/', ' ', $selector)),
                            'body' => $body,
                            'nested' => count($stack) > 0,
                        ];
                    }
                }
                $start = $i + 1;
            }
        }
        return $rules;
    }

    /**
     * The declarations of one rule body.
     *
     * @param string $body The text between a rule's braces.
     * @return array Lower-case property => trimmed value.
     */
    private function declarations(string $body): array {
        $found = [];
        foreach (explode(';', $body) as $declaration) {
            if (!str_contains($declaration, ':')) {
                continue;
            }
            [$property, $value] = explode(':', $declaration, 2);
            $found[strtolower(trim($property))] = trim($value);
        }
        return $found;
    }

    /**
     * Every opening tag in a template.
     *
     * @param string $markup Template markup.
     * @return array List of arrays with keys tag (lower-case name), attributes (raw text), offset.
     */
    private function tags(string $markup): array {
        preg_match_all(
            '/<([a-zA-Z][a-zA-Z0-9]*)\b((?:[^>"\']|"[^"]*"|\'[^\']*\')*)>/s',
            $markup,
            $matches,
            PREG_SET_ORDER | PREG_OFFSET_CAPTURE
        );
        $tags = [];
        foreach ($matches as $match) {
            $tags[] = [
                'tag' => strtolower($match[1][0]),
                'attributes' => $match[2][0],
                'offset' => $match[0][1],
                'end' => $match[0][1] + strlen($match[0][0]),
            ];
        }
        return $tags;
    }

    /**
     * The value of one attribute in a tag's raw attribute text.
     *
     * @param string $attributes Raw attribute text, as returned by tags().
     * @param string $name Attribute name.
     * @return string|null The value, or null when the attribute is absent.
     */
    private function attribute(string $attributes, string $name): ?string {
        if (preg_match('/(?<![\w-])' . preg_quote($name, '/') . '="([^"]*)"/', $attributes, $m)) {
            return $m[1];
        }
        if (preg_match('/(?<![\w-])' . preg_quote($name, '/') . '(?![\w="-])/', $attributes)) {
            return '';
        }
        return null;
    }

    /**
     * The markup inside the first element carrying a class, up to its matching closing tag.
     *
     * @param string $markup Template markup.
     * @param string $class Class token the element carries.
     * @return string The inner markup, or '' when no such element exists.
     */
    private function inner_markup(string $markup, string $class): string {
        foreach ($this->tags($markup) as $tag) {
            $classes = preg_split('/\s+/', (string) $this->attribute($tag['attributes'], 'class'));
            if (!in_array($class, $classes, true)) {
                continue;
            }
            $depth = 1;
            $pattern = '~<(/?)' . preg_quote($tag['tag'], '~') . '\b[^>]*>~';
            preg_match_all($pattern, $markup, $matches, PREG_SET_ORDER | PREG_OFFSET_CAPTURE, $tag['end']);
            foreach ($matches as $match) {
                $depth += $match[1][0] === '/' ? -1 : 1;
                if ($depth === 0) {
                    return substr($markup, $tag['end'], $match[0][1] - $tag['end']);
                }
            }
        }
        return '';
    }

    /**
     * A timeline marker rule may style only markup the marker renders.
     *
     * The marker holds the status icons and the progress ring. Rules for Font Awesome glyphs inside
     * it outlived the markup that used them, and a rule that matches nothing is a rule nobody can
     * safely edit.
     *
     * Change that must make it fail: add a .local-dimensions-timeline-marker .fa-lock rule.
     *
     * @return void
     */
    public function test_timeline_marker_rules_style_only_its_rendered_markup(): void {
        $container = 'local-dimensions-timeline-marker';
        $template = $this->templates()[$this->plugin_root() . '/templates/progress_card_body.mustache'];
        $inner = $this->inner_markup($template, $container);
        $this->assertStringContainsString(
            'local-dimensions-progress-ring-container',
            $inner,
            'The timeline marker was not found in progress_card_body.mustache, so nothing would be compared.'
        );
        preg_match_all('/class="([^"]*)"/', $inner, $matches);
        $rendered = preg_split('/\s+/', implode(' ', $matches[1]), -1, PREG_SPLIT_NO_EMPTY);
        $offenders = [];
        foreach ($this->rules() as $rule) {
            foreach (explode(',', $rule['selector']) as $part) {
                $position = strpos($part, '.' . $container . ' ');
                if ($position === false) {
                    continue;
                }
                $descendants = substr($part, $position + strlen($container) + 2);
                preg_match_all('/\.([a-z][a-z0-9_-]*)/i', $descendants, $classes);
                foreach ($classes[1] as $class) {
                    if (!in_array($class, $rendered, true)) {
                        $offenders[] = trim($part) . ' (' . $class . ' is not rendered inside the marker)';
                    }
                }
            }
        }
        $this->assertSame(
            [],
            $offenders,
            'These rules style markup the timeline marker no longer renders; delete them: '
                . implode('; ', $offenders)
        );
    }

    /**
     * Every plugin class a rule styles is written by a template, a script or a PHP file.
     *
     * A rule whose class nothing writes styles nothing and passes every gate: the colour for file
     * evidence and the competency path separator both outlived their only writers. A class counts
     * as written when it appears as a whole token in a template (outside its comments), an AMD
     * source module or a PHP file, or when a class attribute or className assignment composes it
     * from a literal prefix and a value, as local-dimensions-pill- is followed by a tone. A prefix
     * built into an id or an aria attribute does not count, since it names no class.
     *
     * Change that must make it fail: add a .local-dimensions-path-sep rule back to styles.css.
     *
     * @return void
     */
    public function test_every_class_a_rule_styles_is_written(): void {
        $styled = [];
        foreach ($this->rules() as $rule) {
            preg_match_all('/\.(local-dimensions-[a-z0-9_-]+)/i', $rule['selector'], $matches);
            $styled = array_merge($styled, $matches[1]);
        }
        $styled = array_values(array_unique($styled));
        $this->assertContains(
            'local-dimensions-timeline-marker',
            $styled,
            'The stylesheet rules were not read, so nothing would be compared.'
        );

        $root = $this->plugin_root();
        $sources = array_values($this->templates());
        $paths = glob($root . '/*.php') ?: [];
        // The canvas of the hub v2 writes its classes from js/esm/src (TypeScript and JSX).
        foreach (['amd/src', 'classes', 'db', 'js/esm/src'] as $relative) {
            $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($root . '/' . $relative));
            foreach ($iterator as $file) {
                if ($file->isFile() && in_array($file->getExtension(), ['js', 'php', 'ts', 'tsx'], true)) {
                    $paths[] = $file->getPathname();
                }
            }
        }
        foreach ($paths as $path) {
            $sources[] = file_get_contents($path);
        }
        $written = [];
        $prefixes = [];
        foreach ($sources as $source) {
            foreach (explode("\n", $source) as $line) {
                preg_match_all('/(?<![\w-])(local-dimensions-[\w-]*[a-z0-9])(?![\w-])/i', $line, $matches);
                $written = array_merge($written, $matches[1]);
                preg_match_all('/(local-dimensions-[\w-]*-)(?=\$\{|[\'"]\s*\+|\{\{)/i', $line, $matches, PREG_OFFSET_CAPTURE);
                foreach ($matches[1] as [$prefix, $offset]) {
                    preg_match_all(
                        '/class(?:Name|List)?|(?<![\w-])id|aria-[a-z]+|(?<![\w-])for|href|data-[a-z-]+/',
                        substr($line, 0, $offset),
                        $attributes
                    );
                    $last = end($attributes[0]);
                    if ($last !== false && str_starts_with($last, 'class')) {
                        $prefixes[] = $prefix;
                    }
                }
            }
        }
        $written = array_flip($written);
        $prefixes = array_unique($prefixes);

        $offenders = [];
        foreach ($styled as $class) {
            if (isset($written[$class])) {
                continue;
            }
            foreach ($prefixes as $prefix) {
                if (str_starts_with($class, $prefix)) {
                    continue 2;
                }
            }
            $offenders[] = '.' . $class;
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'Nothing in the plugin writes these classes, so the rules styling them style nothing; delete them: '
                . implode(' ', $offenders)
        );
    }

    /**
     * The tracker's card skeleton is busy, hidden from assistive technology, and still under reduced motion.
     *
     * The grid is the busy region with the one spoken status line (fleet Design System, skeleton.md);
     * each card's container is busy until competency_view.js draws its body, and the grey blocks
     * themselves say nothing. The pulse runs only when the user has not asked for less motion.
     *
     * Changes that must make it fail: drop aria-busy from the grid or the card container; drop the
     * skeleton's aria-hidden or the grid's status line; move the pulse out of its media query.
     *
     * @return void
     */
    public function test_tracker_card_skeleton_is_busy_silent_and_still_when_asked(): void {
        $byname = [];
        foreach ($this->templates() as $path => $markup) {
            $byname[basename($path)] = $markup;
        }
        $find = function (string $file, string $class) use ($byname): array {
            $found = [];
            foreach ($this->tags($byname[$file]) as $tag) {
                $classes = preg_split('/\s+/', (string) $this->attribute($tag['attributes'], 'class'));
                if (in_array($class, $classes, true)) {
                    $found[] = $tag['attributes'];
                }
            }
            $this->assertCount(1, $found, "{$file} draws .{$class} once");
            return $found;
        };

        [$container] = $find('course_card.mustache', 'local-dimensions-progress-container');
        $this->assertSame('true', $this->attribute($container, 'aria-busy'));
        [$skeleton] = $find('course_card.mustache', 'local-dimensions-sk');
        $this->assertSame('true', $this->attribute($skeleton, 'aria-hidden'));

        $grid = null;
        $status = null;
        foreach ($this->tags($byname['course_grid.mustache']) as $tag) {
            if ($this->attribute($tag['attributes'], 'id') === 'local-dimensions-viewcompetency-grid') {
                $grid = $tag['attributes'];
            }
            if ($this->attribute($tag['attributes'], 'data-region') === 'local-dimensions-grid-loading') {
                $status = $tag['attributes'];
            }
        }
        $this->assertNotNull($grid);
        $this->assertSame('true', $this->attribute($grid, 'aria-busy'));
        $this->assertNotNull($status);
        $this->assertSame('status', $this->attribute($status, 'role'));

        $css = file_get_contents($this->plugin_root() . '/styles.css');
        $this->assertSame(1, preg_match_all('/local-dimensions-sk-pulse 1300ms/', $css));
        $this->assertMatchesRegularExpression(
            '/@media \(prefers-reduced-motion: no-preference\) \{\s*\.local-dimensions-sk \{\s*'
                . 'animation: local-dimensions-sk-pulse 1300ms ease-in-out infinite;\s*\}\s*\}/',
            $css
        );
    }

    /**
     * An export loader is announced while it shows and can be hidden when it does not.
     *
     * role=status with a visually hidden label is what makes the wait audible; the spinner itself
     * is aria-hidden. A d-* display utility is display !important and comes after Bootstrap's own
     * hidden-attribute rule, so the hidden attribute stops working.
     *
     * Change that must make it fail: put class="d-inline-flex" on the learning plans' export loader,
     * or drop its role or its label.
     *
     * @return void
     */
    public function test_export_loaders_announce_the_wait_and_can_hide(): void {
        $offenders = [];
        $found = 0;
        foreach ($this->templates() as $path => $markup) {
            foreach ($this->tags($markup) as $tag) {
                if ($this->attribute($tag['attributes'], 'data-region') !== 'export-loader') {
                    continue;
                }
                $found++;
                $where = basename($path);
                if ($this->attribute($tag['attributes'], 'role') !== 'status') {
                    $offenders[] = $where . ' has no role="status"';
                }
                $classes = preg_split(
                    '/\s+/',
                    (string) $this->attribute($tag['attributes'], 'class'),
                    -1,
                    PREG_SPLIT_NO_EMPTY
                );
                foreach ($classes as $class) {
                    if (preg_match('/^d-/', $class)) {
                        $offenders[] = $where . ' carries ' . $class . ', which outranks the hidden attribute';
                    }
                }
                $close = (int) strpos($markup, '</' . $tag['tag'] . '>', $tag['end']);
                $inner = substr($markup, $tag['end'], max(0, $close - $tag['end']));
                if (!preg_match('/class="visually-hidden">\s*\{\{#str\}\}/', $inner)) {
                    $offenders[] = $where . ' has no visually hidden label';
                }
            }
        }
        $this->assertGreaterThanOrEqual(1, $found, 'The learning plans\' export loader was not found.');
        $this->assertSame(
            [],
            $offenders,
            'An export loader must be a labelled status region that the hidden attribute can hide: '
                . implode('; ', $offenders)
        );
    }

    /**
     * Templates carry no HTML comments.
     *
     * An HTML comment ships to every browser that renders the template and goes stale unseen, as
     * one naming the progress ring's colours did once the colours became tokens. A Mustache comment
     * says the same thing to the reader of the template and never leaves the server.
     *
     * Change that must make it fail: put an HTML comment in any template.
     *
     * @return void
     */
    public function test_templates_ship_no_html_comments(): void {
        $offenders = [];
        foreach ($this->templates() as $path => $markup) {
            foreach (explode("\n", $markup) as $line) {
                if (str_contains($line, '<!--')) {
                    $offenders[] = basename($path) . ': ' . trim($line);
                }
            }
        }
        $this->assertSame(
            [],
            $offenders,
            'Use a Mustache comment instead of an HTML comment: ' . implode('; ', $offenders)
        );
    }

    /**
     * Every form control a template renders has an accessible name.
     *
     * A name comes from aria-label, from aria-labelledby naming ids the same template renders, from
     * a label element whose for attribute is the control's id, or from a wrapping label. A control
     * without one is announced as its role alone.
     *
     * Change that must make it fail: drop the label of the role select in roles_manager.mustache.
     *
     * @return void
     */
    public function test_template_form_controls_have_accessible_names(): void {
        /* The admin setting frame (format_admin_setting) renders this one's label around the template. */
        $labelledelsewhere = ['setting_iconpicker.mustache'];
        $offenders = [];
        $checked = 0;
        foreach ($this->templates() as $path => $markup) {
            if (in_array(basename($path), $labelledelsewhere, true)) {
                continue;
            }
            $tags = $this->tags($markup);
            $fors = [];
            $ids = [];
            foreach ($tags as $tag) {
                if ($tag['tag'] === 'label' && $this->attribute($tag['attributes'], 'for') !== null) {
                    $fors[] = $this->attribute($tag['attributes'], 'for');
                }
                if ($this->attribute($tag['attributes'], 'id') !== null) {
                    $ids[] = $this->attribute($tag['attributes'], 'id');
                }
            }
            foreach ($tags as $tag) {
                if (!in_array($tag['tag'], ['input', 'select', 'textarea'], true)) {
                    continue;
                }
                $type = $this->attribute($tag['attributes'], 'type');
                if (in_array($type, ['hidden', 'submit', 'button', 'reset', 'image'], true)) {
                    continue;
                }
                /* A hidden textarea is a data carrier (the custom CSS source), not a control. */
                if ($this->attribute($tag['attributes'], 'hidden') !== null) {
                    continue;
                }
                $checked++;
                if ($this->attribute($tag['attributes'], 'aria-label') !== null) {
                    continue;
                }
                $labelledby = $this->attribute($tag['attributes'], 'aria-labelledby');
                if ($labelledby !== null) {
                    $missing = array_diff(preg_split('/\s+/', trim($labelledby)), $ids);
                    if ($missing) {
                        $offenders[] = basename($path) . ': ' . $tag['tag'] . ' names missing ids '
                            . implode(' ', $missing);
                    }
                    continue;
                }
                $id = $this->attribute($tag['attributes'], 'id');
                if ($id !== null && in_array($id, $fors, true)) {
                    continue;
                }
                $before = substr($markup, 0, $tag['offset']);
                if ((int) strrpos($before, '<label') > (int) strrpos($before, '</label>')) {
                    continue;
                }
                $name = $this->attribute($tag['attributes'], 'name') ?? $id ?? '(unnamed)';
                $offenders[] = basename($path) . ': ' . $tag['tag'] . ' ' . $name;
            }
        }
        $this->assertGreaterThan(0, $checked, 'No form control was found in the templates.');
        $this->assertSame(
            [],
            $offenders,
            'These form controls have no accessible name, so a screen reader announces only their role: '
                . implode('; ', $offenders)
        );
    }

    /**
     * A pane divider the pointer drags must refuse touch panning.
     *
     * Without touch-action: none a touch drag on the divider can be claimed by the browser as a
     * page pan, which cancels the pointer mid-resize.
     *
     * The workspaces' divider is the one there is (js/esm/src/hubv2/Splitter.tsx).
     *
     * Change that must make it fail: delete touch-action from .local-dimensions-hubv2-splitter.
     *
     * @return void
     */
    public function test_pane_dividers_take_touch_drags(): void {
        $dividers = [];
        foreach ($this->templates() as $path => $markup) {
            foreach ($this->tags($markup) as $tag) {
                if ($this->attribute($tag['attributes'], 'role') !== 'separator') {
                    continue;
                }
                $class = preg_split('/\s+/', trim((string) $this->attribute($tag['attributes'], 'class')))[0];
                $dividers[$class][] = basename($path);
            }
        }
        foreach (glob($this->plugin_root() . '/js/esm/src/*/*.tsx') as $path) {
            $source = (string) file_get_contents($path);
            preg_match_all('/className="([\w-]+)"\s+role="separator"\s[^>]*aria-orientation=/', $source, $found);
            foreach ($found[1] as $class) {
                $dividers[$class][] = basename($path);
            }
        }
        $this->assertNotEmpty($dividers, 'No divider was found in the templates nor in the workspaces.');
        $offenders = [];
        foreach ($dividers as $class => $paths) {
            $touchaction = null;
            foreach ($this->rules() as $rule) {
                if ($rule['nested'] || $rule['selector'] !== '.' . $class) {
                    continue;
                }
                $touchaction = $this->declarations($rule['body'])['touch-action'] ?? $touchaction;
            }
            if ($touchaction !== 'none') {
                $offenders[] = '.' . $class . ' (' . implode(', ', array_unique($paths)) . ')';
            }
        }
        $this->assertSame(
            [],
            $offenders,
            'These dividers are dragged with pointer events but let touch pan the page: '
                . implode('; ', $offenders)
        );
    }

    /**
     * A competency's row in the enrolment pane keeps its course count inside the frame: the toggle gives way to the row
     * and the name wraps.
     *
     * A flex item is never narrower than its content unless its min-width says so, and a name kept on one line made the
     * toggle wider than a phone's pane.
     *
     * Changes that must make it fail: the min-width taken off the toggle or the name; the name back on one line.
     *
     * @return void
     */
    public function test_an_enrolment_row_keeps_its_count_in_the_frame(): void {
        $found = [];
        foreach ($this->rules() as $rule) {
            foreach (explode(',', $rule['selector']) as $selector) {
                $found[trim($selector)] = array_merge($found[trim($selector)] ?? [], $this->declarations($rule['body']));
            }
        }
        $toggle = $found[".local-dimensions-enrol-group [data-action='enrol-toggle']"] ?? [];
        $name = $found['.local-dimensions-enrol-group .local-dimensions-enrol-name'] ?? [];
        $this->assertSame('0', $toggle['min-width'] ?? null);
        $this->assertSame('0', $name['min-width'] ?? null);
        $this->assertSame('anywhere', $name['overflow-wrap'] ?? null);

        $markup = $this->templates()[$this->plugin_root() . '/templates/central/enrol_group.mustache'];
        $this->assertStringContainsString('<span class="local-dimensions-enrol-name fw-medium">{{name}}</span>', $markup);
    }

    /**
     * The declarations of every rule outside an at-rule, by single selector.
     *
     * @return array Selector => array of lower-case property => value.
     */
    private function base_declarations(): array {
        $found = [];
        foreach ($this->rules() as $rule) {
            if ($rule['nested']) {
                continue;
            }
            foreach (explode(',', $rule['selector']) as $selector) {
                $found[trim($selector)] = array_merge($found[trim($selector)] ?? [], $this->declarations($rule['body']));
            }
        }
        return $found;
    }

    /**
     * No select of the hub makes its screen wider than a phone.
     *
     * Moodle draws a select as wide as its longest option, and its max-width of 100% counts for nothing while the browser
     * works out how narrow a flex item may be: every item of a row between the row and the select says min-width: 0.
     *
     * Changes that must make it fail: the min-width taken off an item, or a select put in a row without one.
     *
     * @return void
     */
    public function test_a_select_never_widens_its_row(): void {
        $css = $this->base_declarations();
        $isrow = static function (array $classes) use ($css): bool {
            $display = '';
            $direction = '';
            foreach ($classes as $class) {
                $display = $css['.' . $class]['display'] ?? $display;
                $direction = $css['.' . $class]['flex-direction'] ?? $direction;
            }
            return (in_array('d-flex', $classes, true) || str_contains($display, 'flex')) && $direction !== 'column'
                && !in_array('flex-column', $classes, true);
        };

        $checked = 0;
        foreach ($this->templates() as $path => $markup) {
            if (!str_contains($path, '/central/') || !str_contains($markup, 'form-select')) {
                continue;
            }
            $dom = new \DOMDocument();
            $previous = libxml_use_internal_errors(true);
            $dom->loadHTML('<?xml encoding="UTF-8"><div>' . preg_replace('/\{\{.*?\}\}/s', '', $markup) . '</div>');
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
            foreach ((new \DOMXPath($dom))->query('//select[contains(@class, "form-select")]') as $select) {
                for ($item = $select->parentNode; $item->parentNode instanceof \DOMElement; $item = $item->parentNode) {
                    $classes = preg_split('/\s+/', $item->getAttribute('class'));
                    if (in_array('dropdown-menu', $classes, true)) {
                        // The menu leaves the row: its own width holds what is in it.
                        break;
                    }
                    if (!$isrow(preg_split('/\s+/', $item->parentNode->getAttribute('class')))) {
                        continue;
                    }
                    $checked++;
                    $widths = array_filter(array_map(static fn(string $class): ?string =>
                        $css['.' . $class]['min-width'] ?? null, $classes), static fn(?string $width): bool => $width !== null);
                    $this->assertSame('0', end($widths), basename($path) . ': ' . $select->getAttribute('id')
                        . ' is in a row whose item "' . $item->getAttribute('class') . '" is as wide as its longest option.');
                }
            }
        }
        $this->assertGreaterThanOrEqual(8, $checked, 'The rows were not found, so nothing was checked.');

        $this->assertSame('18rem', $css['.local-dimensions-participants-filters']['width'] ?? null);
    }

    /**
     * What the hub draws on one line gives way on a phone: the bars' switches, what stands at the map's foot, and the labels
     * that hold a name.
     *
     * Changes that must make it fail: any of these declarations taken away.
     *
     * @return void
     */
    public function test_the_hubs_single_line_controls_give_way(): void {
        $css = $this->base_declarations();
        $this->assertSame('wrap', $css['.local-dimensions-central-viewswitch']['flex-wrap'] ?? null);
        // The map's foot: the legend goes over the toolbar where both do not fit a line, and what it says wraps between its
        // title and its list's button, neither of which takes a line of the map for itself.
        $this->assertSame('wrap-reverse', $css['.local-dimensions-hubv2-mapfoot']['flex-wrap'] ?? null);
        $this->assertArrayNotHasKey('flex-wrap', $css['.local-dimensions-hubv2-legend'] ?? ['flex-wrap' => 'not found']);
        $this->assertSame('wrap', $css['.local-dimensions-hubv2-legend-body']['flex-wrap'] ?? null);
        // The toolbar's buttons give way before its end leaves a phone's map.
        $this->assertSame('0 1 auto', $css['.local-dimensions-hubv2-maptools']['flex'] ?? null);
        $button = $css['.local-dimensions-hubv2-maptools .local-dimensions-hubv2-iconbtn'] ?? [];
        $this->assertSame(['0 1 auto', '1.75rem'], [$button['flex'] ?? null, $button['min-width'] ?? null]);
        $this->assertSame('0 1 auto', $css['.local-dimensions-hubv2-legend']['flex'] ?? null);
        $this->assertSame('wrap', $css['.local-dimensions-hubv2-legend-entries']['flex-wrap'] ?? null);

        // A name the list is filtered by wraps, whole.
        $chip = $css['.local-dimensions-plans-chipname'] ?? [];
        $this->assertSame(['0', 'anywhere'], [$chip['min-width'] ?? null, $chip['overflow-wrap'] ?? null]);
        $this->assertArrayNotHasKey('white-space', $chip);

        // A competency's structure is cut with its line, which has it whole in its title.
        $facts = $css['.local-dimensions-plans-cfacts'] ?? [];
        $this->assertSame(['hidden', 'ellipsis'], [$facts['overflow'] ?? null, $facts['text-overflow'] ?? null]);
        $this->assertSame('0', $css['.local-dimensions-plans-cwords']['min-width'] ?? null);
    }

    /**
     * A window with a form is drawn as its board has it: the title is as wide as its words, so its focus ring is not taken
     * for a field; the first section starts under a line, as the others do; the scale's button is as dark as the fields.
     *
     * Changes that must make it fail: a title that takes the room the cross leaves; the line, or the ink, taken off.
     *
     * @return void
     */
    public function test_a_form_window_is_drawn_as_its_board(): void {
        $css = $this->base_declarations();
        $title = $css['.local-dimensions-hubv2-dialog-title'] ?? [];
        $this->assertSame('0 1 auto', $title['flex'] ?? null);
        $this->assertSame('auto', $title['margin-inline-end'] ?? null);
        $this->assertArrayNotHasKey('flex', $css['.local-dimensions-hubv2-window .local-dimensions-hubv2-dialog-title'] ?? []);

        $body = '.local-dimensions-hubv2-window-body ';
        $first = $css[$body . '.mform > fieldset.collapsible:first-of-type'] ?? [];
        $this->assertSame('1px solid var(--local-dimensions-line)', $first['border-top'] ?? null);
        $this->assertSame('0.5rem', $first['padding-top'] ?? null);

        $button = $css[$body . '.local-dimensions-scale-row .btn-outline-secondary'] ?? [];
        $this->assertSame('var(--local-dimensions-ink)', $button['--bs-btn-color'] ?? null);
        // Both forms draw the row and the button by these classes.
        foreach (['competency', 'framework'] as $form) {
            $source = (string) file_get_contents($this->plugin_root() . "/classes/form/{$form}_dynamic_form.php");
            $row = strstr($source, '<div class="local-dimensions-scale-row">');
            $this->assertNotFalse($row, $form);
            $this->assertStringContainsString('btn-outline-secondary', $row, $form);
        }
    }

    /**
     * The prompt inside a picker fits a phone: Moodle gives the field a min-width of one digit per character of it.
     *
     * Change that must make it fail: a prompt of a picker longer than 32 characters.
     *
     * @return void
     */
    public function test_a_pickers_prompt_fits_a_phone(): void {
        $keys = ['managecompetencies_category_placeholder', 'central_searchcompetency', 'central_participants_add',
            'central_roles_selectuser', 'central_cohorts_add'];
        foreach (['en', 'pt_br'] as $lang) {
            $string = [];
            include($this->plugin_root() . "/lang/{$lang}/local_dimensions.php");
            foreach ($keys as $key) {
                $this->assertLessThanOrEqual(32, mb_strlen($string[$key]), "{$lang}: {$key}");
            }
        }
    }

    /**
     * A tooltip of the hub's bar is shown to the pointer and to the keyboard, and not for the focus alone: choosing another
     * structure with the mouse gives the focus back to the bar, and the tooltip would stay over the tree, or over the views.
     *
     * Change that must make it fail: let the focus show it there whatever brought it.
     *
     * @return void
     */
    public function test_a_tooltip_of_the_bar_needs_the_pointer_or_a_key(): void {
        $shown = $this->base_declarations();
        $hidden = '';
        foreach ($this->rules() as $rule) {
            $display = $this->declarations($rule['body'])['display'] ?? null;
            $hidden .= !$rule['nested'] && $display === 'none' ? $rule['selector'] . ',' : '';
        }
        $focused = '.local-dimensions-hubv2-bar .local-dimensions-tip:focus-within';
        foreach (['::after', '::before'] as $part) {
            // Premise: without a rule of the bar's own the focus shows it, however it came.
            $this->assertSame('1', $shown[".local-dimensions-tip:focus-within{$part}"]['opacity'] ?? null);
            $this->assertStringContainsString("{$focused}:not(:hover, :focus-visible){$part},", $hidden);
            $this->assertStringNotContainsString("{$focused}{$part},", $hidden, 'Control: a key still shows it');
        }
    }
}
