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
 * A panel nobody hid nor showed may start hidden where the workspace is narrower than a width it is given (`hidesbelow`). That is
 * no choice, so nothing of it is saved, and the first one made ends it.
 *
 * On a workspace too narrow for them side by side the panel is a sheet (usesheet.ts), which none of these choices says anything of.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import type {RefObject} from 'react';
import {load, notifyError} from './amd';
import type {PreferencesModule} from './amd';
import {OUTLINE_WIDTH, outlineBounds, takeStoredWidth as takeOutlineWidth} from './outlinewidth';
import {panelDrawn, showsSelection} from './panelstate';
import type {Content} from './panelstate';
import {isStacked, openingWidth, panelBounds} from './panelwidth';
import {clampWidth} from './panewidth';
import type {PaneBounds} from './panewidth';
import type {Layout} from './selection';
import type {HubProps} from './types';

/** The most of the window that the panel's sheet is wide, in pixels (.local-dimensions-hubv2-sheet). */
const SHEET_WIDTH = 640;

/** Where the focus goes once the panel is drawn or gone: its rail, the control that hid it, or its name. */
type Place = 'rail' | 'button' | 'divider' | 'name';

/** What the viewer chooses: a width, 0 for the first one, and whether the panel is hidden. */
type Choice = {outlinewidth?: number, panelwidth?: number, panelhidden?: boolean};

/** The section of the display choices that keeps the panes: each tab has its own. */
type Section = 'structure' | 'plans';

/** The page's store as the panes read and write it. */
type PaneStore = Pick<PreferencesModule, 'isInitialised'> & {
    getDisplay: () => {structure: Record<string, unknown>},
    saveDisplay: (partial: {structure: Choice}) => void,
};

/**
 * The store over a section, which is read and written as `structure` whichever it is.
 *
 * @param {object} preferences The page's store.
 * @param {string} section The section.
 * @returns {object} The store.
 */
const storeOf = (preferences: PreferencesModule, section: Section): PaneStore => (section === 'structure' ? preferences : {
    isInitialised: preferences.isInitialised,
    /**
     * The section, with a panel nobody chose anything of where it says nothing.
     *
     * @returns {object} It.
     */
    getDisplay: () => ({structure: {outlinewidth: 0, panelwidth: 0, panelhidden: null, ...preferences.getDisplay()[section]}}),
    /**
     * Keep a choice in the section.
     *
     * @param {object} partial The choice.
     * @returns {void}
     */
    saveDisplay: ({structure}) => preferences.saveDisplay({[section]: structure}),
});

/** What the hook needs of the workspace. */
export type PanesOptions = {
    // `panelhidden` is null where nobody hid the panel nor showed it.
    saved: Omit<HubProps['panes'], 'panelhidden'> & {panelhidden: boolean | null},
    // Where the choices are kept, the same for as long as the workspace lives; the Competencies tab's when not said.
    section?: Section,
    // Takes, once, a width of the outline that this browser kept; the Competencies tab's when not said.
    takeStored?: () => number,
    // The width of the workspace under which a panel nobody chose anything of starts hidden; none when not said.
    hidesbelow?: number,
    // The view chosen on a page wide enough, which the bounds are of; and the workspace's own width.
    layout: Layout,
    workspace: number,
    // Whether the panel's sheet is up.
    sheet: boolean,
    // What the panel holds besides what is selected.
    content: Content,
    // The box of the outline, its divider and the map.
    panes: RefObject<HTMLElement | null>,
    // Takes the focus where the panel's name is not drawn: the heading of what fills it.
    fallback: RefObject<HTMLElement | null>,
    onHide: () => void,
};

/** One pane's width: the one drawn, the ones it may take, and a new one, final when it is to be kept. */
type Pane = {width: number, bounds: () => PaneBounds, resize: (width: number, final: boolean) => void};

/** The panes. */
export type Panes = {
    // The workspace has no room for them side by side: one is drawn at a time, and there is neither divider nor rail.
    stacked: boolean,
    // Whether the panel is drawn; its rail is, otherwise.
    drawn: boolean,
    // Whether what is selected is shown in it: it is drawn, and nothing else fills it.
    describes: boolean,
    outline: Pane,
    // `shown` is the width the panel has, at the side or as a sheet.
    panel: Pane & {shown: number},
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
    const {saved, layout, workspace, sheet, content, panes, fallback, onHide, section = 'structure',
        takeStored: takeStoredWidth = takeOutlineWidth, hidesbelow = 0} = options;
    // 0 for a width nobody chose.
    const [outlinechosen, setOutline] = useState(saved.outline);
    const [panelchosen, setPanel] = useState(saved.panel);
    const [hiddenchosen, setHidden] = useState(saved.panelhidden === true);
    const [unchosen, setUnchosen] = useState(saved.panelhidden === null);
    const hidden = unchosen ? workspace > 0 && workspace < hidesbelow : hiddenchosen;
    // The width of the panes' box, 0 until it is measured.
    const [room, setRoom] = useState(0);
    // What was chosen since the workspace mounted: of that, the store read after it has nothing to say.
    const chosen = useRef<Choice>({});
    const focus = useRef<Place | null>(null);
    // Which control hid the panel: it has the focus again when the panel is shown.
    const hiddenby = useRef<Place>('button');
    const rail = useRef<HTMLButtonElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const divider = useRef<HTMLDivElement>(null);
    const name = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        load('local_dimensions/central/preferences').then((store) => {
            const preferences = storeOf(store, section);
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
            setUnchosen(choice.panelhidden === null);
            setOutline(outline || stored);
            if (outline === 0 && stored > 0) {
                // The width this browser kept becomes the viewer's.
                preferences.saveDisplay({structure: {outlinewidth: stored}});
            }
            return null;
        }).catch(notifyError);
    }, []);

    // Measured before the first paint and whenever it changes: it decides how wide the outline may be. The workspace's own width
    // (useview.ts) says whether they stand side by side, and how wide the panel may be.
    useLayoutEffect(() => {
        const box = panes.current;
        if (!box) {
            return undefined;
        }
        /**
         * Take the width.
         *
         * @returns {void}
         */
        const measure = (): void => setRoom(box.clientWidth);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(box);
        return () => observer.disconnect();
    }, [panes]);

    const stacked = isStacked(workspace);
    const facts = {stacked, sheet, hidden, ...content};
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
            storeOf(preferences, section).saveDisplay({structure: choice});
            return null;
        }).catch(notifyError);
    };

    /**
     * Hide the panel behind its rail, whose button takes the focus. One that only the checker, a list or its trail
     * had shown is hidden already: they end, and there is nothing to save.
     *
     * @param {string} by The control that hid it.
     * @returns {void}
     */
    const hide = (by: 'button' | 'divider'): void => {
        hiddenby.current = by;
        focus.current = 'rail';
        onHide();
        if (!hidden) {
            setHidden(true);
            setUnchosen(false);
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
            setUnchosen(false);
            save({panelhidden: false});
        }
    };

    const outlinebounds = outlineBounds(room);
    const outlineasked = outlinechosen || OUTLINE_WIDTH.initial;
    const panelbounds = panelBounds(workspace, layout, outlineasked);
    const panelwidth = panelchosen ? clampWidth(panelbounds, panelchosen) : openingWidth(workspace, layout, outlineasked);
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
            shown: stacked ? Math.min(SHEET_WIDTH, window.innerWidth) : panelwidth,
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
        hide,
        show,
        refs: {rail, button, divider, name},
    };
};
