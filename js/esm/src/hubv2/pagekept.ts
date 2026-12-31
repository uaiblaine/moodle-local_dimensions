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
 * Where the page behind a dialogue stands, kept from a phone's keyboard: Safari moves the page for the field that was pressed,
 * though that is in a layer fixed to the window, and leaves it there once the keyboard is gone. The row a form was opened from was
 * then under the bar, or out of sight.
 *
 * What a person scrolls stays scrolled: a wheel, a finger that moves or a key is theirs. So does what moved the page before
 * anything was typed in, which no keyboard did.
 *
 * @module     local_dimensions/hubv2/pagekept
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** What a keyboard comes for. */
const FIELD = 'input, textarea, select, [contenteditable="true"]';

/** The keys that scroll a page, outside of a field. */
const SCROLLS = new Set(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' ']);

/**
 * Note where the page stands as a dialogue opens.
 *
 * @returns {Function} What puts it back there, unless a person moved it: for as the dialogue closes, before the focus goes.
 */
export const keepPage = (): (() => void) => {
    const [left, top] = [window.scrollX, window.scrollY];
    // Whether what scrolls now is a hand's, whether a field has had the focus, and whether the page is another's to place since.
    let [hand, typed, gone] = [false, false, false];
    /**
     * Take a press: what scrolls from here on is not of the hand before it.
     *
     * @returns {void}
     */
    const onPress = (): void => {
        hand = false;
    };
    /**
     * Take a wheel or a finger that moves.
     *
     * @returns {void}
     */
    const onHand = (): void => {
        hand = true;
    };
    /**
     * Take a key that scrolls.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKey = (event: KeyboardEvent): void => {
        hand = hand || (SCROLLS.has(event.key) && !(event.target instanceof Element && event.target.matches(FIELD)));
    };
    /**
     * Take the focus coming to something.
     *
     * @param {object} event The focus event.
     * @returns {void}
     */
    const onFocus = (event: FocusEvent): void => {
        typed = typed || (event.target instanceof Element && event.target.matches(FIELD));
    };
    /**
     * Take the page having moved.
     *
     * @returns {void}
     */
    const onScroll = (): void => {
        gone = gone || hand || !typed;
    };
    document.addEventListener('pointerdown', onPress, true);
    document.addEventListener('touchmove', onHand, {capture: true, passive: true});
    document.addEventListener('wheel', onHand, {capture: true, passive: true});
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('focusin', onFocus);
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
        document.removeEventListener('pointerdown', onPress, true);
        document.removeEventListener('touchmove', onHand, true);
        document.removeEventListener('wheel', onHand, true);
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('focusin', onFocus);
        window.removeEventListener('scroll', onScroll);
        if (!gone && typed && (window.scrollX !== left || window.scrollY !== top)) {
            window.scrollTo({left, top, behavior: 'instant'});
        }
    };
};
