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
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker, a lens's list or the list of the picks, and what is selected is then not
 * described. Once something is selected the panel describes it, with the way back over its name, or what fills it stays, or it
 * ends: AFTER says which, for each of them. More than one can be gone back to; the one left last is offered.
 *
 * The picks fill the panel that would describe what is selected (withPicks()), and nobody asked for that: so they take the place
 * of nothing that a press opened, but wait behind it, and they open no panel that a person hid.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a way back; the picks
 * only once they were asked for. It is hidden again after, and nothing of it is saved.
 *
 * Where the panes do not fit side by side the panel is a sheet (PanelSheet.tsx), drawn while it is up and at no other time: the
 * person's own choice to hide it says nothing there. What filled it as it went down waits to be gone back to (lowered()), or
 * "See the details" would open a list.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it. Where the map was left is kept beside it and never in React's state: it changes at every frame of a
 * pan, and the workspace would be drawn at each.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Measure} from './insights';
import type {Viewport} from './keynav';
import type {UsageKind} from './types';
import type {MapMeasure} from './useframing';

/** What fills the panel in place of what is selected. */
export type Filling = 'checker' | 'list' | 'picks';

/** Where a list was left: how many entries it showed, and the name pressed last (LensList.tsx, PicksList.tsx). */
export type Trail = {shown: number, name: string};

/** What the panel holds besides what is selected. */
export type Content = {
    filling: Filling | null,
    // What the panel can go back to, the one left last at the end. Never what fills it.
    ways: Filling[],
    // Of a lens's list, whether it fills the panel again or has its way back; null when no name was gone to from it.
    trail: Trail | null,
    // Whether the picks were asked for by the dock's button, which shows a hidden panel for them; absent when not.
    asked?: boolean,
};

/** A panel that describes what is selected, and nothing else. */
export const PLAIN: Content = {filling: null, ways: [], trail: null};

/**
 * What takes the panel from what fills it: a competency it led to; one the person chose anywhere else, or has just made; what
 * became of the one selected, which nobody chose; and another thing that fills the panel.
 */
export type Cause = 'led' | 'chosen' | 'followed' | 'displaced';

/**
 * What becomes of each thing that can fill the panel: it stays, it can be gone back to, it waits behind what takes its place, or
 * it ends. One that can be gone back to already goes on being so, unless the row says that it ends.
 */
const AFTER: Record<Filling, Record<Cause, 'stays' | 'back' | 'waits' | 'ends'>> = {
    // A structure is mended finding by finding, looking at others meanwhile: only its own cross and button end it.
    checker: {led: 'stays', chosen: 'back', followed: 'stays', displaced: 'back'},
    list: {led: 'back', chosen: 'ends', followed: 'ends', displaced: 'ends'},
    // They end with the last of them, never by what the person looks at meanwhile.
    picks: {led: 'back', chosen: 'back', followed: 'stays', displaced: 'waits'},
};

/**
 * What the panel holds while something is picked: the picks fill it, unless something else does or something was selected since
 * the last pick. With nothing picked, nothing is left of them.
 *
 * @param {object} content What it holds besides them.
 * @param {boolean} some Whether anything is picked.
 * @returns {object} What it holds, the same object when that is no different.
 */
export const withPicks = (content: Content, some: boolean): Content => {
    if (some) {
        return content.filling === null && !content.ways.includes('picks') ? {...content, filling: 'picks'} : content;
    }
    return content.asked ? {...without(content, 'picks'), asked: undefined} : without(content, 'picks');
};

/**
 * Whether the picks wait behind what fills the panel: they fill it again once that is over, unless something is selected before.
 *
 * @param {object} content What it holds.
 * @param {boolean} some Whether anything is picked.
 * @returns {boolean} Whether they do.
 */
const waiting = ({filling, ways}: Content, some: boolean): boolean =>
    some && filling !== null && filling !== 'picks' && !ways.includes('picks');

/**
 * What can be gone back to after a change, what filled the panel until then included.
 *
 * @param {object} content What the panel held.
 * @param {string} cause What changed it.
 * @returns {Array} The ways back.
 */
const waysAfter = ({filling, ways}: Content, cause: Cause): Filling[] => [
    ...ways.filter((way) => AFTER[way][cause] !== 'ends'),
    ...(filling !== null && AFTER[filling][cause] === 'back' ? [filling] : []),
];

/**
 * What the panel holds once something is selected.
 *
 * @param {object} content What it held.
 * @param {string} cause How it came to be selected.
 * @param {boolean} some Whether anything is picked.
 * @returns {object} What it holds.
 */
export const afterSelection = (content: Content, cause: Exclude<Cause, 'displaced'>, some: boolean = false): Content => {
    // The picks that waited were left before what they waited for.
    const behind: Filling[] = waiting(content, some) && AFTER.picks[cause] === 'back' ? ['picks'] : [];
    const ways = [...behind, ...waysAfter(content, cause)];
    const filling = content.filling !== null && AFTER[content.filling][cause] === 'stays' ? content.filling : null;
    return {...content, filling, ways, trail: ways.includes('list') ? content.trail : null};
};

/**
 * What the panel holds once something is picked or released: the picks again, in place of what was described meanwhile, but never
 * in place of what a press opened.
 *
 * @param {object} content What it held.
 * @returns {object} What it holds.
 */
export const afterPick = (content: Content): Content => ({...content, ways: content.ways.filter((way) => way !== 'picks')});

/**
 * What the panel holds once the list of the picks is closed by its button: what is selected, with the way back to them. A hidden
 * panel is hidden again.
 *
 * @param {object} content What it held.
 * @returns {object} What it holds.
 */
export const putAside = (content: Content): Content =>
    ({...content, filling: null, ways: [...content.ways.filter((way) => way !== 'picks'), 'picks'], asked: undefined});

/**
 * What the panel holds once the sheet it is drawn in goes down, or while it does not come up: what filled it can be gone back to,
 * where it was left, and what is selected is what there is to describe.
 *
 * @param {object} content What it held.
 * @returns {object} What it holds, the same object when nothing filled it.
 */
export const lowered = (content: Content): Content => {
    const {filling, ways} = content;
    return filling === null ? content
        : {...content, filling: null, ways: [...ways.filter((way) => way !== filling), filling], asked: undefined};
};

/**
 * What the panel holds once something is opened in it.
 *
 * @param {object} content What it held.
 * @param {string} filling What is opened.
 * @returns {object} What it holds.
 */
export const opened = (content: Content, filling: Filling): Content => {
    const ways = content.filling === filling ? content.ways : waysAfter(content, 'displaced');
    return {...content, filling, ways: ways.filter((way) => way !== filling), trail: null};
};

/**
 * What the panel holds once it goes back to something.
 *
 * @param {object} content What it held.
 * @param {string} filling What it goes back to.
 * @returns {object} What it holds.
 */
export const wentBack = (content: Content, filling: Filling): Content =>
    ({...opened(content, filling), trail: filling === 'list' ? content.trail : null});

/**
 * What the panel holds once something is over: closed, or no longer what was asked for.
 *
 * @param {object} content What it held.
 * @param {string} over What is over.
 * @returns {object} What it holds, the same object when that was not in it.
 */
export const without = (content: Content, over: Filling): Content => {
    if (content.filling !== over && !content.ways.includes(over)) {
        return content;
    }
    return {
        ...content,
        filling: content.filling === over ? null : content.filling,
        ways: content.ways.filter((way) => way !== over),
        trail: over === 'list' ? null : content.trail,
    };
};

/**
 * What the panel offers to go back to, over the name of what it describes.
 *
 * @param {object} content What it holds.
 * @returns {string|null} What was left last, null for nothing.
 */
export const leftLast = ({filling, ways}: Content): Filling | null => (filling === null ? ways.at(-1) ?? null : null);

/** What decides whether the panel is drawn. */
export type PanelFacts = Content & {
    // The workspace is too narrow for its panes side by side: the panel is a sheet there, and this says whether it is up.
    stacked: boolean,
    sheet: boolean,
    // The viewer's own choice, which is saved.
    hidden: boolean,
};

/**
 * Whether the panel is drawn; the rail with the button that shows it is drawn otherwise.
 *
 * @param {object} facts The facts.
 * @returns {boolean} Whether it is.
 */
export const panelDrawn = ({stacked, sheet, hidden, filling, ways, asked}: PanelFacts): boolean => {
    if (stacked) {
        return sheet;
    }
    return !hidden || [filling, ...ways].some((what) => what !== null && (what !== 'picks' || asked === true));
};

/**
 * Whether the panel shows what is selected: what fills it, while something does, is all there is in it.
 *
 * @param {object} facts The facts.
 * @returns {boolean} Whether it does.
 */
export const showsSelection = (facts: PanelFacts): boolean => panelDrawn(facts) && facts.filling === null;

/**
 * Whether the peek is at the workspace's foot: on a narrow one, unless the bulk dock has the place, as it has while a press picks,
 * or what says that a press links two.
 *
 * @param {boolean} stacked Whether the workspace is narrow.
 * @param {number} picks How many are picked.
 * @param {boolean} several Whether a press picks.
 * @param {boolean} linking Whether a press links two.
 * @returns {boolean} Whether it is.
 */
export const peekDrawn = (stacked: boolean, picks: number, several: boolean = false, linking: boolean = false): boolean =>
    stacked && picks === 0 && !several && !linking;

/** What stays while the page does. */
export type KeptView = {
    // The sections unfolded, by their key.
    folds: string[],
    // The kind whose list was opened last under the numbers.
    list: UsageKind | null,
    // Whether the map draws its overview, and what the usage lens counts.
    minimap: boolean,
    measure: Measure,
    // Whether the workspace covers the page.
    expanded: boolean,
    // The view a narrow workspace shows; null until one is pressed there. The one chosen on a wide page is another (useview.ts).
    narrow: Narrow | null,
};

/** The views of a narrow workspace, which shows one at a time. */
export type Narrow = 'outline' | 'map';

/** The view kept, null before the first workspace of the page. */
let kept: KeptView | null = null;

/**
 * The view a workspace starts with: the one kept on this page, or that of a page just opened.
 *
 * @returns {object} The view.
 */
export const keptView = (): KeptView => kept
    ?? {folds: [], list: null, minimap: false, measure: 'courses', expanded: false, narrow: null};

/**
 * Keep the view for the next workspace of this page.
 *
 * @param {object|null} view The view; null forgets it.
 * @returns {void}
 */
export const keepView = (view: KeptView | null): void => {
    kept = view;
};

/**
 * Where the map was left: of which structure, how it stood, the item that was current then, by its key, and how it was arranged, in
 * Columns when not said; and, in a word of its own, what it was drawn of and where that item stood (useview.ts).
 */
export type MapLeft = {frameworkid: number, view: Viewport, current: string, shape?: string, whole?: boolean, of?: string};

/** The shape of a map of which none is said. */
const UNSAID = 'columns';

/** Where each shape was left, all of one structure; none before a map of the page moved. */
let left = new Map<string, MapLeft>();

/**
 * Where the map of a structure was left on this page.
 *
 * @param {number} frameworkid The structure.
 * @param {string|null} shape How the map is arranged, null while it has nothing to be seen.
 * @returns {object|null} It, null when it was not drawn in that shape, or another structure's was since.
 */
export const mapLeft = (frameworkid: number, shape: string | null = UNSAID): MapLeft | null => {
    const one = shape === null ? undefined : left.get(shape);
    return one?.frameworkid === frameworkid ? one : null;
};

/**
 * Keep where the map stands. What was kept of another structure goes.
 *
 * @param {object|null} now It; null forgets all of them.
 * @returns {void}
 */
export const keepMapLeft = (now: MapLeft | null): void => {
    if (now === null || [...left.values()].some(({frameworkid}) => frameworkid !== now.frameworkid)) {
        left = new Map();
    }
    if (now) {
        left.set(now.shape ?? UNSAID, now);
    }
};

/** The size of the map that was drawn last and what stood on it, null before one was. */
let stands: MapMeasure | null = null;

/**
 * How large the map drawn last was, and what stood on it: what tells whether a card was in sight where the map was left.
 *
 * @returns {object|null} It, null when none was drawn on this page.
 */
export const mapStood = (): MapMeasure | null => stands;

/**
 * Keep that. Apart from where the map stands, which changes at every frame of a pan while this does not.
 *
 * @param {object|null} now It; null forgets it.
 * @returns {void}
 */
export const keepMapStood = (now: MapMeasure | null): void => {
    stands = now;
};

/**
 * Fold a section, or unfold it.
 *
 * @param {Array} folds The sections unfolded.
 * @param {string} key The section.
 * @returns {Array} The sections unfolded after it.
 */
export const toggleFold = (folds: string[], key: string): string[] =>
    (folds.includes(key) ? folds.filter((other) => other !== key) : [...folds, key]);
