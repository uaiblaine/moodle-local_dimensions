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
 * "Add competencies to …": what a template may take, looked for in every structure or opened level by level in one, and added
 * several at a time.
 *
 * It draws and gives the focus; what is read is useaddlists.ts's, and what is picked and sent useadd.ts's. The picks stay whatever
 * is shown, and a button beside those of the window lists them in the place of the rows. The line over the buttons says what an
 * adding does to other people before it is done.
 *
 * It closes by itself once everything is in. With something picked, or a request out, it asks first.
 *
 * @module     local_dimensions/plans/AddWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode, RefObject} from 'react';
import {notifyError} from '../hubv2/amd';
import {useAskToLeave} from '../hubv2/askleave';
import {heldKey} from '../hubv2/gestures';
import {useHeldDialogue} from '../hubv2/heldfocus';
import {ListSearch, NoRows, Nothing} from '../hubv2/ListParts';
import {fill, fillCount} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import type {AccessWord} from '../hubv2/types';
import {useAnnouncer} from '../hubv2/useannouncer';
import {useSlowly} from '../hubv2/useslowly';
import {LOW, useInSight} from '../hubv2/visibleheight';
import Window from '../hubv2/Window';
import {MOST, buttonWords, effectWords, endWords, keyOf, rowsOf, structureWords} from './addlists';
import type {AddEnd} from './addlists';
import AddPicks from './AddPicks';
import AddTree, {GreyRows} from './AddTree';
import {useAdd} from './useadd';
import type {AddRequests, AddState} from './useadd';
import {useAddLists} from './useaddlists';
import type {AddLists, AddListsWays, ListRequests} from './useaddlists';

/** The window's props. */
export type AddWindowProps = {
    labels: Labels,
    rtl: boolean,
    // The template: what it is called, its competencies as the page has them, and how many active plans were made from it.
    template: {id: number, name: string, competencies: {id: number, frameworkid: number}[], activeplans: number},
    // What the viewer may be told of any competency's courses.
    access: AccessWord,
    requests: ListRequests & AddRequests,
    // Take the window away. `end` is what it added, or that nobody knows, to be told with its Undo; null for nothing to tell.
    onClose: (end: AddEnd | null) => void,
    // Something was added and the window stays: the template's order as it is now.
    onChanged: (order: number[]) => void,
    // A request was answered that was out as the window was left.
    onLate: (end: AddEnd) => void,
    // Go to where structures are made, for who may; left out for who may not.
    onStructures?: () => void,
    // Where the focus goes on close when the element that had it is gone.
    onLostFocus: () => void,
};

/**
 * Whether a finger presses: a keyboard that came up with the window would lie over its rows.
 *
 * @returns {boolean} Whether it does.
 */
const isTouch = (): boolean => window.matchMedia?.('(pointer: coarse)').matches ?? false;

/**
 * Where the rows are of: a text's field, and the structure.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The bar.
 */
const AddBar = ({labels, id, lists, onType}: {
    labels: Labels, id: string, lists: AddLists & AddListsWays, onType: (text: string) => void,
}): ReactNode => (
    <div className="local-dimensions-plans-addbar" onKeyDown={(event) => {
        if (event.key === 'Enter' && (event.target as Element).id === `${id}-find` && !heldKey(event)) {
            event.preventDefault();
            lists.enter();
        }
    }}>
        <ListSearch id={`${id}-find`} label={labels.hubplans_add_find} text={lists.text} onType={onType} />
        <div className="local-dimensions-plans-addof">
            <label className="visually-hidden" htmlFor={`${id}-of`}>{labels.hubplans_add_structure}</label>
            <select id={`${id}-of`} className="form-select" value={lists.structure} disabled={!lists.structures}
                onChange={(event) => lists.choose(Number(event.target.value))}>
                {lists.searching || !lists.structures ? <option value={0}>{labels.hubplans_add_every}</option> : null}
                {(lists.structures ?? []).map((one) => <option key={one.id} value={one.id}>{structureWords(one)}</option>)}
            </select>
        </div>
    </div>
);

/**
 * What stands in the place of the rows while there are none: no structure, a loss, a wait, or nothing found.
 *
 * @param {object} props The props.
 * @returns {ReactNode} It.
 */
const InTheirPlace = ({labels, lists, onClear, onStructures}: {
    labels: Labels, lists: AddLists & AddListsWays, onClear: () => void, onStructures?: () => void,
}): ReactNode => {
    const {structures, shown, structure} = lists;
    if (structures?.length === 0) {
        return (
            <Nothing icon="fa-sitemap" words={labels.hubplans_add_nostructure}>
                {onStructures ? (
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onStructures}>
                        {labels.hubplans_add_tostructures}
                    </button>
                ) : null}
            </Nothing>
        );
    }
    const list = shown ? lists.lists[keyOf(shown)] : undefined;
    const failed = shown ? list?.failed ?? null : lists.structuresfailed;
    if (failed !== null) {
        const name = structures?.find(({id}) => id === structure)?.name ?? '';
        const lost = shown?.kind === 'search' ? labels.hubv2_search_failed : fill(labels.hubv2_branch_failed, name);
        return (
            <Nothing icon="fa-triangle-exclamation" words={failed || (shown ? lost : labels.hubplans_add_unread)}>
                <button type="button" className="btn btn-sm btn-outline-secondary"
                    onClick={() => (shown ? lists.more(shown) : lists.again())}>{labels.hubv2_insights_retry}</button>
            </Nothing>
        );
    }
    return list && list.total !== null ? (
        <NoRows labels={labels} query={shown?.kind === 'search' ? shown.query : ''} words={labels.hubv2_empty_title}
            onClear={onClear} />
    ) : <GreyRows level={1} lines={8} />;
};

/** The foot's props. */
type FootProps = {
    labels: Labels,
    // The ids of the list of the chosen and of the line that says what an adding does.
    listid: string,
    effectid: string,
    chosenRef: RefObject<HTMLButtonElement | null>,
    // How many are picked, and how many the list of the chosen has: those an adding left out are in it too.
    count: number,
    listed: number,
    islisting: boolean,
    stand: AddState['stand'],
    // Whether there is anything to add at all.
    offers: boolean,
    onList: () => void,
    onCancel: () => void,
    onAdd: () => void,
};

/**
 * The foot: the chosen, the way out and the button that adds.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The buttons.
 */
const AddFoot = (props: FootProps): ReactNode => {
    const {labels, listid, effectid, chosenRef, count, listed, islisting, stand, offers, onList, onCancel, onAdd} = props;
    const isready = stand === 'idle' && count > 0 && count <= MOST;
    return (
        <>
            {listed > 0 ? (
                <button ref={chosenRef} type="button" className="local-dimensions-plans-addchosen" aria-expanded={islisting}
                    aria-controls={islisting ? listid : undefined} onClick={onList}>
                    {fillCount(labels, 'hubplans_add_chosen', listed)}
                    <i className={`fa ${islisting ? 'fa-chevron-down' : 'fa-chevron-up'}`} aria-hidden="true" />
                </button>
            ) : null}
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>{labels['core:cancel']}</button>
            {offers ? (
                <button type="button" className="btn btn-primary" aria-disabled={isready ? undefined : true}
                    aria-describedby={effectid} onKeyDown={heldKey} onClick={onAdd}>
                    {stand === 'out' ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : null}
                    {buttonWords(labels, count)}
                </button>
            ) : null}
        </>
    );
};

/**
 * What is said of the last request, over the line of what an adding does.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The line, nothing for none.
 */
const Said = ({labels, words, lost, onAgain}: {
    labels: Labels, words: string, lost: boolean, onAgain?: () => void,
}): ReactNode => (words === '' ? null : (
    <div className={`local-dimensions-plans-addsaid${lost ? ' local-dimensions-plans-addsaid--lost' : ''}`}>
        <i className="fa fa-triangle-exclamation" aria-hidden="true" />
        <span>{words}</span>
        {onAgain ? (
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onAgain}>
                {labels.hubv2_move_readagain}
            </button>
        ) : null}
    </div>
));

/**
 * What is said of the last request.
 *
 * @param {object} labels The labels.
 * @param {object} add Where the window stands.
 * @returns {string} The words, empty for nothing.
 */
const saidOf = (labels: Labels, {stand, fault, told}: AddState): string => {
    if (stand === 'unknown') {
        return labels.hubplans_add_unknown;
    }
    if (told && told.not > 0) {
        return endWords(labels, {
            added: Array.from({length: told.added}, () => 0), found: [], not: told.not, unknown: false, order: null,
        });
    }
    // A refusal without words of its own is a refusal all the same.
    return fault === '' ? labels.hubplans_add_refused : fault ?? '';
};

/**
 * What a screen reader is told of the lists: how many a text found, and a wait that lasts.
 *
 * @param {object} labels The labels.
 * @param {object} lists The lists.
 * @param {Function} announce Says it.
 * @returns {void}
 */
const useToldLists = (labels: Labels, lists: AddLists, announce: (words: string) => void): void => {
    const {shown, waiting} = lists;
    const key = shown ? keyOf(shown) : '';
    const total = shown?.kind === 'search' && !waiting ? lists.lists[key]?.total ?? null : null;
    const isreading = Object.values(lists.lists).some(({reading, total: count}) => reading && count === null);
    const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : (isreading && labels['core:loading']) || '');
    useEffect(() => {
        if (total !== null) {
            announce(fillCount(labels, 'hubv2_searchresults', total));
        }
    }, [key, total]);
    useEffect(() => {
        if (slowly !== '') {
            announce(slowly);
        }
    }, [slowly]);
};

/**
 * What of the window stands low: a page at 200 per cent, where the whole window scrolls.
 *
 * @param {object} box Its content.
 * @returns {boolean} Whether it is.
 */
const useLow = (box: RefObject<HTMLElement | null>): boolean => {
    const [low, setLow] = useState(false);
    // The window has said so on its veil by then: it follows the same height, and was drawn first.
    useInSight(() => setLow(box.current?.closest(`.${LOW}`) !== null));
    return low;
};

/**
 * The window.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The window.
 */
const AddWindow = (props: AddWindowProps): ReactNode => {
    const {labels, rtl, template, access, requests, onClose, onChanged, onLate, onStructures, onLostFocus} = props;
    const id = useId();
    const box = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLDivElement>(null);
    const chosen = useRef<HTMLButtonElement>(null);
    const low = useLow(box);
    const [listing, setListing] = useState(false);
    const leave = useAskToLeave(labels);
    const {words, announce} = useAnnouncer();
    const lists = useAddLists(requests, template.id, template.competencies);
    const add = useAdd({
        templateid: template.id, requests, inside: template.competencies.map((one) => one.id), onChanged, onDone: onClose, onLate,
        answered: leave.answered,
    });
    const {structures, shown} = lists;
    const {picked, refused, stand} = add;
    const count = picked.ids.length;
    const held = count + refused.length;
    const key = shown ? keyOf(shown) : '';
    const none = structures !== null && structures.length === 0;
    const islisting = listing && held > 0;
    useToldLists(labels, lists, announce);

    /**
     * The field of the search.
     *
     * @returns {HTMLElement|null} It, null where there is none.
     */
    const field = (): HTMLElement | null => document.getElementById(`${id}-find`);
    /**
     * The window's title.
     *
     * @returns {HTMLElement|null} It.
     */
    const title = (): HTMLElement | null =>
        box.current?.closest('[role="dialog"]')?.querySelector<HTMLElement>('[data-region="title"]') ?? null;
    useEffect(() => {
        if (!isTouch()) {
            field()?.focus();
        }
        // Once, as it opens.
    }, []);

    const said = saidOf(labels, add);
    useEffect(() => {
        if (said !== '') {
            announce(said);
        }
    }, [said, add.told, announce]);
    // Each that was not added has its reason in the list of the chosen.
    useEffect(() => {
        if (refused.length > 0) {
            setListing(true);
        }
    }, [add.told]);
    const before = useRef(0);
    useEffect(() => {
        // One is said by its own row.
        if (Math.abs(count - before.current) > 1 && count > 0) {
            announce(fillCount(labels, 'hubplans_add_chosen', count)
                + (count > MOST ? `. ${fill(labels.hubplans_add_most, String(MOST))}` : ''));
        }
        before.current = count;
    }, [count]);

    // A list is shown where it was left, and one that was not shown yet at its beginning.
    const scrolled = useRef<Record<string, number>>({});
    useLayoutEffect(() => {
        if (list.current && !islisting) {
            list.current.scrollTop = scrolled.current[key] ?? 0;
        }
    }, [key, islisting]);

    // The cross that was pressed, by its place: the next one has the focus as it goes.
    const crossed = useRef(0);
    const keep = useHeldDialogue((gone) => {
        const crosses = box.current?.querySelectorAll<HTMLElement>('[data-control="letgo"]') ?? [];
        return (gone.dataset.control === 'letgo' ? crosses[crossed.current] ?? crosses[crossed.current - 1] : null)
            ?? (islisting ? chosen.current : list.current?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]'))
            ?? (isTouch() ? null : field()) ?? title();
    });

    /**
     * Close the window; over what was picked, or what nobody knows the end of, ask first.
     *
     * @returns {void}
     */
    const dismiss = (): void => {
        if (stand === 'idle' && count === 0) {
            onClose(add.end());
            return;
        }
        // What is told is as of the answer: a request may end while the question is open.
        leave.ask(stand !== 'idle').then((yes) => (yes ? onClose(add.end()) : undefined)).catch(notifyError);
    };

    /**
     * Take the text away, and stand in its field.
     *
     * @returns {void}
     */
    const clear = (): void => {
        lists.type('');
        field()?.focus();
    };

    /**
     * What an Escape ends before the window, wherever in it the focus is: the list of the chosen, then the text.
     *
     * @param {object} event The key, before anything in the window has it.
     * @returns {void}
     */
    const onEscape = (event: KeyboardEvent): void => {
        if (event.key !== 'Escape' || !(islisting || lists.text !== '')) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (islisting) {
            setListing(false);
            chosen.current?.focus();
        } else {
            clear();
        }
    };

    const rows = shown ? rowsOf(lists.lists, shown, lists.open) : [];
    const effect = `${id}-effect`;
    return (
        <>
            {/* What the window's keys and its focus go through before it has them: it is drawn on the page's body. */}
            <div hidden {...keep} onKeyDownCapture={onEscape}>
                <Window labels={labels} title={fill(labels.hubplans_add_title, template.name)} busy={false} width="medium"
                    fits={low} onDismiss={dismiss} onLostFocus={onLostFocus}
                    fault={none ? undefined : (
                        <div className="local-dimensions-plans-addlines">
                            <Said labels={labels} words={said} lost={stand === 'idle' && add.fault !== null}
                                onAgain={stand === 'unknown' ? add.readAgain : undefined} />
                            <p id={effect} className="local-dimensions-plans-addeffect">
                                <i className="fa fa-plus" aria-hidden="true" />
                                <span>{effectWords(labels, template.activeplans)}</span>
                            </p>
                        </div>
                    )}
                    foot={(
                        <AddFoot labels={labels} listid={`${id}-chosen`} effectid={effect} chosenRef={chosen} count={count}
                            listed={held} islisting={islisting} stand={stand} offers={!none}
                            onList={() => setListing(!islisting)} onCancel={dismiss} onAdd={add.send} />
                    )}>
                    <div ref={box} className={`local-dimensions-plans-add${low ? ' local-dimensions-plans-add--low' : ''}`}>
                        {none ? null : (
                            <AddBar labels={labels} id={id} lists={lists} onType={(text) => {
                                setListing(false);
                                lists.type(text);
                            }} />
                        )}
                        <div ref={list} className="local-dimensions-hubv2-uselist local-dimensions-plans-addlist" hidden={islisting}
                            onScroll={(event) => {
                                scrolled.current[key] = event.currentTarget.scrollTop;
                            }}>
                            {shown && rows.some((row) => row.kind === 'choice') ? (
                                <AddTree labels={labels} rows={rows} asked={shown} picked={picked.ids} inside={add.inside}
                                    name={labels['core_competency:competencies']} access={access} rtl={rtl}
                                    still={stand !== 'idle'} old={lists.waiting} listRef={list} onPick={add.pick}
                                    onToggle={lists.toggle} onMore={lists.more} />
                            ) : (
                                <InTheirPlace labels={labels} lists={lists} onClear={clear} onStructures={onStructures} />
                            )}
                        </div>
                        {islisting ? (
                            <div className="local-dimensions-hubv2-uselist local-dimensions-plans-addlist">
                                <AddPicks labels={labels} id={`${id}-chosen`} picked={picked} known={add.known} refused={refused}
                                    name={fillCount(labels, 'hubplans_add_chosen', held)} still={stand !== 'idle'}
                                    onLetGo={(one) => {
                                        crossed.current = [...refused.map((each) => each.id), ...picked.ids].indexOf(one);
                                        add.letGo(one);
                                    }} />
                            </div>
                        ) : null}
                        <p className="visually-hidden" role="status">{words}</p>
                    </div>
                </Window>
            </div>
            {leave.layer}
        </>
    );
};

export default AddWindow;
