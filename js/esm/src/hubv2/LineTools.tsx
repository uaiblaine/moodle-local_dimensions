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
 * The toolbar of the relation's line that is open.
 *
 * It names the two, each name leading to its competency, and undoes the relation. A line that stands for several lists them, each
 * with its own undoing; the way to where they are is to open the branches. Where several lines were within reach of the press, or
 * one competency has several, it goes on to the next.
 *
 * It stands on the line's middle, outside React Flow, so that it keeps its size at any zoom, and is held inside what is seen of
 * the map; on a narrow page whose map is far out it stands at the map's foot (lineform.ts). Whoever goes on to the next line with
 * the pointer has the button under it still: the toolbar stays until the map moves. It takes the focus as it opens, since
 * nothing else says to a screen reader that a line was pressed: the lines are drawing alone. A relation is not undone before both
 * its names are there.
 *
 * @module     local_dimensions/hubv2/LineTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Fragment, useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import type {KeyboardEvent, MouseEvent, ReactNode, RefObject} from 'react';
import {shortcutAction} from './commands';
import {DOUBLE_TIME} from './gestures';
import {useHeldFocus} from './heldfocus';
import type {Viewport} from './keynav';
import {GAP, cornerOf, largestTools, roomOf, toolsForm, toolsPlace, toolsStay} from './lineform';
import type {ToolsForm} from './lineform';
import {CARD} from './graph';
import type {Point} from './layout';
import {Name} from './LensPanel';
import Popover from './Popover';
import {pairName} from './relationlines';
import type {Pair, PlacedLine} from './relationlines';
import {fill, fillCount, fillObject} from './strings';
import type {Labels} from './strings';
import {toolbarKey} from './toolbarkeys';
import {measureMap, sameView} from './useframing';
import type {Known, LineNames} from './uselinenames';
import type {Lines} from './uselines';

/** How many relations the list of a line shows at first, and how many more each time. */
export const PAGE = 20;

/** The toolbar's props. */
export type LineToolsProps = {
    labels: Labels,
    rtl: boolean,
    open: NonNullable<Lines['open']>,
    names: LineNames,
    // Whether the viewer may undo a relation; the server decides it again.
    canmanage: boolean,
    // The pairs whose write is out.
    out: ReadonlySet<string>,
    // Whether it stands at the map's foot, which places it; and what else stands there, another value whenever that changes: on the
    // map it is held over that.
    foot: boolean,
    stands: string,
    // Whether the window is a low one (toolgroups.LOW_PAGE).
    low: boolean,
    // Where the cards are, in the map's own measure.
    positions: Record<string, Point>,
    canvas: RefObject<HTMLElement | null>,
    read: () => Viewport,
    subscribe: (listener: (viewport: Viewport) => void) => () => void,
    onGo: (id: number) => void,
    onUndo: (pair: Pair) => void,
    onBranches: () => void,
    onNext: () => void,
    // Told which relations the list shows, so that their names are read.
    onList: (pairs: Pair[]) => void,
    // Whether an opening has not had the focus yet. The toolbar is drawn anew as it goes to the map's foot and back, and takes the
    // focus from nobody for that.
    claims: (serial: number) => boolean,
    // The person pressed something outside the map: the line closes, and the focus is where the press puts it.
    onAway: () => void,
    // The person pressed something of the toolbar or of its list, which may close it: a second click there is not for what was
    // under it (usesecondclick.ts).
    onPressed: (event: MouseEvent) => void,
};

/** What a press on leaves the toolbar open: the map round it, its own list, and the message about the last thing done. */
const BESIDE = '.local-dimensions-hubv2-canvas, [data-region="line-list"], [data-region="move-toast"]';

/** What a button of the toolbar is, by which it is found again. */
type Tool = 'a' | 'b' | 'list' | 'retry' | 'branches' | 'undo' | 'next';

/**
 * How wide the map leaves the toolbar, told as it changes: at its foot, what that has, which ends short of a button of the page's.
 *
 * @param {object} canvas The map's box.
 * @param {object} toolbar The toolbar's.
 * @param {boolean} foot Whether it stands at the map's foot.
 * @returns {number} The width, in pixels.
 */
const useWidth = (canvas: RefObject<HTMLElement | null>, toolbar: RefObject<HTMLElement | null>, foot: boolean): number => {
    const [width, setWidth] = useState(() => (canvas.current?.clientWidth ?? 0) - 2 * GAP);
    useLayoutEffect(() => {
        const box = foot ? toolbar.current?.parentElement : canvas.current;
        if (!box) {
            return undefined;
        }
        /**
         * Take the width.
         *
         * @returns {void}
         */
        const measure = (): void => setWidth(box.clientWidth - (foot ? 0 : 2 * GAP));
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(box);
        return () => observer?.disconnect();
    }, [canvas, toolbar, foot]);
    return width;
};

/** Where the toolbar stood last, by the corner that can stay: in which opening, and in which view of the map. */
type Stood = {serial: number, view: Viewport, corner: Point};

/**
 * Keep the toolbar on the middle of its line as the map moves, past React; or where it stood, while the map does not move, for who
 * went on to this line with the pointer.
 *
 * @param {object} box The toolbar.
 * @param {object} props The toolbar's props.
 * @param {object} look What changes its size, how wide it may be, and whether it stays.
 * @returns {void}
 */
const usePlace = (box: RefObject<HTMLElement | null>, props: LineToolsProps,
    {shape, width: wide, stays}: {shape: string, width: number, stays: RefObject<boolean>}): void => {
    const {rtl, open: {line, serial, round}, foot, stands, low, positions, canvas, read, subscribe} = props;
    const stood = useRef<Stood | null>(null);
    const {width: most, height: tallest} = largestTools(wide, round.map(({pairs, away}) =>
        ({several: pairs.length > 1, branches: away, next: true})), low);
    useLayoutEffect(() => {
        const element = box.current;
        if (foot || !element) {
            return undefined;
        }
        /**
         * Put it where the view has the line.
         *
         * @param {object} view The map's view.
         * @returns {void}
         */
        const place = (view: Viewport): void => {
            const measure = measureMap(canvas.current, element);
            /**
             * A point of the map as it is seen.
             *
             * @param {object} at The point.
             * @returns {object} The same, in pixels from the map's corner.
             */
            const seen = (at: Point): Point => ({x: view.x + at.x * view.zoom, y: view.y + at.y * view.zoom});
            if (measure) {
                const [size, room] = [{width: element.offsetWidth, height: element.offsetHeight}, roomOf(measure)];
                const was = stood.current;
                const at = stays.current && was?.serial === serial && sameView(was.view, view)
                    ? toolsStay(was.corner, size, room, rtl)
                    : toolsPlace(seen(line.curve.middle), size, room, [line.from, line.to].filter((key) => positions[key])
                        .map((key) => ({
                            ...seen(positions[key]), width: CARD.width * view.zoom, height: CARD.height * view.zoom,
                        })), {largest: {width: most, height: tallest}, rtl});
                stood.current = {serial, view, corner: cornerOf(at, size, rtl)};
                // The map is left to right in every language, and so is this.
                element.style.left = `${at.x}px`;
                element.style.top = `${at.y}px`;
            }
        };
        place(read());
        const stop = subscribe(place);
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => place(read()));
        observer?.observe(element);
        return () => {
            stop();
            observer?.disconnect();
        };
    }, [box, canvas, foot, stands, line, positions, read, shape, subscribe, serial, stays, rtl, most, tallest]);
};

/**
 * A name that leads to its competency, with the ID number under it when the name is cut: many begin alike.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
const NameButton = ({labels, known, onGo, ...rest}: {labels: Labels, known: Known | null, onGo: () => void, tabIndex?: number,
    'data-tool'?: Tool, onFocus?: () => void}): ReactNode => {
    const text = useRef<HTMLSpanElement>(null);
    const [cut, setCut] = useState(false);
    const name = known?.name ?? '';
    useLayoutEffect(() => {
        const element = text.current;
        if (!element) {
            return undefined;
        }
        /**
         * See whether the name fits.
         *
         * @returns {void}
         */
        const measure = (): void => setCut(element.scrollWidth > element.clientWidth);
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(element);
        return () => observer?.disconnect();
    }, [name]);
    return (
        <button type="button" {...rest} className="local-dimensions-hubv2-linetools-name" title={name || undefined}
            aria-busy={known === null ? true : undefined}
            aria-label={known === null ? labels['core:loading'] : fill(labels.hubv2_line_goto, name)}
            aria-disabled={known === null ? true : undefined}
            onClick={() => known !== null && onGo()}>
            {known === null ? <Name name={null} /> : (
                <>
                    <span ref={text} className="local-dimensions-hubv2-linetools-text">{name}</span>
                    {cut && known.idnumber !== ''
                        ? <span className="local-dimensions-hubv2-linetools-id">{known.idnumber}</span> : null}
                </>
            )}
        </button>
    );
};

/**
 * Do nothing at the repeats of a key that is held: what it would press by then is another button.
 *
 * @param {object} event The key event.
 * @returns {boolean} Whether it was one.
 */
const heldKey = (event: KeyboardEvent): boolean => {
    const held = event.repeat && (event.key === 'Enter' || event.key === ' ');
    if (held) {
        event.preventDefault();
    }
    return held;
};

/**
 * Whether a key pressed in a layer about relations is the workspace's: the one that undoes, which the page tells of as a relation
 * is made or undone there.
 *
 * @param {object} event The key event.
 * @returns {boolean} Whether it is.
 */
export const isUndoKey = (event: KeyboardEvent): boolean => shortcutAction(event, 'map') === 'undomove';

/** The sign between two that are related. */
const BETWEEN = <i className="fa fa-arrows-left-right local-dimensions-hubv2-linetools-sign" aria-hidden="true" />;

/** What a list of relations has: which, what the toolbar gives it, and the button it hangs from. */
export type PairListProps = Pick<LineToolsProps, 'labels' | 'rtl' | 'names' | 'canmanage' | 'out' | 'onGo' | 'onUndo' | 'onList'
    | 'onPressed'> & {pairs: Pair[], region?: string, id: string, anchor: HTMLElement, title: string, onClose: () => void};

/**
 * Some relations, those a line stands for or those made in this visit (LinkCapsule.tsx), each with its two names and what undoes
 * it.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The list, in a layer of its own.
 */
export const PairList = (props: PairListProps): ReactNode => {
    const {labels, rtl, pairs, names, canmanage, out, onGo, onUndo, onList, onPressed, region = 'line-list', id, anchor, title,
        onClose} = props;
    const [shown, setShown] = useState(PAGE);
    const list = useRef<HTMLUListElement>(null);
    // What the list gives the focus to: undoing the first of them, for a reader its first name.
    const first = useRef<HTMLElement | null>(null);
    // Which row had the focus: what follows it takes its place as it goes.
    const at = useRef(0);
    const held = useHeldFocus(() => {
        const rows = [...list.current?.querySelectorAll<HTMLElement>('li') ?? []];
        const row = rows[Math.min(at.current, rows.length - 1)];
        return row?.querySelector<HTMLElement>(':scope > button') ?? row?.querySelector('button') ?? null;
    });
    const visible = pairs.slice(0, shown);
    const latest = useRef(onList);
    latest.current = onList;
    const key = visible.map((pair) => pair.join('-')).join();
    useEffect(() => {
        latest.current(key.split(',').map((pair) => pair.split('-').map(Number) as Pair));
    }, [key]);
    return (
        <Popover label={title} region={region} id={id} anchor={anchor} width={400} listroom={120} initialFocus={first} rtl={rtl}
            head={<p className="local-dimensions-hubv2-linelist-title"><bdi>{title}</bdi></p>} passes={isUndoKey} onClose={onClose}
            foot={names.failed || pairs.length > shown ? (
                <div className="local-dimensions-hubv2-useend">
                    {names.failed ? <span role="alert">{labels.hubv2_line_unread}</span> : null}
                    <button type="button" className="btn btn-sm btn-outline-secondary"
                        onClick={() => (names.failed ? names.retry() : setShown(shown + PAGE))}>
                        {names.failed ? labels.hubv2_insights_retry
                            : fill(labels.hubv2_loadmore, String(Math.min(PAGE, pairs.length - shown)))}
                    </button>
                </div>
            ) : undefined}
        >
            <ul ref={list} className="local-dimensions-hubv2-linelist list-unstyled mb-0" onKeyDown={heldKey}
                onClickCapture={onPressed} {...held}>
                {visible.map((pair, index) => {
                    const [a, b] = [names.of(pair[0]), names.of(pair[1])];
                    const waits = a === null || b === null || out.has(pairName(...pair));
                    return (
                        <li key={pair.join('-')} ref={index === 0 ? (row) => {
                            first.current = row?.querySelector<HTMLElement>(canmanage ? ':scope > button' : 'button') ?? null;
                        } : undefined} onFocus={() => {
                            at.current = index;
                        }}>
                            <span className="local-dimensions-hubv2-linelist-pair">
                                <NameButton labels={labels} known={a} onGo={() => onGo(pair[0])} />
                                {BETWEEN}
                                <NameButton labels={labels} known={b} onGo={() => onGo(pair[1])} />
                            </span>
                            {canmanage ? (
                                <button type="button" className="local-dimensions-hubv2-iconbtn"
                                    aria-disabled={waits ? true : undefined}
                                    title={labels.hubv2_line_undo}
                                    aria-label={a && b ? fillObject(labels.hubv2_line_undo_of, {a: a.name, b: b.name})
                                        : labels.hubv2_line_undo}
                                    // The next row takes its place, and would have the second click of a double click.
                                    onClick={(event) => !waits && event.detail < 2 && onUndo(pair)}>
                                    <i className="fa fa-link-slash" aria-hidden="true" />
                                </button>
                            ) : null}
                        </li>
                    );
                })}
            </ul>
        </Popover>
    );
};

/**
 * What a line is called: the two names, or how many relations it stands for.
 *
 * @param {object} labels The labels.
 * @param {object} line The line.
 * @param {object} names The names.
 * @returns {string|null} The name, null while one of the two is not there yet.
 */
export const lineName = (labels: Labels, {pairs}: Pick<PlacedLine, 'pairs'>, names: Pick<LineNames, 'of'>): string | null => {
    if (pairs.length > 1) {
        return fillCount(labels, 'hubv2_line_away', pairs.length);
    }
    const [a, b] = pairs[0].map((id) => names.of(id));
    return a && b ? fillObject(labels.hubv2_line_name, {a: a.name, b: b.name}) : null;
};

/**
 * The buttons the toolbar has, in its order.
 *
 * @param {object} props The toolbar's props.
 * @returns {Array} What each is.
 */
const toolsOf = ({open: {line, among}, names, canmanage}: LineToolsProps): Tool[] => {
    const several = line.pairs.length > 1;
    const named = !several && !names.failed;
    const offered: [Tool, boolean][] = [
        ['a', named], ['b', named], ['list', several], ['retry', !several && names.failed], ['branches', line.away],
        ['undo', named && canmanage], ['next', among.length > 1],
    ];
    return offered.filter(([, on]) => on).map(([tool]) => tool);
};

/** What every button of the toolbar has: what it is, and whether it is the one Tab stop among them. */
type Part = {'data-tool': Tool, tabIndex: number, onFocus: () => void};

/**
 * What the toolbar does, after the names: reading them again, opening the branches, undoing the relation, the next line.
 *
 * @param {object} props The toolbar's props, with what it has and how.
 * @returns {ReactNode} The buttons, or nothing for a reader of a line between two cards.
 */
const Acts = (props: Omit<LineToolsProps, 'onNext'> & {tools: Tool[], form: ToolsForm, waits: boolean, part: (tool: Tool) => Part,
    onNext: (event: MouseEvent) => void}): ReactNode => {
    const {labels, open: {line, among, index}, names, onUndo, onBranches, onNext, tools, form, waits, part} = props;
    const place = fillObject(labels.hubv2_a11y_position, {position: String(index + 1), total: String(among.length)});
    const each: Partial<Record<Tool, ReactNode>> = {
        retry: (
            <Fragment key="retry">
                <span role="alert" className="local-dimensions-hubv2-linetools-wrong">{labels.hubv2_line_unread}</span>
                <button type="button" {...part('retry')} className="btn btn-sm btn-outline-secondary" onClick={names.retry}>
                    {labels.hubv2_insights_retry}
                </button>
            </Fragment>
        ),
        branches: (
            <button key="branches" type="button" {...part('branches')} title={form.icons ? labels.hubv2_line_open : undefined}
                className="btn btn-sm btn-outline-secondary" onClick={onBranches}>
                <i className="fa fa-folder-tree" aria-hidden="true" />
                <span className={form.icons ? 'visually-hidden' : undefined}>{labels.hubv2_line_open}</span>
            </button>
        ),
        undo: (
            <button key="undo" type="button" {...part('undo')} className="btn btn-sm btn-outline-secondary"
                aria-disabled={waits ? true : undefined} onClick={() => !waits && onUndo(line.pairs[0])}>
                <i className="fa fa-link-slash" aria-hidden="true" />
                <span>{labels.hubv2_line_undo}</span>
            </button>
        ),
        next: (
            <button key="next" type="button" {...part('next')} title={labels.hubv2_line_next}
                className="local-dimensions-hubv2-iconbtn local-dimensions-hubv2-linetools-next"
                aria-label={`${place}, ${labels.hubv2_line_next}`} onClick={onNext}>
                <bdi aria-hidden="true">{place}</bdi>
                <i className="fa fa-chevron-right local-dimensions-hubv2-chevron" aria-hidden="true" />
            </button>
        ),
    };
    const shown = tools.filter((tool) => each[tool]);
    return shown.length > 0
        ? <span className="local-dimensions-hubv2-linetools-acts">{shown.map((tool) => each[tool])}</span> : null;
};

/**
 * The toolbar.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The toolbar.
 */
const LineTools = (props: LineToolsProps): ReactNode => {
    const {labels, rtl, open, names, out, foot, low, canvas, onGo, onNext, onPressed} = props;
    const {line, serial} = open;
    const box = useRef<HTMLDivElement>(null);
    const listid = useId();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const several = line.pairs.length > 1;
    const [first] = line.pairs;
    const ends = several ? [null, null] : [names.of(first[0]), names.of(first[1])];
    const tools = toolsOf(props);
    const width = useWidth(canvas, box, foot);
    const form: ToolsForm = toolsForm(width, {several, branches: tools.includes('branches'), next: tools.includes('next')}, low);
    const [chosen, choose] = useState<Tool | null>(null);
    // What takes the focus as it opens: undoing, else the first name; of several, their list.
    const main = (['list', 'undo', 'retry', 'a'] as const).find((tool) => tools.includes(tool)) as Tool;
    const stop = chosen !== null && tools.includes(chosen) ? chosen : main;
    /**
     * A button of the toolbar.
     *
     * @param {string} tool What it is.
     * @returns {HTMLElement|null} Its element, when it is drawn.
     */
    const find = (tool: Tool): HTMLElement | null => box.current?.querySelector<HTMLElement>(`[data-tool="${tool}"]`) ?? null;
    const held = useHeldFocus(() => find(main));
    // Whether the person went on to this line with the pointer, which is on the button still. By a key it stands by its line.
    const stays = useRef(false);
    usePlace(box, props, {shape: `${form.stacked}${form.icons}${tools.join()}`, width, stays});

    const {onAway, claims} = props;
    const away = useRef(onAway);
    away.current = onAway;
    useEffect(() => {
        /**
         * Close it on a press elsewhere.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onPointer = (event: PointerEvent): void => {
            if (!(event.target as Element).closest(BESIDE)) {
                away.current();
            }
        };
        document.addEventListener('pointerdown', onPointer, true);
        return () => document.removeEventListener('pointerdown', onPointer, true);
    }, []);

    const latest = useRef(main);
    latest.current = main;
    // When it was opened: the second click of a double click on the line, and a key still held, are meant for no button of it.
    const since = useRef(0);
    const claim = useRef(claims);
    claim.current = claims;
    useEffect(() => {
        if (claim.current(serial)) {
            since.current = performance.now();
            stays.current = false;
            choose(null);
            box.current?.querySelector<HTMLElement>(`[data-tool="${latest.current}"]`)?.focus({preventScroll: true});
        }
    }, [serial]);
    useEffect(() => {
        setAnchor(null);
        // The list went with the last but one of its relations: the one that is left has the focus.
        if (document.activeElement === document.body) {
            box.current?.querySelector<HTMLElement>(`[data-tool="${latest.current}"]`)?.focus({preventScroll: true});
        }
    }, [line.key, several]);

    /**
     * Walk the buttons, and keep every key of the walk from the cards round them. Escape goes on: it is the page's.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (heldKey(event)) {
            return;
        }
        const next = toolbarKey(tools.length, tools.indexOf(stop), event, rtl);
        if (next !== null) {
            event.preventDefault();
            find(tools[next])?.focus();
        }
    };

    /**
     * What every button of the toolbar has: the one Tab stop among them follows the focus.
     *
     * @param {string} tool What it is.
     * @returns {object} Its attributes.
     */
    const part = (tool: Tool): Part => ({'data-tool': tool, tabIndex: tool === stop ? 0 : -1, onFocus: choose.bind(null, tool)});
    const waits = ends.includes(null) || (!several && out.has(pairName(...first)));
    const title = lineName(labels, line, names) ?? labels[names.failed ? 'hubv2_line_unread' : 'core:loading'];
    const looks = ['local-dimensions-hubv2-linetools', form.stacked && 'local-dimensions-hubv2-linetools--stacked',
        foot && 'local-dimensions-hubv2-linetools--foot'];
    return (
        <>
            <div ref={box} role="toolbar" aria-label={title} data-region="line-tools" dir={rtl ? 'rtl' : undefined}
                className={looks.filter(Boolean).join(' ')}
                onKeyDown={onKeyDown}
                onClickCapture={(event) => {
                    if (event.detail > 1 && event.timeStamp - since.current < DOUBLE_TIME) {
                        event.preventDefault();
                        event.stopPropagation();
                        return;
                    }
                    onPressed(event);
                }}
                {...held}>
                {tools.includes('retry') ? null : <span className="local-dimensions-hubv2-linetools-names">
                    {several ? (
                        <button type="button" {...part('list')} className="local-dimensions-hubv2-linetools-list"
                            aria-haspopup="dialog" aria-expanded={anchor !== null} aria-controls={anchor ? listid : undefined}
                            onClick={(event) => setAnchor(anchor ? null : event.currentTarget)}>
                            <i className="fa fa-share-nodes" aria-hidden="true" />
                            <bdi>{title}</bdi>
                            <i className="fa fa-chevron-down local-dimensions-hubv2-linetools-open" aria-hidden="true" />
                        </button>
                    ) : (
                        <>
                            <NameButton labels={labels} known={ends[0]} onGo={() => onGo(first[0])} {...part('a')} />
                            {BETWEEN}
                            <NameButton labels={labels} known={ends[1]} onGo={() => onGo(first[1])} {...part('b')} />
                        </>
                    )}
                </span>}
                <Acts {...props} tools={tools} form={form} waits={waits} part={part} onNext={(event) => {
                    stays.current = event.detail > 0;
                    onNext();
                }} />
            </div>
            {anchor && several
                ? <PairList {...props} pairs={line.pairs} id={listid} anchor={anchor} title={title}
                    onClose={() => setAnchor(null)} /> : null}
        </>
    );
};

export default LineTools;
