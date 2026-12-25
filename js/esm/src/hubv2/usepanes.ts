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
 * The workspace's panes as they are drawn: how wide the outline and the panel are, whether they stand side by side, whether
 * the panel is there or its rail is, and where the focus goes as it comes and goes.
 *
 * What the viewer chose (a width, or none yet; the panel hidden) is kept apart from what is drawn, which is always worked
 * out from the choice and the room there is: a window made small for a moment changes no choice.
 *
 * The page's props give the first paint. After it the page's own store has the word (amd/src/central/preferences.js): the
 * tab may have been drawn again before the server heard of the last choice.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {load, notifyError} from './amd';
import type {Lens} from './insights';
import {OUTLINE_WIDTH, outlineBounds, takeStoredWidth} from './outlinewidth';
import {keepView, keptView, panelDrawn, showsSelection} from './panelstate';
import type {KeptView} from './panelstate';
import {isStacked, openingWidth, panelBounds} from './panelwidth';
import {clampWidth} from './panewidth';
import type {PaneBounds} from './panewidth';
import type {Layout} from './selection';
import type {HubProps} from './types';

/** The panel's divider and buttons, whichever of them has the focus when the panes stack. */
const FRAME = '[data-region="panel-divider"], [data-action="hide-panel"], [data-action="show-panel"]';

/** Where the focus goes once the panel is drawn or gone: its rail, the control that hid it, or its name. */
type Place = 'rail' | 'button' | 'divider' | 'name';

/** What the viewer chooses: a width, 0 for the first one, and whether the panel is hidden. */
type Choice = {outlinewidth?: number, panelwidth?: number, panelhidden?: boolean};

/** What the hook needs of the workspace. */
export type PanesOptions = {
    saved: HubProps['panes'],
    // The lens the workspace opens with.
    lens: Lens,
    layout: Layout,
    checker: boolean,
    moving: boolean,
    root: RefObject<HTMLElement | null>,
    // The box of the outline, its divider and the map.
    panes: RefObject<HTMLElement | null>,
    // Takes the focus where the panel's name is not drawn.
    fallback: RefObject<HTMLElement | null>,
    onHide: () => void,
};

/** One pane's width: the one drawn, the ones it may take, and a new one, final when it is to be kept. */
type Pane = {width: number, bounds: () => PaneBounds, resize: (width: number, final: boolean) => void};

/** The panes. */
export type Panes = {
    // They stand one under the other: there is neither divider nor rail.
    stacked: boolean,
    // Whether the panel is drawn; its rail is, otherwise.
    drawn: boolean,
    // Whether what is selected is shown in it: it is drawn, and the checker does not fill it.
    describes: boolean,
    outline: Pane,
    // `shown` is the width the panel has, stacked or not.
    panel: Pane & {shown: number},
    view: KeptView,
    keep: (change: Partial<KeptView>) => void,
    hide: (by: 'button' | 'divider') => void,
    // Show the panel, and say whether the focus goes to it.
    show: (focus: boolean) => void,
    refs: {
        rail: RefObject<HTMLButtonElement | null>,
        button: RefObject<HTMLButtonElement | null>,
        divider: RefObject<HTMLDivElement | null>,
        name: RefObject<HTMLHeadingElement | null>,
    },
};

/**
 * The panes.
 *
 * @param {object} options What the workspace has.
 * @returns {object} The panes.
 */
export const usePanes = (options: PanesOptions): Panes => {
    const {saved, layout, checker, moving, root, panes, fallback, onHide} = options;
    // 0 for a width nobody chose.
    const [outlinechosen, setOutline] = useState(saved.outline);
    const [panelchosen, setPanel] = useState(saved.panel);
    const [hidden, setHidden] = useState(saved.panelhidden);
    // The widths of the workspace and of the panes' box, 0 until they are measured.
    const [room, setRoom] = useState({root: 0, panes: 0});
    const [view, setView] = useState<KeptView>(() => keptView(options.lens));
    // What was chosen since the workspace mounted: of that, the store read after it has nothing to say.
    const chosen = useRef<Choice>({});
    const focus = useRef<Place | null>(null);
    // Which control hid the panel: it has the focus again when the panel is shown.
    const hiddenby = useRef<Place>('button');
    const rail = useRef<HTMLButtonElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const divider = useRef<HTMLDivElement>(null);
    const name = useRef<HTMLHeadingElement>(null);

    useEffect(() => keepView(view), [view]);

    useEffect(() => {
        load('local_dimensions/central/preferences').then((preferences) => {
            // Without a store there is nowhere to keep a choice, and what this browser kept waits for the next visit.
            if (!preferences.isInitialised()) {
                return null;
            }
            const choice = {...preferences.getDisplay().structure, ...chosen.current};
            const outline = Number(choice.outlinewidth);
            // A width chosen here meanwhile, the first one included, is newer than what this browser kept.
            const kept = takeStoredWidth();
            const stored = chosen.current.outlinewidth === undefined ? kept : 0;
            setPanel(Number(choice.panelwidth));
            setHidden(choice.panelhidden === true);
            setOutline(outline || stored);
            if (outline === 0 && stored > 0) {
                // The width this browser kept becomes the viewer's.
                preferences.saveDisplay({structure: {outlinewidth: stored}});
            }
            return null;
        }).catch(notifyError);
    }, []);

    // Measured before the first paint and whenever it changes. The workspace's width decides whether the panes stand side
    // by side and how wide the panel may be; the box's, how wide the outline may.
    useLayoutEffect(() => {
        const [whole, box] = [root.current, panes.current];
        if (!whole || !box) {
            return undefined;
        }
        /**
         * Take both widths. When the panes stack, the panel's divider and buttons go, and what had the focus among them
         * hands it to the panel's name.
         *
         * @returns {void}
         */
        const measure = (): void => {
            if (isStacked(whole.clientWidth) && document.activeElement?.closest(FRAME)) {
                focus.current = 'name';
            }
            setRoom({root: whole.clientWidth, panes: box.clientWidth});
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(whole);
        observer.observe(box);
        return () => observer.disconnect();
    }, [root, panes]);

    const stacked = isStacked(room.root);
    const facts = {stacked, hidden, checker, moving, lensvisit: view.lensvisit};
    const drawn = panelDrawn(facts);

    // The focus follows the panel as it goes and comes, once what takes it is drawn.
    useLayoutEffect(() => {
        const place = focus.current;
        focus.current = null;
        if (place !== null) {
            ({rail, button, divider, name}[place].current ?? name.current ?? fallback.current)?.focus();
        }
    }, [drawn, stacked, fallback]);

    /**
     * Keep a choice with the hub's other display choices.
     *
     * @param {object} choice What was chosen.
     * @returns {void}
     */
    const save = (choice: Choice): void => {
        chosen.current = {...chosen.current, ...choice};
        load('local_dimensions/central/preferences').then((preferences) => {
            preferences.saveDisplay({structure: choice});
            return null;
        }).catch(notifyError);
    };

    const keep = useCallback((change: Partial<KeptView>): void => setView((current) => ({...current, ...change})), []);

    /**
     * Hide the panel behind its rail, whose button takes the focus. Not during a move, whose buttons are in the panel. One
     * that only a lens had shown is hidden already: its visit ends, and there is nothing to save.
     *
     * @param {string} by The control that hid it.
     * @returns {void}
     */
    const hide = (by: 'button' | 'divider'): void => {
        if (moving) {
            return;
        }
        hiddenby.current = by;
        focus.current = 'rail';
        onHide();
        keep({lensvisit: false});
        if (!hidden) {
            setHidden(true);
            save({panelhidden: true});
        }
    };

    /**
     * Show the panel, and keep that.
     *
     * @param {boolean} take Whether the control that hid it takes the focus.
     * @returns {void}
     */
    const show = (take: boolean): void => {
        if (hidden) {
            focus.current = take ? hiddenby.current : null;
            setHidden(false);
            save({panelhidden: false});
        }
    };

    const outlinebounds = outlineBounds(room.panes);
    const outlineasked = outlinechosen || OUTLINE_WIDTH.initial;
    const panelbounds = panelBounds(room.root, layout, outlineasked);
    const panelwidth = panelchosen ? clampWidth(panelbounds, panelchosen) : openingWidth(room.root, layout, outlineasked);
    return {
        stacked,
        drawn,
        describes: showsSelection(facts),
        outline: {
            width: clampWidth(outlinebounds, outlineasked),
            /**
             * The widths the outline may take.
             *
             * @returns {object} The bounds.
             */
            bounds: () => outlinebounds,
            /**
             * Take a width from the outline's divider.
             *
             * @param {number} width The width, 0 for the first one.
             * @param {boolean} final Whether to keep it.
             * @returns {void}
             */
            resize: (width, final) => {
                setOutline(width);
                if (final) {
                    save({outlinewidth: width});
                }
            },
        },
        panel: {
            width: panelwidth,
            shown: stacked ? room.root : panelwidth,
            /**
             * The widths the panel may take.
             *
             * @returns {object} The bounds.
             */
            bounds: () => panelbounds,
            /**
             * Take a width from the panel's divider.
             *
             * @param {number} width The width, 0 for the first one.
             * @param {boolean} final Whether to keep it.
             * @returns {void}
             */
            resize: (width, final) => {
                setPanel(width);
                if (final) {
                    save({panelwidth: width});
                }
            },
        },
        view,
        keep,
        hide,
        show,
        refs: {rail, button, divider, name},
    };
};
