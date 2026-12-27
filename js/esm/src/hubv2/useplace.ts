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
 * Goes somewhere else from the workspace: to another structure, to another context, or to the same structure as the server now
 * has it. Each draws the tab again, once nothing is open that the drawing would throw away.
 *
 * What asked for it has the focus again afterwards: the button of the bar is noted right before the tab is drawn (barfocus.ts),
 * and the workspace that comes takes the note. When the drawing fails everything stays as it was, the page's script included
 * (amd/src/central/structure.js and context.js write a new place down only with the answer): what was noted for a workspace
 * that never came is let go of, the reason is said, and the button has the focus, unless the person has gone on.
 *
 * An answer to something asked before may lead elsewhere too: a structure that is gone, or was deleted, gives its place to
 * another. It leads nowhere once the person has asked for a place of their own (leaving()), which it would take them out of.
 *
 * @module     local_dimensions/hubv2/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {load, notifyError} from './amd';
import {noteFocus, placeInBar, takeFocus} from './barfocus';
import type {BarButtons, BarPlace} from './barfocus';
import {focusIsFree, hold, take} from './carry';
import type {Carry} from './carry';
import type {ContextChoice} from './ContextPicker';
import {escapeHtml} from './html';
import {isRefusal} from './moves';
import {track} from './pending';
import {fill} from './strings';
import type {Labels} from './strings';
import {announceDrawing} from './untold';

/** What a structure is shown with. */
export type ShowOptions = {
    // The button of the bar that has the focus afterwards; the one that has it when the tab is drawn, when it is not said.
    from?: BarPlace,
    // What the same structure keeps of the tree, read right before the tab is drawn.
    keep?: () => Carry,
    // An answer leads there, and nobody asked for it.
    led?: boolean,
};

/** The ways out of what is shown. */
export type Places = {
    // Show a structure; 0 lets the server choose the first one.
    show: (frameworkid: number, options?: ShowOptions) => void,
    goTo: (choice: ContextChoice) => void,
    // Whether the person has gone elsewhere, or is on the way there, as of this moment.
    leaving: () => boolean,
};

/**
 * The ways out.
 *
 * @param {object} root The workspace.
 * @param {object} buttons The bar's buttons.
 * @param {object} labels The labels.
 * @param {Function} onAsked Told as the person asks for a place, before the tab is: what would hold the drawing back and is no
 *     more than a way of working ends for it. Never for an answer, which waits.
 * @returns {object} The ways.
 */
export const usePlaces = (root: RefObject<HTMLElement | null>, buttons: BarButtons, labels: Labels,
    onAsked?: () => void): Places => {
    // The tab outlives the workspace: an answer may come when another is on the page.
    const pane = useRef<HTMLElement | null>(null);
    useEffect(() => {
        pane.current = root.current?.closest<HTMLElement>('[data-tab-content]') ?? null;
    }, [root]);
    // The last place the person asked for, until it is drawn or cannot be: those before it are never drawn.
    const wish = useRef<symbol | null>(null);

    /**
     * Take note of a place the person asks for.
     *
     * @returns {Function} Ends the note, unless another place was asked for since.
     */
    const ask = (): (() => void) => {
        const asked = Symbol('place');
        wish.current = asked;
        onAsked?.();
        return () => {
            if (wish.current === asked) {
                wish.current = null;
            }
        };
    };

    /**
     * Put everything back after a drawing that failed.
     *
     * @param {string|null} from The button that asked.
     * @returns {void}
     */
    const stay = (from: BarPlace | null): void => {
        takeFocus();
        take(0);
        if (from !== null && focusIsFree(document.activeElement, root.current)) {
            buttons[from].current?.focus();
        }
    };

    /**
     * Have the tab drawn again, once nothing is open in whatever workspace is on the page by then.
     *
     * @param {Function} prepare Run right before; answers the button of the bar that has the focus afterwards.
     * @param {Function} draw Draws the tab.
     * @param {Function} refused Says why it was not drawn.
     * @param {Function|null} over Run once it is drawn or cannot be.
     * @returns {Promise} Resolves once it was asked for.
     */
    const redraw = async(
        prepare: () => BarPlace | null,
        draw: () => Promise<void>,
        refused: (error: unknown) => Promise<void>,
        over: (() => void) | null,
    ): Promise<void> => {
        const drawing = announceDrawing(() => root.current?.isConnected === true);
        const page = await load('local_dimensions/central/structure').catch((error: unknown) => {
            over?.();
            drawing.end();
            throw error;
        });
        page.whenNothingIsOpen(() => {
            drawing.begin();
            const from = prepare();
            if (from !== null) {
                noteFocus(from);
            }
            track('place', draw()).then(() => over?.(), (error: unknown) => {
                over?.();
                stay(from);
                return refused(error);
            }).catch(notifyError).then(drawing.end, drawing.end);
        });
    };

    /**
     * Show a structure.
     *
     * @param {number} frameworkid The structure, 0 to let the server choose.
     * @param {object} options What it is shown with.
     * @returns {void}
     */
    const show = (frameworkid: number, options: ShowOptions = {}): void => {
        const tab = pane.current;
        if (!tab) {
            return;
        }
        const over = options.led ? null : ask();
        track('place', redraw(() => {
            if (options.keep) {
                hold(options.keep());
            }
            return options.from ?? placeInBar(buttons);
        }, async() => (await load('local_dimensions/central/structure')).showFramework(tab, frameworkid), notifyError, over))
            .catch(notifyError);
    };

    /**
     * Go to another context. One whose structures the person may not read is refused by the server, and offered all the same:
     * the search gives a category for its templates alone. Core would say only that a page may not be opened.
     *
     * @param {object} choice The site or a category.
     * @returns {void}
     */
    const goTo = (choice: ContextChoice): void => {
        const category = choice.type === 'coursecat' ? choice.category : null;
        const over = ask();
        track('place', redraw(
            () => 'context',
            async() => (await load('local_dimensions/central/context')).showContext(choice.type, category),
            async(error) => (category !== null && isRefusal(error)
                ? (await load('local_dimensions/central/toast')).add(
                    escapeHtml(fill(labels.hubv2_context_refused, category.ownname)), {type: 'warning'})
                : notifyError(error)),
            over
        )).catch(notifyError);
    };

    return {
        show,
        goTo,
        /**
         * Whether the person has gone elsewhere: the workspace is gone, or another place was asked for.
         *
         * @returns {boolean} Whether they have.
         */
        leaving: () => wish.current !== null || !root.current?.isConnected,
    };
};
