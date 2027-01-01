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

use PHPUnit\Framework\Attributes\CoversClass;

/**
 * The whole colour contract, as a build gate.
 *
 * No linter reads a colour role: phpcs, phpdoc, the mustache lint and stylelint cannot tell a
 * focus ring drawn with a box-shadow from one drawn with an outline, a token chain that terminates
 * in core's value from one that terminates in a frozen literal, a dark rule that assigns a
 * decorative shadow from one that assigns a whole surface, or an activation selector scoped to
 * body from one that matches through any ancestor. So each rule of the design is a test here.
 *
 * Each test names the change that must make it fail. When editing a test, apply that change and
 * confirm it does: a test that still passes against it certifies nothing.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(\local_dimensions\local\colour_mode::class)]
final class colour_tokens_test extends \basic_testcase {
    /** @var string This plugin's token namespace. The sibling's differs only in the frankenstyle part. */
    private const PREFIX = '--local-dimensions-';

    /** @var string The sentinel both plugins' prefixes are rewritten to before the blocks are compared. */
    private const SENTINEL = '--DIMENSIONS-';

    /** @var string The family sibling whose token block must match this one under its own prefix. */
    private const SIBLING = 'block_dimensions';

    /** @var string That sibling's own token namespace. */
    private const SIBLING_PREFIX = '--block-dimensions-';

    /**
     * @var array The 34 token suffixes, in declaration order.
     *
     * This array is byte-identical in both plugins' copies of this file and is the parity floor:
     * it needs no sibling installed, so a rename in one plugin fails that plugin's own build.
     */
    private const SUFFIXES = [
        'surface', 'surface-alt', 'surface-inset', 'line',
        'ink', 'ink-muted', 'ink-faint', 'ink-strong',
        'accent', 'accent-hover',
        'brand-ink', 'brand-tint', 'brand-edge',
        'success-ink', 'success-tint', 'success-edge',
        'warning-ink', 'warning-tint', 'warning-edge',
        'danger-ink', 'danger-tint', 'danger-edge',
        'info-ink', 'info-tint', 'info-edge',
        'neutral-ink', 'neutral-tint', 'neutral-edge',
        'brand-fill', 'on-brand-fill',
        'focus-ring', 'shadow', 'scrim', 'favourite',
    ];

    /**
     * @var array Suffix => the exact declaration text the token block must carry.
     *
     * Compared for equality, not with a shape regex: a pattern cannot prove which literal a chain
     * terminates in, and that literal is what Moodle 4.5 renders wherever the chain has no
     * Bootstrap 4 rung.
     */
    private const LIGHT = [
        'surface' => 'var(--bs-body-bg, var(--white, #fff))',
        'surface-alt' => 'var(--bs-tertiary-bg, var(--light, #f8f9fa))',
        'surface-inset' => 'var(--bs-secondary-bg, #e9ecef)',
        'line' => 'var(--bs-border-color, #dee2e6)',
        'ink' => 'var(--bs-body-color, #1d2125)',
        'ink-muted' => 'var(--bs-secondary-color, #495057)',
        'ink-faint' => 'var(--bs-tertiary-color, #6a737b)',
        'ink-strong' => 'var(--bs-emphasis-color, var(--gray-dark, #343a40))',
        'accent' => 'var(--bs-link-color, var(--primary, #0f6cbf))',
        'accent-hover' => 'var(--bs-link-hover-color, #0c5699)',
        'brand-ink' => 'var(--bs-primary-text-emphasis, #062b4c)',
        'brand-tint' => 'var(--bs-primary-bg-subtle, #cfe2f2)',
        'brand-edge' => 'var(--bs-primary-border-subtle, #9fc4e5)',
        'success-ink' => 'var(--bs-success-text-emphasis, #153114)',
        'success-tint' => 'var(--bs-success-bg-subtle, #d7e4d6)',
        'success-edge' => 'var(--bs-success-border-subtle, #aecaad)',
        'warning-ink' => 'var(--bs-warning-text-emphasis, #60451f)',
        'warning-tint' => 'var(--bs-warning-bg-subtle, #fcefdc)',
        'warning-edge' => 'var(--bs-warning-border-subtle, #f9deb8)',
        'danger-ink' => 'var(--bs-danger-text-emphasis, #51140d)',
        'danger-tint' => 'var(--bs-danger-bg-subtle, #f4d6d2)',
        'danger-edge' => 'var(--bs-danger-border-subtle, #eaada6)',
        'info-ink' => 'var(--bs-info-text-emphasis, #00343c)',
        'info-tint' => 'var(--bs-info-bg-subtle, #cce6ea)',
        'info-edge' => 'var(--bs-info-border-subtle, #99cdd5)',
        'neutral-ink' => 'var(--bs-secondary-text-emphasis, #525557)',
        'neutral-tint' => 'var(--bs-secondary-bg-subtle, #f5f6f8)',
        'neutral-edge' => 'var(--bs-secondary-border-subtle, #ebeef0)',
        'brand-fill' => 'var(--bs-primary, var(--primary, #0f6cbf))',
        'on-brand-fill' => '#fff',
        'focus-ring' => 'var(--bs-emphasis-color, var(--gray-dark, #343a40))',
        'shadow' => 'rgba(0, 0, 0, 0.1)',
        'scrim' => 'rgba(255, 255, 255, 0.72)',
        'favourite' => '#e8590c',
    ];

    /** @var string The theme_dimensions family namespace: read first by every contract token, never declared here. */
    private const FAMILY = '--dimensions-';

    /**
     * @var array Token-block suffixes that are NOT in the family contract: they stay plain literals.
     *
     * Empty: favourite joined the contract as --dimensions-favourite (Design System D198), so every
     * token-block suffix reads its family token first.
     */
    private const NOT_IN_CONTRACT = [];

    /** @var array The local-only motion tokens in the :root rule, suffix => the fallback they carry. */
    private const MOTION = [
        'motion-fast' => '150ms',
        'motion-base' => '250ms',
        'motion-ease' => 'cubic-bezier(0.4, 0, 0.2, 1)',
    ];

    /** @var array The local-only radius scale in the :root rule, suffix => the fallback it carries (the family's scale). */
    private const RADIUS = [
        'radius-xs' => '4px',
        'radius-sm' => '6px',
        'radius-md' => '8px',
        'radius-lg' => '12px',
        'radius-xl' => '16px',
    ];

    /**
     * @var array Colours of the family outside the 34-token contract, suffix => the fallback each carries: one of
     *            the token block's at an alpha, which follows the page's mode without a rule of its own there.
     */
    private const MIXES = [
        'hover' => 'color-mix(in srgb, var(--local-dimensions-brand-edge) 30%, transparent)',
    ];

    /** @var array The width of the family's focus ring, in the :root rule, suffix => the fallback it carries. */
    private const RING = ['focus-width' => '2px'];

    /**
     * @var array The Design System's elevations, suffix => the fallback each carries: the plugin's own shadow colour, which
     *            has a dark value, so that these need none.
     */
    private const ELEVATION = [
        'elevation-sm' => '0 1px 2px var(--local-dimensions-shadow), 0 1px 3px var(--local-dimensions-shadow)',
        'elevation-md' => '0 4px 12px var(--local-dimensions-shadow)',
        'elevation-lg' => '0 12px 32px var(--local-dimensions-shadow)',
    ];

    /** @var array The line of a control, darker than a hairline (Design System D36), suffix => the fallback it carries. */
    private const CONTROL_LINE = ['control-line' => 'var(--bs-gray-500, #8f959e)'];

    /** @var array The colours mixed of an edge and an ink of one tone: a lens's middle step, and a picked card's edge. */
    private const TWO_TONES = ['lens-mid', 'picked-line'];

    /**
     * @var array The hub's lens grounds, class suffix => [the ground's token, the ink's]. One tone: what the usage lens counts
     *            steps from its edge to its ink, and the other two lenses paint their first step.
     */
    private const LENS_GROUNDS = [
        'unused' => ['surface', 'ink'],
        'low' => ['info-edge', 'ink-strong'],
        'used' => ['info-edge', 'ink-strong'],
        'ruled' => ['info-edge', 'ink-strong'],
        'related' => ['info-edge', 'ink-strong'],
        'mid' => ['lens-mid', 'lens-mid-ink'],
        'high' => ['info-ink', 'surface'],
        'cannotfire' => ['warning-tint', 'warning-ink'],
        'quiet' => ['surface-alt', 'ink'],
    ];

    /**
     * @var array What a card is in a simulation, class suffix => [the ground's token, the ink's]: a state and no value of the lens,
     *            so what is done has the tone of success. The legend has the sign of each and no swatch.
     */
    private const SIMULATION_GROUNDS = ['done' => ['success-tint', 'ink-strong'], 'stops' => ['surface', 'ink-strong']];

    /**
     * @var array The colours a lens is made of on a site with the family's theme, by mode, as its compiled sheet has them for the
     *            Bootstrap names the tokens read. Its dark tones are not core's: there the middle step is a light one.
     */
    private const FAMILY_TONES = [
        'light' => [
            'surface' => '#f8f9fa',
            'info-edge' => '#99cdd5',
            'info-ink' => '#00343c',
        ],
        'dark' => [
            'surface' => '#242525',
            'info-edge' => '#3b6f78',
            'info-ink' => '#ccfcff',
        ],
    ];

    /** @var string The course card's root (moodle-dev/docs/course-card/CONTRACT.md): the one rule that declares its tokens. */
    private const CARD_ROOT = '.local-dimensions-course-card-lg';

    /** @var string The course card's token namespace, under this plugin's own. */
    private const CARD_PREFIX = '--local-dimensions-card-';

    /**
     * @var array The course card contract's token suffixes (its section 7), each read as --dimensions-card-<suffix>
     *            first. tests/local/course_card_contract_test.php holds the same list and checks the chains.
     */
    private const CARD_SUFFIXES = [
        'radius', 'border-width', 'border', 'surface', 'ink', 'ink-muted', 'title-hover', 'cover-height',
        'cover-fallback', 'cover-overlay', 'chip-bg', 'chip-ink', 'extra-bg', 'extra-icon', 'track', 'fill',
        'track-height', 'done', 'done-bg', 'done-ink', 'done-edge', 'shadow', 'shadow-hover', 'focus-ring',
        'focus-width', 'locked-opacity', 'close-bg', 'close-bg-hover', 'close-edge', 'transition',
    ];

    /**
     * @var array The only two tokens the mode layer may assign, and nothing else may join them.
     *
     * Not favourite: an icon keeps its hue and its dark colour is the family theme's (Design System D198).
     */
    private const DARK_OWNED = ['shadow', 'scrim'];

    /**
     * @var string The dark activation selector, both arms, exactly as the stylesheet writes it.
     *
     * Two arms because hosts write data-bs-theme in two places: core (theme_boost, from 5.3) on
     * the html element, theme_moove on document.body. The subject of both arms is body - the
     * element the token block is declared on - so a nested element carrying the attribute cannot
     * reach the plugin: body's only ancestor is html.
     */
    private const DARK_ACTIVATION_SELECTOR = 'body[' . colour_mode::HOST_ATTRIBUTE . '="'
        . colour_mode::DARK . '"], [' . colour_mode::HOST_ATTRIBUTE . '="'
        . colour_mode::DARK . '"] body';

    /**
     * @var array Core's own --bs-* values on the light page.
     *
     * As Boost compiles them on Moodle 5.2: the ":root,[data-bs-theme=\"light\"]" block of
     * Bootstrap 5.3.
     */
    private const CORE_LIGHT = [
        '--bs-body-bg' => '#ffffff',
        '--bs-tertiary-bg' => '#f8f9fa',
        '--bs-secondary-bg' => '#e9ecef',
        '--bs-border-color' => '#dee2e6',
        '--bs-body-color' => '#1d2125',
        '--bs-secondary-color' => 'rgba(29, 33, 37, 0.75)',
        '--bs-tertiary-color' => 'rgba(29, 33, 37, 0.5)',
        '--bs-emphasis-color' => '#000000',
        '--bs-link-color' => '#0f6cbf',
        '--bs-link-hover-color' => '#0c5699',
        '--bs-focus-ring-color' => 'rgba(15, 108, 191, 0.25)',
        '--bs-primary' => '#0f6cbf',
        '--bs-primary-text-emphasis' => '#062b4c',
        '--bs-primary-bg-subtle' => '#cfe2f2',
        '--bs-primary-border-subtle' => '#9fc4e5',
        '--bs-success-text-emphasis' => '#153114',
        '--bs-success-bg-subtle' => '#d7e4d6',
        '--bs-success-border-subtle' => '#aecaad',
        '--bs-warning-text-emphasis' => '#60451f',
        '--bs-warning-bg-subtle' => '#fcefdc',
        '--bs-warning-border-subtle' => '#f9deb8',
        '--bs-danger-text-emphasis' => '#51140d',
        '--bs-danger-bg-subtle' => '#f4d6d2',
        '--bs-danger-border-subtle' => '#eaada6',
        '--bs-info-text-emphasis' => '#00343c',
        '--bs-info-bg-subtle' => '#cce6ea',
        '--bs-info-border-subtle' => '#99cdd5',
        '--bs-secondary-text-emphasis' => '#525557',
        '--bs-secondary-bg-subtle' => '#f5f6f8',
        '--bs-secondary-border-subtle' => '#ebeef0',
    ];

    /**
     * @var array Core's own --bs-* values on the dark page, from the same compiled sheet.
     *
     * A name absent here is one core does not redefine under the dark attribute, so the light
     * value stands. --bs-primary is the one that matters: it does not flip, so the brand is used
     * only as a solid fill under on-brand-fill, never as an ink. --bs-focus-ring-color is listed
     * with its unchanged light value because core does not flip it either, which is why the
     * plugin's ring chains --bs-emphasis-color instead.
     */
    private const CORE_DARK = [
        '--bs-body-bg' => '#1d2125',
        '--bs-tertiary-bg' => '#292e33',
        '--bs-secondary-bg' => '#343a40',
        '--bs-border-color' => '#495057',
        '--bs-body-color' => '#dee2e6',
        '--bs-secondary-color' => 'rgba(222, 226, 230, 0.75)',
        '--bs-tertiary-color' => 'rgba(222, 226, 230, 0.5)',
        '--bs-emphasis-color' => '#ffffff',
        '--bs-link-color' => '#6fa7d9',
        '--bs-link-hover-color' => '#8cb9e1',
        '--bs-focus-ring-color' => 'rgba(15, 108, 191, 0.25)',
        '--bs-primary-text-emphasis' => '#6fa7d9',
        '--bs-primary-bg-subtle' => '#031626',
        '--bs-primary-border-subtle' => '#094173',
        '--bs-success-text-emphasis' => '#86af84',
        '--bs-success-bg-subtle' => '#0b180a',
        '--bs-success-border-subtle' => '#20491e',
        '--bs-warning-text-emphasis' => '#f6ce95',
        '--bs-warning-bg-subtle' => '#302310',
        '--bs-warning-border-subtle' => '#90682f',
        '--bs-danger-text-emphasis' => '#df8379',
        '--bs-danger-bg-subtle' => '#280a06',
        '--bs-danger-border-subtle' => '#791d13',
        '--bs-info-text-emphasis' => '#66b3c0',
        '--bs-info-bg-subtle' => '#001a1e',
        '--bs-info-border-subtle' => '#004d5a',
        '--bs-secondary-text-emphasis' => '#e2e5e9',
        '--bs-secondary-bg-subtle' => '#292a2c',
        '--bs-secondary-border-subtle' => '#7c7f83',
    ];

    /**
     * @var array The Bootstrap 4 legacy names Moodle 4.5's Boost declares on :root.
     *
     * Moodle 4.5 declares no --bs-* name, so there a chain var(--bs-NEW, var(--BS4-OLD, #literal))
     * takes the value of its Bootstrap 4 rung when that name is listed here, and its literal only
     * otherwise. The bs4 resolution in resolve() follows the same rule, so the 4.5 contrast check
     * measures what the browser renders even if a literal drifts from core's 4.5 value. Identical
     * in block_dimensions' copy of this test.
     */
    private const CORE_BS4 = [
        '--white' => '#fff',
        '--light' => '#f8f9fa',
        '--gray' => '#6a737b',
        '--gray-dark' => '#343a40',
        '--primary' => '#0f6cbf',
        '--secondary' => '#ced4da',
    ];

    /**
     * @var array Foreground token, background token, WCAG floor and, where they are not all three, the resolutions checked.
     *
     * Every row is checked in three resolutions - 5.x light, 5.x dark and the Moodle 4.5 fallback
     * (see resolve_bs4()) - so a chain that is right on one branch and wrong on another cannot pass.
     * Only the lenses' middle step leaves the last one out: its page is React's, which no Moodle before 5.2 draws.
     *
     * Omitted on purpose: accent, brand-ink and danger-ink as normal text on surface-inset measure
     * 4.50, 4.50 and 4.20 in dark - core's own values against core's own surface - so they are
     * banned by test_no_low_contrast_ink_on_the_inset_surface instead. ink-faint (3.07:1 on
     * surface-inset in light) is allowed only as inactive-control text under WCAG 1.4.3's
     * incidental exception; see test_ink_faint_is_only_inactive_text.
     */
    private const PAIRS = [
        ['ink', 'surface', 4.5],
        ['ink', 'surface-alt', 4.5],
        ['ink', 'surface-inset', 4.5],
        ['ink-muted', 'surface', 4.5],
        ['ink-muted', 'surface-alt', 4.5],
        ['ink-muted', 'surface-inset', 4.5],
        ['ink-strong', 'surface', 4.5],
        ['ink-strong', 'surface-alt', 4.5],
        ['ink-strong', 'surface-inset', 4.5],
        ['accent', 'surface', 4.5],
        ['accent', 'surface-alt', 4.5],
        ['accent-hover', 'surface', 4.5],
        ['accent-hover', 'surface-alt', 4.5],
        ['accent-hover', 'surface-inset', 4.5],
        ['on-brand-fill', 'brand-fill', 4.5],
        ['focus-ring', 'surface', 3.0],
        ['focus-ring', 'surface-alt', 3.0],
        ['focus-ring', 'surface-inset', 3.0],
        ['favourite', 'surface', 3.0],
        ['favourite', 'surface-alt', 3.0],
        ['favourite', 'surface-inset', 3.0],
        ['brand-ink', 'brand-tint', 4.5],
        ['success-ink', 'success-tint', 4.5],
        ['warning-ink', 'warning-tint', 4.5],
        ['danger-ink', 'danger-tint', 4.5],
        ['info-ink', 'info-tint', 4.5],
        ['neutral-ink', 'neutral-tint', 4.5],
        // The checker's chosen finding.
        ['ink-strong', 'brand-tint', 4.5],
        // The hub's lenses: the information tone's edge, the mix of it with its ink, and its ink, each under its own ink.
        ['ink-strong', 'info-edge', 4.5],
        ['ink-strong', 'lens-mid', 4.5, ['light', 'dark']],
        ['surface', 'info-ink', 4.5],
        // On the map's canvas: the current card's edge, and the lines a lens draws.
        ['brand-ink', 'surface-alt', 3.0],
        ['info-ink', 'surface-alt', 3.0],
    ];

    /**
     * @var array The enrolment state tokens, suffix => the token-block suffix each one aliases.
     *
     * Declared in a bare body rule of their own, outside the 34-token contract, and nothing but
     * aliases: every state family is one of the tone families above, so a state adds no colour.
     */
    private const STATE_ALIASES = [
        'state-enrolled-bg' => 'brand-fill',
        'state-enrolled-ink' => 'on-brand-fill',
        'state-enrolled-edge' => 'brand-fill',
        'state-scheduled-bg' => 'brand-tint',
        'state-scheduled-ink' => 'brand-ink',
        'state-scheduled-edge' => 'brand-edge',
        'state-pending-bg' => 'warning-tint',
        'state-pending-ink' => 'warning-ink',
        'state-pending-edge' => 'warning-edge',
        'state-open-bg' => 'success-tint',
        'state-open-ink' => 'success-ink',
        'state-open-edge' => 'success-edge',
        'state-guest-bg' => 'info-tint',
        'state-guest-ink' => 'info-ink',
        'state-guest-edge' => 'info-edge',
        'state-neutral-bg' => 'surface-inset',
        'state-neutral-ink' => 'neutral-ink',
        'state-neutral-edge' => 'line',
    ];

    /**
     * @var array Foreground, background and floor of every pair the state area paints.
     *
     * The pill (the family's ink on its fill, on both cards and in the tracker's disc), the
     * tracker's message box (the family's ink on the box's surface, the pill being transparent
     * there; never the enrolled family, which a locked card cannot be in), and the plan card's
     * action button. The route line is ink-muted and accent on the surface (the tracker raises it
     * onto one over the veil), pairs the token PAIRS above already hold.
     */
    private const STATE_PAIRS = [
        ['state-enrolled-ink', 'state-enrolled-bg', 4.5],
        ['state-scheduled-ink', 'state-scheduled-bg', 4.5],
        ['state-pending-ink', 'state-pending-bg', 4.5],
        ['state-open-ink', 'state-open-bg', 4.5],
        ['state-guest-ink', 'state-guest-bg', 4.5],
        ['state-neutral-ink', 'state-neutral-bg', 4.5],
        ['state-scheduled-ink', 'surface', 4.5],
        ['state-pending-ink', 'surface', 4.5],
        ['state-open-ink', 'surface', 4.5],
        ['state-guest-ink', 'surface', 4.5],
        ['state-neutral-ink', 'surface', 4.5],
        ['on-brand-fill', 'brand-fill', 4.5],
    ];

    /** @var array Tokens that may not be normal-size text on surface-inset (dark: 4.50, 4.50, 4.20). */
    private const DENIED_ON_INSET = ['accent', 'brand-ink', 'danger-ink'];

    /**
     * @var int Coloured-ink rules whose effective background the scanner cannot resolve.
     *
     * A ratchet asserted for equality, so raising it fails the test and so does adding an
     * unresolvable pairing. Lower it only together with the change that made a pairing resolvable.
     * The filter line's hovered "Clear all" is one (design system D176, brand ink under the pointer): a link
     * button paints no ground, and neither does the row it sits on.
     */
    private const UNRESOLVED_BUDGET = 16;

    /**
     * @var array Rules painted with an admin-chosen colour, inside which no mode token may appear.
     *
     * The boundary is the element carrying the admin colour. Inside it contrast is relative to that
     * colour, not to the page, so a mode token there would measure against the wrong ground; the
     * island stays as it is when the page goes dark, because the admin's colour does not change.
     * The glass chips are listed because they are alpha over the admin's own fill, and so is the
     * hero's due-date card with everything in it (its calendar icon among them), whose class names
     * do not name the hero.
     */
    private const ISLAND_ROOTS = [
        '.local-dimensions-hero',
        '.local-dimensions-duedate',
        '.local-dimensions-central-plans-detail-header',
        '.local-dimensions-central-plans-optpanel',
        '.local-dimensions-central-plans-chip-glass',
        '.local-dimensions-central-plans-gear-onhead',
        '.local-dimensions-plans-switch-dark',
        '.local-dimensions-related-modal-close',
        '.local-dimensions-return-fab',
        '.local-dimensions-learnmore-btn',
    ];

    /** @var array Custom properties that carry admin instance data, which the mode layer may not own. */
    private const ADMIN_COLOUR_NAMES = [
        '--dimension-custombgcolor',
        '--dimension-customtextcolor',
        '--hero-bg-image',
        '--hero-overlay-color',
        '--ld-plans-hdr-0',
        '--ld-plans-hdr-48',
        '--ld-plans-hdr-100',
        '--local-dimensions-fab-color',
    ];

    /**
     * @var array Custom properties the stylesheet reads but deliberately never declares.
     *
     * Each is set on the element rather than in the sheet: admin instance data emitted
     * inline by a template (return_button.mustache), a width written by an AMD module at
     * runtime, and the height of the window, which the workspace writes on each layer over the
     * page (visibleheight.ts, Menu.tsx) and the sheet reads with a fallback. None is a design token,
     * but each has to be named here or test_every_token_read_is_declared would report it as a typo.
     */
    private const INLINE_DECLARED = [
        '--local-dimensions-fab-color',
        '--local-dimensions-plans-master-width',
        '--local-dimensions-hubv2-window',
    ];

    /**
     * @var array The named literal exemptions, each of which must match at least one live literal.
     *
     * Checked in both directions: an unexempted literal fails, and so does an exemption matching
     * nothing, so the list cannot rot into a blanket allowance. Keys are a selector substring, the
     * property and the literal itself; a family-level entry would let a second literal in beside
     * the first.
     */
    private const LITERAL_EXEMPTIONS = [
        [
            'selector' => '.local-dimensions-hero-title',
            'property' => 'color',
            'value' => 'rgba(255, 255, 255, 1)',
            'why' => 'Island ink: the fallback when the admin set no text colour, over the admin\'s own fill.',
        ],
        [
            'selector' => '.local-dimensions-hero-description',
            'property' => 'color',
            'value' => 'rgba(255, 255, 255, 0.85)',
            'why' => 'Island ink: the fallback when the admin set no text colour, over the admin\'s own fill.',
        ],
        [
            'selector' => '.local-dimensions-duedate-card',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.15)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-duedate-card',
            'property' => 'border',
            'value' => 'rgba(255, 255, 255, 0.25)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-duedate-card',
            'property' => 'color',
            'value' => 'rgba(255, 255, 255, 1)',
            'why' => 'Island ink for the calendar mask: the fallback when the admin set no text colour.',
        ],
        [
            'selector' => '.local-dimensions-duedate-label',
            'property' => 'color',
            'value' => 'rgba(255, 255, 255, 0.7)',
            'why' => 'Island ink: the fallback when the admin set no text colour, over the admin\'s own fill.',
        ],
        [
            'selector' => '.local-dimensions-duedate-value',
            'property' => 'color',
            'value' => 'rgba(255, 255, 255, 1)',
            'why' => 'Island ink: the fallback when the admin set no text colour, over the admin\'s own fill.',
        ],
        [
            'selector' => '.local-dimensions-hero-collapse',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.14)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-hero-collapse',
            'property' => 'border',
            'value' => 'rgba(255, 255, 255, 0.4)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-hero-collapse',
            'property' => 'color',
            'value' => 'rgba(255, 255, 255, 1)',
            'why' => 'Island ink: the fallback when the admin set no text colour, over the admin\'s own fill.',
        ],
        [
            'selector' => '.local-dimensions-hero-collapse:hover',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.26)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-collapsible-toggle',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.16)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-collapsible-toggle',
            'property' => 'border',
            'value' => 'rgba(255, 255, 255, 0.3)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-collapsible-toggle:hover',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.26)',
            'why' => 'Glass over the admin\'s own fill or photograph; relative to the island, not to the page.',
        ],
        [
            'selector' => '.local-dimensions-hero-has-image::before',
            'property' => 'background',
            'value' => 'rgba(0, 0, 0, 0.8)',
            'why' => 'Overlay black over an arbitrary photograph: legibility is relative to the image.',
        ],
        [
            'selector' => '.local-dimensions-hero-has-image::before',
            'property' => 'background',
            'value' => 'rgba(0, 0, 0, 0.9)',
            'why' => 'Overlay black over an arbitrary photograph: legibility is relative to the image.',
        ],
        [
            'selector' => 'customscss',
            'property' => 'background-color',
            'value' => '#1e1e2e',
            'why' => 'Catppuccin Mocha on the custom-SCSS editor: theme-invariant on purpose, like a diff view.',
        ],
        [
            'selector' => 'customscss',
            'property' => 'color',
            'value' => '#cdd6f4',
            'why' => 'Catppuccin Mocha on the custom-SCSS editor: theme-invariant on purpose, like a diff view.',
        ],
        [
            'selector' => 'customscss',
            'property' => 'border',
            'value' => '#45475a',
            'why' => 'Catppuccin Mocha on the custom-SCSS editor: theme-invariant on purpose, like a diff view.',
        ],
        [
            'selector' => "customscss_editor']:focus",
            'property' => 'border-color',
            'value' => '#89b4fa',
            'why' => 'Catppuccin Mocha\'s own focus blue, chosen against that editor\'s fixed dark ground.',
        ],
        [
            'selector' => '.local-dimensions-filter-tabs',
            'property' => '--local-dimensions-tabs-mask-color-left',
            'value' => 'black',
            'why' => 'A mask-image alpha stop, not a colour: it decides where the platter fades, never a shade.',
        ],
        [
            'selector' => '.local-dimensions-filter-tabs',
            'property' => '--local-dimensions-tabs-mask-color-right',
            'value' => 'black',
            'why' => 'A mask-image alpha stop, not a colour: it decides where the platter fades, never a shade.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-detail-header',
            'property' => 'background',
            'value' => '#0f6cbf',
            'why' => 'Gradient stop fallback for --ld-plans-hdr-0, which helper::darken_hex derives from the admin.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-detail-header',
            'property' => 'background',
            'value' => '#0d5a9f',
            'why' => 'Gradient stop fallback for --ld-plans-hdr-48, which helper::darken_hex derives from the admin.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-detail-header',
            'property' => 'background',
            'value' => '#0a4680',
            'why' => 'Gradient stop fallback for --ld-plans-hdr-100, which helper::darken_hex derives from the admin.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-gear-onhead:hover',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.12)',
            'why' => 'Glass on the plans header island, composited over the admin\'s own gradient.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-optpanel',
            'property' => 'border',
            'value' => 'rgba(255, 255, 255, 0.18)',
            'why' => 'Glass on the plans header island, composited over the admin\'s own gradient.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-optpanel',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.12)',
            'why' => 'Glass on the plans header island, composited over the admin\'s own gradient.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-chip-glass',
            'property' => 'border',
            'value' => 'rgba(255, 255, 255, 0.2)',
            'why' => 'Glass on the plans header island, composited over the admin\'s own gradient.',
        ],
        [
            'selector' => '.local-dimensions-central-plans-chip-glass',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.13)',
            'why' => 'Glass on the plans header island, composited over the admin\'s own gradient.',
        ],
        [
            'selector' => '.local-dimensions-plans-switch-dark',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.3)',
            'why' => 'The switch track on the plans header island, composited over the admin\'s own gradient.',
        ],
        [
            'selector' => '.local-dimensions-plans-switch-dark',
            'property' => 'background',
            'value' => '#0b427e',
            'why' => 'The checked switch on the plans header island, a darkening of the same admin gradient.',
        ],
        [
            'selector' => '.local-dimensions-related-modal-close',
            'property' => 'border',
            'value' => 'rgba(255, 255, 255, 0.28)',
            'why' => 'Glass on the referenced-competency modal\'s gradient header island.',
        ],
        [
            'selector' => '.local-dimensions-related-modal-close',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.16)',
            'why' => 'Glass on the referenced-competency modal\'s gradient header island.',
        ],
        [
            'selector' => '.local-dimensions-related-modal-close:hover',
            'property' => 'background',
            'value' => 'rgba(255, 255, 255, 0.3)',
            'why' => 'Glass on the referenced-competency modal\'s gradient header island.',
        ],
    ];

    /** @var array Properties whose value is a colour, and which therefore may not carry a literal. */
    private const COLOUR_PROPERTIES = [
        'color', 'background', 'background-color', 'background-image', 'box-shadow', 'fill', 'stroke',
        'text-decoration-color', 'caret-color', 'text-shadow', 'column-rule-color', 'accent-color',
    ];

    /**
     * Absolute path to the plugin root.
     *
     * @return string Plugin directory without a trailing separator.
     */
    private function plugin_root(): string {
        return dirname(__DIR__, 2);
    }

    /**
     * Every stylesheet the plugin ships.
     *
     * Includes any styles_<theme>.css, which Moodle loads for the matching theme: Moodle's grunt
     * stylelint task lints only a plugin's styles.css, so a banned value there would pass every
     * other gate.
     *
     * @param string|null $root Plugin directory, defaulting to this plugin's own.
     * @return array List of absolute stylesheet paths.
     */
    private function stylesheets(?string $root = null): array {
        $root = $root ?? $this->plugin_root();

        return array_merge([$root . '/styles.css'], glob($root . '/styles_*.css') ?: []);
    }

    /**
     * Every source file that can put a colour, a class or an attribute in front of a user.
     *
     * amd/build is excluded because it is generated from amd/src, and docs because .gitattributes
     * keeps it out of the release zip.
     *
     * @param string|null $root Plugin directory, defaulting to this plugin's own.
     * @return array List of absolute file paths.
     */
    private function source_files(?string $root = null): array {
        $root = $root ?? $this->plugin_root();
        $files = glob($root . '/*.php') ?: [];
        foreach (['templates', 'amd/src', 'classes', 'tests/behat'] as $relative) {
            $dir = $root . '/' . $relative;
            if (!is_dir($dir)) {
                continue;
            }
            $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($dir));
            foreach ($iterator as $file) {
                if (!$file->isFile()) {
                    continue;
                }
                if (!in_array($file->getExtension(), ['php', 'js', 'mustache', 'feature'], true)) {
                    continue;
                }
                $files[] = $file->getPathname();
            }
        }
        sort($files);

        return $files;
    }

    /**
     * A stylesheet with every comment blanked, line numbers preserved.
     *
     * @param string $path Absolute path to a stylesheet.
     * @return string The stylesheet text with comments replaced by their own newlines.
     */
    private function uncommented(string $path): string {
        return preg_replace_callback('~/\*.*?\*/~s', static function (array $m): string {
            return str_repeat("\n", substr_count($m[0], "\n"));
        }, file_get_contents($path));
    }

    /**
     * Split a stylesheet into flat rules, with comments removed.
     *
     * At-rule wrappers are unwrapped so the rules inside them are checked exactly like the rules
     * outside: a focus rule that only appears under a media query is still a focus rule. Each entry
     * carries the file, the 1-based line the selector starts on, the selector text and the
     * declaration body.
     *
     * @param string $path Absolute path to a stylesheet.
     * @return array List of arrays with keys file, line, selector and body.
     */
    private function rules(string $path): array {
        $css = $this->uncommented($path);
        $rules = [];
        $stack = [];
        $selectorstart = 0;
        $length = strlen($css);
        for ($i = 0; $i < $length; $i++) {
            $char = $css[$i];
            if ($char === '{') {
                $selector = trim(substr($css, $selectorstart, $i - $selectorstart));
                $line = substr_count(substr($css, 0, $selectorstart), "\n") + 1;
                $stack[] = [$selector, $i, $line];
                $selectorstart = $i + 1;
            } else if ($char === '}') {
                if ($stack) {
                    [$selector, $open, $line] = array_pop($stack);
                    $body = substr($css, $open + 1, $i - $open - 1);
                    /* An at-rule wrapper contains rules, not declarations; its children are
                       already collected on their own. */
                    if (!str_contains($body, '{')) {
                        $rules[] = [
                            'file' => basename($path),
                            'line' => $line,
                            'selector' => trim(preg_replace('/\s+/', ' ', $selector)),
                            'body' => $body,
                        ];
                    }
                }
                $selectorstart = $i + 1;
            }
        }

        return $rules;
    }

    /**
     * The declarations of one rule body, as property => value pairs.
     *
     * Custom properties are included: a literal in a plugin-owned custom property is as frozen as
     * one written on a colour property.
     *
     * @param string $body The text between a rule's braces.
     * @return array Lower-case property name => trimmed value.
     */
    private function declarations(string $body): array {
        $found = [];
        foreach (explode(';', $body) as $declaration) {
            if (!str_contains($declaration, ':')) {
                continue;
            }
            [$property, $value] = explode(':', $declaration, 2);
            $property = strtolower(trim($property));
            if ($property === '') {
                continue;
            }
            // On one line, as a function written over several would be.
            $found[$property] = trim(preg_replace(['/\s+/', '/\( /', '/ \)/'], [' ', '(', ')'], $value));
        }

        return $found;
    }

    /**
     * The body text of every at-rule whose prelude contains the given string.
     *
     * @param string $path Absolute path to a stylesheet.
     * @param string $prelude Substring the at-rule's prelude must contain.
     * @return array List of at-rule body strings.
     */
    private function at_rule_bodies(string $path, string $prelude): array {
        $css = $this->uncommented($path);
        $bodies = [];
        $offset = 0;
        while (($start = strpos($css, $prelude, $offset)) !== false) {
            $open = strpos($css, '{', $start);
            if ($open === false) {
                break;
            }
            $depth = 0;
            for ($i = $open; $i < strlen($css); $i++) {
                if ($css[$i] === '{') {
                    $depth++;
                } else if ($css[$i] === '}') {
                    $depth--;
                    if ($depth === 0) {
                        $bodies[] = substr($css, $open + 1, $i - $open - 1);
                        $offset = $i;
                        break;
                    }
                }
            }
            if ($depth !== 0) {
                break;
            }
        }

        return $bodies;
    }

    /**
     * The selectors of the two rules that own the colour contract.
     *
     * @return array List of selector strings.
     */
    private function contract_block_selectors(): array {
        return ['body', self::DARK_ACTIVATION_SELECTOR];
    }

    /**
     * The token block's declarations, read out of the stylesheet.
     *
     * The block is the bare body rule that declares the surface token, so any other bare body rule
     * in the sheet cannot be mistaken for it.
     *
     * @param string|null $root Plugin directory, defaulting to this plugin's own.
     * @param string|null $prefix Token namespace to look for, defaulting to this plugin's own.
     * @return array Full token name => declaration text.
     */
    private function token_block(?string $root = null, ?string $prefix = null): array {
        $prefix = $prefix ?? self::PREFIX;
        foreach ($this->rules(($root ?? $this->plugin_root()) . '/styles.css') as $rule) {
            if ($rule['selector'] !== 'body') {
                continue;
            }
            $declarations = $this->declarations($rule['body']);
            if (isset($declarations[$prefix . 'surface'])) {
                return $declarations;
            }
        }

        return [];
    }

    /**
     * The dark activation block's declarations, read out of the stylesheet.
     *
     * @return array Full token name => declaration text.
     */
    private function activation_block(): array {
        $wanted = self::DARK_ACTIVATION_SELECTOR;
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            if ($rule['selector'] !== $wanted) {
                continue;
            }
            return $this->declarations($rule['body']);
        }

        return [];
    }

    /**
     * The declaration a contract token must carry: the family token wrapped around the plugin's own chain.
     *
     * @param string $suffix Token suffix.
     * @param string $chain The plugin's own value, which is the fallback.
     * @return string The expected declaration text; the chain itself for a token outside the contract.
     */
    private function family_wrapped(string $suffix, string $chain): string {
        if (in_array($suffix, self::NOT_IN_CONTRACT, true)) {
            return $chain;
        }

        return 'var(' . self::FAMILY . $suffix . ', ' . $chain . ')';
    }

    /**
     * Strip the outermost var(--dimensions-x, ...) wrapper from a declaration, leaving the plugin's chain.
     *
     * Resolution measures the plugin's own chain, which is what renders without theme_dimensions.
     *
     * @param string $declaration A declared value.
     * @return string The inner fallback when the value is a family wrapper, the value otherwise.
     */
    private function family_unwrap(string $declaration): string {
        if (!preg_match('/^var\(\s*--dimensions-[a-z0-9-]+\s*,\s*(.*)\)$/s', $declaration, $m)) {
            return $declaration;
        }

        return trim($m[1]);
    }

    /**
     * Whether a value is var(--dimensions-<suffix>, ...) with that var() as its OUTERMOST function.
     *
     * The first var() must close on the last character: a family token read somewhere inside the
     * fallback is not the contract.
     *
     * @param string $value A declared value.
     * @param string $suffix The family suffix the value must read first.
     * @return bool True when the whole value is that one wrapper.
     */
    private function reads_family_first(string $value, string $suffix): bool {
        $opening = 'var(' . self::FAMILY . $suffix . ',';
        if (!str_starts_with($value, $opening) || !str_ends_with($value, ')')) {
            return false;
        }
        $depth = 0;
        $last = strlen($value) - 1;
        for ($i = 0; $i <= $last; $i++) {
            if ($value[$i] === '(') {
                $depth++;
            } else if ($value[$i] === ')') {
                $depth--;
                if ($depth === 0 && $i !== $last) {
                    return false;
                }
            }
        }

        return $depth === 0;
    }

    /* --------------------------------------------------------------------------------------- */
    /* Colour arithmetic. WCAG 2.x relative luminance, alpha compositing included.               */
    /* --------------------------------------------------------------------------------------- */

    /**
     * Parse a CSS colour into red, green, blue and alpha channels.
     *
     * Handles #rgb, #rrggbb, #rrggbbaa, rgb()/rgba() in both the comma and the space syntax, and
     * the two colour keywords this stylesheet family uses.
     *
     * @param string $colour A CSS colour value.
     * @return array|null [r, g, b, a] with r/g/b in 0-255 and a in 0-1, or null when unparseable.
     */
    private function parse_colour(string $colour): ?array {
        $colour = strtolower(trim($colour));
        if ($colour === 'white') {
            return [255, 255, 255, 1.0];
        }
        if ($colour === 'black') {
            return [0, 0, 0, 1.0];
        }
        if (preg_match('/^#([0-9a-f]{3,8})$/', $colour, $m)) {
            $hex = $m[1];
            if (strlen($hex) === 3 || strlen($hex) === 4) {
                $hex = preg_replace('/(.)/', '$1$1', $hex);
            }
            if (strlen($hex) !== 6 && strlen($hex) !== 8) {
                return null;
            }
            $alpha = strlen($hex) === 8 ? hexdec(substr($hex, 6, 2)) / 255 : 1.0;

            return [hexdec(substr($hex, 0, 2)), hexdec(substr($hex, 2, 2)), hexdec(substr($hex, 4, 2)), $alpha];
        }
        if (preg_match('/^rgba?\(([^)]*)\)$/', $colour, $m)) {
            $parts = preg_split('~[,/\s]+~', trim($m[1]), -1, PREG_SPLIT_NO_EMPTY);
            if (count($parts) < 3) {
                return null;
            }
            $channels = [];
            foreach (array_slice($parts, 0, 3) as $part) {
                $channels[] = str_ends_with($part, '%') ? (float) $part * 2.55 : (float) $part;
            }
            $alpha = 1.0;
            if (isset($parts[3])) {
                $alpha = str_ends_with($parts[3], '%') ? (float) $parts[3] / 100 : (float) $parts[3];
            }

            return [$channels[0], $channels[1], $channels[2], $alpha];
        }

        return null;
    }

    /**
     * Composite a translucent colour over an opaque backdrop.
     *
     * @param array $foreground Four channels as returned by parse_colour().
     * @param array $backdrop Four channels whose alpha is assumed to be 1.
     * @return array The opaque result, with alpha 1.
     */
    private function composite(array $foreground, array $backdrop): array {
        $alpha = $foreground[3];

        return [
            $foreground[0] * $alpha + $backdrop[0] * (1 - $alpha),
            $foreground[1] * $alpha + $backdrop[1] * (1 - $alpha),
            $foreground[2] * $alpha + $backdrop[2] * (1 - $alpha),
            1.0,
        ];
    }

    /**
     * WCAG 2.x relative luminance of an opaque colour.
     *
     * @param array $colour Four channels whose alpha is assumed to be 1.
     * @return float Relative luminance in 0..1.
     */
    private function luminance(array $colour): float {
        $channels = [];
        foreach (array_slice($colour, 0, 3) as $value) {
            $value = $value / 255;
            $channels[] = $value <= 0.03928 ? $value / 12.92 : (($value + 0.055) / 1.055) ** 2.4;
        }

        return 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];
    }

    /**
     * WCAG 2.x contrast ratio between a foreground and an opaque background.
     *
     * @param string $foreground Foreground CSS colour, possibly translucent.
     * @param string $background Background CSS colour, which must be opaque.
     * @return float|null The ratio, or null when either colour could not be parsed.
     */
    private function contrast(string $foreground, string $background): ?float {
        $fore = $this->parse_colour($foreground);
        $back = $this->parse_colour($background);
        if ($fore === null || $back === null) {
            return null;
        }
        if ($fore[3] < 1) {
            $fore = $this->composite($fore, $back);
        }
        $lighter = max($this->luminance($fore), $this->luminance($back));
        $darker = min($this->luminance($fore), $this->luminance($back));

        return ($lighter + 0.05) / ($darker + 0.05);
    }

    /**
     * Resolve a token declaration the way a browser on Moodle 4.5 does.
     *
     * The --bs-* rung is undefined there, so the fallback is taken; a Bootstrap 4 rung behind it
     * that CORE_BS4 declares is where the value comes from; only a chain with no such rung reaches
     * its terminal literal.
     *
     * @param string $declaration The token's declared value.
     * @return string|null The resolved CSS colour, or null when the chain has neither.
     */
    private function resolve_bs4(string $declaration): ?string {
        preg_match_all('/--[a-z0-9-]+/i', $declaration, $names);
        foreach ($names[0] as $rung) {
            if (isset(self::CORE_BS4[$rung])) {
                return self::CORE_BS4[$rung];
            }
        }
        if (preg_match_all('/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\)/i', $declaration, $matches)) {
            return end($matches[0]);
        }

        return null;
    }

    /**
     * A colour mixed of two others as a browser mixes it, from the two tokens and the share its declaration names.
     *
     * @param string $suffix The token, one of TWO_TONES.
     * @param string $mode One of light, dark or bs4.
     * @return string|null The colour, or null when the declaration is not such a mix.
     */
    private function mix_of_two(string $suffix, string $mode): ?string {
        $token = preg_quote(self::PREFIX, '/') . '([a-z-]+)';
        $pattern = '/^color-mix\(in srgb, var\(' . $token . '\) (\d+)%, var\(' . $token . '\)\)$/';
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            $value = $rule['selector'] === 'body' ? $this->declarations($rule['body'])[self::PREFIX . $suffix] ?? '' : '';
            if (!preg_match($pattern, $value, $m)) {
                continue;
            }
            $one = $this->parse_colour($this->resolve($m[1], $mode) ?? '');
            $other = $this->parse_colour($this->resolve($m[3], $mode) ?? '');
            if ($one === null || $other === null) {
                return null;
            }
            $one[3] = (int) $m[2] / 100;
            return vsprintf('rgb(%.3F %.3F %.3F)', $this->composite($one, $other));
        }

        return null;
    }

    /**
     * What the stylesheet declares for a colour mixed of two.
     *
     * @param string $suffix The token, one of TWO_TONES.
     * @return string The declaration, or '' for none.
     */
    private function declared_mix(string $suffix): string {
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            $value = $rule['selector'] === 'body' ? $this->declarations($rule['body'])[self::PREFIX . $suffix] ?? '' : '';
            if (str_starts_with($value, 'color-mix(')) {
                return $value;
            }
        }

        return '';
    }

    /**
     * Resolve one token to a concrete colour in one of the three resolutions.
     *
     * The declaration is read out of the stylesheet. In light and dark mode the chain's first var()
     * name is looked up in CORE_LIGHT / CORE_DARK, except that dark mode first takes the activation
     * block's own value for the tokens it assigns. In bs4 mode see resolve_bs4(). A declaration that
     * is not a var() chain is returned as written.
     *
     * @param string $suffix Token suffix, e.g. ink-muted.
     * @param string $mode One of light, dark or bs4.
     * @return string|null The resolved CSS colour, or null when the chain names a core value the
     *                     checked-in map does not carry.
     */
    private function resolve(string $suffix, string $mode): ?string {
        $name = self::PREFIX . $suffix;
        if ($mode === 'dark') {
            $dark = $this->activation_block();
            if (isset($dark[$name])) {
                return $this->family_unwrap($dark[$name]);
            }
        }
        if (in_array($suffix, self::TWO_TONES, true)) {
            return $this->mix_of_two($suffix, $mode);
        }
        $declaration = $this->token_block()[$name] ?? null;
        if ($declaration === null) {
            return null;
        }
        $declaration = $this->family_unwrap($declaration);
        if ($mode === 'bs4') {
            return $this->resolve_bs4($declaration);
        }
        if (!preg_match('/^var\(\s*(--[a-z0-9-]+)/i', $declaration, $m)) {
            return $declaration;
        }
        $core = $m[1];
        if ($mode === 'dark') {
            return self::CORE_DARK[$core] ?? self::CORE_LIGHT[$core] ?? null;
        }

        return self::CORE_LIGHT[$core] ?? null;
    }

    /* --------------------------------------------------------------------------------------- */
    /* The literal ban, the declaration contract and the family lock.                            */
    /* --------------------------------------------------------------------------------------- */

    /**
     * Every colour literal in the stylesheet, outside the blocks that own the contract.
     *
     * @return array List of arrays with keys where, selector, property and value.
     */
    private function literal_findings(): array {
        $contractselectors = $this->contract_block_selectors();
        $findings = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                if (in_array($rule['selector'], $contractselectors, true)) {
                    continue;
                }
                foreach ($this->declarations($rule['body']) as $property => $value) {
                    /* The course card's tokens are a contract block of their own, on the card root: their literals
                       are the contract's fallbacks, as the body block's are (test_card_tokens_live_on_the_card_root). */
                    if ($rule['selector'] === self::CARD_ROOT && str_starts_with($property, self::CARD_PREFIX)) {
                        continue;
                    }
                    $iscolour = in_array($property, self::COLOUR_PROPERTIES, true)
                        || str_starts_with($property, 'border')
                        || str_starts_with($property, 'outline')
                        || str_starts_with($property, 'background')
                        || str_starts_with($property, '--');
                    if (!$iscolour) {
                        continue;
                    }
                    $pattern = '/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\)|(?<![-\w])(?:white|black|red|green|'
                        . 'blue|silver|gray|grey|orange|yellow|purple|navy|teal|maroon|olive|lime|aqua|fuchsia)'
                        . '(?![-\w])/i';
                    if (!preg_match_all($pattern, $value, $matches)) {
                        continue;
                    }
                    foreach (array_unique($matches[0]) as $literal) {
                        $findings[] = [
                            'where' => $rule['file'] . ':' . $rule['line'],
                            'selector' => $rule['selector'],
                            'property' => $property,
                            'value' => $literal,
                        ];
                    }
                }
            }
        }

        return $findings;
    }

    /**
     * No colour literal may live outside the token block, the mode blocks or a named exemption.
     *
     * Checked in both directions; see LITERAL_EXEMPTIONS.
     *
     * Changes that must make it fail: put color: #6c757d back on any component rule; and delete an
     * exempted rule while leaving its allow-list entry behind.
     *
     * @return void
     */
    public function test_no_colour_literal_outside_the_token_block(): void {
        $findings = $this->literal_findings();
        $offenders = [];
        $matched = [];
        foreach ($findings as $finding) {
            $exempt = false;
            foreach (self::LITERAL_EXEMPTIONS as $index => $exemption) {
                if (
                    str_contains($finding['selector'], $exemption['selector'])
                    && $finding['property'] === $exemption['property']
                    && strcasecmp($finding['value'], $exemption['value']) === 0
                ) {
                    $matched[$index] = true;
                    $exempt = true;
                }
            }
            if (!$exempt) {
                $offenders[] = $finding['where'] . ' ' . $finding['property'] . ': ' . $finding['value']
                    . ' (' . $finding['selector'] . ')';
            }
        }
        foreach (self::LITERAL_EXEMPTIONS as $index => $exemption) {
            if (!isset($matched[$index])) {
                $offenders[] = 'exemption ' . $index . ' (' . $exemption['selector'] . ' '
                    . $exemption['property'] . ': ' . $exemption['value'] . ') matches nothing any more';
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'Colour lives in the token block and nowhere else, and every exemption must still match a '
                . 'live literal: ' . implode('; ', $offenders)
        );
    }

    /**
     * The token block declares exactly the contract, with exactly the declared text.
     *
     * Equality on the declaration string, not a shape regex; see LIGHT.
     *
     * Changes that must make it fail: rewrite one chain as a bare literal; delete a token; add a
     * token to the CSS without adding it to LIGHT.
     *
     * @return void
     */
    public function test_token_block_declares_exactly_the_contract(): void {
        $declared = $this->token_block();
        $expected = [];
        foreach (self::LIGHT as $suffix => $value) {
            $expected[self::PREFIX . $suffix] = $this->family_wrapped($suffix, $value);
        }
        ksort($declared);
        ksort($expected);
        $offenders = [];
        foreach (array_diff(array_keys($declared), array_keys($expected)) as $extra) {
            $offenders[] = $extra . ' is declared but is not in the contract';
        }
        foreach (array_diff(array_keys($expected), array_keys($declared)) as $missing) {
            $offenders[] = $missing . ' is in the contract but is not declared';
        }
        foreach ($expected as $name => $value) {
            if (isset($declared[$name]) && $declared[$name] !== $value) {
                $offenders[] = $name . ' declares "' . $declared[$name] . '" but the contract is "' . $value . '"';
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'The body token block must declare exactly the ' . count(self::LIGHT) . ' contract tokens, '
                . 'each with its exact chain: ' . implode('; ', $offenders)
        );
    }

    /**
     * Every contract token reads var(--dimensions-<same suffix>, ...) as its outermost var().
     *
     * The token block, and the dark redeclaration of shadow and scrim (the activation rule),
     * which would otherwise win over the theme's dark value. The
     * contract is theme_dimensions/docs/tokens.md. Tokens outside it (icon-glyph, the
     * tabs-* family and the rest) must not read a family token, and the plugin never declares a
     * --dimensions-* name nor reads one outside the contract.
     *
     * Changes that must make it fail: unwrap one contract token; unwrap one dark redeclaration;
     * unwrap favourite; declare --dimensions-surface here.
     *
     * @return void
     */
    public function test_contract_tokens_read_the_family_token_first(): void {
        $offenders = [];
        $contract = array_values(array_diff(self::SUFFIXES, self::NOT_IN_CONTRACT));
        $card = array_map(static fn(string $suffix): string => 'card-' . $suffix, self::CARD_SUFFIXES);
        $block = $this->token_block();
        foreach ($contract as $suffix) {
            $value = $block[self::PREFIX . $suffix] ?? null;
            if ($value === null || !$this->reads_family_first($value, $suffix)) {
                $offenders[] = self::PREFIX . $suffix . ' does not read ' . self::FAMILY . $suffix . ' first: ' . $value;
            }
        }
        $dark = 0;
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                $declarations = $this->declarations($rule['body']);
                if ($rule['selector'] !== 'body' && isset($declarations[self::PREFIX . 'shadow'])) {
                    $dark++;
                    foreach (['shadow', 'scrim'] as $suffix) {
                        $value = $declarations[self::PREFIX . $suffix] ?? null;
                        if ($value === null || !$this->reads_family_first($value, $suffix)) {
                            $offenders[] = $rule['line'] . ': dark ' . self::PREFIX . $suffix . ' does not read '
                                . self::FAMILY . $suffix . ' first: ' . $value;
                        }
                    }
                }
                foreach ($declarations as $property => $value) {
                    if (str_starts_with($property, self::FAMILY)) {
                        $offenders[] = $rule['line'] . ': declares ' . $property . ', which only the theme may';
                    }
                    if (!str_starts_with($property, self::PREFIX)) {
                        continue;
                    }
                    $suffix = substr($property, strlen(self::PREFIX));
                    $incontract = in_array($suffix, $contract, true) || in_array($suffix, $card, true)
                        || array_key_exists($suffix, self::MOTION) || array_key_exists($suffix, self::RADIUS)
                        || array_key_exists($suffix, self::STATE_ALIASES) || array_key_exists($suffix, self::MIXES)
                        || array_key_exists($suffix, self::RING + self::ELEVATION + self::CONTROL_LINE);
                    if (!$incontract && preg_match('/(?<![a-z0-9-])' . preg_quote(self::FAMILY, '/') . '/', $value)) {
                        $offenders[] = $rule['line'] . ': ' . $property . ' is outside the contract but reads ' . $value;
                    }
                }
            }
            $text = $this->uncommented($path);
            preg_match_all('/(?<![a-z0-9-])' . preg_quote(self::FAMILY, '/') . '([a-z0-9-]+)/', $text, $names);
            $allowed = $contract;
            $allowed = array_merge(
                $allowed,
                $card,
                array_keys(self::MOTION),
                array_keys(self::RADIUS),
                array_keys(self::MIXES),
                array_keys(self::RING + self::ELEVATION + self::CONTROL_LINE),
                array_keys(self::STATE_ALIASES)
            );
            foreach (array_unique($names[1]) as $name) {
                if (!in_array($name, $allowed, true)) {
                    $offenders[] = basename($path) . ' names ' . self::FAMILY . $name . ', which is not in the contract';
                }
            }
        }
        $this->assertSame(1, $dark, 'The shadow and scrim dark redeclaration is the mode rule alone.');
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'Every contract token, dark redeclarations included, reads its family token first, and nothing else does: '
                . implode('; ', $offenders)
        );
    }

    /**
     * The local-only tokens (3 motion, 5 radius, 1 ring, 1 mix, 3 elevation, 1 line, 18 state) read their family token first.
     *
     * They live outside the shared block: motion, the radius scale and the ring's width in the :root rule, the
     * others in bare body rules of their own. A motion or state fallback is exactly what the token carried
     * before the family layer; a radius fallback is the family scale's own step.
     *
     * Changes that must make it fail: unwrap one of them; change a motion, a radius or an elevation fallback.
     *
     * @return void
     */
    public function test_local_only_tokens_read_the_family_token_first(): void {
        $found = [];
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            foreach ($this->declarations($rule['body']) as $property => $value) {
                if (str_starts_with($property, self::PREFIX)) {
                    $found[substr($property, strlen(self::PREFIX))] = $value;
                }
            }
        }
        $expected = [];
        $wrapped = self::MOTION + self::RADIUS + self::RING + self::MIXES + self::ELEVATION + self::CONTROL_LINE;
        foreach ($wrapped as $suffix => $fallback) {
            $expected[$suffix] = 'var(' . self::FAMILY . $suffix . ', ' . $fallback . ')';
        }
        foreach (self::STATE_ALIASES as $suffix => $target) {
            $expected[$suffix] = 'var(' . self::FAMILY . $suffix . ', var(' . self::PREFIX . $target . '))';
        }
        $this->assertCount(32, $expected);
        $offenders = [];
        foreach ($expected as $suffix => $value) {
            if (($found[$suffix] ?? null) !== $value) {
                $offenders[] = self::PREFIX . $suffix . ' is "' . ($found[$suffix] ?? 'missing') . '", not "' . $value . '"';
            }
            if (!$this->reads_family_first($found[$suffix] ?? '', $suffix)) {
                $offenders[] = self::PREFIX . $suffix . ' does not read ' . self::FAMILY . $suffix . ' first';
            }
        }
        $this->assertSame([], $offenders, implode('; ', $offenders));
    }

    /**
     * The course card's tokens live in one rule on the card root, which declares nothing else, and nowhere else.
     *
     * That rule is exempt from the literal scan for its token declarations only, so it must stay a token block:
     * a colour written beside the tokens would pass the scan, and a card token declared on another rule would
     * carry a literal past it.
     *
     * Changes that must make it fail: add a background with a literal to the token rule; redeclare a card token
     * on another rule; drop a card token.
     *
     * @return void
     */
    public function test_card_tokens_live_on_the_card_root(): void {
        $offenders = [];
        $declared = [];
        $blocks = 0;
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                $declarations = $this->declarations($rule['body']);
                $tokens = array_filter(
                    array_keys($declarations),
                    static fn(string $property): bool => str_starts_with($property, self::CARD_PREFIX)
                );
                if (!$tokens) {
                    continue;
                }
                if ($rule['selector'] !== self::CARD_ROOT) {
                    $offenders[] = $rule['file'] . ':' . $rule['line'] . ' ' . $rule['selector'] . ' declares a card token';
                    continue;
                }
                $blocks++;
                foreach (array_keys($declarations) as $property) {
                    if (!str_starts_with($property, self::CARD_PREFIX)) {
                        $offenders[] = $rule['file'] . ':' . $rule['line'] . ' the card token rule also declares ' . $property;
                    }
                }
                $declared = array_merge($declared, $tokens);
            }
        }
        $this->assertSame(1, $blocks, 'Exactly one rule declares the course card\'s tokens.');
        $expected = array_map(static fn(string $suffix): string => self::CARD_PREFIX . $suffix, self::CARD_SUFFIXES);
        sort($expected);
        sort($declared);
        $this->assertSame($expected, $declared, 'The card token rule declares exactly the contract\'s thirty tokens.');
        $this->assertSame([], $offenders, implode('; ', $offenders));
    }

    /**
     * The declared suffixes are the family's, byte for byte.
     *
     * The parity floor. It needs no sibling installed and no CI checkout, so a rename in one plugin
     * fails that plugin's own build rather than waiting for a cross-repo comparison that might be
     * skipping.
     *
     * @return void
     */
    public function test_token_suffixes_match_the_family_contract(): void {
        $declared = [];
        foreach (array_keys($this->token_block()) as $name) {
            if (str_starts_with($name, self::PREFIX)) {
                $declared[] = substr($name, strlen(self::PREFIX));
            }
        }
        $expected = self::SUFFIXES;
        sort($declared);
        sort($expected);
        $this->assertSame(
            $expected,
            $declared,
            'The token suffix set is shared with ' . self::SIBLING . ' and is what makes the two plugins '
                . 'one system; only the frankenstyle prefix may differ.'
        );
    }

    /**
     * A declaration with its translucent colours in one notation: the sheet of one plugin may be written with spaces while the
     * other's is written with commas, and both are the same token.
     *
     * @param string $text The declaration.
     * @return string It, with rgb(r g b / n%) written rgba(r, g, b, 0.nn).
     */
    private function in_commas(string $text): string {
        return preg_replace_callback(
            '~\brgb\((\d+) (\d+) (\d+) / (\d+)%\)~',
            static fn(array $m): string => "rgba($m[1], $m[2], $m[3], " . (float) ($m[4] / 100) . ')',
            $text
        );
    }

    /**
     * The two plugins' token blocks must be the same block under two prefixes.
     *
     * Compared declaration by declaration - every name and its exact value - not as raw block
     * text, so the comments around the two blocks may differ.
     *
     * After each plugin's own prefix is rewritten to the sentinel, neither original prefix may
     * survive in either string, so an unprefixed or wrong-prefixed name cannot pass by looking the
     * same on both sides.
     *
     * @return void
     */
    public function test_token_block_is_identical_to_the_sibling(): void {
        $siblingroot = \core_component::get_component_directory(self::SIBLING);
        if ($siblingroot === null || !is_readable($siblingroot . '/styles.css')) {
            $this->markTestSkipped(
                'The colour-token family is local_dimensions + ' . self::SIBLING . ', and ' . self::SIBLING
                    . ' is not installed on this site, so the cross-repo half of the contract cannot run. '
                    . 'test_token_suffixes_match_the_family_contract still holds the parity floor here, and '
                    . 'test_ci_checks_out_the_family_sibling is what stops this skip becoming permanent.'
            );
        }
        $mine = $this->token_block();
        $theirs = $this->token_block($siblingroot, self::SIBLING_PREFIX);
        $normalise = function (array $block, string $prefix): string {
            $lines = [];
            foreach ($block as $name => $value) {
                $lines[] = str_replace($prefix, self::SENTINEL, $name) . ': ' . $this->in_commas($value);
            }
            sort($lines);

            return implode("\n", $lines);
        };
        $minetext = $normalise($mine, self::PREFIX);
        $theirstext = $normalise($theirs, self::SIBLING_PREFIX);
        $residue = [];
        foreach (['local_dimensions' => $minetext, self::SIBLING => $theirstext] as $plugin => $text) {
            foreach ([self::PREFIX, self::SIBLING_PREFIX] as $prefix) {
                if (str_contains($text, $prefix)) {
                    $residue[] = $plugin . "'s block still carries " . $prefix . ' after substitution';
                }
            }
        }
        $this->assertSame(
            [],
            $residue,
            'A token name that survives the prefix substitution is a name that is unprefixed or carries '
                . 'the wrong plugin\'s prefix: ' . implode('; ', $residue)
        );
        $this->assertSame(
            $theirstext,
            $minetext,
            'local_dimensions and ' . self::SIBLING . ' must declare the same token block under their own '
                . 'prefixes; they differ.'
        );
    }

    /**
     * CI must check the family sibling out, or the cross-repo comparison silently stops running.
     *
     * The control for the test above, which skips when block_dimensions is not installed; the
     * workflow file is the only place that condition can be checked. A release install has no
     * workflow file, because .gitattributes keeps .github out of the zip, so it skips there.
     *
     * @return void
     */
    public function test_ci_checks_out_the_family_sibling(): void {
        $workflow = $this->plugin_root() . '/.github/workflows/ci.yml';
        if (!is_readable($workflow)) {
            $this->markTestSkipped(
                'No .github/workflows/ci.yml: this is a release install (.gitattributes export-ignores .github), '
                    . 'which has no CI to check.'
            );
        }
        $offenders = [];
        $jobs = preg_split('/\n(?=  [a-z0-9-]+:\n)/', file_get_contents($workflow));
        $found = 0;
        foreach ($jobs as $job) {
            // The fleet pins the reusable workflow to a commit; a branch ref is accepted too.
            if (!preg_match('/moodle-plugin-ci\.yml@(?:main|[0-9a-f]{40})\b/', $job)) {
                continue;
            }
            $found++;
            preg_match('/^  ([a-z0-9-]+):/m', $job, $m);
            $name = $m[1] ?? 'unnamed job';
            if (!preg_match('/plugin-dependencies:.*\n(\s+.*\n)*?\s*\S*moodle-' . self::SIBLING . '\b/', $job)) {
                $offenders[] = $name;
            }
        }
        $this->assertGreaterThan(
            0,
            $found,
            'No reusable-workflow job was found in ci.yml, so this test would pass over an empty list.'
        );
        $this->assertSame(
            [],
            $offenders,
            'These CI jobs do not check out moodle-' . self::SIBLING . ' under plugin-dependencies, so the '
                . 'cross-repo token comparison would skip on them: ' . implode(', ', $offenders)
        );
    }

    /* --------------------------------------------------------------------------------------- */
    /* The activation contract.                                                                  */
    /* --------------------------------------------------------------------------------------- */

    /**
     * The mode layer may assign the two plugin-owned decorative tokens and nothing else.
     *
     * The other 32 tokens follow core's own --bs-* values or the family theme's, so a wrongly firing
     * activation block can only deepen a shadow and darken a veil - it cannot give the plugin a surface
     * or an ink that core did not supply, which is the only way a plugin ends up dark on a light
     * page.
     *
     * Changes that must make it fail: assign a surface token in the dark block; put a dark favourite
     * back in it (D198); add an ordinary CSS rule inside it.
     *
     * @return void
     */
    public function test_dark_activation_block_assigns_only_plugin_owned_tokens(): void {
        $allowed = [];
        foreach (self::DARK_OWNED as $suffix) {
            $allowed[] = self::PREFIX . $suffix;
        }
        $offenders = [];
        $checked = 0;
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                if (!str_contains($rule['selector'], colour_mode::HOST_ATTRIBUTE)) {
                    continue;
                }
                $checked++;
                foreach ($this->declarations($rule['body']) as $property => $value) {
                    if (in_array($property, $allowed, true)) {
                        continue;
                    }
                    $offenders[] = $rule['file'] . ':' . $rule['line'] . ' declares ' . $property
                        . ': ' . $value;
                }
            }
        }
        $this->assertSame(
            1,
            $checked,
            'Exactly one rule carries the mode layer - the activation block - and this test found '
                . $checked . '.'
        );
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'Only ' . implode(', ', $allowed) . ' may be assigned by a mode rule; everything else follows '
                . 'core\'s own --bs-* values and must have no dark rule at all: ' . implode('; ', $offenders)
        );
    }

    /**
     * Every colour-mode selector has body as its subject, and no dead mechanism survives.
     *
     * A bare attribute selector matches through any ancestor at any depth, and CSS descendant
     * combinators have no nearest-ancestor-wins rule; themes do set the attribute on nested
     * elements (theme_boost_union on its navbar, re-pinning "light" on the menus inside it). With
     * body as the subject, "[attr] body" can only mean "html[attr] body", so no nested scope can
     * reach the plugin, while a host that writes the attribute on body itself (theme_moove) still
     * switches it. See DARK_ACTIVATION_SELECTOR.
     *
     * So a selector passes if it is body[attr...] or [attr...] body - the subject compiled by
     * DARK_ACTIVATION_SELECTOR, and fails otherwise.
     *
     * Changes that must make it fail: drop " body" from the second arm, leaving the bare attribute
     * selector; put the subject back on :root, which does not see a body-scoped host; add a
     * .theme-dark rule.
     *
     * @return void
     */
    public function test_activation_selectors_have_body_as_subject(): void {
        $offenders = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                if (!str_contains($rule['selector'], colour_mode::HOST_ATTRIBUTE)) {
                    continue;
                }
                foreach (explode(',', $rule['selector']) as $part) {
                    $part = trim($part);
                    /* The subject is the last compound in the selector. It must be body, either
                       carrying the attribute itself or sitting under an html that does. */
                    $subject = substr($part, (int) strrpos(' ' . $part, ' '));
                    if (!str_starts_with($subject, 'body')) {
                        $offenders[] = $rule['file'] . ':' . $rule['line'] . ' ' . $part;
                    }
                }
            }
            $css = $this->uncommented($path);
            foreach (['.theme-dark', 'body.dark', '.darkmode', '[data-theme'] as $dead) {
                if (str_contains($css, $dead)) {
                    $offenders[] = basename($path) . ' still contains ' . $dead
                        . ', which nothing on any supported branch has ever emitted';
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'The host signal is read only from body itself or from the html element above it, and no other '
                . 'dark mechanism may live beside it: ' . implode('; ', $offenders)
        );
    }

    /**
     * No stylesheet carries a prefers-color-scheme block.
     *
     * Core resolves the "auto" mode from the OS preference into data-bs-theme on the html element, and
     * the plugin follows that attribute; a media block of its own would fire on the OS preference
     * alone, override a user's explicit choice and make the plugin dark inside a light page.
     *
     * Changes that must make it fail: add an @media (prefers-color-scheme: dark) block to styles.css.
     *
     * @return void
     */
    public function test_no_prefers_color_scheme_block(): void {
        $found = [];
        foreach ($this->stylesheets() as $path) {
            if ($this->at_rule_bodies($path, '@media (prefers-color-scheme') !== []) {
                $found[] = basename($path);
            }
        }
        $this->assertSame(
            [],
            $found,
            'The OS preference is an input to the host\'s own colour mode, never an independent trigger. '
                . 'Found a prefers-color-scheme block in: ' . implode(', ', $found)
        );
    }

    /**
     * The colour functions core loses as it turns a stylesheet round for a page written right to left.
     *
     * Core parses the whole sheet for such a page (core_cssparser), and reads in a colour one value for each letter of the
     * function's name, a comma after each but the last ({@see \Sabberworm\CSS\Value\Color::parse()}). It drops the declaration
     * that holds any other form, without a word, and a custom property with it. After a var() the values may be fewer.
     *
     * @param string $css A stylesheet, without its comments.
     * @return array The functions as written, each after its 1-based line.
     */
    private function lost_right_to_left(string $css): array {
        $lost = [];
        preg_match_all('/(?<![\w-])(rgba?|hsla?)(\(((?:[^()]++|(?2))*)\))/i', $css, $found, PREG_SET_ORDER | PREG_OFFSET_CAPTURE);
        foreach ($found as $match) {
            // What a function inside holds is that function's own.
            $values = array_map('trim', explode(',', preg_replace('/(\((?:[^()]++|(?1))*\))/', '()', $match[3][0])));
            $wanted = strlen($match[1][0]);
            $enough = count($values) === $wanted || (str_contains($values[0], 'var()') && count($values) < $wanted);
            if (!$enough || preg_grep('~[\s/]~', $values)) {
                $lost[] = substr_count($css, "\n", 0, $match[0][1]) + 1 . ': ' . $match[0][0];
            }
        }
        preg_match_all('/@(?:container|layer)\b/i', $css, $rules, PREG_SET_ORDER | PREG_OFFSET_CAPTURE);
        foreach ($rules as $rule) {
            $lost[] = substr_count($css, "\n", 0, $rule[0][1]) + 1 . ': ' . $rule[0][0];
        }

        return $lost;
    }

    /**
     * No colour of the plugin is lost on a page written right to left.
     *
     * The control asks core's own parser about each form, so the reading above and core's stay one.
     *
     * Changes that must make it fail: write the scrim as rgb(255 255 255 / 72%) again.
     *
     * @return void
     */
    public function test_every_colour_survives_cores_right_to_left_pass(): void {
        $forms = [
            'rgb(255 255 255 / 72%)' => false,
            'rgb(255 255 255)' => false,
            'rgb(255, 255, 255, 0.72)' => false,
            'rgba(255, 255, 255)' => false,
            'hsl(210 50% 40%)' => false,
            'rgba(255, 255, 255, 0.72)' => true,
            'rgb(255, 255, 255)' => true,
            'hsla(210, 50%, 40%, 0.72)' => true,
            'rgba(var(--ink), 0.72)' => true,
        ];
        foreach ($forms as $form => $survives) {
            $this->assertSame($survives, $this->lost_right_to_left("a {\n    color: $form;\n}") === [], $form);
            $core = (new \core_cssparser("a { --token: var(--family, $form); }"))->parse()->render();
            $this->assertSame($survives, str_contains($core, '--token'), "Core's own parser over $form");
        }
        $lost = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->lost_right_to_left($this->uncommented($path)) as $what) {
                $lost[] = basename($path) . ':' . $what;
            }
        }
        $this->assertSame([], $lost, 'Core drops these from a page written right to left: ' . implode('; ', $lost));
    }

    /**
     * The plugin roots of every installed member of the colour-token family.
     *
     * @return array Component name => absolute plugin directory.
     */
    private function family_roots(): array {
        $roots = ['local_dimensions' => $this->plugin_root()];
        $sibling = \core_component::get_component_directory(self::SIBLING);
        if ($sibling !== null && is_dir($sibling)) {
            $roots[self::SIBLING] = $sibling;
        }

        return $roots;
    }

    /* --------------------------------------------------------------------------------------- */
    /* The contrast obligations.                                                                 */
    /* --------------------------------------------------------------------------------------- */

    /**
     * The effective background of every rule that paints one, keyed by selector.
     *
     * Only a flat token background is recorded. A gradient or an image is not a ground a contrast
     * ratio can be computed against, and pretending otherwise would produce numbers that mean
     * nothing.
     *
     * @return array Selector part => token suffix.
     */
    private function background_map(): array {
        $map = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                foreach ($this->declarations($rule['body']) as $property => $value) {
                    if ($property !== 'background' && $property !== 'background-color') {
                        continue;
                    }
                    if (!str_starts_with($value, 'var(')) {
                        continue;
                    }
                    if (!preg_match('/' . preg_quote(self::PREFIX, '/') . '([a-z0-9-]+)/', $value, $m)) {
                        continue;
                    }
                    foreach (explode(',', $rule['selector']) as $part) {
                        $map[trim($part)] = self::STATE_ALIASES[$m[1]] ?? $m[1];
                    }
                }
            }
        }

        return $map;
    }

    /**
     * The effective background token for a selector, resolved through its ancestors.
     *
     * The longest recorded selector that this one descends from wins, so a pairing split across an
     * ancestor rule and a descendant rule is still caught.
     *
     * @param string $selector One selector part, whitespace already collapsed.
     * @param array $map Selector part => token suffix, from background_map().
     * @return string|null The token suffix, or null when no ancestor paints a flat token.
     */
    private function effective_background(string $selector, array $map): ?string {
        $best = null;
        $bestlength = -1;
        foreach ($map as $candidate => $suffix) {
            $matches = $candidate === $selector
                || preg_match('/^' . preg_quote($candidate, '/') . '[\s.:\[>]/', $selector);
            if ($matches && strlen($candidate) > $bestlength) {
                $best = $suffix;
                $bestlength = strlen($candidate);
            }
        }

        return $best;
    }

    /**
     * Three coloured inks may not be normal-size text on the inset surface.
     *
     * accent and brand-ink measure 4.50:1 there in dark and danger-ink 4.20:1 - core's own values
     * against core's own surface, so the same arithmetic applies to every core component on the
     * page. Large text is exempt because all three clear 3:1, but a rule with no resolvable
     * font-size counts as normal, never as large.
     *
     * The rule is satisfiable: the filter tab's rest label is ink-muted and its active label sits
     * on the indicator pill, which paints surface, where accent measures 6.33:1 dark and 5.36:1
     * light.
     *
     * Changes that must make it fail: write the denied pairing in one rule; write the SAME pairing
     * split across an ancestor rule and a descendant rule; raise UNRESOLVED_BUDGET.
     *
     * @return void
     */
    public function test_no_low_contrast_ink_on_the_inset_surface(): void {
        $map = $this->background_map();
        $offenders = [];
        $unresolved = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                $declarations = $this->declarations($rule['body']);
                if (!isset($declarations['color'])) {
                    continue;
                }
                if (!preg_match('/' . preg_quote(self::PREFIX, '/') . '([a-z0-9-]+)/', $declarations['color'], $m)) {
                    continue;
                }
                // A state token is read through the one alias it is, or the scanner would be blind to it.
                $m[1] = self::STATE_ALIASES[$m[1]] ?? $m[1];
                if (!in_array($m[1], self::DENIED_ON_INSET, true)) {
                    continue;
                }
                $islarge = false;
                if (isset($declarations['font-size']) && preg_match('/^([0-9.]+)rem/', $declarations['font-size'], $s)) {
                    $pixels = (float) $s[1] * 16;
                    $bold = isset($declarations['font-weight']) && (int) $declarations['font-weight'] >= 700;
                    $islarge = $pixels >= 24 || ($bold && $pixels >= 18.66);
                }
                foreach (explode(',', $rule['selector']) as $part) {
                    $part = trim($part);
                    $background = $this->effective_background($part, $map);
                    if ($background === null) {
                        $unresolved[] = $rule['file'] . ':' . $rule['line'] . ' ' . $part;
                        continue;
                    }
                    if ($background === 'surface-inset' && !$islarge) {
                        $offenders[] = $rule['file'] . ':' . $rule['line'] . ' paints ' . $m[1]
                            . ' on surface-inset (' . $part . ')';
                    }
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'accent, brand-ink and danger-ink measure 4.50, 4.50 and 4.20 against surface-inset on the dark '
                . 'page, so they may not be normal-size text there: ' . implode('; ', $offenders)
        );
        sort($unresolved);
        $this->assertSame(
            self::UNRESOLVED_BUDGET,
            count($unresolved),
            'Coloured-ink rules whose effective background the scanner cannot resolve are counted rather '
                . 'than silently skipped, and the count is a ratchet that may only fall. Expected '
                . self::UNRESOLVED_BUDGET . ', found ' . count($unresolved) . ': ' . implode('; ', $unresolved)
        );
    }

    /**
     * Every declared pair clears its floor, in all three resolutions.
     *
     * The values are read out of the stylesheet and followed one hop against core's --bs-* map
     * (see resolve()), so the test fails when the CSS changes, not only when these constants do.
     *
     * Changes that must make it fail, all of them applied to the CSS: point favourite at #fd7e14 in
     * light (2.57 on surface); put ink-muted's 4.5 fallback back to var(--gray, #6a737b) (4.07 on
     * surface-inset); chain focus-ring to --bs-focus-ring-color (core does not flip it).
     *
     * @return void
     */
    public function test_declared_values_clear_their_floor(): void {
        $offenders = [];
        foreach (['light', 'dark', 'bs4'] as $mode) {
            foreach (self::PAIRS as $pair) {
                [$foreground, $background, $floor] = $pair;
                if (!in_array($mode, $pair[3] ?? ['light', 'dark', 'bs4'], true)) {
                    continue;
                }
                $fore = $this->resolve($foreground, $mode);
                $back = $this->resolve($background, $mode);
                if ($fore === null || $back === null) {
                    $offenders[] = $mode . ': ' . $foreground . ' on ' . $background
                        . ' could not be resolved out of the stylesheet';
                    continue;
                }
                $ratio = $this->contrast($fore, $back);
                if ($ratio === null) {
                    $offenders[] = $mode . ': ' . $foreground . ' (' . $fore . ') on ' . $background
                        . ' (' . $back . ') could not be parsed as colours';
                    continue;
                }
                if ($ratio + 0.005 < $floor) {
                    $offenders[] = sprintf(
                        '%s: %s (%s) on %s (%s) is %.2f:1, floor %.1f',
                        $mode,
                        $foreground,
                        $fore,
                        $background,
                        $back,
                        $ratio,
                        $floor
                    );
                }
            }
        }
        $this->assertSame(
            [],
            $offenders,
            'Every token pairing must clear its WCAG floor on the light page, on the dark page and on the '
                . 'Moodle 4.5 fallbacks: ' . implode('; ', $offenders)
        );
    }

    /**
     * The hub's lenses are told apart with no word read: far away a card is its ground alone.
     *
     * Each class paints the ground LENS_GROUNDS names, on a card and on its swatch. The first step stands at least 1.6:1 off a
     * plain card, on the light page and on the dark one, and each step at least 1.6:1 off the one before, further from the card.
     *
     * Changes that must make it fail: paint a step in the brand's colour, or in the tone's tint, which is 1.31:1 off a card in
     * light and 1.11:1 in dark; give the mix more of the edge than leaves the steps apart; swap two steps.
     *
     * @return void
     */
    public function test_the_lenses_steps_are_told_apart_without_words(): void {
        $painted = [];
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            $declarations = $this->declarations($rule['body']);
            preg_match_all(
                '/\.local-dimensions-hubv2-(card|swatchbox)\.local-dimensions-hubv2-lens-([a-z]+)(?=,|$)/',
                $rule['selector'],
                $found,
                PREG_SET_ORDER
            );
            foreach (isset($declarations['background-color']) ? $found : [] as [, $on, $lens]) {
                $painted[$lens][$on][] = [$declarations['background-color'], $declarations['color'] ?? ''];
            }
        }
        $expected = [];
        foreach (self::LENS_GROUNDS as $lens => $pair) {
            $pair = array_map(static fn(string $suffix): string => 'var(' . self::PREFIX . $suffix . ')', $pair);
            $expected[$lens] = ['card' => [$pair], 'swatchbox' => [$pair]];
        }
        foreach (self::SIMULATION_GROUNDS as $state => $pair) {
            $expected[$state] = ['card' => [array_map(
                static fn(string $suffix): string => 'var(' . self::PREFIX . $suffix . ')',
                $pair
            )]];
        }
        ksort($painted);
        ksort($expected);
        $this->assertSame($expected, $painted);

        foreach (['light', 'dark'] as $mode) {
            $before = $this->resolve('surface', $mode);
            $off = 1.0;
            foreach (['low', 'mid', 'high'] as $step) {
                $ground = $this->resolve(self::LENS_GROUNDS[$step][0], $mode);
                $this->assertGreaterThanOrEqual(1.6, $this->contrast($ground, $before), "{$mode}: {$step} and what comes before");
                $from = $this->contrast($ground, $this->resolve('surface', $mode));
                $this->assertGreaterThan($off, $from, "{$mode}: {$step} is no further from a card than the step before");
                [$before, $off] = [$ground, $from];
            }
            foreach (self::SIMULATION_GROUNDS as $state => [$ground, $ink]) {
                $read = $this->contrast($this->resolve($ink, $mode), $this->resolve($ground, $mode));
                $this->assertGreaterThanOrEqual(4.5, $read, "{$mode}: what is written on a card that is {$state}");
            }
        }
    }

    /**
     * How light a colour is to the eye, as a browser reads the l of oklch(from ...).
     *
     * @param array $colour Four channels whose alpha is assumed to be 1.
     * @return float The lightness in 0..1.
     */
    private function lightness(array $colour): float {
        [$red, $green, $blue] = array_map(static function (float $value): float {
            $value /= 255;
            return $value <= 0.04045 ? $value / 12.92 : (($value + 0.055) / 1.055) ** 2.4;
        }, array_slice($colour, 0, 3));
        $long = (0.4122214708 * $red + 0.5363325363 * $green + 0.0514459929 * $blue) ** (1 / 3);
        $middle = (0.2119034982 * $red + 0.6806995451 * $green + 0.1073969566 * $blue) ** (1 / 3);
        $short = (0.0883024619 * $red + 0.2817188376 * $green + 0.6299787005 * $blue) ** (1 / 3);

        return 0.2104542553 * $long + 0.7936177850 * $middle - 0.0040720468 * $short;
    }

    /**
     * What is written on a lens's ground is read, and the strip that says it from far away is seen on it, by the tones of core and
     * by those of the family's theme, on a light page and on a dark one.
     *
     * The middle step is dark by one dark palette and light by the other, so its ink is black or white by its own lightness,
     * which survives core's right to left pass. The strip has the tone's ink on the first step and the page's own surface on the
     * two after.
     *
     * Changes that must make it fail: give the middle step the page's strong ink, which is 2.65:1 on the family's dark page; move
     * the lightness at which the ink turns; give the strip on the middle step the tone's ink, which is 2.4:1 there.
     *
     * @return void
     */
    public function test_a_lens_is_read_by_the_tones_of_core_and_of_the_family(): void {
        $path = $this->plugin_root() . '/styles.css';
        $ink = self::PREFIX . 'lens-mid-ink';
        $rules = $this->rules($path);
        $declared = array_values(array_filter(array_map(
            fn(array $rule): string => $rule['selector'] === 'body' ? $this->declarations($rule['body'])[$ink] ?? '' : '',
            $rules
        )));
        $this->assertCount(2, $declared, 'an ink for every browser, and one for those that read a colour\'s lightness');
        $this->assertSame('var(' . self::PREFIX . 'ink-strong)', $declared[0]);
        $turn = '/^oklch\(from var\(' . preg_quote(self::PREFIX, '/')
            . 'lens-mid\) clamp\(0, calc\(\(([\d.]+) - l\) \* \d{3,}\), 1\) 0 0\)$/';
        $this->assertMatchesRegularExpression($turn, $declared[1]);
        preg_match($turn, $declared[1], $found);
        $core = (new \core_cssparser("a { color: {$declared[1]}; }"))->parse()->render();
        $this->assertStringContainsString('calc(', $core, 'a page written right to left');

        $strips = [];
        foreach ($rules as $rule) {
            foreach (preg_split('/,\s*/', $rule['selector']) as $selector) {
                if (preg_match('/^\S*hubv2-(?:lens-(mid|high) > \S*hubv2-)?card-reach$/', $selector, $on)) {
                    $strips[$on[1] ?? 'low'] ??= $this->declarations($rule['body'])['background-color'] ?? '';
                }
            }
        }
        $surface = 'var(' . self::PREFIX . 'surface)';
        $this->assertEquals(['low' => 'var(' . self::PREFIX . 'info-ink)', 'mid' => $surface, 'high' => $surface], $strips);

        preg_match('/ (\d+)%/', $this->declared_mix('lens-mid'), $share);
        foreach (['core', 'family'] as $palette) {
            foreach (['light', 'dark'] as $mode) {
                $tones = $palette === 'family' ? self::FAMILY_TONES[$mode] : [
                    'surface' => $this->resolve('surface', $mode),
                    'info-edge' => $this->resolve('info-edge', $mode),
                    'info-ink' => $this->resolve('info-ink', $mode),
                ];
                ['surface' => $page, 'info-edge' => $first, 'info-ink' => $last] = $tones;
                $edge = $this->parse_colour($first);
                $edge[3] = (int) $share[1] / 100;
                $mixed = $this->composite($edge, $this->parse_colour($last));
                $middle = vsprintf('rgb(%.3F %.3F %.3F)', $mixed);
                $where = "{$palette}, {$mode}";
                $this->assertGreaterThanOrEqual(
                    4.5,
                    $this->contrast($this->lightness($mixed) > (float) $found[1] ? 'black' : 'white', $middle),
                    "the words on the middle step: {$where}"
                );
                $this->assertGreaterThanOrEqual(4.5, $this->contrast($page, $last), "on the last: {$where}");
                foreach (
                    [
                        'first' => [$last, $first],
                        'middle' => [$page, $middle],
                        'last' => [$page, $last],
                    ] as $step => [$strip, $ground]
                ) {
                    $this->assertGreaterThanOrEqual(3, $this->contrast($strip, $ground), "the strip on the {$step} step: {$where}");
                }
            }
        }
    }

    /**
     * A picked card is seen from far, and never taken for the current one: its edge has 3:1 against the card and against the map
     * round it, on the light page and on the dark one, and stands 1.6:1 off the current card's.
     *
     * Changes that must make it fail: give the picked card the brand's own edge, which is 1.8:1 on the page; give it the current
     * card's.
     *
     * @return void
     */
    public function test_a_picked_card_has_an_edge_that_is_seen(): void {
        $edges = [];
        $card = '/^\.local-dimensions-hubv2-card\.local-dimensions-hubv2-(card-picked|selected)$/';
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            if (preg_match($card, $rule['selector'], $m)) {
                $edge = $this->declarations($rule['body'])[self::PREFIX . 'hubv2-card-edge-colour'] ?? '';
                $edges[$m[1]] ??= preg_replace('/^var\(' . preg_quote(self::PREFIX, '/') . '([a-z-]+)\)$/', '$1', $edge);
            }
        }
        $this->assertSame(['card-picked', 'selected'], array_keys($edges));
        foreach (['light', 'dark'] as $mode) {
            $picked = $this->resolve($edges['card-picked'], $mode);
            foreach (['surface', 'surface-alt'] as $ground) {
                $ratio = $this->contrast($picked, $this->resolve($ground, $mode));
                $this->assertGreaterThanOrEqual(3.0, $ratio, "{$mode}: the edge on {$ground}");
            }
            $current = $this->resolve($edges['selected'], $mode);
            $this->assertGreaterThanOrEqual(1.6, $this->contrast($picked, $current), "{$mode}: a picked card and the current one");
        }
    }

    /**
     * The enrolment state tokens are aliases of the families and nothing else, and every pair the
     * state area paints clears its floor on the light page, the dark page and Moodle 4.5.
     *
     * The block is found as the bare body rule that declares the enrolled fill, so the token
     * block cannot be mistaken for it. A literal there, a typo or a family swapped for a pale one
     * fails here; the ratios are computed through the alias with resolve(), as the token pairs are.
     *
     * Changes that must make it fail: point --local-dimensions-state-neutral-ink at ink-faint;
     * write a hex value for any state token; drop a state token.
     *
     * @return void
     */
    public function test_state_tokens_alias_the_families_and_clear_their_floor(): void {
        $block = [];
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            if ($rule['selector'] !== 'body') {
                continue;
            }
            $declarations = $this->declarations($rule['body']);
            if (isset($declarations[self::PREFIX . 'state-enrolled-bg'])) {
                $block = $declarations;
            }
        }
        $expected = [];
        foreach (self::STATE_ALIASES as $suffix => $target) {
            $expected[self::PREFIX . $suffix] = $this->family_wrapped($suffix, 'var(' . self::PREFIX . $target . ')');
        }
        ksort($block);
        ksort($expected);
        $this->assertSame($expected, $block, 'The state block declares exactly one alias per state token.');

        $offenders = [];
        foreach (['light', 'dark', 'bs4'] as $mode) {
            foreach (self::STATE_PAIRS as [$foreground, $background, $floor]) {
                $fore = $this->resolve(self::STATE_ALIASES[$foreground] ?? $foreground, $mode);
                $back = $this->resolve(self::STATE_ALIASES[$background] ?? $background, $mode);
                $ratio = ($fore === null || $back === null) ? null : $this->contrast($fore, $back);
                if ($ratio === null) {
                    $offenders[] = $mode . ': ' . $foreground . ' on ' . $background . ' could not be resolved';
                    continue;
                }
                if ($ratio + 0.005 < $floor) {
                    $offenders[] = sprintf('%s: %s on %s is %.2f:1, floor %.1f', $mode, $foreground, $background, $ratio, $floor);
                }
            }
        }
        $this->assertSame([], $offenders, 'Every state pair must clear its floor: ' . implode('; ', $offenders));
    }

    /**
     * On Moodle 4.5 a chain resolves to its Bootstrap 4 rung, and the literal behind the rung repeats it.
     *
     * The first two assertions hold resolve_bs4() itself, on chains written here, so the 4.5 half of
     * test_declared_values_clear_their_floor measures what a 4.5 browser renders rather than the
     * literal. The last holds the stylesheet: the literal behind a Bootstrap 4 rung is what a 4.5
     * theme that declares no such name renders, so it must be the same colour.
     *
     * Changes that must make it fail: drop the CORE_BS4 lookup from resolve_bs4(); change the literal
     * behind var(--primary, ...) in the accent token.
     *
     * @return void
     */
    public function test_bs4_resolution_reads_the_bootstrap4_rung(): void {
        $this->assertSame('#0f6cbf', $this->resolve_bs4('var(--bs-link-color, var(--primary, #123456))'));
        $this->assertSame('#e9ecef', $this->resolve_bs4('var(--bs-secondary-bg, #e9ecef)'));
        $offenders = [];
        $withrung = 0;
        foreach ($this->token_block() as $name => $declaration) {
            $declaration = $this->family_unwrap($declaration);
            preg_match_all('/--[a-z0-9-]+/i', $declaration, $names);
            $rungs = array_values(array_intersect($names[0], array_keys(self::CORE_BS4)));
            if (!$rungs) {
                continue;
            }
            $withrung++;
            preg_match_all('/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\)/i', $declaration, $matches);
            $literal = $matches[0] ? end($matches[0]) : '';
            $rungvalue = self::CORE_BS4[$rungs[0]];
            if ($literal === '' || $this->parse_colour($literal) !== $this->parse_colour($rungvalue)) {
                $offenders[] = $name . ' falls back to ' . ($literal ?: 'no literal') . ' behind ' . $rungs[0]
                    . ', which is ' . $rungvalue . ' on Moodle 4.5';
            }
        }
        $this->assertGreaterThan(0, $withrung, 'No token chains a Bootstrap 4 rung, so nothing was compared.');
        $this->assertSame(
            [],
            $offenders,
            'A literal behind a Bootstrap 4 rung must be the colour that rung has on Moodle 4.5: '
                . implode('; ', $offenders)
        );
    }

    /* --------------------------------------------------------------------------------------- */
    /* The focus indicator.                                                                      */
    /* --------------------------------------------------------------------------------------- */

    /**
     * Whether a set of declarations draws a real, visible outline.
     *
     * @param array $declarations Property => value, as returned by declarations().
     * @return bool True when an outline is drawn that forced-colors mode would paint.
     */
    private function draws_an_outline(array $declarations): bool {
        foreach (['outline', 'outline-style', 'outline-width'] as $property) {
            if (!isset($declarations[$property])) {
                continue;
            }
            $value = strtolower($declarations[$property]);
            if ($value === 'none' || $value === '0' || $value === 'hidden') {
                continue;
            }
            if ($property === 'outline' && preg_match('/\b(none|hidden)\b/', $value)) {
                continue;
            }
            if ($property === 'outline' && preg_match('/(^|\s)0(\s|$)/', $value)) {
                continue;
            }

            return true;
        }

        return false;
    }

    /**
     * A focus indicator must survive forced-colors mode, so it must be a real outline.
     *
     * Two offences: a focus rule that switches the outline off without drawing another one, and a
     * focus rule whose only visible signal is a box-shadow. Windows High Contrast Mode does not
     * render box-shadow at all, and it does not restore an author's outline: none, so either leaves
     * a keyboard user there with no indicator.
     *
     * Change that must make it fail: revert a filter-tab focus rule to outline: none plus an inset
     * box-shadow.
     *
     * @return void
     */
    public function test_focus_indicators_survive_forced_colors(): void {
        $offenders = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                if (!str_contains($rule['selector'], ':focus')) {
                    continue;
                }
                $declarations = $this->declarations($rule['body']);
                $drawsoutline = $this->draws_an_outline($declarations);
                $where = $rule['file'] . ':' . $rule['line'];
                $suppresses = false;
                foreach (['outline', 'outline-style', 'outline-width'] as $property) {
                    if (!isset($declarations[$property])) {
                        continue;
                    }
                    $value = strtolower($declarations[$property]);
                    if (
                        $value === 'none'
                        || $value === '0'
                        || $value === 'hidden'
                        || preg_match('/\b(none|hidden)\b/', $value)
                    ) {
                        $suppresses = true;
                    }
                }
                if ($suppresses && !$drawsoutline) {
                    $offenders[] = $where . ' switches the outline off and draws no other one';
                    continue;
                }
                if ($drawsoutline || !isset($declarations['box-shadow'])) {
                    continue;
                }
                if (strtolower($declarations['box-shadow']) === 'none') {
                    continue;
                }
                /*
                 * A shadow beside a colour, a border, an underline or a movement is a decoration
                 * on top of a signal forced-colors does paint; a shadow on its own is the whole
                 * signal. transform and opacity are in the list because forced-colors substitutes
                 * a palette and does not stop an element moving or appearing - a card that lifts
                 * when the link inside it takes focus still says so with the ring switched off.
                 */
                $othersignals = ['color', 'background', 'background-color', 'border', 'border-color',
                    'border-bottom-color', 'border-left-color', 'border-right-color', 'border-top-color',
                    'border-bottom', 'border-left', 'border-right', 'border-top', 'text-decoration',
                    'text-decoration-color', 'fill', 'stroke', 'transform', 'opacity'];
                if (!array_intersect($othersignals, array_keys($declarations))) {
                    $offenders[] = $where . ' signals focus with a box-shadow only';
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'box-shadow is not painted in forced-colors mode, so a focus indicator has to be a real '
                . 'outline: ' . implode('; ', $offenders)
        );
    }

    /**
     * A focus ring may never be drawn in the brand colour, nor in a literal.
     *
     * The ring chains --bs-emphasis-color, which flips. Core's --bs-focus-ring-color is the same
     * translucent primary in both modes (about 1.26:1 against the dark page), and a site's link
     * or brand colour is theme-chosen and can fall below 3:1 on a dark surface, so neither can
     * carry the 3:1 obligation. currentcolor is accepted on a branded island, whose ground is the
     * same colour in both modes and where the emphasis colour would be measured against the page
     * instead of against the thing the ring encloses.
     *
     * Change that must make it fail: point one focus ring at the accent token, or at a literal.
     *
     * @return void
     */
    public function test_focus_ring_is_never_brand_coloured(): void {
        $banned = [
            self::PREFIX . 'accent',
            self::PREFIX . 'brand-fill',
            '--bs-primary',
            '--bs-focus-ring-color',
            '--dimension-custombgcolor',
            '--primary',
        ];
        $offenders = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                $isfocus = str_contains($rule['selector'], ':focus');
                foreach ($this->declarations($rule['body']) as $property => $value) {
                    $isoutline = $property === 'outline' || str_starts_with($property, 'outline-');
                    if (!$isoutline && !($isfocus && $property === 'box-shadow')) {
                        continue;
                    }
                    $where = $rule['file'] . ':' . $rule['line'] . ' ' . $property;
                    foreach ($banned as $name) {
                        /* Match the whole custom-property name, never a longer one starting with it. */
                        if (preg_match('/' . preg_quote($name, '/') . '(?![-\w])/', $value)) {
                            $offenders[] = $where . ' reads ' . $name;
                        }
                    }
                    if (preg_match('/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\s*\(/i', $value)) {
                        $offenders[] = $where . ' uses a colour literal';
                    }
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'A focus ring must resolve to ' . self::PREFIX . 'focus-ring (or currentcolor on a branded '
                . 'island), never to the brand or a literal: ' . implode('; ', $offenders)
        );
    }

    /* --------------------------------------------------------------------------------------- */
    /* The admin-configured colours and their islands.                                           */
    /* --------------------------------------------------------------------------------------- */

    /**
     * The mode layer never declares an admin-configured colour, in either mode.
     *
     * The admin's colours are instance data, not design tokens: the stylesheet reads them and must
     * never own them, or a site's chosen brand colour stops being its colour the moment the page
     * goes dark. The final assertion is the control: the stylesheet must still read the transport
     * properties, or the ban guards nothing.
     *
     * Changes that must make it fail: declare --dimension-customtextcolor in the dark block; declare
     * any of these names anywhere in the stylesheet.
     *
     * @return void
     */
    public function test_admin_colours_are_never_declared_by_the_mode_layer(): void {
        $offenders = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                $ismode = str_contains($rule['selector'], colour_mode::HOST_ATTRIBUTE);
                foreach (array_keys($this->declarations($rule['body'])) as $property) {
                    if (!in_array($property, self::ADMIN_COLOUR_NAMES, true)) {
                        continue;
                    }
                    $offenders[] = $rule['file'] . ':' . $rule['line'] . ' declares ' . $property
                        . ($ismode ? ' inside a mode rule' : '');
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'These are admin instance data carried in on the element; the stylesheet reads them and never '
                . 'declares them: ' . implode('; ', $offenders)
        );
        $referenced = [];
        foreach ($this->stylesheets() as $path) {
            $css = $this->uncommented($path);
            foreach (['--dimension-custombgcolor', '--dimension-customtextcolor'] as $name) {
                if (str_contains($css, 'var(' . $name)) {
                    $referenced[] = $name;
                }
            }
        }
        $this->assertSame(
            ['--dimension-custombgcolor', '--dimension-customtextcolor'],
            array_values(array_unique($referenced)),
            'The stylesheet must still READ the admin transport properties, or this ban is guarding names '
                . 'nothing uses.'
        );
    }

    /**
     * The admin colour transport survives from the template to the stylesheet.
     *
     * The hero emits the admin's colours as custom properties on the element it paints, and
     * styles.css reads them from there. No linter follows that chain across a template and a
     * stylesheet, so a property the stylesheet reads but no template writes goes unnoticed.
     *
     * The second half pins the {{^hasbgimage}} guard on the background. A hero can carry both a
     * colour and an image, and the wrapper handles that with an overlay; without the guard an
     * opaque inline background-color paints over the admin's photograph, and the
     * background-color: transparent rule in styles.css cannot undo it, because a class selector
     * never outranks an inline style and Moodle's stylelint config forbids !important.
     *
     * Changes that must make it fail: remove the custom property from the hero's style attribute;
     * remove the {{^hasbgimage}} guard.
     *
     * @return void
     */
    public function test_admin_colour_transport_is_intact(): void {
        /* The wrapper's own bgcolor section carries the photo overlay rather than the fill, which is
           why the background section accepts either transport and why both are then required to
           appear somewhere: one line alone could satisfy the per-line rule and still lose a colour. */
        $expected = [
            'hasbgcolor' => ['--dimension-custombgcolor', '--hero-overlay-color'],
            'hastextcolor' => ['--dimension-customtextcolor'],
        ];
        $offenders = [];
        $sites = 0;
        $emitted = [];
        foreach (glob($this->plugin_root() . '/templates/*.mustache') ?: [] as $path) {
            foreach (file($path) as $number => $line) {
                if ($this->is_comment_line($line)) {
                    continue;
                }
                foreach ($expected as $section => $properties) {
                    if (!str_contains($line, '{{#' . $section . '}}')) {
                        continue;
                    }
                    $sites++;
                    $carries = false;
                    foreach ($properties as $property) {
                        if (preg_match('/\{\{#' . $section . '\}\}\s*' . preg_quote($property, '/') . '\s*:/', $line)) {
                            $carries = true;
                            $emitted[$property] = true;
                        }
                    }
                    if (!$carries) {
                        $offenders[] = basename($path) . ':' . ($number + 1) . ' opens {{#' . $section
                            . '}} without emitting ' . implode(' or ', $properties);
                    }
                }
            }
        }
        foreach (['--dimension-custombgcolor', '--dimension-customtextcolor', '--hero-overlay-color'] as $property) {
            if (!isset($emitted[$property])) {
                $offenders[] = 'no template emits ' . $property . ', so the stylesheet reads a property '
                    . 'nothing ever sets';
            }
        }
        $this->assertSame(
            3,
            $sites,
            'The hero carries the admin colour on two elements - the wrapper\'s overlay and the fill - so '
                . 'three transport sites are expected; found ' . $sites . '. A missing one means the hero '
                . 'stopped carrying the admin\'s colour.'
        );
        $hero = file_get_contents($this->plugin_root() . '/templates/hero_header.mustache');
        if (!preg_match('/\{\{\^hasbgimage\}\}\s*background-color:/', $hero)) {
            $offenders[] = 'hero_header.mustache no longer guards its inline background-color with '
                . '{{^hasbgimage}}, so an opaque colour paints over the hero photograph';
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'An admin colour section that emits no custom property is a colour the stylesheet can never '
                . 'read, and an unguarded inline background is one no stylesheet can undo: '
                . implode('; ', $offenders)
        );
    }

    /**
     * Inside a branded island, nothing reads a mode token.
     *
     * An island is a surface painted with a colour the admin chose; see ISLAND_ROOTS.
     *
     * Change that must make it fail: paint an island with an ink or surface token.
     *
     * @return void
     */
    public function test_branded_islands_use_no_mode_token(): void {
        $modetokens = [];
        $roles = ['surface', 'surface-alt', 'surface-inset', 'ink', 'ink-muted', 'ink-faint', 'ink-strong', 'line'];
        foreach ($roles as $role) {
            $modetokens[] = self::PREFIX . $role;
        }
        $offenders = [];
        $reached = 0;
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                $onisland = false;
                foreach (self::ISLAND_ROOTS as $island) {
                    if (str_contains($rule['selector'], $island)) {
                        $onisland = true;
                    }
                }
                if (!$onisland) {
                    continue;
                }
                $reached++;
                foreach ($this->declarations($rule['body']) as $property => $value) {
                    foreach ($modetokens as $token) {
                        if (preg_match('/' . preg_quote($token, '/') . '(?![-\w])/', $value)) {
                            $offenders[] = $rule['file'] . ':' . $rule['line'] . ' ' . $property
                                . ' reads ' . $token;
                        }
                    }
                }
            }
        }
        $this->assertGreaterThan(
            0,
            $reached,
            'No rule matched a documented island root, so this ban is scanning nothing; check ISLAND_ROOTS '
                . 'against the selectors that actually paint an admin colour.'
        );
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'A branded island is measured against the admin\'s own colour, never against the page, so no '
                . 'mode token may appear inside one: ' . implode('; ', $offenders)
        );
    }

    /* --------------------------------------------------------------------------------------- */
    /* The host signal, the faint ink and the token reads.                                       */
    /* --------------------------------------------------------------------------------------- */

    /**
     * The plugin never writes the host's colour-mode signal.
     *
     * Whether the page is dark is not server-knowable: core (theme_boost, from 5.3) resolves it from
     * a stored preference plus a client-side matchMedia check. The attribute is the host's to
     * write; the plugin only reads it, from CSS. Behat is exempt because a scenario plays the
     * host's side of the contract.
     *
     * Changes that must make it fail: setAttribute the attribute in an AMD module; move the Behat
     * step's script body into one.
     *
     * @return void
     */
    public function test_plugin_never_writes_the_host_signal(): void {
        $offenders = [];
        foreach ($this->source_files() as $path) {
            if (basename($path) === 'colour_mode.php') {
                /* colour_mode.php only declares the name; it writes nothing. */
                continue;
            }
            if (str_contains($path, '/tests/behat/')) {
                continue;
            }
            $relative = str_replace($this->plugin_root() . '/', '', $path);
            foreach (file($path) as $number => $line) {
                if ($this->is_comment_line($line)) {
                    continue;
                }
                if (str_contains($line, colour_mode::HOST_ATTRIBUTE)) {
                    $offenders[] = $relative . ':' . ($number + 1);
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            colour_mode::HOST_ATTRIBUTE . ' belongs to the host page. The plugin reads it from CSS and must '
                . 'never write it, because whether the page is dark is not knowable server-side: '
                . implode(', ', $offenders)
        );
    }

    /**
     * ink-faint is the colour of an inactive control, and of nothing else.
     *
     * It measures 3.07:1 on surface-inset and 3.16:1 on surface-alt in light mode, below the 4.5:1
     * text floor. WCAG 1.4.3's incidental exception covers text in an inactive component and
     * nothing else: a border, an icon fill or a background drawn in it has no exception to stand on.
     *
     * Changes that must make it fail: use it as a border colour; use it as the colour of an ordinary
     * caption.
     *
     * @return void
     */
    public function test_ink_faint_is_only_inactive_text(): void {
        $token = self::PREFIX . 'ink-faint';
        $inactive = [':disabled', '[aria-disabled', '::placeholder', ':read-only', '.disabled'];
        $offenders = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                foreach ($this->declarations($rule['body']) as $property => $value) {
                    if (!preg_match('/' . preg_quote($token, '/') . '(?![-\w])/', $value)) {
                        continue;
                    }
                    $where = $rule['file'] . ':' . $rule['line'];
                    if ($property !== 'color') {
                        $offenders[] = $where . ' uses it on ' . $property . ', which has no incidental exception';
                        continue;
                    }
                    $isinactive = false;
                    foreach ($inactive as $marker) {
                        if (str_contains($rule['selector'], $marker)) {
                            $isinactive = true;
                        }
                    }
                    if (!$isinactive) {
                        $offenders[] = $where . ' paints active text (' . $rule['selector'] . ')';
                    }
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            $token . ' is 3.07:1 on the inset surface in light mode and is legitimate only as the text of '
                . 'an inactive control or a placeholder: ' . implode('; ', $offenders)
        );
    }

    /**
     * Every token read names a token the contract declares, or a named runtime property.
     *
     * A var() naming an undeclared property, with no fallback, makes the whole declaration invalid
     * at computed-value time, so a mistyped token name is not a wrong colour but no colour, and no
     * linter reports it.
     *
     * Two assertions. The first is the typo net. The second pins INLINE_DECLARED exactly: a
     * property read but declared nowhere in the stylesheet must be one of those set on the element
     * at runtime, so the list cannot quietly grow.
     *
     * Change that must make it fail: misspell a token name at any consumption site.
     *
     * @return void
     */
    public function test_every_token_read_is_declared(): void {
        $declared = array_keys($this->token_block());
        $local = [];
        foreach ($this->stylesheets() as $path) {
            foreach ($this->rules($path) as $rule) {
                foreach (array_keys($this->declarations($rule['body'])) as $property) {
                    if (str_starts_with($property, self::PREFIX)) {
                        $local[] = $property;
                    }
                }
            }
        }
        $known = array_merge($declared, $local, self::INLINE_DECLARED);
        $offenders = [];
        $undeclared = [];
        $paths = $this->stylesheets();
        foreach (glob($this->plugin_root() . '/amd/src/{,*/}*.js', GLOB_BRACE) ?: [] as $path) {
            $paths[] = $path;
        }
        foreach ($paths as $path) {
            $text = str_ends_with($path, '.css') ? $this->uncommented($path) : file_get_contents($path);
            if (!preg_match_all('/var\(\s*(' . preg_quote(self::PREFIX, '/') . '[a-z0-9-]+)/i', $text, $matches)) {
                continue;
            }
            foreach (array_unique($matches[1]) as $name) {
                if (!in_array($name, $known, true)) {
                    $offenders[] = basename($path) . ' reads ' . $name;
                }
                if (!in_array($name, $declared, true) && !in_array($name, $local, true)) {
                    $undeclared[$name] = true;
                }
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'An undeclared token is not a wrong colour, it is no colour: the declaration is invalid at '
                . 'computed-value time and the property goes unset: ' . implode('; ', $offenders)
        );
        $undeclared = array_keys($undeclared);
        sort($undeclared);
        $expected = self::INLINE_DECLARED;
        sort($expected);
        $this->assertSame(
            $expected,
            $undeclared,
            'Exactly these properties are read by the stylesheet and set on the element instead of in it, '
                . 'and the list may not grow without a reason recorded beside it.'
        );
    }

    /**
     * Every link drawn as a solid button keeps the ink of its fill under a colour scheme of local_accessibility.
     *
     * That plugin's schemes paint every link through --a11y-link, dark blue under the light ones, and the brand's fill
     * does not change with them. The links are read from the templates and the modules that build markup, and their ink
     * from the sheet, so a new solid link joins the rule or fails here. Highlighted links are left out: they stand on
     * the scheme's own ground.
     *
     * Change that must make it fail: take one of the links out of either rule, or its :not() out of the first.
     *
     * @return void
     */
    public function test_solid_links_keep_their_ink_under_a_colour_scheme(): void {
        $links = [];
        foreach ($this->source_files() as $path) {
            preg_match_all('~<a\s[^>]*?class="([^"]*)"~', file_get_contents($path), $matches);
            foreach ($matches[1] as $classes) {
                preg_match_all('~(?<![\w-])local-dimensions-[a-z0-9-]+~', $classes, $names);
                $links = array_merge($links, $names[0]);
            }
        }
        $links = array_unique($links);
        $this->assertGreaterThan(5, count($links), 'control: the markup was read');

        $ink = 'var(' . self::PREFIX . 'on-brand-fill)';
        $solid = [];
        $given = [];
        $outlined = [];
        foreach ($this->rules($this->plugin_root() . '/styles.css') as $rule) {
            $declarations = $this->declarations($rule['body']);
            foreach (array_map('trim', explode(',', $rule['selector'])) as $selector) {
                if (($declarations['color'] ?? '') === $ink && in_array(ltrim($selector, '.'), $links, true)) {
                    $solid[] = ltrim($selector, '.');
                }
                if (($declarations['--a11y-link'] ?? '') === $ink) {
                    $given[] = $selector;
                }
                $outline = array_keys($declarations) === ['outline-color'];
                if ($outline && str_contains($selector, 'data-a11y-links="outline"')) {
                    $outlined[] = $selector;
                }
            }
        }
        $solid = array_values(array_unique($solid));
        sort($solid);
        $this->assertContains('local-dimensions-return-fab', $solid, 'control: the button back to the plan is one of them');

        $expect = static function (string $before) use ($solid): array {
            return array_map(static fn(string $class): string => $before . $class, $solid);
        };
        $this->assertEqualsCanonicalizing($expect('html:not([data-a11y-links="highlight"]) .'), $given);
        $this->assertEqualsCanonicalizing($expect('html:where([data-a11y-links="outline"]) body a.'), $outlined);
    }

    /* --------------------------------------------------------------------------------------- */
    /* The two markup rules no stylesheet scan can reach.                                        */
    /* --------------------------------------------------------------------------------------- */

    /**
     * The favourite state must be carried by the glyph, not only by the colour.
     *
     * Every file that touches the favourite-star hook either renders the star or updates it after a
     * click, so every one of them has to know about both glyphs. Colouring a single fa-star is a
     * WCAG 1.4.1 failure.
     *
     * @return void
     */
    public function test_favourite_state_is_not_carried_by_colour_alone(): void {
        $root = $this->plugin_root();
        $candidates = array_merge(
            glob($root . '/templates/*.mustache') ?: [],
            glob($root . '/amd/src/*.js') ?: []
        );
        $touching = [];
        $offenders = [];
        foreach ($candidates as $path) {
            $contents = file_get_contents($path);
            if (!str_contains($contents, 'data-fav-star')) {
                continue;
            }
            $touching[] = basename($path);
            if (!preg_match('/fa-star-o\b/', $contents)) {
                $offenders[] = basename($path) . ' names fa-star but never fa-star-o';
            }
        }
        $this->assertNotEmpty(
            $touching,
            'No file references the favourite-star hook any more, so this test now proves nothing; point it '
                . 'at the hook the star actually uses.'
        );
        $this->assertSame(
            [],
            $offenders,
            'The favourite star must swap fa-star for fa-star-o, in the template that renders it and in the '
                . 'module that toggles it, so the state is not carried by colour alone: '
                . implode('; ', $offenders)
        );
    }

    /**
     * An icon-only control must carry an accessible name.
     *
     * A title attribute is not enough on its own: it is exposed inconsistently across browser and
     * screen-reader pairings and never appears on touch. Elements whose content is only an
     * aria-hidden glyph therefore need aria-label or aria-labelledby.
     *
     * @return void
     */
    public function test_icon_only_controls_are_named(): void {
        $offenders = [];
        foreach (glob($this->plugin_root() . '/templates/{,*/}*.mustache', GLOB_BRACE) ?: [] as $path) {
            /* Blank the docblock comment but keep its newlines, so reported lines stay true. */
            $markup = preg_replace_callback('/\{\{!.*?\}\}/s', static function (array $m): string {
                return str_repeat("\n", substr_count($m[0], "\n"));
            }, file_get_contents($path));
            if (!preg_match_all('~<(button|a)\b[^>]*>(.*?)</\1>~s', $markup, $matches, PREG_OFFSET_CAPTURE)) {
                continue;
            }
            foreach ($matches[0] as $index => $match) {
                [$element, $offset] = $match;
                $inner = preg_replace('/<[^>]+>/', '', $matches[2][$index][0]);
                /* A Mustache tag stands for text the server supplies, so it counts as content. */
                $inner = trim(preg_replace('/\{\{[^}]*\}\}/', 'x', $inner));
                if ($inner !== '' || str_contains($element, 'aria-label')) {
                    continue;
                }
                $line = substr_count(substr($markup, 0, $offset), "\n") + 1;
                $offenders[] = basename($path) . ':' . $line;
            }
        }
        sort($offenders);
        $this->assertSame(
            [],
            $offenders,
            'These controls render only an aria-hidden icon and have no aria-label, so they reach a screen '
                . 'reader with no name: ' . implode(', ', $offenders)
        );
    }

    /**
     * Whether a line is prose rather than markup.
     *
     * @param string $line One raw source line.
     * @return bool True when the line opens with a PHP, JS or Mustache comment marker.
     */
    private function is_comment_line(string $line): bool {
        $trimmed = ltrim($line);

        return $trimmed === ''
            || str_starts_with($trimmed, '//')
            || str_starts_with($trimmed, '/*')
            || str_starts_with($trimmed, '*')
            || str_starts_with($trimmed, '{{!');
    }
}
