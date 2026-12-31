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

use basic_testcase;
use PHPUnit\Framework\Attributes\CoversNothing;

/**
 * The fleet Design System's scale ratchet, pinned by reading the stylesheet.
 *
 * This is the Design System's ratchet (decisions D3 and D24 of moodle-dev/docs/design-system/DECISIONS.md):
 * type and space are literals held to the scales by a test. Today's off-scale uses are listed in the
 * OFF_SCALE_* constants so they can only go down; the component steps that follow bring them to zero. The
 * scales are the constants at the top of the class, the same as in block_compass, whose test this is a copy of.
 *
 * @package    local_dimensions
 * @category   test
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversNothing]
final class scale_ratchet_test extends basic_testcase {
    /** @var array The font sizes in rem: the type scale and the headings. */
    private const FONT_SIZES = ['0.75', '0.8125', '0.875', '1', '1.25', '2.5', '2', '1.75', '1.5'];

    /** @var array The font-size values that are not a size of their own; 0 takes a label out of view. */
    private const FONT_SIZE_WORDS = ['inherit', '1em', '0'];

    /** @var array The font weights. */
    private const WEIGHTS = ['400', '500', '600', '700', 'inherit', 'normal', 'bold'];

    /** @var array The space steps in rem: 2, 4, 6, 8, 12, 16, 20 and 32 px, and the 3 px exception. */
    private const SPACE_REM = ['0', '0.125', '0.25', '0.375', '0.5', '0.75', '1', '1.25', '2', '0.1875'];

    /** @var array The space steps in px, the same steps as SPACE_REM. */
    private const SPACE_PX = ['0', '2', '4', '6', '8', '12', '16', '20', '32', '3'];

    /** @var array The space keywords that are on the scale. */
    private const SPACE_WORDS = ['auto', 'inherit', 'initial', 'unset'];

    /** @var array The radius steps in px. */
    private const RADIUS_PX = ['0', '4', '6', '8', '12', '16', '999'];

    /** @var array The radius steps in rem, and the round one (50rem). */
    private const RADIUS_REM = ['0', '0.25', '0.375', '0.5', '0.75', '1', '50'];

    /** @var array The radius values that are not a length of the steps. */
    private const RADIUS_WORDS = ['50%', 'inherit'];

    /** @var array The durations of the motion scale: fast and base. */
    private const DURATIONS = ['150ms', '250ms'];

    /**
     * @var array Off-scale font sizes today, value => uses.
     *
     * Lower a count when a use is brought onto the scale; never raise it.
     */
    private const OFF_SCALE_FONT_SIZE = [
        '0.5625rem' => 1,
        '0.66rem' => 1,
        '0.6875rem' => 3,
        '0.72rem' => 2,
        '0.76rem' => 1,
        '0.78rem' => 3,
        '0.7rem' => 9,
        '0.82rem' => 4,
        '0.85rem' => 12,
        '0.88rem' => 1,
        '0.8rem' => 12,
        '0.9375rem' => 2,
        '0.95rem' => 3,
        '0.9rem' => 5,
        '1.05rem' => 3,
        '1.0625rem' => 1,
        '1.125rem' => 2,
        '1.1rem' => 3,
        '1.375rem' => 1,
        '1.4rem' => 1,
        '11px' => 2,
        '12.5px' => 9,
        '12px' => 4,
        '13.5px' => 3,
        '13px' => 8,
        '14.5px' => 2,
        '14px' => 5,
        '15px' => 6,
        '16.5px' => 1,
        '16px' => 3,
        '18px' => 1,
        '19px' => 1,
        '20px' => 3,
        '3.5rem' => 1,
        '30px' => 2,
        '32px' => 1,
        '9px' => 1,
    ];

    /**
     * @var array Off-scale font weights today, value => uses.
     *
     * Lower a count when a use is brought onto the scale; never raise it.
     */
    private const OFF_SCALE_FONT_WEIGHT = [
        800 => 1,
        900 => 2,
    ];

    /**
     * @var array Off-scale space values today, value => uses.
     *
     * Lower a count when a use is brought onto the scale; never raise it.
     */
    private const OFF_SCALE_SPACE = [
        '-1px' => 5,
        '-5px' => 1,
        '0.08rem' => 1,
        '0.12rem' => 1,
        '0.15rem' => 4,
        '0.1rem' => 2,
        '0.28rem' => 1,
        '0.2rem' => 3,
        '0.32rem' => 2,
        '0.35rem' => 17,
        '0.3rem' => 6,
        '0.45rem' => 3,
        '0.4rem' => 18,
        '0.55rem' => 5,
        '0.625rem' => 7,
        '0.65rem' => 1,
        '0.6rem' => 7,
        '0.85rem' => 7,
        '0.875rem' => 2,
        '0.8rem' => 3,
        '0.95rem' => 1,
        '0.9rem' => 2,
        '1.125rem' => 2,
        '1.5rem' => 8,
        '1.875rem' => 1,
        '10px' => 23,
        '11px' => 4,
        '13px' => 7,
        '14px' => 12,
        '15px' => 5,
        '17px' => 1,
        '18px' => 5,
        '1px' => 2,
        '2.3rem' => 1,
        '2.6rem' => 1,
        '2.75rem' => 1,
        '22px' => 6,
        '24px' => 4,
        '25px' => 2,
        '26px' => 1,
        '28px' => 2,
        '30px' => 6,
        '36px' => 1,
        '3rem' => 2,
        '40px' => 1,
        '4rem' => 1,
        '54px' => 1,
        '5px' => 11,
        '5rem' => 3,
        '60px' => 1,
        '7px' => 5,
        '9px' => 6,
    ];

    /**
     * @var array Off-scale radius values today, value => uses.
     *
     * Lower a count when a use is brought onto the scale; never raise it.
     */
    private const OFF_SCALE_RADIUS = [
        '0.35rem' => 3,
        '0.45rem' => 2,
        '0.4rem' => 2,
        '1.25rem' => 1,
        '10px' => 11,
        '14px' => 1,
        '22px' => 2,
        '24px' => 6,
        '3px' => 2,
        '50px' => 1,
    ];

    /**
     * @var array Off-scale durations today, value => uses.
     *
     * Lower a count when a use is brought onto the scale; never raise it.
     */
    private const OFF_SCALE_MOTION = [
        '0.12s' => 1,
        '0.15s' => 9,
        '0.18s' => 2,
        '0.25s' => 1,
        '0.2s' => 12,
        '0.3s' => 2,
        '0.45s' => 2,
        '0.4s' => 1,
        '0.5s' => 1,
        '0.6s' => 1,
        '0s' => 2,
        '100ms' => 9,
        '120ms' => 1,
        '1300ms' => 1,
        '1500ms' => 1,
        '160ms' => 3,
        '200ms' => 3,
        '220ms' => 6,
        '750ms' => 1,
    ];

    /** @var string The colour every shadow of the plugin takes. */
    private const SHADOW = 'var(--local-dimensions-shadow)';

    /** @var string A length kept as wide on the screen at any zoom of the hub's map, %s being the length. */
    private const BY_ZOOM = 'calc(%s / var(--local-dimensions-hubv2-zoom))';

    /** @var array The sizes of what is read on that map from far away, in pixels of the screen: a name's two, and a sign's. */
    private const FONT_SIZES_BY_ZOOM = ['9px', '10px', '12px'];

    /** @var array The tokens that are a whole shadow besides the three elevations: the course card's and the tabs'. */
    private const SHADOW_TOKENS = [
        'var(--local-dimensions-card-shadow)',
        'var(--local-dimensions-card-shadow-hover)',
        'var(--local-dimensions-tabs-indicator-shadow)',
    ];

    /**
     * @var array Shadows written by hand today, value => uses, S standing for the shadow's colour.
     *
     * Lower a count when a use takes an elevation step; never raise it.
     */
    private const OFF_SCALE_SHADOW = [
        '0 0 0 4px var(--local-dimensions-surface)' => 1,
        '0 0.125rem 0.25rem S' => 1,
        '0 0.5rem 1rem S' => 2,
        '0 1px 2px S' => 3,
        '0 1px 3px S' => 3,
        '0 1px 3px S, 0 10px 26px S' => 1,
        '0 1px 3px S, 0 1px 2px S' => 1,
        '0 2px 6px S' => 2,
        '0 2px 8px S' => 3,
        '0 3px 10px S' => 5,
        '0 3px 8px S, 0 22px 46px S' => 1,
        '0 4px 12px S' => 1,
        '0 4px 20px S' => 1,
        '0 8px 24px S' => 2,
        '0 8px 30px S' => 1,
        'inset 0 -2px 0 transparent' => 1,
        'inset 0 -2px 0 var(--local-dimensions-accent)' => 1,
    ];

    /** @var array The widths a focus ring takes: the family's, the course card's own token for it. */
    private const RING_WIDTHS = [
        'var(--local-dimensions-focus-width)',
        'var(--local-dimensions-card-focus-width)',
    ];

    /**
     * @var array Focus rings of a fixed width today, value => uses.
     *
     * Lower a count when a ring takes the family's width; never raise it.
     */
    private const FIXED_RING = [
        '2px dashed var(--local-dimensions-focus-ring)' => 1,
        '2px solid currentcolor' => 4,
        '2px solid var(--local-dimensions-focus-ring)' => 50,
    ];

    /**
     * The rule blocks of the plugin's sheet and of its theme sheets, comments removed, in source order.
     *
     * @return array A list of [selector list, declarations], each declaration trimmed and on one line.
     */
    private function rules(): array {
        $sheets = array_map(file_get_contents(...), glob(dirname(__DIR__, 2) . '/styles*.css'));
        $css = preg_replace('#/\*.*?\*/#s', '', implode("\n", $sheets));
        preg_match_all('/([^{}]+)\{([^{}]*)\}/s', $css, $matches, PREG_SET_ORDER);
        $rules = [];
        foreach ($matches as $match) {
            $declarations = [];
            foreach (explode(';', $match[2]) as $declaration) {
                $declaration = trim(preg_replace('/\s+/', ' ', $declaration));
                if ($declaration !== '') {
                    $declarations[] = $declaration;
                }
            }
            $rules[] = [trim(preg_replace('/\s+/', ' ', $match[1])), $declarations];
        }
        $this->assertGreaterThanOrEqual(1400, count($rules), 'fewer than 1400 rules read: has the stylesheet moved?');

        return $rules;
    }

    /**
     * Every declaration whose property matches, with the value trimmed of its !important.
     *
     * @param string $property A regular expression body matched against the whole property name.
     * @return array A list of [selector, property, value].
     */
    private function declarations(string $property): array {
        $found = [];
        foreach ($this->rules() as [$selector, $declarations]) {
            foreach ($declarations as $declaration) {
                $colon = strpos($declaration, ':');
                if ($colon === false) {
                    continue;
                }
                $name = strtolower(trim(substr($declaration, 0, $colon)));
                if (!preg_match('/^(?:' . $property . ')$/', $name)) {
                    continue;
                }
                $value = trim(preg_replace('/\s*!important$/i', '', trim(substr($declaration, $colon + 1))));
                $found[] = [$selector, $name, $value];
            }
        }

        return $found;
    }

    /**
     * A value split on whitespace outside parentheses.
     *
     * @param string $value A declaration value.
     * @return array The tokens, in order.
     */
    private function tokens(string $value): array {
        $tokens = [];
        $depth = 0;
        $current = '';
        foreach (str_split($value) as $char) {
            if ($char === '(') {
                $depth++;
            } else if ($char === ')') {
                $depth--;
            }
            if ($depth === 0 && ctype_space($char)) {
                if ($current !== '') {
                    $tokens[] = $current;
                }
                $current = '';
            } else {
                $current .= $char;
            }
        }
        if ($current !== '') {
            $tokens[] = $current;
        }

        return $tokens;
    }

    /**
     * Whether a token is a var() or a calc(), which is on every scale by definition.
     *
     * @param string $token One token of a value.
     * @return bool True when it is not judged.
     */
    private function is_computed(string $token): bool {
        return (bool) preg_match('/^-?(?:var|calc)\(/i', $token);
    }

    /**
     * Whether a length is one of the steps, in the unit it is written in.
     *
     * @param string $token One token of a value.
     * @param array $rem The steps in rem.
     * @param array $px The steps in px.
     * @return bool True when the length is a step; a negative length counts by its absolute value.
     */
    private function on_length_scale(string $token, array $rem, array $px): bool {
        if (!preg_match('/^-?(\d*\.?\d+)(rem|px)?$/i', $token, $m)) {
            return false;
        }
        $number = (float) $m[1];
        $unit = strtolower($m[2] ?? '');
        if ($unit === '') {
            return $number == 0;
        }
        foreach ($unit === 'rem' ? $rem : $px as $step) {
            if ($number == (float) $step) {
                return true;
            }
        }

        return false;
    }

    /**
     * Compare the off-scale uses found with the listed ones, and say what to do on a difference.
     *
     * @param array $off A list of [value, "selector { property: value }"] for every off-scale use.
     * @param array $expected The constant, value => uses, sorted by key.
     * @param string $name The constant's name, for the message.
     * @return void
     */
    private function assert_ratchet(array $off, array $expected, string $name): void {
        $counts = [];
        $where = [];
        foreach ($off as [$value, $declaration]) {
            $counts[$value] = ($counts[$value] ?? 0) + 1;
            $where[$value][] = $declaration;
        }
        ksort($counts);
        $this->assertSame($expected, $counts, "Off-scale uses differ from {$name}: a new value, or one more use of a listed one,"
            . " fails; lower the count in {$name} when a use is brought onto the scale; never raise it.\n"
            . 'Found: ' . var_export($counts, true) . "\n"
            . 'Uses: ' . var_export($where, true));
    }

    /**
     * Font sizes sit on the type scale, and the ones that do not are only ever fewer.
     *
     * Changes that must make it fail: a font-size of 0.83rem, or one more use of a size already listed.
     *
     * @return void
     */
    public function test_font_sizes_are_on_the_type_scale(): void {
        $declarations = $this->declarations('font-size');
        $this->assertGreaterThanOrEqual(290, count($declarations), 'fewer than 290 font-size declarations read');
        $off = [];
        foreach ($declarations as [$selector, $property, $value]) {
            $token = strtolower($value);
            $on = $this->is_computed($token) || in_array($token, self::FONT_SIZE_WORDS, true);
            if (!$on && preg_match('/^(\d*\.?\d+)rem$/', $token, $m)) {
                $on = in_array((float) $m[1], array_map('floatval', self::FONT_SIZES), true);
            }
            if (!$on) {
                $off[] = [$value, "{$selector} { {$property}: {$value} }"];
            }
        }
        $this->assert_ratchet($off, self::OFF_SCALE_FONT_SIZE, 'OFF_SCALE_FONT_SIZE');
    }

    /**
     * What is read on the hub's map from far away is of one of three sizes on the screen, and no rule divides another by the zoom.
     *
     * Changes that must make it fail: a name of 11px, or one of 0.875rem, divided by the zoom.
     *
     * @return void
     */
    public function test_what_is_read_from_far_away_is_of_three_sizes(): void {
        $sizes = array_map(static fn(string $size): string => sprintf(self::BY_ZOOM, $size), self::FONT_SIZES_BY_ZOOM);
        $found = array_values(array_unique(array_filter(
            array_column($this->declarations('font-size'), 2),
            static fn(string $value): bool => str_contains($value, 'zoom')
        )));
        sort($found);
        sort($sizes);
        $this->assertSame($sizes, $found);
    }

    /**
     * Font weights sit on the weight scale, and the ones that do not are only ever fewer.
     *
     * Changes that must make it fail: a font-weight of 800, or one more use of a weight already listed.
     *
     * @return void
     */
    public function test_font_weights_are_on_the_weight_scale(): void {
        $declarations = $this->declarations('font-weight');
        $this->assertGreaterThanOrEqual(170, count($declarations), 'fewer than 170 font-weight declarations read');
        $off = [];
        foreach ($declarations as [$selector, $property, $value]) {
            if (!$this->is_computed($value) && !in_array(strtolower($value), self::WEIGHTS, true)) {
                $off[] = [$value, "{$selector} { {$property}: {$value} }"];
            }
        }
        $this->assert_ratchet($off, self::OFF_SCALE_FONT_WEIGHT, 'OFF_SCALE_FONT_WEIGHT');
    }

    /**
     * Gaps, paddings and margins sit on the space scale, each length of a shorthand on its own.
     *
     * Changes that must make it fail: a padding of 0.7rem, or one more use of a value already listed.
     *
     * @return void
     */
    public function test_space_is_on_the_space_scale(): void {
        $declarations = $this->declarations('(?:row-|column-)?gap|(?:padding|margin)(?:-[a-z-]+)?');
        $this->assertGreaterThanOrEqual(680, count($declarations), 'fewer than 680 space declarations read');
        $off = [];
        foreach ($declarations as [$selector, $property, $value]) {
            foreach ($this->tokens($value) as $token) {
                $lower = strtolower($token);
                if (
                    $this->is_computed($lower)
                    || in_array($lower, self::SPACE_WORDS, true)
                    || $this->on_length_scale($lower, self::SPACE_REM, self::SPACE_PX)
                ) {
                    continue;
                }
                $off[] = [$token, "{$selector} { {$property}: {$value} }"];
            }
        }
        $this->assert_ratchet($off, self::OFF_SCALE_SPACE, 'OFF_SCALE_SPACE');
    }

    /**
     * Radii sit on the radius scale, each length of a shorthand on its own.
     *
     * Changes that must make it fail: a border-radius of 10px, or one more use of a value already listed.
     *
     * @return void
     */
    public function test_radii_are_on_the_radius_scale(): void {
        $declarations = $this->declarations('border-(?:(?:top|bottom|start|end)-(?:left|right|start|end)-)?radius');
        $this->assertGreaterThanOrEqual(190, count($declarations), 'fewer than 190 radius declarations read');
        $off = [];
        foreach ($declarations as [$selector, $property, $value]) {
            foreach ($this->tokens($value) as $token) {
                $lower = strtolower($token);
                if (
                    $token === '/'
                    || $this->is_computed($lower)
                    || in_array($lower, self::RADIUS_WORDS, true)
                    || $this->on_length_scale($lower, self::RADIUS_REM, self::RADIUS_PX)
                ) {
                    continue;
                }
                $off[] = [$token, "{$selector} { {$property}: {$value} }"];
            }
        }
        $this->assert_ratchet($off, self::OFF_SCALE_RADIUS, 'OFF_SCALE_RADIUS');
    }

    /**
     * Transition and animation durations are the fast or the base step, or come from a var().
     *
     * Changes that must make it fail: a transition of 0.3s, or one more use of a duration already listed.
     *
     * @return void
     */
    public function test_durations_are_on_the_motion_scale(): void {
        $declarations = $this->declarations('(?:transition|animation)(?:-[a-z-]+)?');
        $this->assertGreaterThanOrEqual(85, count($declarations), 'fewer than 85 transition and animation declarations read');
        $off = [];
        foreach ($declarations as [$selector, $property, $value]) {
            $bare = $value;
            do {
                $bare = preg_replace('/var\([^()]*\)/i', '', $bare, -1, $replaced);
            } while ($replaced > 0);
            preg_match_all('/(?<![\w.-])(\d+ms|\d*\.?\d+s)(?![\w-])/i', $bare, $found);
            foreach ($found[1] as $duration) {
                if (!in_array(strtolower($duration), self::DURATIONS, true)) {
                    $off[] = [$duration, "{$selector} { {$property}: {$value} }"];
                }
            }
        }
        $this->assert_ratchet($off, self::OFF_SCALE_MOTION, 'OFF_SCALE_MOTION');
    }

    /**
     * Shadows are the Design System's three elevations, and the ones written by hand are only ever fewer.
     *
     * An edge drawn as an inner shadow of 1 px is no elevation and passes, as wide as that at any zoom of the hub's map or not.
     * A list of shadows is on the scale when each of them is.
     *
     * Changes that must make it fail: a box-shadow of 0 6px 18px in the hub; one more use of a value already listed.
     *
     * @return void
     */
    public function test_shadows_are_elevation_steps(): void {
        $declarations = $this->declarations('box-shadow');
        $this->assertGreaterThanOrEqual(55, count($declarations), 'fewer than 55 box-shadow declarations read');
        $edges = array_map(static fn(string $width): string => "inset 0 0 0 {$width} ", ['1px', sprintf(self::BY_ZOOM, '1px')]);
        $off = [];
        foreach ($declarations as [$selector, $property, $value]) {
            $layers = array_map(trim(...), preg_split('/,(?![^()]*\))/', $value));
            $on = array_filter($layers, static fn(string $layer): bool => $layer === 'none'
                || in_array($layer, self::SHADOW_TOKENS, true)
                || preg_match('/^var\(--local-dimensions-elevation-(?:sm|md|lg)\)$/', $layer)
                || array_filter($edges, static fn(string $edge): bool => str_starts_with($layer, $edge)));
            if (count($on) < count($layers)) {
                $off[] = [str_replace(self::SHADOW, 'S', $value), "{$selector} { {$property}: {$value} }"];
            }
        }
        $this->assert_ratchet($off, self::OFF_SCALE_SHADOW, 'OFF_SCALE_SHADOW');
    }

    /**
     * A focus ring takes the family's width, and the ones of a fixed width are only ever fewer; none is the hub's.
     *
     * On the hub's map, which is drawn smaller the further it is, a ring may divide that width by the zoom, in whole
     * pixels upwards, and in that one form.
     *
     * Changes that must make it fail: a ring of 2px in the hub; a ring divided by anything but the zoom.
     *
     * @return void
     */
    public function test_focus_rings_take_the_ring_width(): void {
        $widths = [...self::RING_WIDTHS, 'round(up, ' . sprintf(self::BY_ZOOM, self::RING_WIDTHS[0]) . ', 1px)'];
        $off = [];
        $hub = [];
        $rings = 0;
        foreach ($this->declarations('outline(?:-width)?') as [$selector, $property, $value]) {
            $ring = str_contains($selector, ':focus') || str_contains($value, 'var(--local-dimensions-focus-ring)');
            if (!$ring || in_array($value, ['none', '0'], true)) {
                continue;
            }
            $rings++;
            if (in_array($this->tokens($value)[0], $widths, true)) {
                continue;
            }
            $off[] = [$value, "{$selector} { {$property}: {$value} }"];
            if (str_contains($selector, '.local-dimensions-hubv2-')) {
                $hub[] = $selector;
            }
        }
        $this->assertGreaterThanOrEqual(80, $rings, 'fewer than 80 focus rings read');
        $this->assertSame([], $hub, 'Every ring of the hub takes var(--local-dimensions-focus-width).');
        $this->assert_ratchet($off, self::FIXED_RING, 'FIXED_RING');
    }

    /**
     * Nothing is written in capitals: a label is emphasised with weight, never with case.
     *
     * This is the Design System's third rule everywhere (decision D7), and it has no exceptions to count down.
     *
     * Changes that must make it fail: a text-transform of uppercase, small capitals, or Bootstrap's text-uppercase.
     *
     * @return void
     */
    public function test_nothing_is_in_capitals(): void {
        $found = [];
        foreach ($this->declarations('text-transform|font-variant(?:-caps)?') as [$selector, $property, $value]) {
            if (preg_match('/uppercase|small-caps/i', $value)) {
                $found[] = "{$selector} { {$property}: {$value} }";
            }
        }
        $root = dirname(__DIR__, 2);
        $read = 0;
        foreach (['templates' => 'mustache', 'amd/src' => 'js', 'js/esm/src' => 'tsx'] as $directory => $extension) {
            $files = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator("{$root}/{$directory}"));
            foreach ($files as $file) {
                if ($file->isFile() && $file->getExtension() === $extension) {
                    $read++;
                    if (preg_match('/\btext-uppercase\b|textTransform/', file_get_contents($file->getPathname()))) {
                        $found[] = substr($file->getPathname(), strlen($root) + 1);
                    }
                }
            }
        }
        $this->assertGreaterThanOrEqual(100, $read, 'fewer than 100 sources read: have they moved?');
        $this->assertSame([], $found, 'Write the label in sentence case, in the string itself.');
    }
}
